import json
import csv
import logging
import os
import shutil

from flask import Flask, request, render_template, send_from_directory, abort, session, redirect, \
    url_for, jsonify
from pathlib import Path
from werkzeug.utils import secure_filename

from python.jekyll_helpers import generate_report, mkdtemp_alnum

app = Flask(__name__)

# TODO Set the secret key to some random bytes. Keep this really secret! Use some other more secretive method
# for this, generate with python -c 'import secrets; print(secrets.token_hex())'
app.secret_key = '0x9dd0afb5e1a98d188e361c48e40346a46ea924e67892c72b71d088f493bc8182'

# Default application settings
app.config["VOLUME"] = '/csv-storage'
app.config["JEKYLL"] = '/app/jekyll'
app.config["LIVERELOAD"] = False

# Local application settings
app.config.from_envvar("APPLICATION_SETTINGS", silent=True)

# Derived settings from either the default configuration or local configuration
app.config["PROJ"] = app.config["VOLUME"] + '/proj'
app.config["HTML"] = app.config["VOLUME"] + '/html'
app.config["TEMPLATES"] = app.config["VOLUME"] + '/templates'

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.DEBUG)

# app.logger.info(f'VOLUME at "{app.config["VOLUME"]}"')
# app.logger.info(f'JEKYLL at "{app.config["JEKYLL"]}"')
app.logger.info(f'LIVERELOAD is {app.config["LIVERELOAD"]}')

# == == == == == == == == == == == == == == == == == == == ==
# Page and URL routing

def createNewProj():
    path = mkdtemp_alnum(app.config["PROJ"])
    if path is None:
        logger.info("Unable to create new project")
        return None
    logger.info(f'Creating new project at {path}')
    # Copy the default template into the PROJ/UUID folder
    markdownPath = os.path.join(app.config["TEMPLATES"], 'report.md')
    jekyllMarkdownPath = os.path.join(path, "report.md")
    logger.debug(f'copying "{markdownPath} to "{jekyllMarkdownPath}"')
    shutil.copyfile(markdownPath, jekyllMarkdownPath)
    return os.path.basename(path)
@app.route("/")
def index():
    if 'proj_id' not in session:
        uuid = createNewProj()
        if uuid is None:
            logger.error('Failed to create new project, uuid is None')
            abort(502)
        session['proj_id'] = uuid
    return render_template('index.html')

def getContents():
    with open(os.path.join(app.config["TEMPLATES"], "report.md"), "r") as reportMd:
        return reportMd.read()

def getProjIDOrNewProj():
    projId = session['proj_id']
    if projId is None:
        projId = createNewProj()
    if projId is None:
        logger.error("Failed to create new project.")
    return projId

@app.route("/customiseReport")
def customiseReport():
    projId = getProjIDOrNewProj()
    if projId is None:
        return abort(502) # TODO better error
    with open(os.path.join(app.config["PROJ"], projId, "report.md"), "r") as reportMd:
        return render_template('customiseReport.html', reportContents=reportMd.read())

@app.route("/icons/<path:name>")
def deliverIcons(name):
    return send_from_directory(app.config['UPLOAD_FOLDER'], name)

@app.route('/r/<path:uuid_resource_path>')
@app.route('/r/<path:uuid_resource_path>/<path:file>')
def getReport(uuid_resource_path, file='report.html'):
    # TODO tech debt some sort of development flag to turn development code paths off
    livereload = app.config["LIVERELOAD"]
    replacementPath = 'assets/js/graphs.js'
    if livereload:
        logger.info(f'Checking if "{file}" is "assets/js/graphs.js"')
        if file == replacementPath:
            logger.info(f'serving jekyll {replacementPath} instead for development')
            return send_from_directory(app.config['JEKYLL'], replacementPath)
    return send_from_directory(app.config["HTML"], os.path.join(uuid_resource_path, file))


# == == == == == == == == == == == == == == == == == == == ==
# API endpoints

@app.route("/saveReport", methods = ['POST'])
def saveReport():
    file_contents = request.form.get('markdown')
    if file_contents is None:
        logger.debug('Malformed post request for /saveReport, markdown text not in request.')
        return abort(404)

    proj_id = getProjIDOrNewProj()
    if proj_id is None:
        logger.error('Project id not set, could not save customized report.')
        return abort(502)

    reportPath = os.path.join(app.config["PROJ"], proj_id, "report.md")
    logger.info(f'Correct post request, saving to {reportPath}')
    with open(reportPath, "w") as report:
        report.write(file_contents)

    return redirect(url_for('index'))

@app.route("/generateReport", methods = ['POST'])
def generateReport():
    """
    Given the CSV file with all the data, and the title of the institution for the report,
    produces a generic report based on this
    :return: Success, and if successful, the UUID (unique identifier) for the report
    """
    # Verifies that the file sent to us is valid
    uploadedFile = request.files['file']
    if uploadedFile.filename == '':
        return {
            "success": "false",
            "message": "malformed request: file was not included with the request"
        }

    proj_id = getProjIDOrNewProj()
    if proj_id is None:
        logger.error('Failed to create new project, uuid is None')
        return {
            "success": "false",
            "message": "server error: failed to create new project to save report to"
        }

    # Generate the report using a static template markdown file
    uuid = generate_report(
        os.path.join(app.config["PROJ"], proj_id, 'report.md'),
        '/r/',
        app.config["HTML"],
        app.config["JEKYLL"],
        destinationDirectory=os.path.join(app.config["HTML"], session['proj_id']),
    )

    if uuid is None:
        logger.error("Generate report failed, jekyll call failed.")
        return {
            "success" : "false",
            "message": "server error: jekyll failed to generate report"
        }

    # Save project name as metadata
    metadata = {
        "name" : request.form.get('name'),
    }
    json.dump(metadata, open(os.path.join(app.config["HTML"], proj_id, 'metadata.json'), 'x'))

    # Fills in the PROJ for this project with UUID
    # Save CSV with UUID, so it can be uniquely identified and data can be extracted later when the report is viewed
    projPath = os.path.join(app.config["PROJ"], proj_id)
    if not os.path.exists(projPath):
        os.mkdir(projPath)

    # saves csv in proj path
    uploadedFile.save(os.path.join(projPath, "data.csv"))

    return {
        "success" : "true",
        "url" : proj_id
    }

@app.route("/saveCSV", methods = ['POST'])
def saveCSV():
    """
    Expecting {
        file : FILE
        date : YYYY-MM
    }

    Assumes the user is logged in with session already
    :return: Nothing
    """
    csvFile = request.files.get('file')
    if csvFile.filename == '':
        return

    csvFile.save(os.path.join(app.config["PROJ"], session['proj_id'], 'csv', request.data.get("date") + ".csv"))

@app.route('/data/<institution_name>')
def getData(institution_name):
    """
    Get a JSON containing all the data from the CSV stored associated with the UUID provided
    """

    # Go to /csv-storage/proj/INSTITUTION_NAME/csv and read all the csvs there
    returnList = []

    csvStorePath = os.path.join(app.config["PROJ"], institution_name + '/csv')
    for file in os.listdir(csvStorePath):
        if file.endswith('.csv'):
            with open(csvStorePath + "/" + file, mode = 'r', newline = '') as csvFile:
                returnList.append({
                    "date" : Path(file).stem,
                    "data" : processReader(csv.DictReader(csvFile))
                })

    return jsonify({"data" : returnList})

# Processes reader and returns a dictionary
def processReader(reader):
    returnList = []
    for row in reader:
        returnList.append(row)

    return returnList

@app.route('/getMarkdownReport/<path:uuid>')
def getMarkdownOfReport(uuid):
    """
    Assuming that the UUID has an associated markdown, returns the contents of the markdown file as plain text to be edited clientside
    """
    with open(os.path.join(app.config["PROJ"], secure_filename(uuid) + '/report.md'), 'r') as file:
        file_content = file.read()
    return {
        "markdown" : file_content
    }

@app.route("/saveMarkdownReport")
def saveMarkdownOfReport(uuid):
    """
    Assuming that the UUID has a corresponding folder in proj, saves the plain text provided in the JSON post to that file
    """

    # Definitions
    reportMarkdownLocation = os.path.join(app.config["PROJ"], secure_filename(uuid), 'report.md')

    compiledReportFolder = os.path.join(app.config["PROJ"], secure_filename(uuid))
    metadataLocation = compiledReportFolder + "/metadata.json"

    # Save Markdown
    newMarkdownContent = request.form.get("markdown")
    with open(reportMarkdownLocation, 'w') as file:
        file.write(newMarkdownContent)

    # Delete the final report html from /csv-storage/html/<UUID>
    # Saving metadata
    with open(metadataLocation, 'r') as file:
        metadata = json.load(file)

    # Call Jekyll to build using report.md from /csv-storage/proj/<UUID>/report.md
    returnedUUID = generate_report(
        markdown_file = reportMarkdownLocation,
        baseurl = '/r/',
        report_folder = app.config["HTML"],
        jekyll_path = app.config["JEKYLL"],
        destinationDirectory = compiledReportFolder,
    )

    if returnedUUID != uuid:
        logger.error("Saved report is not where it should be!")
        return {
            "success" : "false"
        }

    return {"success" : "true"}

if __name__ == "__main__":
    livereload = app.config["LIVERELOAD"]
    if livereload == True:
        logger.info("Starting server with livereloading...")
        extra_dirs = ['./templates', './static', './csv-storage/', './jekyll/']
        extra_files = extra_dirs[:]
        for extra_dir in extra_dirs:
            for dirname, dirs, files in os.walk(extra_dir):
                for filename in files:
                    filename = os.path.join(dirname, filename)
                    if os.path.isfile(filename):
                        extra_files.append(filename)
        logger.debug(f'extra_files = {extra_files}')
        app.run(host="0.0.0.0", extra_files=extra_files, debug=True)
    else:
        app.run(host="0.0.0.0", port=8000)
import json
import csv
import logging
import os
import shutil

from flask import Flask, request, render_template, send_from_directory
from werkzeug.utils import secure_filename

from python.jekyll_helpers import generate_report

app = Flask(__name__)

# Default application settings
app.config["VOLUME"] = '/csv-storage'
app.config["JEKYLL"] = '/app/jekyll'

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

# == == == == == == == == == == == == == == == == == == == ==
# Page and URL routing

@app.route("/")
def index():
    return render_template('index.html')

@app.route("/customiseReport")
def customiseReport():
    return render_template('customiseReport.html')

@app.route("/icons/<path:name>")
def deliverIcons(name):
    return send_from_directory(app.config['UPLOAD_FOLDER'], name)

@app.route('/r/<path:uuid_resource_path>')
@app.route('/r/<path:uuid_resource_path>/<path:file>')
def getReport(uuid_resource_path, file='report.html'):
    return send_from_directory(app.config["HTML"], os.path.join(uuid_resource_path, file))


# == == == == == == == == == == == == == == == == == == == ==
# API endpoints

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
            "success": "false"
        }

    # Generate the report using a static template markdown file
    uuid = generate_report(
        os.path.join(app.config["TEMPLATES"], 'report.md'),
        '/r/',
        app.config["HTML"],
        app.config["JEKYLL"],
    )

    if uuid == None:
        logger.error("Generate report failed")
        return {
            "success" : "false"
        }

    # Save project name as metadata
    metadata = {
        "name" : request.form.get('name'),
    }
    json.dump(metadata, open(os.path.join(app.config["HTML"], uuid, 'metadata.json'), 'x'))

    # Fills in the PROJ for this project with UUID
    # Save CSV with UUID, so it can be uniquely identified and data can be extracted later when the report is viewed
    projPath = os.path.join(app.config["PROJ"], uuid)
    os.mkdir(projPath)

    # saves csv in proj path
    uploadedFile.save(os.path.join(projPath, "data.csv"))

    # Copy the default template into the PROJ/UUID folder
    markdownPath = os.path.join(app.config["TEMPLATES"], 'report.md')
    jekyllMarkdownPath = os.path.join(projPath, "report.md")
    logger.debug(f'copying "{markdownPath} to "{jekyllMarkdownPath}"')
    shutil.copyfile(markdownPath, jekyllMarkdownPath)

    return {
        "success" : "true",
        "url" : uuid
    }

@app.route('/data/<path:uuid>')
def getData(uuid):
    """
    Get a JSON containing all the data from the CSV stored associated with the UUID provided
    """
    with open(os.path.join(app.config["PROJ"], secure_filename(uuid) + '/data.csv'), newline='') as csvfile:
        reader = csv.DictReader(csvfile)
        dictionary = processReader(reader)

    return {"success" : "true", "data" : dictionary}

# Processes reader and returns a dictionary
def processReader(reader):
    dictionary = {"success" : "true"}
    fieldnames = reader.fieldnames
    for row in reader:
        dictionary[row[fieldnames[0]]] = row

    return dictionary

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
        jekyll_path = '/app/jekyll/',
        destinationDirectory = compiledReportFolder,
    )

    if returnedUUID != uuid:
        logger.error("Saved report is not where it should be!")
        return {
            "success" : "false"
        }

    return {"success" : "true"}



if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000)
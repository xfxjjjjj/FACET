import csv
import json
import logging
import os

from flask import Flask, request, render_template, send_from_directory, abort, session, redirect, \
    url_for, jsonify
from pathlib import Path

from model import ProjectsManager, Project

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
app.config["DEFAULT_PROJECT"] = os.path.join('./csv-storage', 'proj', 'default-project')
app.config["TEMPLATES"] = app.config["VOLUME"] + '/templates'

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.DEBUG)

# Create the class to handle the data for the site
projManager = ProjectsManager(
    projpath=app.config["PROJ"],
    defaultProjPath=app.config["DEFAULT_PROJECT"],
    htmlpath=app.config["HTML"],
    jekyllpath=app.config["JEKYLL"]
)

# == == == == == == == == == == == == == == == == == == == ==
# Page and URL routing
@app.route("/")
def index():
    return render_template('new_index.html')

@app.route("/login.html")
def login():
    return render_template('login.html')

@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for('index'))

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

@app.route("/customiseReport")
def customiseReport():
    if session.get('proj_id') is None:
        return redirect(url_for('login'))

    project = projManager.getProject(session['proj_id'])
    return render_template(
        'customiseReport.html',
        reportContents=project.getReportContents()
    )

@app.route('/signup')
def signup():
    return render_template('signup.html')

@app.route("/editDashboard")
def editDashboard():
    if session.get('proj_id') is None:
        return redirect(url_for('login'))

    return render_template(
        'dashboardEdit.html',
        reportLink='/r/' + session['proj_id']
   )

@app.route('/login')
def loginPage():
    return render_template('login.html')

@app.route("/manageReports")
def manageReports():
    return render_template('projectManage.html')

# == == == == == == == == == == == == == == == == == == == ==
# API endpoints

@app.route("/saveMarkdownReport", methods = ['POST'])
def saveReport():
    if session.get('proj_id') is None:
        return redirect(url_for('login'))
    project = projManager.getProject(session['proj_id'])

    file_contents = request.form.get('markdown')
    if file_contents is None:
        logger.debug('Malformed post request for /saveReport, markdown text not in request.')
        return abort(404)
    project.writeReport(file_contents)
    projManager.compileProject(project)
    return {
        "redirect" : '/editDashboard'
    }

@app.route("/generateReport", methods = ['POST'])
def generateReport():
    """
    Given the CSV file with all the data, and the title of the institution for the report,
    produces a generic report based on this
    :return: Success, and if successful, the UUID (unique identifier) for the report
    """
    # Verifies that the file sent to us is valid
    # uploadedFile = request.files['file']
    # if uploadedFile.filename == '':
    #     return {
    #         "success": "false",
    #         "message": "malformed request: file was not included with the request"
    #     }
    if session.get('proj_id') is None:
        return redirect(url_for('login'))
    project = projManager.getProject(session['proj_id'])

    projName = request.form.get('name')
    if projName is not None:
        project.writeProjectName(projName)
    else:
        logger.warning("Missing project name")

    # Generate the report using a static template markdown file
    projManager.compileProject(project)

    # Save project name as metadata
    # TODO move this to Project class

    # Fills in the PROJ for this project with UUID
    # Save CSV with UUID, so it can be uniquely identified and data can be extracted later when the report is viewed
    projPath = os.path.join(app.config["PROJ"], project.uuid())
    if not os.path.exists(projPath):
        os.mkdir(projPath)
    #
    # # saves csv in proj path
    # uploadedFile.save(os.path.join(projPath, "data.csv"))

    return {
        "success" : "true",
        "url" : project.uuid()
    }

@app.route("/refreshReport")
def refreshReport():
    """
    Refreshes the report after markdown may have been edited, or more data has been uploaded
    :return:
    """
    project = projManager.getProject(session['proj_id'])
    project.writeProjectName(session['proj_id'].capitalize())
    projManager.compileProject(project)

    return {
        "success" : "true",
        "url" : '/r/' + session['proj_id'],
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

    csvFile.save(os.path.join(app.config["PROJ"], session['proj_id'], 'csv', request.form.get("date") + ".csv"))

    return {"success" : "true", "uuid" : session['proj_id']}

@app.route("/createNewDashboard", methods = ['POST'])
def createNewDashboard():
    """
    Expecting {
        "institution" : INSTITUTION NAME,
        "password" : PASSWORD
    }

    Creates a new project for this institution, which they can then uploaded data
    :return: Nothing
    """

    institutionName = request.form.get('institution')
    password = request.form.get('password')

    # If Project Manager finds a dashboard with this institution already, return failure
    if projManager.checkValidProject(institutionName):
        return {
            "success" : "false",
            "reason" : "Institution already found with same name",
        }

    # Create the new project
    newProject = projManager.createNewProject(institutionName)
    newProject.writeProjectName(institutionName)
    newProject.writeProjectPassword(password)

    # Add institution as UUID in session cookies
    session['proj_id'] = institutionName
    return {
        "success" : "true",
        "redirect" : url_for('editDashboard')
    }

@app.route("/login", methods = ['POST'])
def institutionLogin():
    # Check login against the hash stored in /csv-storage/proj/metadata.json, and if successful, sets the session cookie UUID with the institution name
    # so other pages detect which institutions' data and report to show
    if request.form.get('username') is None:
        # No username
        return redirect(url_for('login'))
    if request.form.get('password') is None:
        # No password
        return redirect(url_for('login'))
    if not projManager.checkValidProject(request.form.get('username')):
        # Attempting to access invalid project
        return redirect(url_for('login'))

    # Password Authentication
    project = projManager.getProject(request.form.get("username"))
    projPassword = project.getMetadata()['accessHash']
    if request.form.get('password') != projPassword:
        return redirect(url_for('login'))

    session['proj_id'] = request.form.get('username')
    return redirect(url_for('editDashboard'))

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
            with open(csvStorePath + "/" + file, mode = 'r', encoding='utf-8-sig') as csvFile:
                returnList.append({
                    "date" : Path(file).stem,
                    "data" : processReader(csv.DictReader(csvFile))
                })

    return jsonify({"data" : returnList})

# Processes reader and returns a dictionary
def processReader(reader : csv.DictReader):
    returnList = []
    for row in reader:
        returnList.append(row)
    return returnList

@app.route('/institutionActive')
def institutionActive():
    return {
        "institution_name" : session['proj_id'],
    }

@app.route('/csvsOf')
def getCSVs():
    returnList = []

    csvStorePath = os.path.join(app.config["PROJ"], session['proj_id'] + '/csv')
    for file in os.listdir(csvStorePath):
        if file.endswith('.csv'):
            returnList.append(os.path.basename(file))

    return jsonify({"data": returnList})

@app.route('/getCSV/<fileName>')
def getCSV(fileName : str):
    """
    Returns /csv-storage/proj/INSTITUTION NAME/csv/NAME
    """
    # fileName = request.form.get('filename')
    return send_from_directory(app.config['PROJ'], os.path.join(session['proj_id'], "csv", fileName), as_attachment=True)

@app.route('/deleteCSV/<fileName>')
def deleteCSV(fileName):
    if os.path.exists(os.path.join(app.config['PROJ'], session['proj_id'], 'csv', fileName)):
        os.remove(os.path.join(app.config['PROJ'], session['proj_id'], "csv", fileName))
        return redirect(url_for('editDashboard'))
    else:
        return jsonify({"success" : "false"})


@app.route('/findInstitution/<institutionName>')
def findInstitution(institutionName):
    if (projManager.checkValidProject(institutionName)):
        return {
            "success" : True
        }
    else:
        return jsonify({"success" : False})

@app.route("/allReports")
def allReports():
    """
    Returns a JSON list containing all the institutions
    """
    return {"data" : os.listdir(app.config['PROJ'])}

if __name__ == "__main__":
    projManager.getProject('imperial').writeProjectPassword("password")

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
        app.run(host="0.0.0.0", port=8000, extra_files=extra_files, debug=True)
    else:
        app.run(host="0.0.0.0", port=8000)
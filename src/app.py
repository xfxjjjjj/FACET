import json
import csv
import logging
import os

from flask import Flask, request, render_template, send_from_directory
from werkzeug.utils import secure_filename

from python.jekyll_helpers import generate_report

app = Flask(__name__)

# Default application settings
app.config["VOLUME"] = '/csv-storage'
# Local application settings
app.config.from_envvar("APPLICATION_SETTINGS", silent=True)
# Derived settings from either the default configuration or local configuration
app.config["CSV_STORE"] = app.config["VOLUME"] + '/csv'
app.config["MARKDOWN_STORE"] = app.config["VOLUME"] + '/markdown'
app.config["HTML"] = app.config["VOLUME"] + '/html'

app.logger.setLevel(logging.DEBUG)

app.logger.info(f'VOLUME at "{app.config["VOLUME"]}"')
app.logger.info(f'HTML VOLUME at "{app.config["HTML"]}"')

@app.route("/")
def index():
    return render_template('index.html')

@app.route("/customiseReport")
def customiseReport():
    return render_template('customiseReport.html')

@app.route("/icons/<path:name>")
def deliverIcons(name):
    return send_from_directory(app.config['UPLOAD_FOLDER'], name)

# Contain file and contain the title of the report
@app.route("/generateReport", methods = ['POST'])
def generateReport():
    # Verifies that the file sent to us is valid
    uploadedFile = request.files['file']
    if uploadedFile.filename == '':
        return {
            "success": "false"
        }

    # Generate the report using a static template markdown file
    uuid = generate_report(
        app.config["MARKDOWN_STORE"] + '/report.md',
        '/r/',
        app.config["HTML"],
        '/app/jekyll/'
    )

    # Save CSV with UUID, so it can be uniquely identified and data can be extracted later when the report is viewed
    uploadedFile.save(os.path.join(app.config["CSV_STORE"], uuid + ".csv"))

    # Save the report name and associate it with this UUID
    metadata = {
        "name" : request.form.get('name'),
    }
    json.dump(metadata, open('/csv-storage/html/' + uuid + '/metadata.json', 'x'))

    return {
        "success" : "true",
        "url" : uuid
    }

# Processes reader and returns a dictionary
def processReader(reader):
    dictionary = {"success" : "true"}
    fieldnames = reader.fieldnames
    for row in reader:
        dictionary[row[fieldnames[0]]] = row

    return dictionary

@app.route('/data/<path:uuid>')
def getData(uuid):
    #Thin slice 1.1, parsing CSV
    with open(os.path.join(app.config["CSV_STORE"], secure_filename(uuid) + '.csv'), newline='') as csvfile:
        reader = csv.DictReader(csvfile)
        dictionary = processReader(reader)

    return {"success" : "true", "data" : dictionary}

@app.route('/r/<path:uuid_resource_path>')
def getReport(uuid_resource_path):
    return send_from_directory(app.config["HTML"], uuid_resource_path)

# User saves edited markdown from the report editor
# Markdown has to be saved into JEKYLL_STORE/posts
# Call bundle exec jekyll build, which would save the report to report_store

# Access report -> take HTML from report_store, which fetches data from here

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000)

    # When Markdown uploaded from front-end, save to /csv-storage/markdown, and call Jekyll to produce the HTML files

    # Jekyll saves the HTML files into /csv-storage/report_store
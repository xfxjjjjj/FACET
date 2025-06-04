import os
import logging
import subprocess
import csv
from flask import Flask, jsonify, request, flash, redirect, url_for, render_template, send_from_directory
from werkzeug.utils import secure_filename
from python.jekyll_helpers import generate_report

app = Flask(__name__)
app.logger.setLevel(logging.DEBUG)

@app.route("/")
def demo():
    return render_template('index.html')

@app.route("/icons/<path:name>")
def deliverIcons(name):
    return send_from_directory(app.config['UPLOAD_FOLDER'], name)

# Contain file and contain the title of the report
@app.route("/generateReport", methods = ['POST'])
def generateReport():
    uploadedFile = request.files['file']
    if uploadedFile.filename == '':
        return {
            "success": "false"
        }
    cleanFileName = secure_filename(uploadedFile.filename)
    uploadedFile.save(os.path.join("/csv-storage/csv", cleanFileName))
    uuid = generate_report(
        app.config["MARKDOWN_STORE"] + '/report.md',
        '/r/',
        app.config["HTML"],
        './jekyll/'
    )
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
    with open(os.path.join(app.config["CSV_STORE"], secure_filename(uuid)), newline='') as csvfile:
        reader = csv.DictReader(csvfile)
        dictionary = processReader(reader)

    return {"success" : "true", "data" : dictionary}

@app.route('/r/<path:uuid_resource_path>')
def getReport(uuid_resource_path):
    return send_from_directory("/csv-storage/html", uuid_resource_path)

# User saves edited markdown from the report editor
# Markdown has to be saved into JEKYLL_STORE/posts
# Call bundle exec jekyll build, which would save the report to report_store

# Access report -> take HTML from report_store, which fetches data from here



if __name__ == "__main__":
    app.config.from_prefixed_env()
    app.config["VOLUME"] = '/csv-storage'
    app.config["CSV_STORE"] = app.config["VOLUME"] + '/csv'
    app.config["MARKDOWN_STORE"] = app.config["VOLUME"] + '/markdown'
    app.config["HTML"] = app.config["VOLUME"] + '/html'
    app.run(host="0.0.0.0", port=8000)

    # Create softlink from /app/jekyll/posts --> /csv-storage/markdown so Jekyll can view the markdown reports in persistent data
    # os.symlink("/app/jekyll/posts", app.config["MARKDOWN_STORE"])

    # When Markdown uploaded from front-end, save to /csv-storage/markdown, and call Jekyll to produce the HTML files

    # Jekyll saves the HTML files into /csv-storage/report_store
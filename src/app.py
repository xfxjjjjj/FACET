import os
import logging
import subprocess
import csv
from flask import Flask, jsonify, request, flash, redirect, url_for, render_template, send_from_directory
from werkzeug.utils import secure_filename

app = Flask(__name__)
app.logger.setLevel(logging.DEBUG)

@app.route("/")
def demo():
    return render_template('index.html')

@app.route("/icons/<path:name>")
def deliverIcons(name):
    return send_from_directory(app.config['UPLOAD_FOLDER'], name)

@app.route("/saveCSV", methods = ['POST'])
def saveCSV():
    uploadedFile = request.files['file']
    if (uploadedFile.filename != ''):
        cleanFileName = secure_filename(uploadedFile.filename)
        uploadedFile.save(os.path.join("/csv-storage/csv", cleanFileName))

        #Thin slice 1.1, parsing CSV
        with open(os.path.join("/csv-storage/csv", cleanFileName), newline='') as csvfile:
            reader = csv.DictReader(csvfile)
            dictionary = processReader(reader)

        return {"success" : "true", "data" : dictionary}
    return {
        "success" : "false"
    }

# Processes reader and returns a dictionary
def processReader(reader):
    dictionary = {"success" : "true"}
    fieldnames = reader.fieldnames
    for row in reader:
        dictionary[row[fieldnames[0]]] = row

    return dictionary

# # Sends plain text, to be saved as Markdown to the Markdown store in persistent volume.
# # For WALKING_SKELETON, this just calls Jekyll to build the Markdown

# # { name, markdown, csv }
@app.route("/finaliseReport", methods = ['POST'])
def finaliseReport():
    # os.chdir('/app/jekyll')
    # subprocess.run("bundle exec jekyll build")
    # os.chdir('/')
    return {
        "success" : "true",
        "report_url" : os.path.join("report", "report.html")
    }

@app.route('/csv/<path:name>')
def getCSV(name):
    return send_from_directory(app.config["CSV_STORE"], name)

@app.route('/report/<path:name>')
def getReport(name):
    return render_template("report.html")

# User saves edited markdown from the report editor
# Markdown has to be saved into JEKYLL_STORE/posts
# Call bundle exec jekyll build, which would save the report to report_store

# Access report -> take HTML from report_store, which fetches data from here



if __name__ == "__main__":
    app.config.from_prefixed_env()
    app.config["VOLUME"] = '/csv-storage'
    app.config["CSV_STORE"] = app.config["VOLUME"] + '/csv'
    app.config["MARKDOWN_STORE"] = app.config["VOLUME"] + '/markdown'
    app.config["REPORT_STORE"] = app.config["VOLUME"] + '/report_store'
    app.run(host="0.0.0.0", port=8000)

    # Create softlink from /app/jekyll/posts --> /csv-storage/markdown so Jekyll can view the markdown reports in persistent data
    # os.symlink("/app/jekyll/posts", app.config["MARKDOWN_STORE"])

    # When Markdown uploaded from front-end, save to /csv-storage/markdown, and call Jekyll to produce the HTML files

    # Jekyll saves the HTML files into /csv-storage/report_store
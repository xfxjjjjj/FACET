import os
import subprocess
import logging
import tempfile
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

        return reader
    return {
        "success" : "false"
    }

# Creates a temporary jekyll config with 'destination: ...' appended at the end
# Returns the path of the temporary jekyll file
def create_temp_jekyll_config(destination_path):
    # Copy the contents of the jekyll config to a temp jekyll config with the correct destination path
    content=""
    jekyll_config_path = './jekyll/_config.yml'
    with open(jekyll_config_path, 'r') as src_file:
        content = src_file.read()
    content += '\n'
    content += f'destination: "{destination_path}"'

    fd, path = tempfile.mkstemp(prefix='', suffix='_config.yml', dir='/tmp')
    with os.fdopen(fd, 'w') as tmp_jekyll_config:
        tmp_jekyll_config.write(content)

    app.logger.debug(f'Creating a temporary jekyll config file {path}')

    return path

def call_jekyll():
    temp_jekyll_config = create_temp_jekyll_config("/csv-storage/report_store")
    app.logger.info('Calling jekyll to generate report: ')
    process = subprocess.Popen(["bundle", "exec", "jekyll", "build", "--config", temp_jekyll_config],
                              stdout=subprocess.PIPE,
                              stderr=subprocess.STDOUT,
                              text=True,
                              bufsize=1,
                              cwd="./jekyll")
    for line in process.stdout:
        print(line, end="")
    process.wait()

# { name, markdown, csv }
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
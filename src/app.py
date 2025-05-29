import os
from flask import Flask, jsonify, request, flash, redirect, url_for, render_template, send_from_directory
from werkzeug.utils import secure_filename

app = Flask(__name__)


@app.route("/")
def demo():
    return render_template('index.html')

@app.route("/icons/<path:name>")
def deliverIcons(name):
    return send_from_directory(app.config['UPLOAD_FOLDER'], name)

@app.route("/saveFile", methods = ['POST'])
def saveFile():
    uploadedFile = request.files['file']
    if (uploadedFile.filename != ''):
        cleanFileName = secure_filename(uploadedFile.filename)
        uploadedFile.save(os.path.join(app.config["CSV_STORE"], cleanFileName))
        return {
            "success" : "true"
        }
    return {
        "success" : "false"
    }

@app.route('/report/<path:name>')
def viewReport(name):
    return send_from_directory(app.config["CSV_STORE"], name)



if __name__ == "__main__":
    app.config.from_prefixed_env()
    app.config["CSV_STORE"] = '/csv-storage'
    app.run(host="0.0.0.0", port=8000)
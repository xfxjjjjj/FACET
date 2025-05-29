import os
from flask import Flask, jsonify, request, flash, redirect, url_for, render_template, send_from_directory
from werkzeug.utils import secure_filename

app = Flask(__name__)


@app.route("/")
def demo():
    return render_template('index.html')

@app.route("/icons/<path:name>")
def deliverIcons(name):
    return send_from_directory(app.config['UPLOAD_FOLDER'], name, )

@app.route("/uploadCSV", methods = ['POST'])
def saveCSV():
    uploadedFile = request.files['file']
    if uploadedFile.filename != '':
        uploadedFile.save(os.path.join("/reports", uploadedFile.filename))
        return {
            "success" : "true"
        }
    return {
        "success" : "false"
    }

@app.route('/reports/<name>')
def view_file(name):
    return send_from_directory("/reports", name)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000)
This project is a flask webapp.

## Local development

### Getting started
To get started locally create a python virtual environment and install the requirements.
```bash

python -m venv .venv 
source .venv/bin/activate
pip install -r requirements.txt 
```

### Hosting the app locally 
```bash
source .venv/bin/activate 
export APPLICATION_SETTINGS=./local_configuration.py
python3 app.py
```

## About the server situation 

### Paths 
```
/csv-storage/proj/<UUID>/csv        - stores the csvs that the server will get the data from
/csv-storage/proj/<UUID>/markdown   - stores the markdown that jekyll needs to generate pages from

/csv-storage/html/<UUID>/           - stores the webpages that jekyll generates 

/csv-storage/templates              - stores templates

/app/app.py                         - the app that is run 
/app/jekyll                         - the jekyll project that generates the webpage
```

### Getting into the server 
```
$ tsuru app shell -a drp32-app 
```
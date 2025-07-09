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

## About the server

### Paths and Volume Structure
```
/csv-storage/proj/default-project/                  - stores templates
/csv-storage/proj<institution name>/                - stores the webpages that jekyll generates 
/csv-storage/proj/<institution name>/csv/           - stores the CSVs that the server will get the data from
/csv-storage/proj/<institution name>/report.md      - stores the markdown that jekyll needs to generate pages from
/csv-storage/proj/<institution name>/metadata.json  - provides access control for uploading new data, as well as institution name

/csv-storage/html/<institution name>/               - stores the files associated with the institution's report
/csv-storage/html/<institution name>/dashboard.html - the dashboard shown to the users
/csv-storage/html/<institution name>/assets/        - JS scripts, CSS files, and additional files used in the report
/csv-storage/html/<institution name>/metadata.json  - provides customisations for the dashboard for this institution

/app/app.py                                         - the app that is run 
/app/jekyll                                         - the jekyll project that generates the webpage
```

The Docker Volume which holds all the persistant data, such as report HTMLs, and CSV data. The volume needs to be created then mounted to the main Docker container hosting the Flask webapp to /csv-storage.

### Getting into the server
```
$ tsuru app shell -a drp32-app 
```
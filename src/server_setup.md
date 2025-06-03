# About the server situation 

## Paths 
```
/csv-storage/markdown         - stores the markdown that jekyll needs to generate pages from 
/csv-storage/csv              - storees the csvs that the server will get the data from 
/csv-storage/html/<UUID>/     - stores the webpages that jekyll generates 
/app/app.py                   - the app that is run 
/app/jekyll                   - the jekyll project that generates the webpage
```

# Getting into the server 
```
$ tsuru app shell -a drp32-app 
```
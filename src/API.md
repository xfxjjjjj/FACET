# API Endpoints Manual

## GET Requests

### /getMarkdownReport/\< institution name >

Expects nothing.

Returns a JSON object containing the Markdown of project with provided institution name
```@json
{
    markdown : <markdown>
}
```

### /data/\< institution name >

Expects nothing.

Return (example):
```@json
[ {
    date : 2022/09,
    data : [ 
    {
        name : "beef",
        emission : "...",
        ...
    }, {
        name : "poultry",
        emissions : "...",
        ...
    }, ... ]
}, ...]
```

Returns a JSON object containing the data stored about that institution with that date. 

## POST Requests

### /saveMarkdownReport/\< path : institution >
Expect:

```@json
{
    markdown : <markdown>
}
```

Returns nothing.

Saves the provided plain text as Markdown for the project with provided institution name. 
Also calls Jekyll to recompile the final report

### /saveCSV
Expect:
```@json
{
    file : <file>
    date : < yyyy - mm >
}
```

Returns nothing.

Saves the CSV with the institution name stored in the session's cookie, the name set as the time 

### /createNewDashboard
Expect: 
```@json
{
    institution : <institution name>
    password : <hashed password>
}
```

Returns nothing.

Create a new institution profile on the service, with a default report markdown, and no data to show
in the front end until data has been uploaded. 

Saves the password as metadata to the project file for this institution. 

### /logIn
Expect:
```@json
{
    institution : <institution name>
    password : <hashed password>
}
```

Returns: 
```@json
{
    proceed : <true | false>
}
```

Checks against the institution project's metadata, and returning whether the user can proceed
## API Endpoints Manual

### /getMarkdownReport/\< path : institution > (GET)

Expects nothing.

Returns a JSON object containing the Markdown of project with provided institution name
```@json
{
    markdown : <markdown>
}
```

### /saveMarkdownReport/\< path : institution > (POST)
Expect:

```@json
{
    markdown : <markdown>
}
```

Returns nothing.

Saves the provided plain text as Markdown for the project with provided institution name. 
Also calls Jekyll to recompile the final report

### /saveCSV (POST)
Expect:
```@json
{
    file : <file>
}
```

Returns nothing.

Saves the CSV with the institution name stored in the session's cookie, the name set as the time 

### /signUp (POST)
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

### /logIn (POST)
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
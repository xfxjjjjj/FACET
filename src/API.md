## API Endpoints Manual

### /getMarkdownReport/\< path : uuid > (GET)
Returns a JSON object containing the Markdown of project with provided UUID
```@json
{
    markdown : <markdown>
}
```

### /saveMarkdownReport/\< path : uuid > (POST)
Expect:

```@json
{
  "markdown" : <markdown>
}
```

Saves the provided plain text as Markdown for the project with provided UUID. 
Also calls Jekyll to recompile the final report
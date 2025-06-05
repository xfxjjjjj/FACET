document.getElementById("file").addEventListener("change", checkFileUploaded);
document.getElementById("file").addEventListener("click", checkFileUploaded);
document.getElementById("title_of_report").addEventListener("selectionchange", checkTitleDefined);
document.getElementById("finalise_report_button").addEventListener("click", submit);
document.getElementById("customiseReportButton").addEventListener("click", forwardToCustomisePage);

var reportURL;

function checkTitleDefined() {
    const title = document.getElementById("title_of_report").value;
    if (title !== null && title !== undefined && title !== "") {
        document.getElementById("title_of_report").style.borderColor = "var(--green)"
    } else {
        document.getElementById("title_of_report").style.borderColor = "var(--red)"
    }
}

function checkFileUploaded() {
    console.log("Checking if file uploaded")
    const csv = document.getElementById("file").files[0];
    if (csv != null) {
        console.log("File uploaded")
        document.getElementById("upload_button").style.borderColor = "var(--green)"
    }
}

async function submit() {

    // Loading animation
    let loadingElems = document.getElementsByClassName("working-on-report");
    for (var i = 0; i < loadingElems.length; i++) {
        loadingElems[i].style = "display: block;"
    }

    const csv = document.getElementById("file").files[0];
    const title = document.getElementById("title_of_report").value;

    if (title === "") {
        window.alert("Please provide the title of the report")
        return
    }

    if (csv === null) {
        console.log("Please upload CSV data")
        return
    }

    let toServer = new FormData();
    toServer.append("file", csv);
    toServer.append("name", title);

    let response1 = await axios.post('/generateReport', toServer);
    console.log(response1.data)
    if (response1.data.success == "true") {
        // Show the URL display window
        reportURL = window.location.href + "r/" + response1.data.url + "/report.html";
        document.getElementById("report_url").href = reportURL;
        let elem = document.getElementById("display_report_url");
        elem.href = reportURL;
        elem.innerHTML = reportURL;

        // Unhide elements
        let elems = document.getElementsByClassName("hidden-before-report");
        for (var i = 0; i < elems.length; i++) {
            elems[i].style = "display: block;"
        }
    }

    // Hide loading animation
    for (var i = 0; i < loadingElems.length; i++) {
        loadingElems[i].style = "display: none;"
    }
}

function copyReportURL() {
    navigator.clipboard.writeText(reportURL);
    console.log("Copying " + reportURL + " to clipboard");
}

function forwardToCustomisePage() {
    window.location.replace("/customiseReport");
}
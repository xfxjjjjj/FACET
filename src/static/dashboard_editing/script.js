document.getElementById("file").addEventListener("change", checkFileUploaded);
document.getElementById("file").addEventListener("click", checkFileUploaded);
document.getElementById("uploadCSVwithDate").addEventListener("click", uploadCSVwithDate)
document.getElementById("finalise_report_button").addEventListener("click", submit);

function appendCSVToDisplay(csvFilename) {
    const csvTable = document.getElementById("csv-table")
    const newRow = document.createElement('tr');
    const csvName = document.createElement('td');
    csvName.textContent = csvFilename
    newRow.appendChild(csvName)
    csvTable.appendChild(newRow)
}

function regenerateCSVDisplay() {
    csvs = [] // TODO fetch csvs
    for(i = 0; i < csvs.length; i++) {
        appendCSVToDisplay(csvs[i])
    }
}

async function uploadCSVwithDate() {

    const csv = document.getElementById("file").files[0];
    const date = document.getElementById("dateForData").value;

    if (date === "") {
        window.alert("Please provide the title of the report")
        return
    }

    if (csv === null) {
        console.log("Please upload CSV data")
        return
    }

    let toServer = new FormData()
    toServer.append("file", csv)
    toServer.append("date", date)
    let response = await axios.post("/saveCSV", toServer)

    regenerateCSVDisplay()

    console.log(response.data)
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

    const title = document.getElementById("title_of_report").value;

    if (title === "") {
        window.alert("Please provide the title of the report")
        return
    }
    let toServer = new FormData();
    toServer.append("name", title);

    let response1 = await axios.post('/generateReport', toServer);
    console.log(response1.data)
}
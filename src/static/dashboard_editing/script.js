document.getElementById("file").addEventListener("change", checkFileUploaded);
document.getElementById("file").addEventListener("click", checkFileUploaded);

document.getElementById("uploadCSVwithDate").addEventListener("click", uploadCSVwithDate)

document.getElementById("finalise_report_button").addEventListener("click", submit)

document.getElementById("dateForData").addEventListener("click", checkDateFormat)
document.getElementById("dateForData").addEventListener("change", checkDateFormat)
document.getElementById("dateForData").addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        event.preventDefault()
        checkDateFormat()
    }
})

window.onload = function() {
    fetchTitle()
    fetchCSVs()
}

async function fetchTitle() {
    let response = await axios.get("/institutionActive")
    document.getElementById("dashboard_editing_title").innerText += " " + response.data.institution_name
}

async function fetchCSVs() {
    let response = await axios.get("/csvsOf")
    let sortedCSVdata = response.data.data.sort()
    let item;
    for (item of response.data.data) {
        createCSVRow(item)
    }
}

function createCSVRow(item) {
    let tableElement = document.getElementById("csv_table")
    let newTableRow = document.createElement("tr")
    newTableRow.innerHTML = "<td id='" + item + "-title'><a class='no-underline clickableText' href=''>" + item + "</a></td>" +
        "<td><button class='csv-remove-button clickable' id='" + item + "-remove'>Remove this data</button></td>"

    tableElement.appendChild(newTableRow)

    document.getElementById(item + "-remove").addEventListener("click", function(){
        removeCSV(item)
    })

    document.getElementById(item + "-title").addEventListener("click", function(){
        fetchCSV(item)
    })
}

async function removeCSV(item) {
    await axios.get("/deleteCSV/" + item)
    location.reload()
}

async function fetchCSV(item) {
    window.open("/getCSV/" + item)
}

async function uploadCSVwithDate() {

    const csv = document.getElementById("file").files[0];
    const date = document.getElementById("dateForData").value;

    if (!checkDateFormat()) {
        window.alert("Please provide a valid date for the data")
        document.getElementById("dateForData").value = ""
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
    console.log(response.data)
    location.reload()
}

function checkFileUploaded() {
    console.log("Checking if file uploaded")
    const csv = document.getElementById("file").files[0];
    if (csv != null) {
        console.log("File uploaded")
        document.getElementById("upload_button").style.borderColor = "var(--green)"
    }
}

function checkDateFormat() {
    let date = document.getElementById("dateForData").value
    const pattern = /\d{4}-\d{2}/
    if (pattern.test(date)) {
        let month = parseInt(date.split("-")[1])
        if (month >= 0 && month <= 12) {
            document.getElementById("dateForData").style.borderColor = "green"
            return true
        }
    }

    // Otherwise, keep the red border
    document.getElementById("dateForData").style.borderColor = "red"
    return false

}

async function submit() {
    let response = await axios.get("/refreshReport")
    console.log(response.data)
    location.reload()
}

async function goToDashboard() {
    let response = await axios.get("/institutionActive")
    window.location = "/r/" + response.data.institution_name
}
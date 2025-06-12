// Binding event listeners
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



// Initial code, executed when page is loaded

window.onload = function() {
    fetchTitle()
    fetchCSVs()
}



// Server communication code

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

async function submit() {
    openLoadingPopup()
    let response = await axios.get("/refreshReport")
    closeLoadingPopup()
    openURLpopup(response.data.url)
}

async function goToDashboard() {
    let response = await axios.get("/institutionActive")
    window.location = "/r/" + response.data.institution_name
}



// Input checking code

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



// Popup management code

function openURLpopup(dashboard_url) {
    document.getElementById("main_window").style.filter = "blur(10px)"
    document.getElementById("url_popup").style.display = "block"
    document.getElementById("url_popup_main_window").style.display = "block"

    document.getElementById("dashboard_url").innerHTML = window.location.protocol + "//" + window.location.host + dashboard_url
    document.getElementById("dashboard_url").href = window.location.protocol + "//" + window.location.host + dashboard_url

    // Adding escape keybind to close popup window
    window.onkeydown = function(event) {
        if (event.key === "Escape") {
            closeURLpopup()
        }
    }

    document.getElementById("url_popup_escape").addEventListener("click", closeURLpopup)
}

function closeURLpopup() {
    document.getElementById("main_window").style.filter = "none"
    document.getElementById("url_popup").style.display = "none"
    document.getElementById("url_popup_main_window").style.display = "none"

    window.onkeydown = function(_) {}
    document.getElementById("url_popup_escape").removeEventListener("click", closeURLpopup)
}

function openLoadingPopup() {
    document.getElementById("main_window").style.filter = "blur(10px)"
    document.getElementById("loading_popup").style.display = "block"
    document.getElementById("loading_popup_main_window").style.display = "block"

    window.onkeydown = function(event) {
        if (event.key === "Escape") {
            closeLoadingPopup()
        }
    }

    document.getElementById("loading_popup_escape").addEventListener("click", closeLoadingPopup)
}

function closeLoadingPopup() {
    document.getElementById("main_window").style.filter = "none"
    document.getElementById("loading_popup").style.display = "none"
    document.getElementById("loading_popup_main_window").style.display = "none"

    window.onkeydown = function(_) {}
    document.getElementById("loading_popup_escape").removeEventListener("click", closeLoadingPopup)
}


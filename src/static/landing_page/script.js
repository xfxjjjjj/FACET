document.getElementById("institution_search").addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        event.preventDefault()
        institutionLookup()

    }
})

window.onload = function() {
    fetchAllInstitutions()
}

async function institutionLookup() {
    let institutionName = document.getElementById("institution_search").value
    let response = await axios.get("/findInstitution/" + institutionName)
    if (response.data.success) {
        window.location = "/r/" + institutionName
    } else {
        window.alert("Institution does not exist")
        document.getElementById("institution_search").value = ""
    }
}

async function fetchAllInstitutions() {
    let institutionNames = await axios.get("/allReports")
    console.log(institutionNames)
    let datalist = document.getElementById("availableReports")
    for (let institutionName of institutionNames.data.data) {
        datalist.innerHTML += "<option value = " + institutionName + ">"
    }
}
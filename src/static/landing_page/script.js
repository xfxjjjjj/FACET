document.getElementById("institution_search").addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        event.preventDefault()
        institutionLookup()

    }
})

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
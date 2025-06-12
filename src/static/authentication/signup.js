document.getElementById("login_button").addEventListener("click", sendForm)

document.getElementById("institution_signup_entry").addEventListener("click", checkInstitutionName)
document.getElementById("institution_signup_entry").addEventListener("change", checkInstitutionName)

document.getElementById("password_signup_entry").addEventListener("click", checkPasswordInput)
document.getElementById("password_signup_entry").addEventListener("change", checkPasswordInput)

document.getElementById("")

async function sendForm() {
    // Sends institution name and password to backend

    let institutionName = document.getElementById("institution_signup_entry").value
    let institutionPassword = document.getElementById("password_signup_entry").value

    let toServer = new FormData()
    toServer.append("institution", institutionName)
    toServer.append("password", institutionPassword)
    let response = await axios.post("/createNewDashboard", toServer)

    if (response.data.success === "true") {
        window.location = response.data.redirect
    } else {
        window.alert(response.data.reason)
        document.getElementById("institution_signup_entry").value = ""
        window.location = window.location.protocol + "//" + window.location.host + "/login"
        // TODO : Case of password incorrect
    }
}

function checkInstitutionName() {
    let value = document.getElementById("institution_signup_entry").value

    if (value !== null && value !== undefined && value !== "") {
        document.getElementById("institution_signup_entry").style.borderColor = "green"
    } else {
        document.getElementById("institution_signup_entry").style.borderColor = "red"
    }
}

function checkPasswordInput() {
    let value = document.getElementById("password_signup_entry").value

    if (value !== null && value !== undefined && value !== "") {
        document.getElementById("password_signup_entry").style.borderColor = "green"
    } else {
        document.getElementById("password_signup_entry").style.borderColor = "red"
    }
}
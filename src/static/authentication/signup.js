document.getElementById("login_button").addEventListener("click", sendForm)

window.onload = do {
    registerAsRequired("institution_signup_entry")
    registerAsRequired("password_signup_entry")
}

async function sendForm() {
    // Sends institution name and password to backend

    let institutionName = document.getElementById("institution_signup_entry")
    let institutionPassword = document.getElementById("password_signup_entry")

    let toServer = new FormData()
    toServer.append("institution", institutionName)
    toServer.append("password", institutionPassword)
    let response = await axios.post("/createNewDashboard", toServer)

    // TODO Require pivot on backend for dashboard based system

    console.log(response.data)
}

function checkRequiredTextInput(id) {
    const value = document.getElementById(id).value;
    if (value !== null && value !== undefined && value !== "") {
        document.getElementById(id).style.borderColor = "var(--green)"
    } else {
        document.getElementById(id).style.borderColor = "var(--red)"
    }
}

function registerAsRequired(id) {
    document.getElementById(id).addEventListener("click", () => {
        checkRequiredTextInput(id)
    })

    checkRequiredTextInput(id)
}

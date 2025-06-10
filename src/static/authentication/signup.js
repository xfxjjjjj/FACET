document.getElementById("login_button").addEventListener("click", sendForm)

window.onload = do {
    registerAsRequired("institution_signup_entry")
    registerAsRequired("password_signup_entry")
}

async function sendForm() {
    // Sends institution name and password to backend
    let toData = new FormData()
    toData.append("institution", document.getElementById("institution_signup_entry"))
    toData.append("password", document.getElementById("password_signup_entry"))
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

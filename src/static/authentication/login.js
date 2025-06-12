document.getElementById("username").addEventListener("click", checkUsernameInput)
document.getElementById("username").addEventListener("change", checkUsernameInput)

document.getElementById("password").addEventListener("click", checkPasswordInput)
document.getElementById("password").addEventListener("change", checkPasswordInput)

function checkUsernameInput() {
    let value = document.getElementById("username").value
    if (value !== null && value !== undefined && value !== "") {
        document.getElementById("username").style.borderColor = "green"
    } else {
        document.getElementById("username").style.borderColor = "red"
    }
}

function checkPasswordInput() {
    let value = document.getElementById("password").value
    if (value !== null && value !== undefined && value !== "") {
        document.getElementById("password").style.borderColor = "green"
    } else {
        document.getElementById("password").style.borderColor = "red"
    }
}

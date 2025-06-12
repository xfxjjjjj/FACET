document.getElementById("submit").addEventListener("click", sendUpdatedMarkdown)

async function sendUpdatedMarkdown() {
    openLoadingPopup()
    let toServer = new FormData()
    toServer.append("markdown", document.getElementById("markdown").value)
    let response = await axios.post("/saveMarkdownReport", toServer)

    closeLoadingPopup()

    window.location = window.location.protocol + "//" + window.location.host + response.data.redirect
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
document.getElementById("institution_search").addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        event.preventDefault()
        window.location = "/r/" + document.getElementById("institution_search").value
    }
})
function updateRecipeStatus(id, status) {
    if (!id || !status) {
        alert("Recipe and status are required!");
        return;
    }

    const request = new XMLHttpRequest();
    request.open("PATCH", "/update-recipe-status/" + encodeURIComponent(id), true);
    request.setRequestHeader("Content-Type", "application/json");
    request.onload = function () {
        let response;
        try {
            response = JSON.parse(request.responseText);
        } catch (error) {
            alert("Unable to update status: the server returned an invalid response.");
            return;
        }

        if (request.status >= 200 && request.status < 300) {
            alert("Status updated to " + response.status + "!");
            if (typeof viewRecipes === "function") viewRecipes();
        } else {
            alert("Unable to update status! " + (response.message || "Server error."));
        }
    };
    request.onerror = function () {
        alert("Unable to update status: could not connect to the server.");
    };
    request.send(JSON.stringify({ status }));
}
function openEditRecipe(recipe) {
    document.getElementById("editRecipeId").value = recipe.id;
    document.getElementById("editName").value = recipe.name;
    document.getElementById("editDescription").value = recipe.description;
    document.getElementById("editPrepTime").value = recipe.prepTime;
    document.getElementById("editOwner").value = recipe.owner;

    const container = document.getElementById("editIngredientsContainer");
    container.innerHTML = "";
    (recipe.ingredients && recipe.ingredients.length ? recipe.ingredients : [{}]).forEach(function (ing, i) {
        addEditIngredientField(ing, i > 0);
    });
    if (window.jQuery) window.jQuery("#editRecipeModal").modal("show");
}

function addEditIngredientField(ing, removable) {
    ing = ing || {};
    const row = document.createElement("div");
    row.className = "form-row edit-ingredient-row mb-2";
    row.innerHTML =
        '<div class="col-md-5"><input type="text" class="form-control edit-ing-name" placeholder="Ingredient name"></div>' +
        '<div class="col-md-3"><input type="number" class="form-control edit-ing-quantity" step="any" placeholder="Qty"></div>' +
        '<div class="col-md-3"><input type="text" class="form-control edit-ing-unit" placeholder="Unit"></div>' +
        '<div class="col-md-1">' + (removable
            ? '<button type="button" class="btn btn-sm btn-outline-danger" aria-label="Remove ingredient" onclick="removeEditIngredientField(this)">×</button>'
            : '') + '</div>';
    row.querySelector(".edit-ing-name").value = ing.name || "";
    row.querySelector(".edit-ing-quantity").value = ing.quantity || "";
    row.querySelector(".edit-ing-unit").value = ing.unit || "";
    document.getElementById("editIngredientsContainer").appendChild(row);
}

function removeEditIngredientField(button) {
    const rows = document.querySelectorAll("#editIngredientsContainer .edit-ingredient-row");
    if (rows.length > 1) button.closest(".edit-ingredient-row").remove();
}

function updateRecipe() {
    const id = document.getElementById("editRecipeId").value;
    const jsonData = {
        name: document.getElementById("editName").value.trim(),
        description: document.getElementById("editDescription").value.trim(),
        prepTime: document.getElementById("editPrepTime").value.trim(),
        owner: document.getElementById("editOwner").value.trim()
    };
    const rows = Array.from(document.querySelectorAll("#editIngredientsContainer .edit-ingredient-row"));

    if (!id) { alert("No recipe selected!"); return; }
    if (!jsonData.name || !jsonData.description || !jsonData.prepTime || !jsonData.owner) {
        alert("All fields are required!"); return;
    }
    if (isNaN(jsonData.prepTime) || Number(jsonData.prepTime) <= 0) {
        alert("Preparation time must be a number greater than 0!"); return;
    }
    jsonData.prepTime = Number(jsonData.prepTime);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(jsonData.owner)) {
        alert("Please enter a valid email address for owner!"); return;
    }

    const validUnits = ["g", "kg", "ml", "l", "cup", "tbsp", "tsp", "pcs"];
    const seen = new Set();
    jsonData.ingredients = [];
    for (const row of rows) {
        const name = row.querySelector(".edit-ing-name").value.trim();
        const quantity = row.querySelector(".edit-ing-quantity").value.trim();
        const unit = row.querySelector(".edit-ing-unit").value.trim().toLowerCase();
        if (!name || !quantity || !unit) { alert("All ingredient fields are required!"); return; }
        if (isNaN(quantity) || Number(quantity) <= 0) { alert("Ingredient quantity must be greater than 0!"); return; }
        if (!validUnits.includes(unit)) { alert("Invalid ingredient unit type!"); return; }
        if (seen.has(name.toLowerCase())) { alert("Duplicate ingredients are not allowed!"); return; }
        seen.add(name.toLowerCase());
        jsonData.ingredients.push({ name, quantity: Number(quantity), unit });
    }

    const request = new XMLHttpRequest();
    request.open("PUT", "/update-recipe/" + encodeURIComponent(id), true);
    request.setRequestHeader("Content-Type", "application/json");
    request.onload = function () {
        let response;
        try { response = JSON.parse(request.responseText); }
        catch (e) { alert("Unable to update recipe: the server returned an invalid response."); return; }

        if (request.status >= 200 && request.status < 300) {
            alert("Updated Recipe: " + response.name + "!");
            if (window.jQuery) window.jQuery("#editRecipeModal").modal("hide");
            if (typeof viewRecipes === "function") viewRecipes();
        } else {
            alert("Unable to update recipe! " + (response.message || "Server error."));
        }
    };
    request.onerror = function () { alert("Unable to update recipe: could not connect to the server."); };
    request.send(JSON.stringify(jsonData));
}
function addIngredientField() {
    const container = document.getElementById("ingredientsContainer");
    const row = document.createElement("div");
    row.className = "form-row ingredient-row mb-2";
    row.innerHTML = `
        <div class="col-md-5">
            <input type="text" class="form-control ing-name" placeholder="Ingredient name (e.g., Flour)">
        </div>
        <div class="col-md-3">
            <input type="number" class="form-control ing-quantity" step="any" placeholder="Qty (e.g., 200)">
        </div>
        <div class="col-md-3">
            <input type="text" class="form-control ing-unit" placeholder="Unit (g, ml, cup...)" list="ingredientUnits">
        </div>
        <div class="col-md-1">
            <button type="button" class="btn btn-sm btn-outline-danger" aria-label="Remove ingredient" onclick="removeIngredientField(this)">×</button>
        </div>`;
    container.appendChild(row);
}

function removeIngredientField(button) {
    const rows = document.querySelectorAll("#ingredientsContainer .ingredient-row");
    if (rows.length > 1) {
        button.closest(".ingredient-row").remove();
    }
}

function addRecipe() {
    const jsonData = {
        name: document.getElementById("name").value.trim(),
        description: document.getElementById("description").value.trim(),
        prepTime: document.getElementById("prepTime").value.trim(),
        owner: document.getElementById("owner").value.trim()
    };
    const ingredientRows = Array.from(document.querySelectorAll("#ingredientsContainer .ingredient-row"));

    if (!jsonData.name || !jsonData.description || !jsonData.prepTime || !jsonData.owner || ingredientRows.length === 0) {
        alert("All fields are required!");
        return;
    }

    if (isNaN(jsonData.prepTime) || Number(jsonData.prepTime) <= 0) {
        alert("Preparation time must be a number greater than 0!");
        return;
    }
    jsonData.prepTime = Number(jsonData.prepTime);

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(jsonData.owner)) {
        alert("Please enter a valid email address for owner!");
        return;
    }

    const validUnits = ["g", "kg", "ml", "l", "cup", "tbsp", "tsp", "pcs"];
    const seenNames = new Set();
    jsonData.ingredients = [];
    for (const row of ingredientRows) {
        const name = row.querySelector(".ing-name").value.trim();
        const quantity = row.querySelector(".ing-quantity").value.trim();
        const unit = row.querySelector(".ing-unit").value.trim().toLowerCase();

        if (!name || !quantity || !unit) {
            alert("All ingredient fields are required!");
            return;
        }
        if (isNaN(quantity) || Number(quantity) <= 0) {
            alert("Ingredient quantity must be greater than 0!");
            return;
        }
        if (!validUnits.includes(unit)) {
            alert("Invalid ingredient unit type!");
            return;
        }
        const normalizedName = name.toLowerCase();
        if (seenNames.has(normalizedName)) {
            alert("Duplicate ingredients are not allowed!");
            return;
        }
        seenNames.add(normalizedName);
        jsonData.ingredients.push({ name, quantity: Number(quantity), unit });
    }

    const request = new XMLHttpRequest();
    request.open("POST", "/add-recipe", true);
    request.setRequestHeader("Content-Type", "application/json");
    request.onload = function () {
        let response;
        try {
            response = JSON.parse(request.responseText);
        } catch (error) {
            alert("Unable to add recipe: the server returned an invalid response.");
            return;
        }

        if (request.status >= 200 && request.status < 300 && response.message === undefined) {
            alert("Added Recipe: " + jsonData.name + "!");
            document.getElementById("name").value = "";
            document.getElementById("description").value = "";
            document.getElementById("prepTime").value = "";
            document.getElementById("owner").value = "";
            const container = document.getElementById("ingredientsContainer");
            container.querySelectorAll(".ingredient-row:not(:first-child)").forEach(row => row.remove());
            container.querySelectorAll(".ingredient-row input").forEach(input => input.value = "");
            if (window.jQuery) window.jQuery("#recipeModal").modal("hide");
            if (typeof viewRecipes === "function") viewRecipes();
        } else {
            alert("Unable to add recipe! " + (response.message || "Server error."));
        }
    };
    request.onerror = function () {
        alert("Unable to add recipe: could not connect to the server.");
    };
    request.send(JSON.stringify(jsonData));
}

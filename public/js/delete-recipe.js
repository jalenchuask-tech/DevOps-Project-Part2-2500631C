let pendingDeleteId = null;

function showMessage(text, type) {
    const el = document.getElementById('message');
    el.innerHTML = '';
    const div = document.createElement('div');
    div.className = 'alert alert-' + type;
    div.textContent = text;
    el.appendChild(div);
}

async function loadRecipes() {
    const listEl = document.getElementById('recipe-list');
    listEl.innerHTML = '';

    try {
        const response = await fetch('/view-recipes');
        const recipes = await response.json();

        if (!Array.isArray(recipes) || recipes.length === 0) {
            const empty = document.createElement('p');
            empty.textContent = 'No recipes yet.';
            listEl.appendChild(empty);
            return;
        }

        recipes.forEach(function (recipe) {
            const item = document.createElement('div');
            item.className = 'list-group-item d-flex justify-content-between align-items-center';

            const info = document.createElement('div');

            const title = document.createElement('h5');
            title.className = 'mb-1';
            title.textContent = recipe.name;

            const desc = document.createElement('p');
            desc.className = 'mb-1';
            desc.textContent = recipe.description;

            const ingredients = document.createElement('small');
            ingredients.className = 'd-block text-muted';
            ingredients.textContent = 'Ingredients: ' + (recipe.ingredients || []).map(function (i) {
                return i.quantity + ' ' + i.unit + ' ' + i.name;
            }).join(', ');

            const meta = document.createElement('small');
            meta.className = 'd-block text-muted';
            meta.textContent = recipe.prepTime + ' mins | ' + recipe.owner;

            info.appendChild(title);
            info.appendChild(desc);
            info.appendChild(ingredients);
            info.appendChild(meta);

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn btn-danger';
            btn.textContent = 'Delete';
            btn.addEventListener('click', function () {
                pendingDeleteId = recipe.id;
                document.getElementById('deleteName').textContent = recipe.name;
                $('#deleteModal').modal('show');
            });

            item.appendChild(info);
            item.appendChild(btn);
            listEl.appendChild(item);
        });
    } catch (err) {
        showMessage('Failed to load recipes: ' + err.message, 'danger');
    }
}

async function confirmDelete() {
    if (pendingDeleteId === null) return;
    const id = pendingDeleteId;
    pendingDeleteId = null;
    $('#deleteModal').modal('hide');

    try {
        const response = await fetch('/delete-recipe/' + id, { method: 'DELETE' });
        const data = await response.json();
        showMessage(data.message, response.ok ? 'success' : 'danger');
        if (response.ok) loadRecipes();
    } catch (err) {
        showMessage('Delete failed: ' + err.message, 'danger');
    }
}

window.addEventListener('DOMContentLoaded', loadRecipes);
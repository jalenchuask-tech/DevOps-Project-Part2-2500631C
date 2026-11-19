function viewRecipes() {
  const list = document.getElementById("recipeList");
  if (!list) {
    alert("Missing <div id=\"recipeList\"> in index.html");
    return;
  }
  fetch("/view-recipes")
    .then(r => {
      if (!r.ok) throw new Error("Server returned " + r.status);
      return r.json();
    })
    .then(recipes => {
      if (!recipes.length) {
        list.innerHTML = '<p class="text-muted">No recipes yet. Add one!</p>';
        return;
      }
      list.innerHTML = recipes.map(r => `
        <div class="card mb-2"><div class="card-body d-flex justify-content-between">
          <div><strong>${r.name}</strong><br><small>${r.description}</small></div>
          <a class="btn btn-outline-primary align-self-center"
             href="updaterecipe.html?id=${encodeURIComponent(r.id)}">Edit</a>
        </div></div>`).join("");
    })
    .catch(err => {
      list.innerHTML = '<p class="text-danger">Could not load recipes: ' + err.message + '</p>';
    });
}

function toggleRecipes() {
  const list = document.getElementById("recipeList");
  if (!list) {
    alert("Missing <div id=\"recipeList\"> in index.html");
    return;
  }
  if (list.innerHTML.trim() === "") {
    viewRecipes();
  } else {
    list.innerHTML = "";
  }
}
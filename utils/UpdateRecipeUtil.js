const fs = require('fs').promises;
const path = require('path');

const RECIPES_FILE = path.join('utils', 'recipes.json');
const TEMPLATE_FILE = path.join('utils', 'recipes.template.json');
const VALID_UNITS = ['g', 'kg', 'ml', 'l', 'cup', 'tbsp', 'tsp', 'pcs'];

async function updateRecipe(req, res) {
    try {
        const { id } = req.params;
        const { name, description, prepTime, owner, ingredients } = req.body;

        // 1. Load recipes (same fallback as addRecipe)
        let recipes = [];
        try {
            const data = await fs.readFile(RECIPES_FILE, 'utf8');
            recipes = JSON.parse(data);
        } catch (err) {
            if (err.code === 'ENOENT') {
                const templateData = await fs.readFile(TEMPLATE_FILE, 'utf8');
                recipes = JSON.parse(templateData);
            } else {
                throw err;
            }
        }

        // 2. Missing recipe
        const recipe = recipes.find(r => String(r.id) === String(id));
        if (!recipe) {
            return res.status(404).json({ message: 'Recipe not found!' });
        }

        // 3. Required details (strings must be non-empty)
        const isBlank = v => typeof v !== 'string' || v.trim() === '';
        if (isBlank(name) || isBlank(description) || isBlank(owner) ||
            prepTime === undefined || prepTime === null || String(prepTime).trim() === '') {
            return res.status(400).json({ message: 'All recipe details are required!' });
        }

        // 4. Prep time
        if (isNaN(prepTime) || Number(prepTime) <= 0) {
            return res.status(400).json({ message: 'Preparation time must be a number greater than 0!' });
        }

        // 5. Owner email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(owner.trim())) {
            return res.status(400).json({ message: 'Please enter a valid email address for owner!' });
        }

        // 6. Ingredients
        if (!Array.isArray(ingredients) || ingredients.length === 0) {
            return res.status(400).json({ message: 'At least one ingredient is required!' });
        }

        const seen = [];
        const cleanIngredients = [];
        for (const ing of ingredients) {
            if (!ing || isBlank(ing.name)) {
                return res.status(400).json({ message: 'Ingredient name is required!' });
            }
            if (ing.quantity === undefined || ing.quantity === null || String(ing.quantity).trim() === '' ||
                isNaN(ing.quantity) || Number(ing.quantity) <= 0) {
                return res.status(400).json({ message: 'Ingredient quantity must be greater than 0!' });
            }
            if (typeof ing.unit !== 'string' || !VALID_UNITS.includes(ing.unit.toLowerCase())) {
                return res.status(400).json({ message: 'Invalid ingredient unit type!' });
            }
            const normalized = ing.name.trim().toLowerCase();
            if (seen.includes(normalized)) {
                return res.status(400).json({ message: 'Duplicate ingredients are not allowed!' });
            }
            seen.push(normalized);
            cleanIngredients.push({
                name: ing.name.trim(),
                quantity: Number(ing.quantity),
                unit: ing.unit.toLowerCase(),
                mandatory: Boolean(ing.mandatory)
            });
        }

        // 7. Update (id is never changed) and save
        recipe.name = name.trim();
        recipe.description = description.trim();
        recipe.prepTime = Number(prepTime);
        recipe.owner = owner.trim();
        recipe.ingredients = cleanIngredients;
        await fs.writeFile(RECIPES_FILE, JSON.stringify(recipes, null, 2), 'utf8');

        return res.status(200).json(recipe);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
}


module.exports = { updateRecipe };
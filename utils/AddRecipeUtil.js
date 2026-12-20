const { Recipe } = require('../models/Recipe');
const fs = require('fs').promises;
const path = require('path');

const RECIPES_FILE =
    process.env.RECIPES_FILE ||
    path.join('utils', 'recipes.json'); const TEMPLATE_FILE = path.join('utils', 'recipes.template.json');

const VALID_UNITS = ['g', 'kg', 'ml', 'l', 'cup', 'tbsp', 'tsp', 'pcs'];

async function addRecipe(req, res) {
    try {
        const { name, description, prepTime, owner, ingredients } = req.body;

        // 1. Validate required recipe details
        if (!name || !description || prepTime === undefined || !owner) {
            return res.status(400).json({ message: 'All recipe details are required!' });
        }

        // 2. Validate prepTime is a positive number
        if (isNaN(prepTime) || Number(prepTime) <= 0) {
            return res.status(400).json({ message: 'Preparation time must be a number greater than 0!' });
        }

        // 3. Validate email format for owner
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(owner)) {
            return res.status(400).json({ message: 'Please enter a valid email address for owner!' });
        }

        // 4. Validate that at least one ingredient is provided
        if (!Array.isArray(ingredients) || ingredients.length === 0) {
            return res.status(400).json({ message: 'At least one ingredient is required!' });
        }

        // 5. Validate each ingredient (name, quantity, unit, and duplicates)
        const seenIngredients = [];
        for (let i = 0; i < ingredients.length; i++) {
            const ing = ingredients[i];

            if (!ing.name || ing.name.trim() === '') {
                return res.status(400).json({ message: 'Ingredient name is required!' });
            }

            if (isNaN(ing.quantity) || Number(ing.quantity) <= 0) {
                return res.status(400).json({ message: 'Ingredient quantity must be greater than 0!' });
            }

            if (!ing.unit || !VALID_UNITS.includes(ing.unit.toLowerCase())) {
                return res.status(400).json({ message: 'Invalid ingredient unit type!' });
            }

            const normalizedName = ing.name.trim().toLowerCase();
            if (seenIngredients.includes(normalizedName)) {
                return res.status(400).json({ message: 'Duplicate ingredients are not allowed!' });
            }
            seenIngredients.push(normalizedName);

            // Normalize ingredient object before saving
            ing.name = ing.name.trim();
            ing.quantity = Number(ing.quantity);
            ing.unit = ing.unit.toLowerCase();
            ing.mandatory = Boolean(ing.mandatory);
        }

        const newRecipe = new Recipe(name.trim(), description.trim(), prepTime, owner.trim(), ingredients);

        let recipes = [];
        try {
            // Try reading the existing recipes.json
            const data = await fs.readFile(RECIPES_FILE, 'utf8');
            recipes = JSON.parse(data);
        } catch (err) {
            if (err.code === 'ENOENT') {
                // If recipes.json doesn't exist, create it from the template
                const templateData = await fs.readFile(TEMPLATE_FILE, 'utf8');
                recipes = JSON.parse(templateData);
            } else {
                throw err;
            }
        }

        // Add new recipe and save to file
        recipes.push(newRecipe);
        await fs.writeFile(RECIPES_FILE, JSON.stringify(recipes, null, 2), 'utf8');

        return res.status(201).json(recipes);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
}

module.exports = { addRecipe };
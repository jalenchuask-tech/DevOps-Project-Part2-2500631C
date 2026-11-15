const fs = require('fs').promises;
const path = require('path');

const RECIPES_FILE = path.join('utils', 'recipes.json');
const TEMPLATE_FILE = path.join('utils', 'recipes.template.json');

const VALID_STATUSES = ['Draft', 'Published', 'Archived'];

async function updateRecipeStatus(req, res) {
    try {
        const { id } = req.params;
        const { status } = req.body;

        // 1. Validate status is provided
        if (typeof status !== 'string' || status.trim() === '') {
            return res.status(400).json({ message: 'Status is required!' });
        }

        // 2. Validate status is one of the allowed values
        const newStatus = status.trim();
        if (!VALID_STATUSES.includes(newStatus)) {
            return res.status(400).json({
                message: `Invalid status! Must be one of: ${VALID_STATUSES.join(', ')}`
            });
        }

        // 3. Load recipes (same fallback as addRecipe)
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

        // 4. Check the recipe exists (String() because ids may be numbers or strings)
        const recipe = recipes.find(r => String(r.id) === String(id));
        if (!recipe) {
            return res.status(404).json({ message: 'Recipe not found!' });
        }

        // 5. Update and save
        recipe.status = newStatus;
        await fs.writeFile(RECIPES_FILE, JSON.stringify(recipes, null, 2), 'utf8');

        return res.status(200).json(recipe);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
}

module.exports = { updateRecipeStatus, VALID_STATUSES };
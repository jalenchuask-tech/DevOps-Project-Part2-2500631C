const fs = require('fs').promises;
const path = require('path');

const RECIPES_FILE = path.join('utils', 'recipes.json');
const TEMPLATE_FILE = path.join('utils', 'recipes.template.json');

async function deleteRecipe(req, res) {
    try {
        const { id } = req.params;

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
        const index = recipes.findIndex(r => String(r.id) === String(id));
        if (index === -1) {
            return res.status(404).json({ message: 'Recipe not found!' });
        }

        // 3. Remove and save
        const [removed] = recipes.splice(index, 1);
        await fs.writeFile(RECIPES_FILE, JSON.stringify(recipes, null, 2), 'utf8');

        return res.status(200).json({ message: 'Recipe deleted successfully!', recipe: removed });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
}

module.exports = { deleteRecipe };
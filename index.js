var express = require('express');
var bodyParser = require("body-parser");
var app = express();
const PORT = process.env.PORT || 5050
var startPage = "index.html";
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static("./public"));

const { addRecipe } = require('./utils/AddRecipeUtil');
app.post('/add-recipe', addRecipe);

const { updateRecipe } = require('./utils/UpdateRecipeUtil');
app.put('/update-recipe/:id', updateRecipe);

const { deleteRecipe } = require('./utils/DeleteRecipeUtil');
app.delete('/delete-recipe/:id', deleteRecipe);

app.get('/', (req, res) => {
    res.sendFile(__dirname + "/public/" + startPage);
})
const fs = require('fs').promises;
const path = require('path');

app.get('/view-recipes', async (req, res) => {
    try {
        let data;
        try {
            data = await fs.readFile(path.join('utils', 'recipes.json'), 'utf8');
        } catch (e) {
            if (e.code !== 'ENOENT') throw e;
            data = await fs.readFile(path.join('utils', 'recipes.template.json'), 'utf8');
        }
        res.json(JSON.parse(data));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

server = app.listen(PORT, function () {
    const address = server.address();
    const baseUrl = `http://${address.address == "::" ? 'localhost' :
        address.address}:${address.port}`;
    console.log(`Demo project at: ${baseUrl}`);
});
module.exports = { app, server }
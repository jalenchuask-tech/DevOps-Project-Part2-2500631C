const fs = require('fs');
const path = require('path');

const testDir = path.join(
    process.cwd(),
    '.test-data'
);

fs.mkdirSync(testDir, {
    recursive: true
});

process.env.RECIPES_FILE = path.join(
    testDir,
    'e2e-recipes.json'
);

fs.writeFileSync(
    process.env.RECIPES_FILE,
    '[]'
);

const { app } = require('../index');

app.listen(5050, () => {
    console.log(
        'Recipe test server running on port 5050'
    );
});
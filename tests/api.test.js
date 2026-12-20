const request = require('supertest');
const fs = require('fs');
const os = require('os');
const path = require('path');

// Create an isolated directory for API test data.
const testDir = fs.mkdtempSync(
    path.join(os.tmpdir(), 'recipe-api-')
);

process.env.RECIPES_FILE = path.join(
    testDir,
    'recipes.json'
);

const { app } = require('../index');

function validRecipe() {
    return {
        name: 'Pancakes',
        description: 'Fluffy breakfast pancakes',
        prepTime: 20,
        owner: 'chef@example.com',
        ingredients: [
            {
                name: 'Flour',
                quantity: 200,
                unit: 'g',
                mandatory: true
            }
        ]
    };
}

beforeEach(() => {
    fs.writeFileSync(
        process.env.RECIPES_FILE,
        '[]'
    );
});

afterAll(() => {
    fs.rmSync(testDir, {
        recursive: true,
        force: true
    });

    delete process.env.RECIPES_FILE;
});

describe('Add Recipe API Tests', () => {
    it('should create a recipe', async () => {
        const res = await request(app)
            .post('/add-recipe')
            .send(validRecipe());

        expect(res.status).toBe(201);
        expect(res.body).toHaveLength(1);
        expect(res.body[0].name).toBe('Pancakes');
        expect(res.body[0].id).toBeDefined();
    });

    it('should save the recipe so it can be viewed', async () => {
        const created = await request(app)
            .post('/add-recipe')
            .send(validRecipe());

        expect(created.status).toBe(201);

        const list = await request(app)
            .get('/view-recipes');

        expect(list.status).toBe(200);

        expect(list.body).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    name: 'Pancakes'
                })
            ])
        );
    });

    it('should reject missing recipe details', async () => {
        const res = await request(app)
            .post('/add-recipe')
            .send({
                ...validRecipe(),
                name: ''
            });

        expect(res.status).toBe(400);

        expect(res.body.message).toBe(
            'All recipe details are required!'
        );
    });

    it('should reject an invalid email', async () => {
        const res = await request(app)
            .post('/add-recipe')
            .send({
                ...validRecipe(),
                owner: 'invalid-email'
            });

        expect(res.status).toBe(400);
    });

    it('should reject invalid preparation time', async () => {
        const res = await request(app)
            .post('/add-recipe')
            .send({
                ...validRecipe(),
                prepTime: 0
            });

        expect(res.status).toBe(400);
    });

    it('should reject missing ingredients', async () => {
        const res = await request(app)
            .post('/add-recipe')
            .send({
                ...validRecipe(),
                ingredients: []
            });

        expect(res.status).toBe(400);

        expect(res.body.message).toBe(
            'At least one ingredient is required!'
        );
    });

    it('should not save an invalid recipe', async () => {
        const res = await request(app)
            .post('/add-recipe')
            .send({
                ...validRecipe(),
                prepTime: -1
            });

        expect(res.status).toBe(400);

        const list = await request(app)
            .get('/view-recipes');

        expect(list.body).toEqual([]);
    });
});
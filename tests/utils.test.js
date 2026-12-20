const fs = require('fs').promises;
const { addRecipe } = require('../utils/AddRecipeUtil');

jest.mock('fs', () => ({
    promises: {
        readFile: jest.fn(),
        writeFile: jest.fn()
    }
}));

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

function mockResponse() {
    return {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
    };
}

describe('Add Recipe Unit Tests', () => {
    beforeEach(() => {
        jest.resetAllMocks();

        fs.readFile.mockResolvedValue('[]');
        fs.writeFile.mockResolvedValue();
    });

    it('should add a valid recipe', async () => {
        const req = { body: validRecipe() };
        const res = mockResponse();

        await addRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(201);

        const response = res.json.mock.calls[0][0];

        expect(response).toHaveLength(1);
        expect(response[0].name).toBe('Pancakes');
        expect(response[0].id).toBeDefined();

        expect(fs.writeFile).toHaveBeenCalledTimes(1);

        const savedRecipes = JSON.parse(
            fs.writeFile.mock.calls[0][1]
        );

        expect(savedRecipes[0].name).toBe('Pancakes');
    });

    it('should reject missing recipe details', async () => {
        const body = validRecipe();
        body.name = '';

        const res = mockResponse();

        await addRecipe({ body }, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            message: 'All recipe details are required!'
        });
        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    it('should reject zero preparation time', async () => {
        const body = validRecipe();
        body.prepTime = 0;

        const res = mockResponse();

        await addRecipe({ body }, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Preparation time must be a number greater than 0!'
        });
        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    it('should reject an invalid owner email', async () => {
        const body = validRecipe();
        body.owner = 'invalid-email';

        const res = mockResponse();

        await addRecipe({ body }, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Please enter a valid email address for owner!'
        });
        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    it('should reject a recipe without ingredients', async () => {
        const body = validRecipe();
        body.ingredients = [];

        const res = mockResponse();

        await addRecipe({ body }, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            message: 'At least one ingredient is required!'
        });
        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    it('should reject an invalid ingredient quantity', async () => {
        const body = validRecipe();
        body.ingredients[0].quantity = 0;

        const res = mockResponse();

        await addRecipe({ body }, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Ingredient quantity must be greater than 0!'
        });
        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    it('should reject an invalid ingredient unit', async () => {
        const body = validRecipe();
        body.ingredients[0].unit = 'invalid';

        const res = mockResponse();

        await addRecipe({ body }, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Invalid ingredient unit type!'
        });
        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    it('should reject duplicate ingredients', async () => {
        const body = validRecipe();

        body.ingredients.push({
            name: ' flour ',
            quantity: 100,
            unit: 'g'
        });

        const res = mockResponse();

        await addRecipe({ body }, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Duplicate ingredients are not allowed!'
        });
        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    it('should return 500 when saving fails', async () => {
        fs.writeFile.mockRejectedValue(
            new Error('Write failed')
        );

        const res = mockResponse();

        await addRecipe({
            body: validRecipe()
        }, res);

        expect(res.status).toHaveBeenCalledWith(500);
    });

    it('should use the template when the recipe file is missing', async () => {
        const error = new Error('File not found');
        error.code = 'ENOENT';

        fs.readFile
            .mockRejectedValueOnce(error)
            .mockResolvedValueOnce('[]');

        const res = mockResponse();

        await addRecipe({
            body: validRecipe()
        }, res);

        expect(res.status).toHaveBeenCalledWith(201);
        expect(fs.readFile).toHaveBeenCalledTimes(2);
        expect(fs.writeFile).toHaveBeenCalledTimes(1);

        const savedRecipes = JSON.parse(
            fs.writeFile.mock.calls[0][1]
        );

        expect(savedRecipes[0].name).toBe('Pancakes');
    });
});
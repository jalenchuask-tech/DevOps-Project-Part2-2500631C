const fc = require('fast-check');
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
        description: 'Breakfast pancakes',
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

describe('Add Recipe Property Tests', () => {
    beforeEach(() => {
        jest.resetAllMocks();
    });

    it('accepts positive preparation times', async () => {
        await fc.assert(
            fc.asyncProperty(
                fc.integer({ min: 1, max: 1440 }),
                async prepTime => {
                    jest.resetAllMocks();

                    fs.readFile.mockResolvedValue('[]');
                    fs.writeFile.mockResolvedValue();

                    const body = validRecipe();
                    body.prepTime = prepTime;

                    const res = mockResponse();

                    await addRecipe({ body }, res);

                    expect(res.status)
                        .toHaveBeenCalledWith(201);

                    const saved = JSON.parse(
                        fs.writeFile.mock.calls[0][1]
                    );

                    expect(saved[0].prepTime).toBe(prepTime);
                }
            ),
            { numRuns: 100 }
        );
    });

    it('rejects zero and negative preparation times', async () => {
        await fc.assert(
            fc.asyncProperty(
                fc.integer({ min: -10000, max: 0 }),
                async prepTime => {
                    jest.resetAllMocks();

                    const body = validRecipe();
                    body.prepTime = prepTime;

                    const res = mockResponse();

                    await addRecipe({ body }, res);

                    expect(res.status)
                        .toHaveBeenCalledWith(400);

                    expect(fs.writeFile)
                        .not.toHaveBeenCalled();
                }
            ),
            { numRuns: 100 }
        );
    });

    it('rejects zero and negative ingredient quantities', async () => {
        await fc.assert(
            fc.asyncProperty(
                fc.integer({ min: -10000, max: 0 }),
                async quantity => {
                    jest.resetAllMocks();

                    const body = validRecipe();
                    body.ingredients[0].quantity = quantity;

                    const res = mockResponse();

                    await addRecipe({ body }, res);

                    expect(res.status)
                        .toHaveBeenCalledWith(400);

                    expect(fs.writeFile)
                        .not.toHaveBeenCalled();
                }
            ),
            { numRuns: 100 }
        );
    });

    it('rejects duplicate ingredient names regardless of case', async () => {
        await fc.assert(
            fc.asyncProperty(
                fc.constantFrom('Flour', 'flour', 'FLOUR', 'FlOuR'),
                fc.integer({ min: 1, max: 1000 }),
                async (name, quantity) => {
                    jest.resetAllMocks();

                    const body = validRecipe();

                    body.ingredients.push({
                        name: ` ${name} `,
                        quantity,
                        unit: 'g'
                    });

                    const res = mockResponse();

                    await addRecipe({ body }, res);

                    expect(res.status)
                        .toHaveBeenCalledWith(400);

                    expect(res.json).toHaveBeenCalledWith({
                        message: 'Duplicate ingredients are not allowed!'
                    });

                    expect(fs.writeFile)
                        .not.toHaveBeenCalled();
                }
            ),
            { numRuns: 100 }
        );
    });
});
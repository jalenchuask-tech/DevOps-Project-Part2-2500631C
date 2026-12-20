const {
    test,
    expect
} = require('@playwright/test');

const fs = require('fs');
const path = require('path');

const dataFile = path.join(
    process.cwd(),
    '.test-data',
    'e2e-recipes.json'
);

test.beforeEach(() => {
    fs.writeFileSync(dataFile, '[]');
});

async function openAddModal(page) {
    await page.goto('/');

    await page.getByRole('button', {
        name: 'Add Recipe',
        exact: true
    }).click();

    await expect(
        page.locator('#recipeModal')
    ).toBeVisible();
}

async function fillRecipe(page) {
    const modal = page.locator('#recipeModal');

    await modal.locator('#name').fill('Pancakes');

    await modal.locator('#description')
        .fill('Fluffy breakfast pancakes');

    await modal.locator('#prepTime').fill('20');

    await modal.locator('#owner')
        .fill('chef@example.com');

    await modal.locator('.ing-name')
        .first().fill('Flour');

    await modal.locator('.ing-quantity')
        .first().fill('200');

    await modal.locator('.ing-unit')
        .first().fill('g');
}

test('should open the Add Recipe modal', async ({ page }) => {
    await openAddModal(page);

    await expect(
        page.locator('#recipeModalLabel')
    ).toHaveText('Add New Recipe');
});

test('should add a valid recipe', async ({ page }) => {
    await openAddModal(page);
    await fillRecipe(page);

    // Accept the success alert.
    page.once('dialog', async dialog => {
        expect(dialog.message()).toBe(
            'Added Recipe: Pancakes!'
        );

        await dialog.accept();
    });

    await page.locator('#recipeModal')
        .getByRole('button', {
            name: 'Add New Recipe'
        }).click();

    await expect(
        page.locator('#recipeModal')
    ).toBeHidden();

    await expect(
        page.locator('#recipeList')
    ).toContainText('Pancakes');
});

test('should reject empty recipe details', async ({ page }) => {
    await openAddModal(page);

    const dialogPromise =
        page.waitForEvent('dialog');

    const clickPromise = page.locator('#recipeModal')
        .getByRole('button', {
            name: 'Add New Recipe'
        }).click();

    const dialog = await dialogPromise;

    expect(dialog.message()).toBe(
        'All fields are required!'
    );

    await dialog.accept();
    await clickPromise;

    await expect(
        page.locator('#recipeModal')
    ).toBeVisible();
});

test('should reject an invalid ingredient unit', async ({ page }) => {
    await openAddModal(page);
    await fillRecipe(page);

    await page.locator('#recipeModal .ing-unit')
        .first().fill('invalid');

    const dialogPromise =
        page.waitForEvent('dialog');

    const clickPromise = page.locator('#recipeModal')
        .getByRole('button', {
            name: 'Add New Recipe'
        }).click();

    const dialog = await dialogPromise;

    expect(dialog.message()).toBe(
        'Invalid ingredient unit type!'
    );

    await dialog.accept();
    await clickPromise;
});

test('should add another ingredient field', async ({ page }) => {
    await openAddModal(page);

    await page.locator('#recipeModal')
        .getByRole('button', {
            name: '+ Add Another Ingredient'
        }).click();

    await expect(
        page.locator('#ingredientsContainer .ingredient-row')
    ).toHaveCount(2);
});

test('should add a recipe with multiple ingredients', async ({ page }) => {
    await openAddModal(page);
    await fillRecipe(page);

    await page.locator('#recipeModal')
        .getByRole('button', {
            name: '+ Add Another Ingredient'
        }).click();

    const secondRow = page.locator(
        '#ingredientsContainer .ingredient-row'
    ).nth(1);

    await secondRow.locator('.ing-name')
        .fill('Milk');

    await secondRow.locator('.ing-quantity')
        .fill('100');

    await secondRow.locator('.ing-unit')
        .fill('ml');

    page.once('dialog', async dialog => {
        await dialog.accept();
    });

    await page.locator('#recipeModal')
        .getByRole('button', {
            name: 'Add New Recipe'
        }).click();

    await expect(
        page.locator('#recipeModal')
    ).toBeHidden();

    await expect(
        page.locator('#recipeList')
    ).toContainText('Pancakes');

    const saved = JSON.parse(
        fs.readFileSync(dataFile, 'utf8')
    );

    expect(saved[0].ingredients).toHaveLength(2);
    expect(saved[0].ingredients[1].name).toBe('Milk');
});

test('should remove an additional ingredient', async ({ page }) => {
    await openAddModal(page);

    await page.locator('#recipeModal')
        .getByRole('button', {
            name: '+ Add Another Ingredient'
        }).click();

    await page.getByRole('button', {
        name: 'Remove ingredient'
    }).click();

    await expect(
        page.locator('#ingredientsContainer .ingredient-row')
    ).toHaveCount(1);
});
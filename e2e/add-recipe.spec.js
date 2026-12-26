const {
    test,
    expect
} = require('./fixtures');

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
})
test('should reject zero preparation time', async ({ page }) => {
    await openAddModal(page);
    await fillRecipe(page);

    await page.locator('#recipeModal #prepTime').fill('0');

    const dialogPromise = page.waitForEvent('dialog');

    const clickPromise = page.locator('#recipeModal')
        .getByRole('button', { name: 'Add New Recipe' })
        .click();

    const dialog = await dialogPromise;
    const message = dialog.message();

    await dialog.accept();
    await clickPromise;

    expect(message).toBe(
        'Preparation time must be a number greater than 0!'
    );

    await expect(page.locator('#recipeModal')).toBeVisible();
});
test('should reject an invalid owner email', async ({ page }) => {
    await openAddModal(page);
    await fillRecipe(page);

    await page.locator('#recipeModal #owner').fill('invalid-email');

    const dialogPromise = page.waitForEvent('dialog');

    const clickPromise = page.locator('#recipeModal')
        .getByRole('button', { name: 'Add New Recipe' })
        .click();

    const dialog = await dialogPromise;
    const message = dialog.message();

    await dialog.accept();
    await clickPromise;

    expect(message).toBe(
        'Please enter a valid email address for owner!'
    );

    await expect(page.locator('#recipeModal')).toBeVisible();
});
test('should reject missing ingredient details', async ({ page }) => {
    await openAddModal(page);
    await fillRecipe(page);

    await page.locator('#recipeModal .ing-name').first().fill('');

    const dialogPromise = page.waitForEvent('dialog');

    const clickPromise = page.locator('#recipeModal')
        .getByRole('button', { name: 'Add New Recipe' })
        .click();

    const dialog = await dialogPromise;
    const message = dialog.message();

    await dialog.accept();
    await clickPromise;

    expect(message).toBe('All ingredient fields are required!');
});
test('should reject zero ingredient quantity', async ({ page }) => {
    await openAddModal(page);
    await fillRecipe(page);

    await page.locator('#recipeModal .ing-quantity').first().fill('0');

    const dialogPromise = page.waitForEvent('dialog');

    const clickPromise = page.locator('#recipeModal')
        .getByRole('button', { name: 'Add New Recipe' })
        .click();

    const dialog = await dialogPromise;
    const message = dialog.message();

    await dialog.accept();
    await clickPromise;

    expect(message).toBe(
        'Ingredient quantity must be greater than 0!'
    );
});
test('should reject duplicate ingredients', async ({ page }) => {
    await openAddModal(page);
    await fillRecipe(page);

    await page.locator('#recipeModal')
        .getByRole('button', {
            name: '+ Add Another Ingredient'
        }).click();

    const secondRow = page.locator(
        '#ingredientsContainer .ingredient-row'
    ).nth(1);

    await secondRow.locator('.ing-name').fill('flour');
    await secondRow.locator('.ing-quantity').fill('100');
    await secondRow.locator('.ing-unit').fill('g');

    const dialogPromise = page.waitForEvent('dialog');

    const clickPromise = page.locator('#recipeModal')
        .getByRole('button', { name: 'Add New Recipe' })
        .click();

    const dialog = await dialogPromise;
    const message = dialog.message();

    await dialog.accept();
    await clickPromise;

    expect(message).toBe(
        'Duplicate ingredients are not allowed!'
    );
});
test('should display a server error', async ({ page }) => {
    await page.route('**/add-recipe', route => {
        return route.fulfill({
            status: 500,
            contentType: 'application/json',
            body: JSON.stringify({
                message: 'Unable to save recipe'
            })
        });
    });

    await openAddModal(page);
    await fillRecipe(page);

    const dialogPromise = page.waitForEvent('dialog');

    const clickPromise = page.locator('#recipeModal')
        .getByRole('button', { name: 'Add New Recipe' })
        .click();

    const dialog = await dialogPromise;
    const message = dialog.message();

    await dialog.accept();
    await clickPromise;

    expect(message).toBe(
        'Unable to add recipe! Unable to save recipe'
    );

    await expect(page.locator('#recipeModal')).toBeVisible();
});
test('should display a connection error', async ({ page }) => {
    await page.route('**/add-recipe', route => route.abort());

    await openAddModal(page);
    await fillRecipe(page);

    const dialogPromise = page.waitForEvent('dialog');

    const clickPromise = page.locator('#recipeModal')
        .getByRole('button', { name: 'Add New Recipe' })
        .click();

    const dialog = await dialogPromise;
    const message = dialog.message();

    await dialog.accept();
    await clickPromise;

    expect(message).toBe(
        'Unable to add recipe: could not connect to the server.'
    );
});
test('should handle an invalid server response', async ({ page }) => {
    await page.route('**/add-recipe', route => {
        return route.fulfill({
            status: 200,
            contentType: 'text/plain',
            body: 'Invalid JSON'
        });
    });

    await openAddModal(page);
    await fillRecipe(page);

    const dialogPromise = page.waitForEvent('dialog');

    const clickPromise = page.locator('#recipeModal')
        .getByRole('button', { name: 'Add New Recipe' })
        .click();

    const dialog = await dialogPromise;
    const message = dialog.message();

    await dialog.accept();
    await clickPromise;

    expect(message).toBe(
        'Unable to add recipe: the server returned an invalid response.'
    );
});
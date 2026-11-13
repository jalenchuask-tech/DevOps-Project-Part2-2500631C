class Recipe {
    constructor(name, description, prepTime, owner, ingredients) {
        this.name = name;
        this.description = description;
        this.prepTime = Number(prepTime);
        this.owner = owner;
        this.ingredients = ingredients || [];

        const timestamp = new Date().getTime();
        const random = Math.floor(Math.random() * 1000);
        this.id = timestamp + "" + random.toString().padStart(3, '0');
    }
}

module.exports = { Recipe };
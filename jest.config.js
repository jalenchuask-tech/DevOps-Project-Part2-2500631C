module.exports = {
    testEnvironment: 'node',

    testMatch: [
        '**/tests/**/*.test.js'
    ],

    collectCoverageFrom: [
        'utils/AddRecipeUtil.js',
        'models/Recipe.js'
    ],

    coverageDirectory: 'coverage/backend',

    coverageReporters: [
        'text',
        'html',
        'lcov'
    ],

    coverageThreshold: {
        global: {
            branches: 80,
            functions: 80,
            lines: 80,
            statements: 80
        }
    }
};
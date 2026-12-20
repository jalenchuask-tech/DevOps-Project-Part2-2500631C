const {
    defineConfig,
    devices
} = require('@playwright/test');

module.exports = defineConfig({
    testDir: './e2e',

    workers: 1,
    fullyParallel: false,

    forbidOnly: !!process.env.CI,

    reporter: 'html',

    use: {
        baseURL: 'http://localhost:5050',
        headless: true,
        trace: 'on-first-retry'
    },

    projects: [
        {
            name: 'chromium',
            use: {
                ...devices['Desktop Chrome']
            }
        }
    ],

    webServer: {
        command: 'node e2e/test-server.js',
        url: 'http://localhost:5050',
        reuseExistingServer: false
    }
});
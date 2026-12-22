const {
    defineConfig,
    devices
} = require('@playwright/test');

module.exports = defineConfig({
    testDir: './e2e',

    // All tests share the isolated recipe data file.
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
        },
        {
            name: 'firefox',
            use: {
                ...devices['Desktop Firefox']
            }
        },
        {
            name: 'webkit',
            use: {
                ...devices['Desktop Safari']
            }
        }
    ],

    webServer: {
        command: 'node e2e/test-server.js',
        url: 'http://localhost:5050',
        reuseExistingServer: false
    }
});
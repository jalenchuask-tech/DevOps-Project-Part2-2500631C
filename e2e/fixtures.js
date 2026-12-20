const {
    test: base,
    expect
} = require('@playwright/test');

const fs = require('fs/promises');
const path = require('path');

const test = base.extend({
    frontendCoverage: [
        async ({ page, browserName }, use, testInfo) => {
            if (browserName !== 'chromium') {
                await use();
                return;
            }

            await page.coverage.startJSCoverage({
                resetOnNavigation: false
            });

            try {
                await use();
            } finally {
                const coverage =
                    await page.coverage.stopJSCoverage();

                const output = testInfo.outputPath(
                    'v8-coverage.json'
                );

                await fs.mkdir(path.dirname(output), {
                    recursive: true
                });

                await fs.writeFile(
                    output,
                    JSON.stringify(coverage),
                    'utf8'
                );
            }
        },
        { auto: true }
    ]
});

module.exports = { test, expect };
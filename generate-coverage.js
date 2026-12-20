const fs = require('fs/promises');
const path = require('path');

const v8ToIstanbul = require('v8-to-istanbul');

const {
    createCoverageMap
} = require('istanbul-lib-coverage');

const {
    createContext
} = require('istanbul-lib-report');

const reports = require('istanbul-reports');

async function findFiles(dir) {
    const entries = await fs.readdir(dir, {
        withFileTypes: true
    });

    const files = [];

    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);

        if (entry.isDirectory()) {
            files.push(...await findFiles(fullPath));
        } else if (entry.name === 'v8-coverage.json') {
            files.push(fullPath);
        }
    }

    return files;
}

async function generateCoverage() {
    const files = await findFiles(
        path.join(process.cwd(), 'test-results')
    );

    const coverageMap = createCoverageMap({});

    for (const file of files) {
        const entries = JSON.parse(
            await fs.readFile(file, 'utf8')
        );

        for (const entry of entries) {
            if (!entry.url || !entry.source) continue;

            let url;

            try {
                url = new URL(entry.url);
            } catch {
                continue;
            }

            if (url.origin !== 'http://localhost:5050') continue;

            if (url.pathname !== '/js/add-recipe.js') continue;

            const sourcePath = path.join(
                process.cwd(),
                'public',
                'js',
                'add-recipe.js'
            );

            const converter = v8ToIstanbul(
                sourcePath,
                0,
                { source: entry.source }
            );

            await converter.load();

            converter.applyCoverage(entry.functions);

            coverageMap.merge(
                converter.toIstanbul()
            );
        }
    }

    if (coverageMap.files().length === 0) {
        throw new Error(
            'No Add Recipe coverage found. Run the frontend tests first.'
        );
    }

    const context = createContext({
        dir: path.join(
            process.cwd(),
            'coverage',
            'frontend'
        ),
        coverageMap
    });

    reports.create('html').execute(context);
    reports.create('lcov').execute(context);
    reports.create('text').execute(context);
}

generateCoverage().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});
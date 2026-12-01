const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'https://parabank.parasoft.com/parabank/',
    specPattern: 'cypress/e2e/**/*.{js,jsx,ts,tsx,feature}',
    defaultCommandTimeout: 10000,
    retries: { runMode: 1, openMode: 0 },
    pageLoadTimeout: 120000,
    viewportHeight: 1080,
    viewportWidth: 1920,
    reporter: 'cypress-multi-reporters',
    reporterOptions: {
      configFile: 'reporter-config.json',
    },
    env: {
      apiUrl: 'https://parabank.parasoft.com/parabank/services/bank/',
    },

    setupNodeEvents(on, config) {
      // Reset ParaBank's shared demo data once per run, so john (12212)
      // and his accounts start from the same state every time.
      on('before:run', async () => {
        const apiUrl = config.env.apiUrl.replace(/\/$/, '');
        const response = await fetch(`${apiUrl}/initializeDB`, {
          method: 'POST',
        });
        if (!response.ok) {
          throw new Error(`initializeDB failed with status ${response.status}`);
        }
      });
      return config;
    },
  },
});

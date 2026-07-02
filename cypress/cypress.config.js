// cypress configuration file
module.exports = {
  e2e: {
    baseUrl: "http://localhost:3000",
    supportFile: "cypress/support/index.js",
    specPattern: "cypress/integration/**/*.spec.js",
    video: false,
    screenshotsFolder: "cypress/screenshots",
    videosFolder: "cypress/videos",
    // Enable network throttling for loading state tests via plugins
    setupNodeEvents(on, config) {
      // plugins can be added here
      return config;
    }
  }
};

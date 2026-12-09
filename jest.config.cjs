
module.exports = {
  testEnvironment: "jsdom",

  roots: ["<rootDir>/src"],

  testMatch: [
    "**/?(*.)+(spec|test).[jt]s?(x)",
  ],

  transform: {
    "^.+\\.[jt]sx?$": "babel-jest",
  },

  setupFilesAfterEnv: [
    "<rootDir>/src/setupTests.js",
  ],

  clearMocks: true,
};

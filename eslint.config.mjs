import mochaPlugin from 'eslint-plugin-mocha';

export default [
  {
    files: ['cypress/**/*.cy.js'],
    plugins: { mocha: mochaPlugin },
    rules: {
      'mocha/consistent-spacing-between-blocks': 'error',
    },
  },
];

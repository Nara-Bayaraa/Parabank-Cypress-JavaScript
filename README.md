# Parabank Cypress JavaScript Test Suite

[![CI](https://github.com/Nara-Bayaraa/Parabank-Cypress-JavaScript/actions/workflows/ci.yml/badge.svg)](https://github.com/Nara-Bayaraa/Parabank-Cypress-JavaScript/actions/workflows/ci.yml)

Full stack test automation for the [Parabank](https://parabank.parasoft.com/parabank/) demo banking application. Covers both UI end to end flows and REST API endpoints, built with Cypress 14, JavaScript, the Page Object Model, and AJV JSON schema validation.

Live application under test: https://parabank.parasoft.com/parabank/

## Why this project

I built this framework to demonstrate full stack QA automation skills on a real banking application. It validates complete user journeys from registration through fund transfers in the UI, while independently verifying the underlying REST APIs. UI tests also check what the page shows against the API, so a test can't pass by comparing the page with itself. The same banking flows are covered from two angles, mirroring how mature QA teams structure their suites in production.

## Tech stack

| Tool | Version | Purpose |
| --- | --- | --- |
| Cypress | 14.4 | UI and API test framework |
| JavaScript | ES2022 | Programming language |
| Node.js | 20+ | JavaScript runtime (CI uses Node 20) |
| AJV | 8.17 | JSON schema validation |
| Faker.js | 9.8 | Dynamic test data generation |
| cypress-plugin-api | 2.11 | API request UI rendering |
| cypress-wait-until | 3.0 | Advanced async waiting |
| cypress-xpath | 2.0 | XPath selector support |
| Mochawesome | latest | HTML test reporting |

## Skills demonstrated

- End to end UI automation with Cypress
- REST API automation with GET and POST coverage across accounts, customers, transactions, loans and positions
- JSON schema validation using AJV for the positions API
- UI values verified against the REST API
- Page Object Model with 12 page objects
- Custom Cypress commands for reusable flows
- Session caching with `cy.session` for faster test runs
- Dynamic test data generation with Faker.js
- Retry logic for handling username conflicts
- Externalized test data in fixtures
- HTML reporting with Mochawesome

## Test coverage

**UI flows.** User registration, login positive and negative, open checking and savings accounts, fund transfers with balance verification, bill payments, loan applications, transaction search and filtering, contact information updates.

**API flows.** Account CRUD operations, customer data retrieval and updates, deposit and transaction endpoints, loan request API, position trading buy and view, with JSON schema validation on the buy position response.

**Why both UI and API.** UI tests confirm the user can complete a journey. API tests confirm the underlying contract is solid even when the UI changes. Together they catch bugs neither layer alone would find.

## Framework architecture

The framework follows separation of concerns with five core layers.

**Page objects layer.** 12 page objects that encapsulate every UI selector and interaction. Tests never touch raw selectors directly, making them resilient to UI changes.

**Custom commands layer.** Multi step flows like login, registration, and account creation live as reusable Cypress commands, keeping test files focused on assertions.

**Schemas layer.** JSON schemas live in `cypress/fixtures/schemas/`. The buy position response is validated with AJV today. The other schemas are written and will be wired into their API tests next.

**Helpers layer.** Faker.js data generators, formatters, and schema utilities for clean test data management.

**Test specs layer.** Organized by feature area under `cypress/e2e/UI/` and `cypress/e2e/Api/` for clear separation of test types.

## Key design patterns

**Page Object Model.** Each page is a class with locators and actions, keeping test logic separate from UI implementation.

**Custom commands.** Reusable flows like `cy.uiLogin()`, `cy.registerUser()`, and `cy.getAccountBalances()` hide multi step interactions behind a clean API.

**UI checked against the API.** Account details, transactions and the accounts overview are compared with what the ParaBank REST API returns, instead of with values read from the same page.

**Dynamic test data.** Registration uses freshly generated Faker.js data on every run, with retry logic for username conflicts on the shared demo environment.

**Session caching.** `cy.session()` caches login state across tests, cutting suite runtime significantly while still validating fresh authentication where needed.

## Project structure

```
cypress/
├── e2e/
│   ├── Api/
│   │   ├── accounts/
│   │   ├── customers/
│   │   ├── loans/
│   │   ├── positions/
│   │   └── transactions/
│   └── UI/
│       ├── login/
│       ├── register/
│       ├── bill-pay/
│       ├── transfer-funds/
│       ├── open-accounts/
│       ├── request-loan/
│       ├── find-transactions/
│       └── update-info/
├── fixtures/
│   ├── schemas/
│   └── ui-test-data/
├── page-objects/
└── support/
    ├── commands/
    └── helpers/
```

## How to run

**Prerequisites:** Node.js 20 or higher, npm 9 or higher.

Clone the repo:

```bash
git clone https://github.com/Nara-Bayaraa/parabank-cypress-javascript.git
cd parabank-cypress-javascript
```

Install dependencies:

```bash
npm install
```

Open Cypress GUI:

```bash
npm run cy:open
```

Run all tests headless:

```bash
npm run cy:run
```

Run only UI tests:

```bash
npx cypress run --spec "cypress/e2e/UI/**/*.cy.js"
```

Run only API tests:

```bash
npx cypress run --spec "cypress/e2e/Api/**/*.cy.js"
```

Run a specific test file:

```bash
npx cypress run --spec "cypress/e2e/UI/login/login.positive.cy.js"
```

## Reports

Reports are generated automatically after each run using Mochawesome, one HTML and one JSON file per spec.

| Report | Path |
| --- | --- |
| HTML reports | `cypress/results/mochawesome/` |
| Failure screenshots | `cypress/screenshots/` |

Open any `mochawesome_*.html` file in `cypress/results/mochawesome/` to view that spec's report.

## Custom commands reference

| Command | Description |
| --- | --- |
| `cy.uiLogin(username, password)` | Login via UI with session caching (defaults to john/demo) |
| `cy.loginUser(username, password)` | Direct UI login without session cache |
| `cy.logoutUser()` | Click logout |
| `cy.apiLogin(username, password)` | Login via API |
| `cy.registerUser(overrides)` | Register a new user with generated data |
| `cy.registerUserWithRetry(maxRetries)` | Register with retry on username conflict |
| `cy.getAccountBalances()` | Get current and available balance |
| `cy.selectAccountType(accountType)` | Open a new CHECKING or SAVINGS account |
| `cy.getAccountFromApi(accountNumber)` | Get one account from the REST API |
| `cy.getAccountTransactionsFromApi(accountNumber)` | Get an account's transactions from the REST API |
| `cy.getCustomerAccountsFromApi(accountNumber)` | Get all accounts of the customer who owns this account |

## Configuration

The main configuration lives in `cypress.config.js`.

```js
baseUrl: 'https://parabank.parasoft.com/parabank/'
env: { apiUrl: 'https://parabank.parasoft.com/parabank/services/bank/' }
viewportWidth: 1920
viewportHeight: 1080
defaultCommandTimeout: 10000
retries: { runMode: 1, openMode: 0 }
pageLoadTimeout: 120000
```

Before every `cypress run`, a `before:run` hook calls ParaBank's `initializeDB` once, so the demo customer and his accounts start from the same state on every run.

## Test data management

Registration data and bill payment information are generated fresh on every run using Faker.js. This avoids stale state, prevents username conflicts on the shared demo environment, and ensures every test run is independent.

Static test data such as expected error messages and reusable credentials live in `cypress/fixtures/ui-test-data/`. JSON schemas for API contract validation live in `cypress/fixtures/schemas/`.

## Known issues and roadmap

This suite runs against the public ParaBank demo. Other users share and reset that server, so some failures come from the environment, not the tests. These are the open items I'm tracking, highest priority first.

### Environment

- **Shared public server.** Registration sometimes reports "This username already exists" for a new unique username, and Cloudflare shows a bot check after many runs. Next step: run ParaBank locally in Docker and point `baseUrl` and `apiUrl` at it through an environment setting.
- **Loan API returns an internal error (seen 2026-11-30).** The server's loan provider is set to Web Service, and `POST /requestLoan` returns an HTML error page even for valid data. `api-request-loan.cy.js` fails until the server recovers.
- **Loan response keys.** The same test expects exactly 4 response keys. Older runs also returned `message`. Once the endpoint works again, I'll check when `message` appears before choosing between `include.all.keys` and changing the test data.
- **Chrome 158 crashes Cypress 14.4.1** between specs with "* is not a valid URL". `npm run cy:run` and CI use the bundled Electron browser until Cypress is upgraded.
- **CI** runs the full suite against the public server, so a red build can come from the server, not the code.

### Test design

- Customer and account IDs (12212, 12345, 12678, 13344) are hardcoded across specs. Next step: one config source, or create the data in `before()`.
- Two tests depend on another test running first: LOGOUT-002 on LOGOUT-001, and the customer update GET on the POST.
- Only the `position` JSON schema is used in tests. The other schema files are not wired in yet.
- Some negative API tests accept several status codes (`[400, 404, 500]`), and the positions test can pass on an empty array.
- Some selectors are generic (`[type="submit"]`) or XPath. Next step: replace them and drop `cypress-xpath`.
- `api-request-loan.cy.js` builds its URL with a double slash.

### Tooling

- `eslint.config.mjs` uses `eslint-plugin-mocha`, but `eslint` and `eslint-plugin-cypress` are not in devDependencies yet, and there is no `lint` script.
- CI sets `CYPRESS_username` and `CYPRESS_password`, but the code doesn't read them yet. The demo login is in `cypress/support/commands/auth.js`.

## Author

Nara Bayaraa, QA Automation Engineer based in Chicago, IL

- GitHub: https://github.com/Nara-Bayaraa
- LinkedIn: https://linkedin.com/in/Nara-Bayaraa
- Email: narab.qa@gmail.com

## License

This project is for portfolio and educational purposes.

## Note

Parabank is a publicly available demo application by Parasoft. Tests run against the live instance at `parabank.parasoft.com`. Test availability depends on the external server.

---

**Happy Testing! 🚀**

---

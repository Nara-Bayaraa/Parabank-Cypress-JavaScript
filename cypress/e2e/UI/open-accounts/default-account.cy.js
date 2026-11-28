import AccountsOverviewPage from "../../../page-objects/accounts-overview.page";
import { buildExpectedOverviewFromApi } from "../../../support/helpers/data-formatters";

describe("Open New Default Account Functionality", () => {
  let username, password;
  let message;

  before(() => {
    cy.fixture("ui-test-data/messages.json").then((data) => {
      message = data;
    });
    cy.registerUserWithRetry(5);
    cy.get("@registeredUser").then((user) => {
      username = user.username;
      password = user.password;
      cy.logoutUser();
    });
  });

  beforeEach(() => {
    cy.loginUser(username, password);
  });

  it("[DEFAULT-001] Verify user login displays the correct default account information, total value, and disclaimer message", () => {
    AccountsOverviewPage.verifyAccountOverviewPageTitle();
    AccountsOverviewPage.verifyOverviewTableHeadersDisplayed();

    AccountsOverviewPage.getAllAccounts().then((accounts) => {
      cy.getCustomerAccountsFromApi(accounts[0].accountNumber).then((apiAccounts) => {
        const { expectedAccounts, expectedTotal } = buildExpectedOverviewFromApi(apiAccounts);

        AccountsOverviewPage.verifyAccountOverviewDetails(
          expectedAccounts,
          expectedTotal,
          message.ACCOUNT_BALANCE_DISCLAIMER
        );
      });
    });
  });
});

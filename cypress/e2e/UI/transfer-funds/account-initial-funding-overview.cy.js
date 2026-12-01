import AccountsOverviewPage from '../../../page-objects/accounts-overview.page';
import AccountServicesMenuPage from '../../../page-objects/account-services-menu.page';
import AccountDetailsPage from '../../../page-objects/account-details.page';
import {
  buildExpectedAccounts,
  buildExpectedOverviewFromApi,
  parseValue,
} from '../../../support/helpers/data-formatters';

describe('Account Overview & New Account Funding', () => {
  let username, password;
  let message;

  before(() => {
    cy.fixture('ui-test-data/messages.json').then((data) => {
      message = data;
    });
    cy.registerUserWithRetry(5);
    cy.get('@registeredUser').then((user) => {
      username = user.username;
      password = user.password;
      cy.logoutUser();
    });
  });

  beforeEach(() => {
    cy.loginUser(username, password);
  });

  it(' [IN-TRANSFER-001] Verify default account values before opening new account', () => {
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

  it(' [IN-TRANSFER-002] Verify correct balances after opening and funding a checking account', () => {
    AccountsOverviewPage.getAllAccounts().then((accountsBefore) => {
      // Default account before
      const defaultAccountBefore = accountsBefore[0];
      // Parse the initial default balance
      const initialDefaultBalance = parseValue(defaultAccountBefore.balance);

      // Open new checking account
      cy.selectAccountType('CHECKING').then((newCheckingAccountNum) => {
        AccountDetailsPage.verifyAccountNumberUrl(newCheckingAccountNum);
        AccountServicesMenuPage.clickAccountOverviewLink();

        // Capture accounts after opening new checking account
        AccountsOverviewPage.getAllAccounts().then((accountsAfter) => {
          const defaultAccountAfter = AccountsOverviewPage.findAccountByNumber(
            accountsAfter,
            defaultAccountBefore.accountNumber
          );
          const checkingAccount = AccountsOverviewPage.findAccountByNumber(
            accountsAfter,
            newCheckingAccountNum
          );

          // Parse balances after
          const finalDefaultBalance = parseValue(defaultAccountAfter.balance);
          const checkingBalance = parseValue(checkingAccount.balance);

          // Calculate funded amount and assert
          const fundedAmount = +(initialDefaultBalance - finalDefaultBalance).toFixed(2);
          expect(checkingBalance).to.eq(fundedAmount);

          //  Build expected accounts using helper
          const expectedAccounts = buildExpectedAccounts([
            {
              accountNumber: defaultAccountAfter,
              balance: finalDefaultBalance,
              availableAmount: finalDefaultBalance,
            },
            {
              accountNumber: checkingAccount,
              balance: checkingBalance,
              availableAmount: checkingBalance,
            },
          ]);

          // Get totals/disclaimer and verify details
          AccountsOverviewPage.getTotalValue().then((expectedTotal) => {
            AccountsOverviewPage.getDisclaimer().then((expectedDisclaimer) => {
              AccountsOverviewPage.verifyAccountOverviewDetails(
                expectedAccounts,
                expectedTotal,
                expectedDisclaimer
              );
            });
          });
        });
      });
    });
  });
});

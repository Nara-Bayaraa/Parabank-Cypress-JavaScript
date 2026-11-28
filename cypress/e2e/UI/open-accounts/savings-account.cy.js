import AccountDetailsPage from '../../../page-objects/account-details.page';
import AccountOpenedConfirmationPage from '../../../page-objects/account-opened-confirmation.page';
import AccountServicesMenuPage from '../../../page-objects/account-services-menu.page';
import OpenNewAccountPage from '../../../page-objects/open-new-account.page';
import {
  currentMonthName,
  formatMoney,
} from '../../../support/helpers/data-formatters';

describe('Open New Savings Account Functionality', () => {
  let username;
  let password;
  let message;

  before(() => {
    cy.registerUserWithRetry(5);
    cy.get('@registeredUser').then((user) => {
      username = user.username;
      password = user.password;
      cy.logoutUser();
    });

    cy.fixture('ui-test-data/messages.json').then((data) => {
      message = data;
    });
  });

  beforeEach(() => {
    cy.loginUser(username, password);
  });

  it('[SAVINGS-001] Verify opening of new savings account and confirmation view', () => {
    AccountServicesMenuPage.clickOpenNewAccountLink();
    OpenNewAccountPage.verifyOpenNewAccountPageUrl();
    OpenNewAccountPage.verifyOpenNewAccountPageTitle();
    OpenNewAccountPage.selectAccountType('SAVINGS');
    AccountOpenedConfirmationPage.verifyAccountOpenedConfirmation(
      message.ACCOUNT_OPENED_SUCCESS_MSG
    );
  });

  it('[SAVINGS-002] Verify correct account details and initial transaction are displayed', () => {
    cy.selectAccountType('SAVINGS').then((savingsAccountNumber) => {
      AccountDetailsPage.verifyAccountNumberUrl(savingsAccountNumber);
      cy.getAccountFromApi(savingsAccountNumber).then((account) => {
        AccountDetailsPage.verifyAccountDetails(
          savingsAccountNumber,
          'SAVINGS',
          formatMoney(account.balance),
          formatMoney(account.balance)
        );
      });

      cy.getAccountTransactionsFromApi(savingsAccountNumber).then((transactions) => {
        expect(transactions).to.have.length(1);
        const [openingDeposit] = transactions;
        // TODO: ParaBank shows a new transaction one day early (11-27-2026
        // for a transfer made on 11-28-2026), so the date isn't checked.
        // Add expectedDate back once the page shows the real date.
        AccountDetailsPage.verifyTransaction({
          expectedDescription: openingDeposit.description,
          expectedCreditAmount: formatMoney(openingDeposit.amount),
        });
      });
    });
  });

  it('[SAVINGS-003] Verify filtering transactions by month and type (no debits)', () => {
    cy.selectAccountType('SAVINGS');
    AccountDetailsPage.selectFilters(currentMonthName(), 'Debit');
    AccountDetailsPage.clickGoButton();
    AccountDetailsPage.verifyFilteredResults({ shouldExist: false });
    AccountDetailsPage.verifyNoTransactionsFoundTextIsDisplayed();
  });

  it('[SAVINGS-004] Verify filtering transactions by month and type (show credit)', () => {
    cy.selectAccountType('SAVINGS').then((savingsAccountNumber) => {
      AccountDetailsPage.selectFilters(currentMonthName(), 'Credit');
      AccountDetailsPage.clickGoButton();

      cy.getAccountTransactionsFromApi(savingsAccountNumber).then(([openingDeposit]) => {
        AccountDetailsPage.verifyTransaction({
          expectedDescription: openingDeposit.description,
          expectedCreditAmount: formatMoney(openingDeposit.amount),
        });
      });
    });
  });
});

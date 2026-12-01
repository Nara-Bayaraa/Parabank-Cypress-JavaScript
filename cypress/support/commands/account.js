import AccountOpenedConfirmationPage from '../../page-objects/account-opened-confirmation.page';
import AccountServicesMenuPage from '../../page-objects/account-services-menu.page';
import OpenNewAccountPage from '../../page-objects/open-new-account.page';
import AccountDetailsPage from '../../page-objects/account-details.page';

Cypress.Commands.add('getAccountBalances', () => {
  let balances = {};
  cy.contains('Balance:')
    .next()
    .invoke('text')
    .then((text) => (balances.balance = text.trim()));
  cy.contains('Available:')
    .next()
    .invoke('text')
    .then((text) => (balances.available = text.trim()));
  cy.wrap(balances);
});

Cypress.Commands.add('selectAccountType', (accountType) => {
  AccountServicesMenuPage.clickOpenNewAccountLink();
  OpenNewAccountPage.selectAccountType(accountType);
  AccountOpenedConfirmationPage.clickAccountNumberLink();
  return AccountDetailsPage.getAccountNumber();
});

// cy.request, not cy.api: cy.api swaps the app page for its API view,
// which breaks the UI steps that come after it in the same test.
const apiUrl = () => Cypress.env('apiUrl').replace(/\/$/, '');
const jsonHeaders = { Accept: 'application/json' };

Cypress.Commands.add('getAccountFromApi', (accountNumber) => {
  return cy
    .request({ url: `${apiUrl()}/accounts/${accountNumber}`, headers: jsonHeaders })
    .its('body');
});

Cypress.Commands.add('getAccountTransactionsFromApi', (accountNumber) => {
  return cy
    .request({
      url: `${apiUrl()}/accounts/${accountNumber}/transactions`,
      headers: jsonHeaders,
    })
    .its('body');
});

Cypress.Commands.add('getCustomerAccountsFromApi', (accountNumber) => {
  return cy.getAccountFromApi(accountNumber).then((account) => {
    return cy
      .request({
        url: `${apiUrl()}/customers/${account.customerId}/accounts`,
        headers: jsonHeaders,
      })
      .its('body');
  });
});

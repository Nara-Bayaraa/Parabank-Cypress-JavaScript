import HomePage from '../../page-objects/home.page';

// UI login with session caching
Cypress.Commands.add('uiLogin', (username = 'john', password = 'demo') => {
  cy.session(
    [username, password],
    () => {
      cy.visit('/index.htm');
      HomePage.typeUserName(username);
      HomePage.typePassword(password);
      HomePage.clickLoginButton();
    },
    {
      validate() {
        cy.request('/overview.htm').its('body').should('include', 'Log Out');
      },
    }
  );
  cy.visit('/overview.htm');
});

Cypress.Commands.add('loginUser', (username, password) => {
  cy.visit('/index.htm');
  HomePage.typeUserName(username);
  HomePage.typePassword(password);
  HomePage.clickLoginButton();
  cy.log(`The logged username is: ${username}`);
});

Cypress.Commands.add('logoutUser', () => {
  cy.contains('Log Out').should('be.visible').click();
});

// API login
Cypress.Commands.add('apiLogin', (username = 'john', password = 'demo') => {
  cy.api({
    method: 'POST',
    url: '/login.htm',
    form: true,
    body: { username, password },
  }).then(({ status }) => {
    expect(status).to.eq(200);
  });
});

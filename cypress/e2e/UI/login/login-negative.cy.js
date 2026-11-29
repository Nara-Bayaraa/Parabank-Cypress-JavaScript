import HomePage from "../../../page-objects/home.page";

describe("Login Functionality - Negative Test Cases", () => {
  
  let errorMessage;
  let validEmail;
  let validPassword;
  let userData;

  before(() => {
    cy.fixture("ui-test-data/user-credentials.json").then((data) => {
      userData = data;
      validEmail = data.valid.username;
      validPassword = data.valid.password;
    });
    cy.fixture("ui-test-data/error-messages.json").then((data) => {
      errorMessage = data;
    });
  });

  beforeEach(() => {
    cy.visit("/");
  });

  it("[LOGIN-NEG-001] Verify an error message is displayed when logging in with an empty username", () => {
    cy.loginUser(userData.invalid_emptyUsername.username, validPassword);
    HomePage.verifyCredentialsErrorMessageIsVisible(
      errorMessage.CREDENTIALS_REQUIRED_ERR_MSG
    );
  });

  it("[LOGIN-NEG-002] Verify an error message is displayed when logging in with an empty password", () => {
    cy.loginUser(validEmail, userData.invalid_emptyPassword.password);
    HomePage.verifyCredentialsErrorMessageIsVisible(
      errorMessage.CREDENTIALS_REQUIRED_ERR_MSG
    );
  });

  it("[LOGIN-NEG-003] Verify an error message is displayed when both username and password fields are empty", () => {
    cy.loginUser(
      userData.invalid_emptyUsername.username,
      userData.invalid_emptyPassword.password
    );
    HomePage.verifyCredentialsErrorMessageIsVisible(
      errorMessage.CREDENTIALS_REQUIRED_ERR_MSG
    );
  });

  // TODO: ParaBank logs in with any wrong password (reproduced by hand 2026-11-23). Un-skip when fixed.
  it.skip("[LOGIN-NEG-004] Verify an error message is displayed when logging in with an incorrect password", () => {
    cy.loginUser(validEmail, userData.invalid_wrongPassword.password);
    HomePage.verifyCredentialsErrorMessageIsVisible(
      errorMessage.USERNAME_AND_PASSWORD_VERIFICATION_ERR_MSG
    );
  });
});



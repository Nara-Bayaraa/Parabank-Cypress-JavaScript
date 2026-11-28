import RegisterPage from "../../page-objects/register.page";
import { generateUserRegistrationData } from "../helpers/generate-data";


Cypress.Commands.add("registerUser", (overrides = {}) => {
    cy.visit("/register.htm");
  const registerData = { ...generateUserRegistrationData(), ...overrides };
  RegisterPage.typeFirstName(registerData.firstName);
  RegisterPage.typeLastName(registerData.lastName);
  RegisterPage.typeAddress(registerData.address);
  RegisterPage.typeCity(registerData.city);
  RegisterPage.typeState(registerData.state);
  RegisterPage.typeZipCode(registerData.zipCode);
  RegisterPage.typePhoneNumber(registerData.phone);
  RegisterPage.typeSSN(registerData.ssn);
  RegisterPage.typeUserName(registerData.username);
  RegisterPage.typePassword(registerData.password);
  RegisterPage.typeConfirmPassword(registerData.confirmPassword);
  RegisterPage.clickRegisterButton();
  cy.wrap(registerData).as("registeredUser");
   
});


// ParaBank sometimes rejects a new, unique username or keeps the form
// open, so any failed attempt is retried with fresh data.
Cypress.Commands.add('registerUserWithRetry', (maxRetries = 5) => {
  let attempt = 1;
  function tryRegister() {
    const userData = generateUserRegistrationData();
    cy.registerUser(userData);

    cy.get('body').then(($body) => {
      const text = $body.text();
      if (text.includes('Your account was created successfully. You are now logged in.')) {
        cy.wrap(userData).as('registeredUser');
        return;
      }
      if (text.includes('Performing security verification')) {
        throw new Error('Cloudflare bot check blocked registration. Wait 20-30 minutes and run again.');
      }
      if (attempt >= maxRetries) {
        throw new Error(`Registration failed after ${maxRetries} attempts.`);
      }
      attempt++;
      cy.log(`Registration failed, retrying. Attempt #${attempt}`);
      tryRegister();
    });
  }
  tryRegister();
});

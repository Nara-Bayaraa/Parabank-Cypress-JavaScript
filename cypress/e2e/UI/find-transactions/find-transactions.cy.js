import TransferFundsPage from "../../../page-objects/transfer-funds.page";
import AccountServicesMenuPage from "../../../page-objects/account-services-menu.page";
import FindTransactionsPage from "../../../page-objects/find-transactions.page";

describe("Find Transactions Functionality", () => {
  let amount;
  let rows = "2";
  let accountNumber;

  beforeEach(() => {
  cy.uiLogin();
      // A new amount each run, so the search finds only the 2 rows of this transfer.
      amount = (Math.random() * 98 + 1).toFixed(2);
      AccountServicesMenuPage.clickTransferFundsLink();
      TransferFundsPage.transferFunds({ amount, fromIndex: 0, toIndex: 0 }).then(
        ({ fromAccount }) => {
          accountNumber = fromAccount;
        }
      );
      TransferFundsPage.confirmationMessageTitle.should("be.visible");
    
  });

  it("[TRANSACTIONS-001] Verify that searching by amount displays specified amount", () => {
    AccountServicesMenuPage.clickFindTransactionsLink();
    FindTransactionsPage.verifyFindTransactionTitleIsVisible();
    FindTransactionsPage.selectAccount(accountNumber);
    FindTransactionsPage.enterAmount(amount);
    FindTransactionsPage.clickFindTransactionByAmountButton();
    FindTransactionsPage.verifyTranscactionRows(rows);

    FindTransactionsPage.verifyDebitAmountForDescription(
      "Funds Transfer Sent",
      amount
    );
    FindTransactionsPage.verifyCreditAmountForDescription(
      "Funds Transfer Received",
      amount
    );
  });
});

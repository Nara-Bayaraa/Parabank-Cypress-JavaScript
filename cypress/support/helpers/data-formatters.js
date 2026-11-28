

// Formats an account object into  expected shape
export function buildExpectedAccount(account, balance, availableAmount) {
  return {
    accountNumber: account.accountNumber,
    balance: `$${balance.toFixed(2)}`,
    availableAmount: `$${availableAmount.toFixed(2)}`,
  };
}
// Builds an array of expected account objects from a list
export function buildExpectedAccounts(accountList) {
  return accountList.map(({ accountNumber, balance, availableAmount }) =>
    buildExpectedAccount(accountNumber, balance, availableAmount)
  );
}

//string-to-number formatter
export function parseValue(valueStr) {
  return parseFloat(valueStr.replace(/[^0-9.-]+/g, ""));
}

// A new account only has transactions from the current month.
export function currentMonthName() {
  return new Date().toLocaleString("en-US", { month: "long" });
}

export function formatMoney(amount) {
  return `$${amount.toFixed(2)}`;
}

// The page shows a new transaction under today's local date. The API
// timestamp for the same transaction can read as the day before.
export function formatTodayDate() {
  const date = new Date();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${mm}-${dd}-${date.getFullYear()}`;
}

// A new account has no holds, so available amount equals balance.
export function buildExpectedOverviewFromApi(apiAccounts) {
  const expectedAccounts = apiAccounts.map((account) => ({
    accountNumber: String(account.id),
    balance: formatMoney(account.balance),
    availableAmount: formatMoney(account.balance),
  }));
  const total = apiAccounts.reduce((sum, account) => sum + account.balance, 0);
  return { expectedAccounts, expectedTotal: formatMoney(total) };
}

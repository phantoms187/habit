export const GOOGLE_CALENDAR_SYNC_INTERVAL_MS = 5 * 60 * 1000;

export const hasAssociatedGoogleAccount = (user) => {
  const accounts = user?.externalAccounts;
  if (!Array.isArray(accounts)) {
    return false;
  }

  return accounts.some((account) =>
    String(account?.provider || "")
      .toLowerCase()
      .includes("google")
  );
};

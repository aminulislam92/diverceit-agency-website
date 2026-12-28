/** The date in Dhaka, `plus` days from today, as YYYY-MM-DD. */
export const dhakaDay = (plus = 0) =>
  new Date(Date.now() + plus * 86400_000).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });

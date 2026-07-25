const NPR_FORMATTER = new Intl.NumberFormat("en-US");

export function formatNPR(amount: number) {
  return `Rs. ${NPR_FORMATTER.format(amount)}`;
}

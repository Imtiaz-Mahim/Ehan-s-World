export const paymentService = {
  validateTransactionId(method: string, txId: string): string | null {
    if (!txId || txId.trim().length < 6) {
      return "Transaction Transaction ID is too short. Please supply a valid 8-10 digit receipt number.";
    }

    const cleaned = txId.toUpperCase().trim();
    if (method === "bKash" && !cleaned.startsWith("BKASH-TXN-")) {
      return "bKash Receipts must begin with 'BKASH-TXN-' prefix.";
    }
    if (method === "Nagad" && !cleaned.startsWith("NAGAD-TXN-")) {
      return "Nagad Receipts must begin with 'NAGAD-TXN-' prefix.";
    }
    if (method === "Rocket" && !cleaned.startsWith("ROCKET-TXN-")) {
      return "Rocket Receipts must begin with 'ROCKET-TXN-' prefix.";
    }

    return null;
  },

  generateMockTxId(method: string): string {
    const hex = Math.random().toString(16).substring(3, 11).toUpperCase();
    if (method === "bKash") return `BKASH-TXN-${hex}`;
    if (method === "Nagad") return `NAGAD-TXN-${hex}`;
    if (method === "Rocket") return `ROCKET-TXN-${hex}`;
    return `COD-FEE-${hex}`;
  },
};

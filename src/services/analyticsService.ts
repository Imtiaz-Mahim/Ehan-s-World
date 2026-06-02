export const analyticsService = {
  recordUserAction(userId: string | null, action: string, data: any) {
    console.log(`[ANALYTICS LOG] User ${userId || "Anonymous"} performed ${action}:`, data);
  },

  calculateLoyaltyPoints(subtotal: number): number {
    // Earn 1 point for every 10 tk spent
    return Math.floor(subtotal / 10);
  },
};

export const config = {
  baseURL: process.env.BASE_URL || "https://igorg74411.wildapricot.org",
  credentials: {
    email: process.env.TEST_EMAIL || "",
    password: process.env.TEST_PASSWORD || "",
  },
  timeouts: {
    default: 30000,
    navigation: 30000,
    action: 15000,
  },
};

export function requireCredentials(): void {
  if (!config.credentials.email || !config.credentials.password) {
    throw new Error(
      "Missing TEST_EMAIL/TEST_PASSWORD. Set them in your environment or in a .env file."
    );
  }
}

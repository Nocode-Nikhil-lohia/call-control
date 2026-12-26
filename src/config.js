const path = require("path");

// Load local secrets from .env when present (never commit .env)
try {
  process.loadEnvFile(path.join(__dirname, "..", ".env"));
} catch (err) {
  if (err.code !== "ENOENT") {
    console.warn("Could not load .env file:", err.message);
  }
}

module.exports = {
  apiKey: process.env.VAPI_API_KEY || "",
  phoneNumberId: process.env.VAPI_PHONE_NUMBER_ID || "",
  assistantId: process.env.VAPI_ASSISTANT_ID || "",
  assistantName: process.env.VAPI_ASSISTANT_NAME || "Angelina",
  transferNumber: process.env.TRANSFER_NUMBER || "",
  apiBaseUrl: process.env.VAPI_API_BASE_URL || "https://api.vapi.ai",
};

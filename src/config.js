const path = require("path");

// Load local secrets from .env when present (never commit .env)
try {
  process.loadEnvFile(path.join(__dirname, "..", ".env"));
} catch (err) {
  if (err.code !== "ENOENT") {
    console.warn("Could not load .env file:", err.message);
  }
}

function cleanEnv(value, fallback = "") {
  const trimmed = String(value || "").trim();
  if (!trimmed || /^your[_-]/i.test(trimmed)) return fallback;
  return trimmed;
}

const transferNumber = cleanEnv(process.env.TRANSFER_NUMBER);

module.exports = {
  apiKey: cleanEnv(process.env.VAPI_API_KEY),
  phoneNumberId: cleanEnv(process.env.VAPI_PHONE_NUMBER_ID),
  assistantId: cleanEnv(process.env.VAPI_ASSISTANT_ID),
  assistantName: cleanEnv(process.env.VAPI_ASSISTANT_NAME) || "Angelina",
  // The example value in .env.example is not a real transfer destination.
  transferNumber: transferNumber === "+910000000000" ? "" : transferNumber,
  apiBaseUrl: cleanEnv(process.env.VAPI_API_BASE_URL) || "https://api.vapi.ai",
};

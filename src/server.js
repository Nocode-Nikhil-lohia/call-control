const express = require("express");
const cors = require("cors");
const path = require("path");
const axios = require("axios");
const providerStore = require("./providerStore");
const crmStore = require("./crmStore");
const hubspot = require("./hubspot");

const app = express();

// Configure CORS to allow requests from React dev server
app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:8080"],
  credentials: true
}));

app.use(express.json({ limit: "1mb" }));

// Serve React build files in production, public folder in development
const isProduction = process.env.NODE_ENV === 'production';
const staticPath = isProduction
  ? path.join(__dirname, "../client/build")
  : path.join(__dirname, "../public");

app.use("/site", express.static(path.join(__dirname, "../docs")));

app.use(express.static(staticPath));

function apiBase(provider) {
  return String(provider.apiBaseUrl || "").replace(/\/+$/, "");
}

function authHeaders(provider) {
  return {
    Authorization: `Bearer ${provider.apiKey}`,
    "Content-Type": "application/json",
  };
}

function providerErrorMessage(error) {
  const data = error.response?.data;
  if (typeof data === "string" && data.trim()) return data.trim();
  if (data && typeof data === "object") {
    const message = data.message ?? data.error ?? data.errorMessage;
    if (Array.isArray(message)) return message.map(String).join(" ");
    if (message && typeof message === "object") return message.message || JSON.stringify(message);
    if (typeof message === "string" && message.trim()) return message;
    if (typeof data.error === "string" && data.error.trim()) return data.error.trim();
  }
  return error.message || "Provider request failed.";
}

async function fetchCallRecord(callId, provider) {
  const response = await axios.get(`${apiBase(provider)}/call/${encodeURIComponent(callId)}`, {
    headers: { Authorization: `Bearer ${provider.apiKey}` },
    timeout: 20000,
  });
  return response.data;
}

function summarizeCall(call) {
  if (!call) return null;

  const artifact = call.artifact || {};
  const rawMessages = artifact.messages || call.messages || [];
  const messages = rawMessages
    .filter((item) => item && typeof item === "object")
    .map((item) => {
      const rawRole = item.role || item.message?.role;
      let role = rawRole;
      if (rawRole === "bot" || rawRole === "assistant" || rawRole === "AI") role = "assistant";
      else if (rawRole === "user" || rawRole === "customer" || rawRole === "User") role = "user";
      const content = typeof item.message === "string"
        ? item.message
        : typeof item.content === "string"
          ? item.content
          : item.message?.content || "";
      return {
        role,
        content,
        time: item.time || item.timestamp || null,
        secondsFromStart: typeof item.secondsFromStart === "number" ? item.secondsFromStart : null,
      };
    })
    .filter((item) => (item.role === "assistant" || item.role === "user") && item.content.trim());

  const transcript =
    artifact.transcript ||
    call.transcript ||
    messages.map((item) => `${item.role === "assistant" ? "AI" : "User"}: ${item.content}`).join("\n");

  let durationSeconds = typeof call.durationSeconds === "number" ? call.durationSeconds : null;
  if ((durationSeconds === null || durationSeconds === undefined) && call.startedAt && call.endedAt) {
    durationSeconds = Math.max(0, Math.round((new Date(call.endedAt) - new Date(call.startedAt)) / 1000));
  }

  const recordingUrl =
    artifact.recordingUrl ||
    call.recordingUrl ||
    artifact.recording?.mono?.combinedUrl ||
    null;
  const stereoRecordingUrl =
    artifact.stereoRecordingUrl ||
    call.stereoRecordingUrl ||
    artifact.recording?.stereoUrl ||
    null;

  return {
    id: call.id,
    status: call.status || null,
    endedReason: call.endedReason || null,
    createdAt: call.createdAt || null,
    startedAt: call.startedAt || null,
    endedAt: call.endedAt || null,
    durationSeconds,
    cost: typeof call.cost === "number" ? call.cost : null,
    customer: call.customer || null,
    assistantId: call.assistantId || null,
    phoneNumberId: call.phoneNumberId || null,
    transcript,
    messages,
    recordingUrl,
    stereoRecordingUrl,
    analysis: call.analysis || null,
    monitor: call.monitor || null,
    phoneCallProviderDetails: call.phoneCallProviderDetails || null,
    transfers: artifact.transfers || null,
  };
}

// Poll the provider until the outbound call is answered and has monitor URLs.
async function pollCallStatus(callId, provider) {
  const maxRetries = 30;
  const delay = 2000;

  for (let i = 0; i < maxRetries; i++) {
    try {
      const callData = await fetchCallRecord(callId, provider);
      console.log(`Polling attempt ${i + 1}: Status - ${callData.status}`);

      if (
        callData.status === "in-progress" &&
        callData.monitor &&
        (callData.monitor.listenUrl || callData.monitor.controlUrl)
      ) {
        console.log("Listen URL available:", callData.monitor.listenUrl);
        return callData;
      }

      if (callData.status === "ended") {
        const reason = callData.endedReason || "unknown";
        const reasons = {
          "customer-busy": "The recipient's phone is busy.",
          "no-answer": "The call was not answered.",
          "customer-did-not-answer": "The call was not answered.",
          "customer-ended-call": "The call ended before connecting.",
          "call.start.error-vapi-number-international": "This number does not support international calls.",
          "assistant-error": "The assistant encountered an error before the call could start.",
          "phone-call-provider-closed": "The phone provider closed the call before it connected."
        };
        const endedError = new Error(reasons[reason] || `Call ended before connecting (${reason}).`);
        endedError.isCallEnded = true;
        throw endedError;
      }

      await new Promise((resolve) => setTimeout(resolve, delay));
    } catch (error) {
      if (error.isCallEnded) throw error;
      console.error("Error polling call status:", error.response?.data || error.message);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw new Error("Call did not connect in time. Please try again.");
}

async function initiateCall(phoneNumber, customerName, provider) {
  try {
    const payload = {
      phoneNumberId: provider.phoneNumberId,
      customer: {
        number: phoneNumber,
        name: customerName || "Unknown",
      },
      assistantId: provider.assistantId,
    };

    console.log("Payload being sent to provider:", JSON.stringify(payload, null, 2));

    const response = await axios.post(`${apiBase(provider)}/call`, payload, {
      headers: authHeaders(provider),
      timeout: 30000,
    });

    const callId = response.data.id;
    console.log("Call initiated. Call ID:", callId);

    let callData;
    try {
      callData = await pollCallStatus(callId, provider);
    } catch (error) {
      error.callId = callId;
      throw error;
    }

    return {
      callId,
      status: callData.status,
      listenUrl: callData.monitor?.listenUrl || response.data.monitor?.listenUrl || null,
      controlUrl: callData.monitor?.controlUrl || response.data.monitor?.controlUrl || null,
      assistantId: callData.assistantId || provider.assistantId,
    };
  } catch (error) {
    console.error("Error initiating call:", error.response?.data || error.message);
    throw error;
  }
}

async function controlCall(controlUrl, payload) {
  try {
    const response = await axios.post(controlUrl, payload, {
      headers: { "Content-Type": "application/json" },
      timeout: 15000,
    });
    console.log("Control command accepted:", payload.type, response.data);
    if (response.data && response.data.error) {
      throw new Error(response.data.error);
    }
  } catch (error) {
    console.error("Error controlling call:", error.response?.data || error.message);
    throw error;
  }
}

// Provider settings routes
app.get("/api/health", (req, res) => {
  res.json({ ok: true, uptime: Math.round(process.uptime()) });
});

app.get("/api/providers", (req, res) => {
  res.json(providerStore.publicState());
});

app.put("/api/providers/active", (req, res) => {
  try {
    const state = providerStore.setActiveProvider(req.body.providerId);
    res.json(state);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/api/providers/:id", (req, res) => {
  try {
    const state = providerStore.updateProvider(req.params.id, req.body);
    res.json(state);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// API Routes
app.post("/initiate-call", async (req, res) => {
  const provider = providerStore.getActiveConfig();

  if (!providerStore.isConfigured(provider.id, provider)) {
    return res.status(400).json({
      success: false,
      error: `${provider.name} is not fully configured. Add the required keys in provider settings.`
    });
  }

  if (provider.id === "retell") {
    return res.status(400).json({
      success: false,
      error: "Live call control is not available for Retell yet. Switch to Vapi or a Vapi-compatible provider."
    });
  }

  if (!req.body?.phoneNumber || !String(req.body.phoneNumber).trim()) {
    return res.status(400).json({ success: false, error: "Phone number is required." });
  }

  try {
    console.log("Received initiate-call request:", req.body);
    const callData = await initiateCall(String(req.body.phoneNumber).trim(), req.body.customerName, provider);
    res.status(200).json({ success: true, ...callData });
  } catch (error) {
    console.error("Error initiating call:", error.message);
    const providerMessage = providerErrorMessage(error);
    res.status(error.isCallEnded ? 400 : 500).json({ success: false, error: providerMessage });
  }
});

app.get("/api/calls/:callId", async (req, res) => {
  const provider = providerStore.getActiveConfig();

  if (!providerStore.isConfigured(provider.id, provider)) {
    return res.status(400).json({ success: false, error: "Active provider is not fully configured." });
  }
  if (provider.id === "retell") {
    return res.status(400).json({ success: false, error: "Call details are not available for Retell yet." });
  }

  try {
    const call = await fetchCallRecord(req.params.callId, provider);
    res.set("Cache-Control", "no-store");
    res.json({ success: true, call: summarizeCall(call) });
  } catch (error) {
    console.error("Error fetching call:", error.response?.data || error.message);
    res.status(500).json({ success: false, error: providerErrorMessage(error) });
  }
});

const RECORDING_KINDS = {
  mono: "mono-recording",
  stereo: "stereo-recording",
  customer: "customer-recording",
  assistant: "assistant-recording",
};

// Vapi stores recordings in a private bucket. Proxy them through the server so
// the browser never needs the private API key and audio playback works.
app.get("/api/calls/:callId/recording", async (req, res) => {
  const provider = providerStore.getActiveConfig();

  if (!providerStore.isConfigured(provider.id, provider)) {
    return res.status(400).json({ success: false, error: "Active provider is not fully configured." });
  }
  if (provider.id === "retell") {
    return res.status(400).json({ success: false, error: "Call recordings are not available for Retell yet." });
  }

  const kind = String(req.query.type || "mono").toLowerCase();
  const endpoint = RECORDING_KINDS[kind];
  if (!endpoint) {
    return res.status(400).json({ success: false, error: "Unsupported recording type." });
  }

  try {
    const headers = { Authorization: `Bearer ${provider.apiKey}` };
    if (req.headers.range) headers.Range = req.headers.range;

    const response = await axios.get(
      `${apiBase(provider)}/call/${encodeURIComponent(req.params.callId)}/${endpoint}`,
      {
        headers,
        responseType: "stream",
        timeout: 60000,
        maxRedirects: 5,
        validateStatus: (status) => status >= 200 && status < 300,
      }
    );

    res.status(response.status);
    ["content-type", "content-length", "content-range", "accept-ranges", "cache-control"].forEach((header) => {
      const value = response.headers[header];
      if (value) res.set(header, value);
    });
    if (!res.get("content-type")) res.set("Content-Type", "audio/wav");
    res.set("Cache-Control", "private, max-age=300");

    const safeId = String(req.params.callId).replace(/[^a-zA-Z0-9_-]/g, "");
    const fileName = `call-${safeId}-${kind}.wav`;
    res.set("Content-Disposition", `${req.query.download ? "attachment" : "inline"}; filename="${fileName}"`);

    response.data.on("error", () => {
      if (!res.headersSent) res.status(502).end();
      else res.end();
    });
    response.data.pipe(res);
  } catch (error) {
    const status = error.response?.status;
    console.error("Error proxying recording:", status || error.message);
    if (res.headersSent) return res.end();
    const code = status === 404 || status === 400 ? 404 : 502;
    res.status(code).json({
      success: false,
      error: code === 404 ? "Recording is not available for this call yet." : "Could not load the call recording.",
    });
  }
});

app.post("/control-call", async (req, res) => {
  const { callId, controlUrl: providedControlUrl, ...payload } = req.body || {};
  const allowedTypes = ["say", "add-message", "control", "end-call", "transfer", "handoff"];

  if (!payload.type || !allowedTypes.includes(payload.type)) {
    return res.status(400).json({ success: false, error: "Unsupported call control action." });
  }

  console.log("Received control request:", callId || "(no callId)", payload);

  try {
    const provider = providerStore.getActiveConfig();
    let controlUrl = providedControlUrl;

    if (callId) {
      if (!providerStore.isConfigured(provider.id, provider)) {
        return res.status(400).json({ success: false, error: "Active provider is not fully configured." });
      }
      const call = await fetchCallRecord(callId, provider);
      if (call.status === "ended") {
        return res.status(409).json({ success: false, error: "This call has already ended." });
      }
      controlUrl = call.monitor?.controlUrl || controlUrl;
    }

    if (!controlUrl) {
      return res.status(400).json({ success: false, error: "Missing call control URL." });
    }

    await controlCall(controlUrl, payload);
    res.status(200).json({ success: true });
  } catch (error) {
    console.error("Error controlling call:", error.response?.data || error.message);
    res.status(500).json({ success: false, error: providerErrorMessage(error) });
  }
});

// CRM and HubSpot routes. These sit alongside the calling endpoints and never
// touch the active provider's call flow.
app.get("/api/crm/contacts", (req, res) => {
  try {
    const contacts = crmStore.listContacts();
    res.set("Cache-Control", "no-store");
    res.json({
      success: true,
      contacts,
      stats: crmStore.statsFor(contacts),
      hubspot: hubspot.publicStatus()
    });
  } catch (error) {
    console.error("Error listing CRM contacts:", error.message);
    res.status(500).json({ success: false, error: "Could not load contacts." });
  }
});

app.patch("/api/crm/contacts/:id", (req, res) => {
  try {
    const contact = crmStore.updateContact(req.params.id, req.body || {});
    if (!contact) return res.status(404).json({ success: false, error: "Contact not found." });
    const contacts = crmStore.listContacts();
    res.json({ success: true, contact, stats: crmStore.statsFor(contacts) });
  } catch (error) {
    console.error("Error updating contact:", error.message);
    res.status(500).json({ success: false, error: "Could not update contact." });
  }
});

app.post("/api/crm/contacts/:id/log-call", async (req, res) => {
  try {
    const existing = crmStore.getContact(req.params.id);
    if (!existing) return res.status(404).json({ success: false, error: "Contact not found." });

    const recorded = crmStore.recordCall(req.params.id, req.body || {});
    if (!recorded) return res.status(404).json({ success: false, error: "Contact not found." });

    let hubspotResult = { synced: false, skipped: true, reason: "HubSpot is not connected." };
    if (hubspot.publicStatus().connected) {
      try {
        hubspotResult = await hubspot.logCall(recorded.contact, recorded.activity);
      } catch (error) {
        console.error("HubSpot call log error:", hubspot.hubspotErrorMessage(error));
        hubspotResult = { synced: false, error: hubspot.hubspotErrorMessage(error) };
      }
    }

    const contact = crmStore.getContact(req.params.id) || recorded.contact;
    const contacts = crmStore.listContacts();
    res.json({
      success: true,
      contact,
      activity: recorded.activity,
      hubspot: hubspotResult,
      stats: crmStore.statsFor(contacts)
    });
  } catch (error) {
    console.error("Error logging call to CRM:", error.message);
    res.status(500).json({ success: false, error: "Could not log this call to the CRM." });
  }
});

app.get("/api/crm/hubspot", (req, res) => {
  res.set("Cache-Control", "no-store");
  res.json({ success: true, hubspot: hubspot.publicStatus() });
});

app.post("/api/crm/hubspot/connect", async (req, res) => {
  try {
    const state = await hubspot.connect(req.body?.token);
    res.json({ success: true, hubspot: state });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message || "Could not connect HubSpot." });
  }
});

app.post("/api/crm/hubspot/disconnect", (req, res) => {
  res.json({ success: true, hubspot: hubspot.disconnect() });
});

app.post("/api/crm/hubspot/sync", async (req, res) => {
  try {
    const summary = await hubspot.syncContacts();
    const contacts = crmStore.listContacts();
    res.json({
      success: true,
      summary,
      contacts,
      stats: crmStore.statsFor(contacts),
      hubspot: hubspot.publicStatus()
    });
  } catch (error) {
    const message = error.response ? hubspot.hubspotErrorMessage(error) : error.message;
    console.error("HubSpot sync error:", message);
    res.status(400).json({ success: false, error: message || "Could not sync with HubSpot." });
  }
});

app.get("*", (req, res) => {
  const indexPath = isProduction
    ? path.join(__dirname, "../client/build/index.html")
    : path.join(__dirname, "../client/public/index.html");
  res.sendFile(indexPath);
});

const port = process.env.PORT || 8080;
app.listen(port, () => console.log(`Server running on http://localhost:${port}`));

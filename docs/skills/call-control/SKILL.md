---
name: call-control
description: Install, configure, or run the open-source Call Control AI call center locally on macOS or Windows. Use when the user wants to set up Call Control, connect Vapi/Vobiz, connect HubSpot, or debug the local console.
---

# Call Control

Call Control is an open-source AI call center: an Express backend controls outbound Vapi calls, a React console lets a human listen live and steer the conversation, and outcomes sync back to a CRM (local store + HubSpot).

## When to use this skill

- The user wants to install or run Call Control on their machine.
- The user needs to configure Vapi, a Vobiz SIP trunk, or a HubSpot Private App token.
- The user asks how the control API, recording proxy, or live listening works.

## Install

1. Check Node.js is 20.12 or newer (`node -v`) and git is installed.
2. Clone the repo and install both apps:

```bash
git clone https://github.com/Nocode-Nikhil-lohia/call-control.git
cd call-control
npm install
npm --prefix client install
cp .env.example .env
```

Windows PowerShell equivalent:

```powershell
git clone https://github.com/Nocode-Nikhil-lohia/call-control.git
cd call-control
npm install
npm --prefix client install
Copy-Item .env.example .env
```

3. Ask the user for their Vapi credentials and write them to `.env`. Never print or commit the values:

```bash
VAPI_API_KEY=
VAPI_PHONE_NUMBER_ID=
VAPI_ASSISTANT_ID=
VAPI_ASSISTANT_NAME=Angelina
TRANSFER_NUMBER=
```

4. Build and start the production server:

```bash
npm run build
NODE_ENV=production npm start
```

Open `http://localhost:8080`. Use `npm run dev` for React hot reload on `http://localhost:3000`.

## Configure HubSpot

1. Create a HubSpot Private App with scopes:
   - `crm.objects.contacts.read`
   - `crm.objects.contacts.write`
   - `crm.objects.notes.write`
2. In the app, open **Contacts → Connect HubSpot** and paste the token. It is stored server-side in gitignored `src/hubspot.json` and never sent to the browser.
3. Click **Sync contacts** to push demo contacts and merge remote contacts; logged calls attach as notes.

## Using the console

1. **Dialer**: pick a follow-up from the queue or type a phone number, then start the call. Seeded demo numbers (`+91 00000 00001` etc.) are placeholders — edit a CRM contact with a real number before dialing.
2. **Live call**: listen to the WebSocket audio, read the live transcript, and use controls to say a message, inject context, mute, replay the greeting, transfer to a human, or end the call.
3. **After the call**: the debrief shows duration, cost, summary, transcript, and proxied recordings.
4. **Contacts**: search, filter, edit, call, log outcomes, and view each contact's call timeline. Outcomes sync to HubSpot when connected.

## Safety

- Never place test calls without explicit user consent. Confirm the user wants to dial a real number.
- Never echo `.env`, `src/providers.json`, `src/hubspot.json`, or tokens in chat or logs.
- Keep `.env` and local JSON stores out of git.

## API quick reference

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Liveness check |
| GET | `/api/providers` | List providers and active state (masked) |
| PUT | `/api/providers/active` | Switch active provider |
| PUT | `/api/providers/:id` | Save provider credentials |
| POST | `/initiate-call` | Start an outbound call |
| GET | `/api/calls/:callId` | Poll call status and artifacts |
| GET | `/api/calls/:callId/recording?type=mono\|stereo` | Stream/download recording via proxy |
| POST | `/control-call` | Say, add message, mute, transfer, end call |
| GET | `/api/crm/contacts` | List contacts and stats |
| PATCH | `/api/crm/contacts/:id` | Update a contact |
| POST | `/api/crm/contacts/:id/log-call` | Attach call outcome to a contact |
| GET | `/api/crm/hubspot` | Connection status (masked) |
| POST | `/api/crm/hubspot/connect` | Save and verify HubSpot token |
| POST | `/api/crm/hubspot/disconnect` | Remove stored HubSpot token |
| POST | `/api/crm/hubspot/sync` | Sync contacts both ways |

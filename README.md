# Call Control

**An open-source AI call center for appointment follow-ups.** Pick a contact, let a voice agent place the call, listen in live, step in when the conversation needs a human, and write the outcome back to your CRM.

Built by [Nikhil Lohia](https://www.linkedin.com/in/nikhil-lohia/) as a portfolio project. The full case study — why I built it, the PRD, architecture, and go-to-market notes — is inside the app at **About**.

**Live landing page:** [nocode-nikhil-lohia.github.io/call-control](https://nocode-nikhil-lohia.github.io/call-control/) · **Source:** [Nocode-Nikhil-lohia/call-control](https://github.com/Nocode-Nikhil-lohia/call-control)

[One-click install](#one-click-install) · [How to use it](#how-to-use-it) · [API examples](#api-examples) · [Deploy](#deploy-for-free)

[![Call Control landing page](docs/screenshots/landing.png)](docs/index.html)

![Call Control dialer](docs/screenshots/dialer.png)

## What it does

Most voice-AI demos stop at "the bot made a call." Call Control covers the whole loop around a call:

- **Outbound calling** through Vapi, with a Vapi number or a SIP trunk such as Vobiz for Indian outbound calling.
- **Live listening** in the browser over Vapi's WebSocket stream, with a live transcript next to it.
- **Real-time steering** while the call is running: make the assistant say something, inject a system message, mute/unmute, replay the greeting, transfer to a human, or end the call.
- **Takeover** so a human can jump in from the same console.
- **Post-call debrief** with duration, cost, summary, full transcript, and mono/stereo recordings proxied through the backend so private Vapi recording URLs never reach the browser.
- **CRM workspace** with ten seeded demo contacts, follow-up statuses, notes, call timeline, editable phone numbers, and one-click calling from a contact record.
- **HubSpot feedback loop**: sync contacts to HubSpot and write each logged call back as a note on the contact timeline.
- **Provider settings** for Vapi and Retell-style configurations, stored server-side.

### Screenshot tour

| CRM workspace + contact detail | Case study (built into the app) |
| --- | --- |
| ![Contacts and follow-ups view](docs/screenshots/crm.png) | ![About page](docs/screenshots/about.png) |

| Architecture flow | Mobile dialer |
| --- | --- |
| ![Architecture diagram](docs/screenshots/architecture.png) | ![Mobile dialer](docs/screenshots/mobile-dialer.png) |

The landing page lives in [`docs/index.html`](docs/index.html) and is live on GitHub Pages at [nocode-nikhil-lohia.github.io/call-control](https://nocode-nikhil-lohia.github.io/call-control/). Locally, the running server also serves it at `http://localhost:8080/site/`.

## Architecture

```mermaid
flowchart LR
    Browser[React console] -->|REST| Server[Express control plane]
    Server -->|Vapi REST API| Vapi[Vapi]
    Vapi -->|SIP| Vobiz[Vobiz SIP trunk]
    Vobiz --> Phone[Phone line]
    Vapi -->|Listen WebSocket| Browser
    Server -->|Recording proxy| Vapi
    Server -->|Contacts + notes| HubSpot[HubSpot CRM]
    Server --> Local[(Local JSON store)]
```

- The **browser never talks to Vapi or HubSpot directly**. The Express server owns credentials, call controls, recording access, and CRM writes.
- Call controls resolve the current call and its control URL on the server before sending a command, so a stale tab cannot fire controls at a dead call.
- Recording URLs are private in Vapi's bucket, so `/api/calls/:callId/recording` streams them through the backend with range-request support for seeking and downloads.
- CRM data, provider settings, and the HubSpot token live in gitignored JSON files on the server, not in the repo or client bundle.

## Tech stack

| Layer | Tech |
| --- | --- |
| Frontend | React 19, Create React App, Framer Motion, Lucide icons, hand-written CSS |
| Backend | Node.js, Express, Axios |
| Voice | Vapi API + WebSocket listen stream, Vobiz SIP trunk for India |
| CRM | Local JSON store + HubSpot Private App API |
| Assets | AudioWorklet for low-latency Linear16 playback |

## Getting started

**Requirements:** Node.js 20.12 or newer (the server uses `process.loadEnvFile`) and npm.

```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>

# server
npm install

# client
npm --prefix client install

# configure secrets
cp .env.example .env
```

Fill in `.env`:

```bash
VAPI_API_KEY=your_vapi_api_key
VAPI_PHONE_NUMBER_ID=your_vapi_phone_number_id
VAPI_ASSISTANT_ID=your_vapi_assistant_id
VAPI_ASSISTANT_NAME=Angelina
TRANSFER_NUMBER=+910000000000
```

Then run it:

```bash
# development: Express on :8080 + React dev server on :3000
npm run dev

# or production build served by Express on :8080
npm run build
NODE_ENV=production npm start
```

Open [http://localhost:8080](http://localhost:8080). For dev mode, open [http://localhost:3000](http://localhost:3000).

No API key yet? The UI, CRM, and provider settings still load; only real calls and HubSpot sync need credentials.

## One-click install

The [landing page](docs/index.html) has copy-ready install commands and download buttons for both operating systems. The same scripts live in `docs/downloads/`.

### macOS

Paste this in Terminal:

```bash
curl -fsSL https://nocode-nikhil-lohia.github.io/call-control/downloads/install-mac.command | bash
```

What it does:

1. Checks for `git` and Node.js 20.12+. Installs Node via Homebrew if Homebrew is available.
2. Clones the repo to `~/call-control` (override with `CALL_CONTROL_DIR`).
3. Installs server and client dependencies.
4. Creates `.env` from `.env.example` and prompts for `VAPI_API_KEY`, `VAPI_PHONE_NUMBER_ID`, `VAPI_ASSISTANT_ID`, and `TRANSFER_NUMBER` — press Enter to skip any and edit `.env` later.
5. Builds the React console, starts Express, and opens `http://localhost:8080`.

### Windows

Open PowerShell and paste:

```powershell
irm https://nocode-nikhil-lohia.github.io/call-control/downloads/install-windows.ps1 | iex
```

Or download [`install-windows.bat`](docs/downloads/install-windows.bat) from the landing page and double-click it. The PowerShell installer clones to `%USERPROFILE%\call-control`, installs dependencies, prompts for credentials into `.env`, builds the app, and launches it in a new PowerShell window.

Both installers only write inside the install folder and your local `.env`. They do not place any calls.

## How to use it

### 1. Add a real phone number first

The ten seeded CRM contacts use non-dialable placeholder numbers (`+91 00000 00001` …). Open **Contacts**, select a contact, click **Edit**, and replace the phone number with a real one before dialing. The dialer also accepts any number typed directly.

![Contacts and follow-ups](docs/screenshots/crm.png)

### 2. Place a follow-up call

Open **Dialer**, pick someone from **Follow-ups due**, or type a number and recipient name, then click **Start call**. Your Vapi assistant (called Angelina by default) places the call and introduces itself.

![Dialer](docs/screenshots/dialer.png)

### 3. Listen, steer, or take over

When the call connects, the console opens the live call view:

- **Live listening**: audio streams from Vapi's Listen WebSocket; the live transcript updates as people speak.
- **Speak to caller**: make the assistant say a line immediately.
- **Add message**: inject a system/user message into the conversation context.
- **Mute / unmute**: silence or restore the assistant.
- **Replay greeting**: re-run the assistant's first message.
- **Transfer**: hand the call to your human transfer number with a short message.
- **Take over / end call**: jump into the call or hang up.

Every control hits the Express server first, which resolves the active call and its control URL, so you never send commands to a stale call ID.

### 4. Read the debrief

After the call ends, the summary card collects duration, cost, Vapi summary, full transcript, and mono/stereo recordings. Recordings are streamed through the backend proxy so private Vapi URLs never reach the browser. Download links are attached to the debrief.

### 5. Update the CRM and sync to HubSpot

Open **Contacts**, choose the person, update the **Follow-up status** (New, Due, Follow-up, Contacted, Confirmed, Rescheduled, No answer, Closed), write a follow-up note, and the logged call appears in the contact timeline. If HubSpot is connected, the call note is written back to the contact timeline automatically.

1. In HubSpot, create a Private App with scopes `crm.objects.contacts.read`, `crm.objects.contacts.write`, and `crm.objects.notes.write`.
2. In Call Control, click **Connect HubSpot**, paste the token, and click **Connect**.
3. Click **Sync contacts** to push local contacts into HubSpot and merge remote contacts back.

### 6. Explore the case study

Click **About** in the sidebar or the footer credit **A portfolio project by Nikhil Lohia**. The full case study shows the product reasoning, PRD, architecture flow, GTM notes, and contact links.

![Case study](docs/screenshots/about.png)

### 7. Install the agent skill

The repo includes an agent skill at [`skills/call-control/SKILL.md`](docs/skills/call-control/SKILL.md) so coding agents (Claude Code, OpenCode, Codex, and other `SKILL.md` tools) can install or configure Call Control for you.

macOS / Linux:

```bash
mkdir -p ~/.agents/skills/call-control ~/.claude/skills/call-control && curl -fsSL https://nocode-nikhil-lohia.github.io/call-control/skills/call-control/SKILL.md -o ~/.agents/skills/call-control/SKILL.md && cp ~/.agents/skills/call-control/SKILL.md ~/.claude/skills/call-control/SKILL.md
```

Windows PowerShell:

```powershell
New-Item -ItemType Directory -Force "$HOME\.agents\skills\call-control","$HOME\.claude\skills\call-control" | Out-Null; Invoke-WebRequest "https://nocode-nikhil-lohia.github.io/call-control/skills/call-control/SKILL.md" -OutFile "$HOME\.agents\skills\call-control\SKILL.md"; Copy-Item "$HOME\.agents\skills\call-control\SKILL.md" "$HOME\.claude\skills\call-control\SKILL.md"
```

Then ask your agent: *"Install Call Control and connect it to my Vapi assistant."*

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `VAPI_API_KEY` | yes for calls | Vapi server-side API key. Never put this in the client. |
| `VAPI_PHONE_NUMBER_ID` | yes for calls | Vapi phone number ID used for outbound calls. |
| `VAPI_ASSISTANT_ID` | yes for calls | Vapi assistant ID. The seeded prompt is an appointment follow-up agent. |
| `VAPI_ASSISTANT_NAME` | no | Display name in the UI. Defaults to `Angelina`. |
| `TRANSFER_NUMBER` | no | Number that receives warm transfers. |
| `VAPI_API_BASE_URL` | no | Override for a compatible API endpoint. |
| `PORT` | no | Server port. Defaults to `8080`; hosting platforms set it. |

Provider credentials can also be entered from **Provider settings** in the app. They are saved to `src/providers.json`, which is gitignored.

## Telephony setup

1. Create a Vapi account and an assistant. For the demo flow, the assistant confirms appointment details and can call a `transferCall` tool when the caller asks for a human.
2. Attach a phone number to the assistant in Vapi. For outbound calls to India, a SIP trunk such as Vobiz connected to your Vapi number is the setup this project was tested with.
3. Put the assistant ID, phone number ID, and transfer number into `.env` (or enter them in Provider settings).
4. Use the **Dialer** with a real number to place a call. The seeded CRM contacts use non-dialable placeholder numbers (`+91 00000 00001` etc.) — edit a contact's phone number first.

> **Consent and compliance:** recording or monitoring calls can require consent from one or both parties depending on where you live. Only call people who expect your call, and follow local telephony and privacy rules.

## HubSpot setup

Call Control uses a HubSpot **Private App** token, entered from the CRM screen (**Connect HubSpot**) or stored server-side in `src/hubspot.json` (gitignored).

Create the Private App in HubSpot with these scopes:

- `crm.objects.contacts.read`
- `crm.objects.contacts.write`
- `crm.objects.notes.write`

What sync does:

- **Connect** verifies the token and checks contacts access.
- **Sync contacts** creates or updates contacts in HubSpot by email, then merges remote contacts back into the local CRM list.
- Each logged call creates a note on the contact's HubSpot timeline (with a fallback association path if the default note association type is unavailable).

The token is masked in API responses and never sent to the browser.

## API reference

All routes are served by the Express backend.

| Method | Route | What it does |
| --- | --- | --- |
| `GET` | `/api/health` | Liveness check for deployments. |
| `GET` | `/api/providers` | Provider state with credentials masked. |
| `PUT` | `/api/providers/active` | Switch active provider (Vapi, Retell, custom). |
| `PUT` | `/api/providers/:id` | Update provider configuration. |
| `POST` | `/initiate-call` | Start an outbound call and return the call record. |
| `GET` | `/api/calls/:callId` | Poll call status, artifact, and analysis. |
| `GET` | `/api/calls/:callId/recording?type=mono\|stereo` | Stream/download a recording through the backend proxy. |
| `POST` | `/control-call` | Say, add message, mute/unmute, replay greeting, transfer, or end a live call. |
| `GET` | `/api/crm/contacts` | List contacts with call timeline and stats. |
| `PATCH` | `/api/crm/contacts/:id` | Update name, phone, email, company, role, status, or note. |
| `POST` | `/api/crm/contacts/:id/log-call` | Attach a call outcome, summary, transcript, and recording metadata to a contact. |
| `GET` | `/api/crm/hubspot` | HubSpot connection status (token masked). |
| `POST` | `/api/crm/hubspot/connect` | Connect and verify a HubSpot Private App token. |
| `POST` | `/api/crm/hubspot/disconnect` | Remove the saved HubSpot token. |
| `POST` | `/api/crm/hubspot/sync` | Push local contacts to HubSpot and merge remote ones back. |

## API examples

The server listens on `http://localhost:8080` by default. No auth header is needed locally because this is a single-user console.

```bash
# liveness
curl http://localhost:8080/api/health
# {"ok":true,"uptime":12}

# provider state (secrets masked)
curl http://localhost:8080/api/providers

# list CRM contacts + follow-up stats
curl http://localhost:8080/api/crm/contacts

# update a contact's follow-up status and note
curl -X PATCH http://localhost:8080/api/crm/contacts/<contact-id> \
  -H "Content-Type: application/json" \
  -d '{"followUpStatus":"Contacted","followUpNote":"Call again after 4 pm."}'

# start an outbound call
curl -X POST http://localhost:8080/initiate-call \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber":"+919876543210","name":"Aarav Mehta"}'

# poll the call for status, artifact, summary, transcript
curl http://localhost:8080/api/calls/<call-id>

# steer the live call
curl -X POST http://localhost:8080/control-call \
  -H "Content-Type: application/json" \
  -d '{"callId":"<call-id>","action":"say","message":"Offer a 4 pm slot."}'

# stream a recording through the backend proxy (supports Range requests)
curl -o recording.wav "http://localhost:8080/api/calls/<call-id>/recording?type=mono"

# HubSpot status / connect / sync
curl http://localhost:8080/api/crm/hubspot
curl -X POST http://localhost:8080/api/crm/hubspot/connect \
  -H "Content-Type: application/json" \
  -d '{"token":"pat-..."}'
curl -X POST http://localhost:8080/api/crm/hubspot/sync
```

`control-call` actions are `say`, `add-message`, `mute`, `unmute`, `say-first-message`, `transfer`, and `end`. See the API reference table above for every route. The landing page has a summarized API section too: open `http://localhost:8080/site/#api` while the server is running.

## Project structure

```text
.
├── client/                    React console
│   ├── public/                favicons, manifest, audioProcessor.js
│   └── src/
│       ├── components/        Dialer, CRM, ContactDetail, HubSpotModal, About, controls, live listening
│       ├── utils/format.js    dates, durations, cost, status labels
│       ├── App.js             views, routing, call state, CRM wiring
│       ├── index.css          design tokens (ink + emerald ramp)
│       └── App.css            all component styles and responsive rules
├── docs/                      Landing page (GitHub Pages) + README images
│   ├── index.html             Marketing / install landing page
│   ├── landing.css, landing.js
│   ├── downloads/             install-mac.command, install-windows.ps1, install-windows.bat
│   ├── skills/call-control/   SKILL.md for coding agents
│   └── screenshots/           app, landing, CRM, architecture, mobile screenshots
├── src/
│   ├── server.js              Express API, Vapi proxy, recording proxy, static serving
│   ├── config.js              env loading
│   ├── providerStore.js       provider settings store + masking
│   ├── crmStore.js            seeded contacts, timeline, call logging, stats
│   └── hubspot.js             Private App verification, upsert, notes, sync
├── .env.example
├── render.yaml                one-click Render free web service
└── .github/workflows/ci.yml   server check + client production build
```

## Security notes

- `.env`, `src/providers.json`, `src/crm.json`, and `src/hubspot.json` are gitignored because they hold credentials or local customer data.
- No API key or HubSpot token is included in the client build. The client only ever sees masked hints.
- Recordings are streamed through the server so private Vapi URLs and keys stay server-side.
- This is a portfolio project and single-user console. It does **not** ship user accounts or multi-tenant access control — don't expose a public deployment to untrusted users with your production telephony credentials or real customer data.

## Deploy for free

### Landing page on GitHub Pages (free)

The `docs/` folder is a complete static landing page. In the GitHub repo, open **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, select `main` and `/docs`, and save. It becomes available at:

```
https://<your-username>.github.io/<repo>/
```

The install commands and agent-skill commands on the landing page derive their download URLs from the page itself, so they work on GitHub Pages, on a custom domain, and at `http://localhost:8080/site/` without a rebuild.

### App on Render (free)

The repo includes [`render.yaml`](render.yaml) for [Render](https://render.com):

1. Push this repo to GitHub.
2. In Render, choose **New → Blueprint**, pick the repo, and apply `render.yaml`.
3. Add the secret env vars Render asks for: `VAPI_API_KEY`, `VAPI_PHONE_NUMBER_ID`, `VAPI_ASSISTANT_ID`, `TRANSFER_NUMBER`.
4. Render builds the client and serves everything from Express on its free `*.onrender.com` URL. The health check is `/api/health`.

**Free-tier caveats (honest version):**

- Render's free web service sleeps after inactivity, so the first request after a break takes a moment to wake up.
- Free instances have an ephemeral filesystem. Local JSON state (`crm.json`, `providers.json`, `hubspot.json`) is lost on restart or redeploy — re-enter provider/HubSpot settings from the UI after a restart, or move the stores to a database before relying on it for real data.
- Outbound telephony (Vapi/Vobiz) is paid infrastructure and is not free.

### Custom domain

Hosting is free; custom domains are not generally free end-to-end. Options:

- **Free subdomain now:** use the assigned `*.onrender.com` URL.
- **Free developer subdomain:** projects like [is-a.dev](https://www.is-a.dev/) give `yourname.is-a.dev` through a GitHub PR.
- **Free domain via student pack:** if you're a student, the GitHub Student Developer Pack usually includes a free domain from Namecheap plus other credits.
- **Paid custom domain:** buy one (Cloudflare Registrar, Namecheap, etc.) and add it under Render → Custom Domains; Render issues HTTPS automatically. A `.dev` or `.me` domain is typically a few hundred to around a thousand rupees a year.

## Limitations and possible next steps

- Single-user workspace; no auth yet. Add auth before putting it in front of a team or real patient/customer data.
- Local JSON stores are fine for a demo. Move them to Postgres/SQLite on a persistent disk for durable history and multi-instance deploys.
- The seeded assistant prompt is tuned for appointment follow-ups. Swap the assistant in Vapi for other call flows.
- Retell and custom provider adapters exist in the settings layer; Vapi is the fully wired and tested path.

## About me

I'm Nikhil Lohia — I like building around voice AI, GTM, and products that leave a human in control when it matters.

- Email: [nikhillohya08@gmail.com](mailto:nikhillohya08@gmail.com)
- LinkedIn: [linkedin.com/in/nikhil-lohia](https://www.linkedin.com/in/nikhil-lohia/)

If you fork it or build something interesting with it, a note is always welcome.

## Credits

- Started from the Vapi `#BuildWithVapi` call-control challenge framework; the app was then rebuilt end-to-end (backend control plane, CRM + HubSpot integration, live listening, recording proxy, responsive UI, and case study).
- Voice API by [Vapi](https://vapi.ai); SIP trunk tested with [Vobiz](https://vobiz.ai); CRM sync by [HubSpot](https://www.hubspot.com).

## License

[MIT](LICENSE) © Nikhil Lohia

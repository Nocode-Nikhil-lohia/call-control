# Call Control

**An open-source AI call center for appointment follow-ups.** Pick a contact, let a voice agent call them, listen live, step in when needed, and save the outcome in your CRM.

**Live site:** [nocode-nikhil-lohia.github.io/call-control](https://nocode-nikhil-lohia.github.io/call-control/)  
**Source code:** [github.com/Nocode-Nikhil-lohia/call-control](https://github.com/Nocode-Nikhil-lohia/call-control)

Built by [Nikhil Lohia](https://www.linkedin.com/in/nikhil-lohia/). The full case study is inside the app under **About**.

[![Watch the Call Control launch film](docs/assets/launch-film-poster.jpg)](docs/assets/Call-Control-Launch-Film.mp4)

▶ **[Watch the launch film (0:54, with sound)](docs/assets/Call-Control-Launch-Film.mp4)**

![Call Control landing page](docs/screenshots/landing.png)

## What it does

- **Calls people with an AI voice agent** through Vapi. The default assistant is called Angelina.
- **Lets you listen live** to the call audio and a live transcript in your browser.
- **Lets you take control** during the call: make the assistant say something, add context, mute, replay the greeting, transfer to a human, or end the call.
- **Gives you a call summary** with duration, cost, transcript, and recordings.
- **Keeps a simple CRM** with demo contacts, follow-up statuses, notes, and call history. It can also sync with HubSpot.

## Screenshots

| Dialer | CRM |
| --- | --- |
| ![Dialer](docs/screenshots/dialer.png) | ![CRM](docs/screenshots/crm.png) |

More screenshots are on the [live site](https://nocode-nikhil-lohia.github.io/call-control/#screenshots).

## Install

You need Node.js 20.12 or newer.

### Mac

Open **Terminal** and paste:

```bash
curl -fsSL https://nocode-nikhil-lohia.github.io/call-control/downloads/install-mac.command | bash
```

### Windows

Open **PowerShell** and paste:

```powershell
irm https://nocode-nikhil-lohia.github.io/call-control/downloads/install-windows.ps1 | iex
```

The installer downloads the project, installs everything, asks for your Vapi details, builds the app, and opens it in your browser. Press Enter to skip any Vapi field and add it later in the app or in `.env`.

### Manual install

```bash
git clone https://github.com/Nocode-Nikhil-lohia/call-control.git
cd call-control
npm install
npm --prefix client install
cp .env.example .env
npm run build
npm start
```

## Add your Vapi details

There are two ways to connect Vapi. Use whichever is easier for you.

### Option 1: Inside the app

1. Open the app.
2. Click **Provider settings** in the sidebar.
3. Choose **Vapi**.
4. Paste your **API key**, **Phone number ID**, and **Assistant ID**.
5. Click **Save**.

These details are saved on your server in `src/providers.json`, which is private and ignored by git. Your API key is never sent back to the browser.

### Option 2: In the `.env` file

Open the `.env` file in the project folder and add:

```bash
VAPI_API_KEY=your_vapi_api_key
VAPI_PHONE_NUMBER_ID=your_vapi_phone_number_id
VAPI_ASSISTANT_ID=your_vapi_assistant_id
VAPI_ASSISTANT_NAME=Angelina
TRANSFER_NUMBER=+910000000000
```

What each value means:

| Value | What to put there |
| --- | --- |
| `VAPI_API_KEY` | Your private Vapi API key. |
| `VAPI_PHONE_NUMBER_ID` | The ID of the Vapi phone number you want to call from. |
| `VAPI_ASSISTANT_ID` | The ID of your assistant in Vapi. |
| `VAPI_ASSISTANT_NAME` | Optional. The name shown in the app. Defaults to `Angelina`. |
| `TRANSFER_NUMBER` | Optional. The human number that receives transferred calls. |

Restart the app after editing `.env`. If you save credentials inside the app, those saved values are used first. The assistant name and transfer number come from `.env`.

## Which phone number can you use?

You can use **any phone number that works with Vapi**:

- A phone number bought from Vapi, or
- Your own number connected through **any SIP trunk provider**. This project was tested with **Vobiz** for calls in India, but other SIP trunks should work too.

In Vapi, attach the number to your assistant. Then copy the **Phone number ID** and add it in **Provider settings** or `.env`. The Phone number ID is not the same as the phone number itself.

Only call people who expect your call and follow your local call and recording rules.

## How to use it

1. **Add a real number first.** The ten demo contacts use fake numbers like `+91 00000 00001`. Open **Contacts**, pick a contact, click **Edit**, and enter a real phone number.
2. **Start a call.** Open **Dialer**, choose a contact or type a number, and click **Start call**.
3. **Listen and control.** While the call runs, you can hear it, read the transcript, make the assistant say a line, add context, mute, transfer, or end the call.
4. **Read the summary.** After the call ends, you get the summary, transcript, and recordings.
5. **Update the contact.** Set the follow-up status, add a note, and the call appears in the contact's history.

## Connect HubSpot (optional)

Call Control works without HubSpot. Connect it only if you want contacts and call notes to sync.

1. In HubSpot, create a **Private App** with these permissions:
   - `crm.objects.contacts.read`
   - `crm.objects.contacts.write`
   - `crm.objects.notes.write`
2. In Call Control, open **Contacts** and click **Connect HubSpot**.
3. Paste the token and click **Connect**.
4. Click **Sync contacts** to send contacts to HubSpot and bring remote contacts back.

The HubSpot token is stored on your server in `src/hubspot.json` and is never sent to the browser.

## Install the agent skill

Call Control includes an agent skill so tools like Claude Code, OpenCode, and Codex can set it up for you.

**Mac / Linux:**

```bash
mkdir -p ~/.agents/skills/call-control ~/.claude/skills/call-control && curl -fsSL https://nocode-nikhil-lohia.github.io/call-control/skills/call-control/SKILL.md -o ~/.agents/skills/call-control/SKILL.md && cp ~/.agents/skills/call-control/SKILL.md ~/.claude/skills/call-control/SKILL.md
```

**Windows PowerShell:**

```powershell
New-Item -ItemType Directory -Force "$HOME\.agents\skills\call-control","$HOME\.claude\skills\call-control" | Out-Null; Invoke-WebRequest "https://nocode-nikhil-lohia.github.io/call-control/skills/call-control/SKILL.md" -OutFile "$HOME\.agents\skills\call-control\SKILL.md"; Copy-Item "$HOME\.agents\skills\call-control\SKILL.md" "$HOME\.claude\skills\call-control\SKILL.md"
```

Then ask your agent: *"Install Call Control and connect it to my Vapi assistant."*

## API reference

All routes are on the Express backend. Use your app's address as the base URL.

| Method | Route | What it does |
| --- | --- | --- |
| `GET` | `/api/health` | Checks if the server is running. |
| `GET` | `/api/providers` | Shows provider status with secrets hidden. |
| `PUT` | `/api/providers/active` | Switches the active provider. |
| `PUT` | `/api/providers/:id` | Updates provider settings. |
| `POST` | `/initiate-call` | Starts an outbound call. |
| `GET` | `/api/calls/:callId` | Gets call status, summary, and transcript. |
| `GET` | `/api/calls/:callId/recording?type=mono\|stereo` | Streams the call recording. |
| `POST` | `/control-call` | Says a message, mutes, transfers, or ends a live call. |
| `GET` | `/api/crm/contacts` | Lists contacts and follow-up stats. |
| `PATCH` | `/api/crm/contacts/:id` | Updates a contact. |
| `POST` | `/api/crm/contacts/:id/log-call` | Adds a call outcome to a contact. |
| `GET` | `/api/crm/hubspot` | Checks HubSpot connection status. |
| `POST` | `/api/crm/hubspot/connect` | Saves and checks a HubSpot token. |
| `POST` | `/api/crm/hubspot/disconnect` | Removes the saved HubSpot token. |
| `POST` | `/api/crm/hubspot/sync` | Syncs contacts with HubSpot. |

## Good to know

- `.env`, `src/providers.json`, `src/crm.json`, and `src/hubspot.json` are ignored by git because they hold private details or local data.
- This is a single-user project. It does not have login accounts yet, so do not share a public deployment with untrusted people.
- The code is free under MIT. Real phone calls need paid Vapi and telephony accounts.

## About me

I'm Nikhil Lohia. I build around voice AI, go-to-market, and products that keep a human in control.

- Email: [nikhillohya08@gmail.com](mailto:nikhillohya08@gmail.com)
- LinkedIn: [linkedin.com/in/nikhil-lohia](https://www.linkedin.com/in/nikhil-lohia/)

## Credits

- Started from the Vapi `#BuildWithVapi` call-control challenge framework and rebuilt end-to-end.
- Voice API by [Vapi](https://vapi.ai), SIP trunk tested with [Vobiz](https://vobiz.ai), CRM sync by [HubSpot](https://www.hubspot.com).

## License

[MIT](LICENSE) © Nikhil Lohia

import React, { useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Database,
  ExternalLink,
  FileText,
  Handshake,
  Headphones,
  Layers,
  Link2,
  Mail,
  PhoneCall,
  ReceiptText,
  Repeat,
  ShieldCheck,
  SlidersHorizontal,
  Target,
  ContactRound,
  TrendingUp,
  Users,
  Workflow
} from 'lucide-react';
import BrandMark from './BrandMark';

const EMAIL = 'nikhillohya08@gmail.com';
const LINKEDIN = 'https://www.linkedin.com/in/nikhil-lohia/';

const FEATURES = [
  {
    icon: PhoneCall,
    title: 'Outbound calling',
    body: 'Pick a contact or dial any number. Angelina introduces herself and runs the appointment follow-up script over a real phone line through Vobiz SIP and Vapi.'
  },
  {
    icon: Headphones,
    title: 'Live listen & transcript',
    body: 'A WebSocket streams the call audio and a live transcript into the browser while the conversation is happening. Headphones on, volume up.'
  },
  {
    icon: SlidersHorizontal,
    title: 'Real-time steering',
    body: 'Say a line as the assistant, inject system context, mute or unmute, or replay the greeting — without hanging up or restarting the call.'
  },
  {
    icon: Handshake,
    title: 'Transfer & takeover',
    body: 'One click hands the caller to the human operator number you configure. Angelina can also trigger the transfer herself when someone asks for a person.'
  },
  {
    icon: ReceiptText,
    title: 'Post-call record',
    body: 'When the call ends, the console collects duration, cost, summary, full transcript, and mono/stereo recordings in one readable debrief.'
  },
  {
    icon: ContactRound,
    title: 'CRM workspace',
    body: 'Ten realistic sample contacts with appointment times, follow-up statuses, notes, and a call timeline. Click a row to see everything about a person.'
  },
  {
    icon: Link2,
    title: 'HubSpot feedback loop',
    body: 'Connect a HubSpot private app to push contacts into the CRM and write each call outcome back as a note on the contact timeline automatically.'
  },
  {
    icon: ShieldCheck,
    title: 'Secrets stay on the server',
    body: 'API keys and HubSpot tokens never reach the browser. Recordings are proxied through the backend because Vapi stores them in a private bucket.'
  }
];

const REQUIREMENTS = [
  ['R1', 'Place an outbound call to any phone number', 'Call connects and appears in Vapi with a live monitor URL', 'Shipped'],
  ['R2', 'Conversation handled by the Angelina assistant', 'Natural follow-up flow, transfer on request', 'Shipped'],
  ['R3', 'Live audio and live transcript in the browser', 'Audio plays and transcript updates during the call', 'Shipped'],
  ['R4', 'Steer an active conversation', 'Say, inject context, mute, replay greeting work without stalling', 'Shipped'],
  ['R5', 'Transfer or take over the call', 'Caller reaches the human operator number and Vapi reports the transfer', 'Shipped'],
  ['R6', 'Full post-call debrief', 'Summary, transcript, recording playback and download are available', 'Shipped'],
  ['R7', 'CRM contact workspace', 'Search, filter, view, edit and call contacts from one record', 'Shipped'],
  ['R8', 'Automatic call logging to CRM', 'Outcome, summary and transcript excerpt attach to the contact', 'Shipped'],
  ['R9', 'Two-way HubSpot sync', '10 demo contacts sync; call notes are written back to HubSpot', 'Shipped'],
  ['R10', 'Provider settings stay configurable', 'Vapi, Retell and custom provider settings remain switchable', 'Shipped']
];

const METRICS = [
  ['Connect rate', 'Answered calls ÷ dial attempts. Tells me whether the list and calling window are right before blaming the script.'],
  ['Follow-up completion', 'Contacts moved out of New / Due / Follow-up after a call or manual update. The real output of the workflow.'],
  ['Time to context', 'Seconds between opening the dialer and having name, appointment and last outcome on screen. Great tooling shrinks this to near zero.'],
  ['CRM sync completeness', 'Calls with a HubSpot note and updated status ÷ calls placed from Contacts. If it is not 100%, the CRM stops being trusted.'],
  ['Human takeover rate', 'Calls transferred to a person ÷ connected calls. A healthy sign when someone asks for a human and the handoff is fast.']
];

const GTM_CARDS = [
  {
    label: '01 · Wedge',
    title: 'Start where no-shows hurt',
    body: 'Appointment-heavy teams — clinics, coaching businesses, real-estate offices, financial advisors and B2B SDR pods — already pay for missed follow-ups. They do not need a new CRM; they need the follow-up layer on top of the one they use.'
  },
  {
    label: '02 · Positioning',
    title: 'The follow-up layer for HubSpot teams',
    body: 'Not another dialer. Not a black-box voice bot. The pitch is simple: every follow-up gets called, every call leaves a clean note, and a human can take over mid-sentence.'
  },
  {
    label: '03 · Distribution',
    title: 'Earn trust one call at a time',
    body: 'Free “missed follow-up” audit for small teams, short clips of a real supervision moment, HubSpot app listing, and partnerships with RevOps agencies who already manage CRM hygiene for clients.'
  },
  {
    label: '04 · Loops',
    title: 'Make the CRM the growth loop',
    body: 'Every call adds an outcome and a next step to the CRM. Better data improves the queue, the queue creates more calls, and call history makes the product harder to replace. Integration is the moat.'
  }
];

const AboutPage = ({ onClose }) => {
  const closeRef = useRef(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="about-page" role="dialog" aria-modal="true" aria-label="About Call Control — case study">
      <header className="about-topbar">
        <button ref={closeRef} type="button" className="about-back" onClick={onClose}>
          <ArrowLeft size={16} />
          Back to workspace
        </button>
        <div className="about-topbar-brand">
          <BrandMark size={28} />
          <span>
            Call Control <span className="about-topbar-sub">/ case study</span>
          </span>
        </div>
        <div className="about-topbar-actions">
          <a className="about-top-link" href={`mailto:${EMAIL}`}>
            Email me
          </a>
          <button type="button" className="btn btn-primary btn-sm" onClick={onClose}>
            Open the app
            <ArrowUpRight size={14} />
          </button>
        </div>
      </header>

      <div className="about-scroll">
        <div className="about-section-nav" role="navigation" aria-label="Case study sections">
          <button type="button" onClick={() => scrollTo('about-why')}>Why I built it</button>
          <button type="button" onClick={() => scrollTo('about-product')}>What it does</button>
          <button type="button" onClick={() => scrollTo('about-prd')}>The PRD</button>
          <button type="button" onClick={() => scrollTo('about-architecture')}>How it works</button>
          <button type="button" onClick={() => scrollTo('about-gtm')}>GTM notes</button>
          <button type="button" onClick={() => scrollTo('about-contact')}>About me</button>
        </div>

        <main className="about-main">
          <section className="about-hero">
            <div className="about-hero-copy">
              <span className="about-kicker">
                <span className="about-kicker-dot" />
                Case study · Voice AI × CRM
              </span>
              <h1>
                A call center that <em>listens back.</em>
              </h1>
              <p className="about-lede">
                Call Control is my personal build to answer a question I kept running into in GTM work:
                what if an AI voice agent could handle the repetitive, high-stakes follow-up calls — and
                still leave a human in control at the exact moment it matters?
              </p>
              <p className="about-lede about-lede--secondary">
                It started as a way to learn how telephony, real-time audio and CRM workflows fit together.
                It turned into a full product exercise: assistant design, live call supervision, failure
                handling, recording privacy, and a feedback loop back into HubSpot.
              </p>
              <div className="about-hero-actions">
                <a className="btn btn-primary btn-lg" href={`mailto:${EMAIL}`}>
                  <Mail size={16} />
                  Let&apos;s talk
                </a>
                <a className="btn btn-secondary btn-lg" href={LINKEDIN} target="_blank" rel="noreferrer">
                  LinkedIn
                  <ArrowUpRight size={15} />
                </a>
              </div>
              <dl className="about-hero-meta">
                <div>
                  <dt>Role</dt>
                  <dd>Product, design &amp; build</dd>
                </div>
                <div>
                  <dt>Stack</dt>
                  <dd>React · Express · Vapi · HubSpot</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>Live portfolio project</dd>
                </div>
              </dl>
            </div>

            <div className="about-hero-visual" aria-label="Preview of the Call Control live console">
              <div className="hero-console">
                <div className="hero-console-top">
                  <span className="mini-console-dots"><i /><i /><i /></span>
                  <span className="hero-console-label">Call Control / live call</span>
                  <span className="hero-console-live">Live</span>
                </div>
                <div className="hero-console-contact">
                  <span className="hero-console-avatar">AM</span>
                  <div>
                    <strong>Aarav Mehta</strong>
                    <small>Pinnacle Dental Studio · +91 00000 00001</small>
                  </div>
                  <span className="hero-console-timer">01:12</span>
                </div>
                <div className="hero-console-wave" aria-hidden="true">
                  {[16, 30, 12, 42, 24, 36, 18, 44, 26, 14, 34, 20, 38, 22, 12, 28, 18, 36, 24, 30].map((height, index) => (
                    <span key={index} style={{ height: `${height}px` }} />
                  ))}
                </div>
                <div className="hero-console-lines">
                  <div className="hero-console-line hero-console-line--ai">
                    <span>Angelina</span>
                    <p>“Hello, this is Angelina calling about your appointment follow-up. Is now a good time to talk?”</p>
                  </div>
                  <div className="hero-console-line hero-console-line--user">
                    <span>Caller</span>
                    <p>“Yes, I can talk. Who is this again?”</p>
                  </div>
                  <div className="hero-console-line hero-console-line--ai">
                    <span>Angelina</span>
                    <p>“Of course — I&apos;m calling from your appointment team to confirm tomorrow&apos;s visit…”</p>
                  </div>
                </div>
                <div className="hero-console-foot">
                  <span className="hero-chip"><Headphones size={13} /> Live audio</span>
                  <span className="hero-chip">Context injected</span>
                  <span className="hero-chip hero-chip--dark">Synced to HubSpot</span>
                </div>
              </div>
            </div>
          </section>

          <section className="about-section" id="about-why">
            <div className="about-section-head">
              <span className="about-section-num">01</span>
              <h2>Why I built this</h2>
            </div>
            <div className="about-two-col">
              <div className="about-prose">
                <p className="about-prose-lead">
                  Appointment follow-ups are where intent quietly leaks. Someone books a call, a reminder
                  never goes out, the slot passes, and everyone assumes the customer lost interest.
                </p>
                <p>
                  In growth and GTM work, I kept seeing the same pattern: the tools are either
                  black-box dialers that feel like a numbers game, or CRM features that stop at
                  “log a task”. Neither one gives a small team a real conversation, a clean
                  handoff, and a record they can trust afterwards.
                </p>
                <p>
                  I wanted to build the middle layer myself. Something small enough to understand end to
                  end, but real enough to show the whole loop: a contact record triggers a call, a voice
                  agent handles the first pass, a human can listen and step in, and the outcome lands back
                  in the CRM without anyone copying notes by hand.
                </p>
                <p>
                  It was also a deliberate learning project. Voice AI demos are easy to fake with
                  screenshots. Real phone calls are not. Carriers return busy signals, WebSockets drop,
                  recordings live behind private buckets, and a single bad control message can leave a
                  call stuck. Building through those edges taught me more about product reliability than
                  any mockup could.
                </p>
              </div>
              <aside className="about-quote-card">
                <span className="about-quote-mark" aria-hidden="true">“</span>
                <p>
                  Remove the repetition from follow-up calls, but keep the humanity. Let a person take
                  over in one click, and make the CRM remember what happened.
                </p>
                <span className="about-quote-attr">The product principle I kept coming back to</span>
                <div className="about-quote-stats">
                  <div>
                    <strong>1</strong>
                    <span>button to reach a human</span>
                  </div>
                  <div>
                    <strong>0</strong>
                    <span>secrets in the browser</span>
                  </div>
                  <div>
                    <strong>100%</strong>
                    <span>calls meant to leave a record</span>
                  </div>
                </div>
              </aside>
            </div>
          </section>

          <section className="about-section" id="about-product">
            <div className="about-section-head">
              <span className="about-section-num">02</span>
              <h2>What it actually does</h2>
            </div>
            <p className="about-section-lede">
              Every piece below is wired and working in the app — not a roadmap slide. The goal was to
              cover the full call lifecycle from contact list to CRM note.
            </p>
            <div className="about-feature-grid">
              {FEATURES.map((feature) => {
                const FeatureIcon = feature.icon;
                return (
                  <article className="about-feature-card" key={feature.title}>
                    <span className="about-feature-icon" aria-hidden="true">
                      <FeatureIcon size={16} strokeWidth={1.5} />
                    </span>
                    <h3>{feature.title}</h3>
                    <p>{feature.body}</p>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="about-section about-section--prd" id="about-prd">
            <div className="about-section-head">
              <span className="about-section-num">03</span>
              <h2>The brief I wrote before building</h2>
            </div>
            <p className="about-section-lede">
              A short PRD kept me honest. It defined who this is for, what “done” means, and — just as
              importantly — what I was not going to build in version one.
            </p>

            <div className="prd-grid">
              <article className="prd-card">
                <span className="prd-label">Problem</span>
                <h3>Follow-ups fall through the cracks</h3>
                <p>
                  Teams live inside HubSpot but still lose appointment follow-ups to manual lists,
                  missed calls, and notes that never get written. Existing dialers either feel robotic
                  or leave the CRM out of the loop.
                </p>
              </article>
              <article className="prd-card">
                <span className="prd-label">Users</span>
                <h3>Small GTM &amp; success teams</h3>
                <p>
                  Founders, growth operators, clinic front desks, and one-to-five person sales or
                  customer-success teams who own the follow-up workflow but cannot hire a full call
                  center.
                </p>
              </article>
              <article className="prd-card">
                <span className="prd-label">Jobs to be done</span>
                <h3>“Make sure nobody slips through”</h3>
                <ul className="prd-list">
                  <li>Show me who needs a follow-up today, and why.</li>
                  <li>Call them without filling in five forms first.</li>
                  <li>Let me listen and intervene if the conversation goes sideways.</li>
                  <li>Leave a clean, trustworthy record in my CRM.</li>
                </ul>
              </article>
              <article className="prd-card">
                <span className="prd-label">Non-goals</span>
                <h3>What v1 deliberately skips</h3>
                <ul className="prd-list">
                  <li>No cold-call blasting or bulk dialer campaigns.</li>
                  <li>No replacing HubSpot as the system of record.</li>
                  <li>No building our own telephony carrier.</li>
                  <li>No custom model training or fine-tuning.</li>
                </ul>
              </article>
            </div>

            <div className="prd-table-wrap">
              <div className="prd-table-head">
                <h3>Functional requirements</h3>
                <span className="prd-table-note">v1 scope · all shipped</span>
              </div>
              <div className="prd-table" role="table" aria-label="Functional requirements">
                <div className="prd-row prd-row--head" role="row">
                  <span role="columnheader">#</span>
                  <span role="columnheader">Requirement</span>
                  <span role="columnheader">What “done” looks like</span>
                  <span role="columnheader">Status</span>
                </div>
                {REQUIREMENTS.map(([id, requirement, done, status]) => (
                  <div className="prd-row" role="row" key={id}>
                    <span className="prd-id" role="cell">{id}</span>
                    <strong role="cell">{requirement}</strong>
                    <span role="cell">{done}</span>
                    <span className="prd-status" role="cell">
                      <CheckCircle2 size={13} />
                      {status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="prd-metrics">
              <div className="prd-metrics-head">
                <h3>How I would measure it</h3>
                <p>These are the numbers I would watch in a live pilot. I have not invented fake results.</p>
              </div>
              <div className="prd-metric-grid">
                {METRICS.map(([label, explanation], index) => (
                  <div className="prd-metric" key={label}>
                    <span className="prd-metric-num">0{index + 1}</span>
                    <strong>{label}</strong>
                    <p>{explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="about-section about-section--dark" id="about-architecture">
            <div className="about-section-head about-section-head--dark">
              <span className="about-section-num">04</span>
              <h2>How the pieces fit together</h2>
            </div>
            <p className="about-section-lede about-section-lede--dark">
              The browser never talks to telephony providers or HubSpot directly. A small Express control
              plane owns credentials, call controls, recording access, and CRM writes.
            </p>

            <div className="arch-diagram" role="group" aria-label="Call Control architecture flow">
              <div className="arch-row">
                <div className="arch-node arch-node--dark">
                  <Database size={18} />
                  <span>Contacts</span>
                  <small>HubSpot CRM + local store</small>
                </div>
                <ArrowRight size={16} className="arch-arrow" aria-hidden="true" />
                <div className="arch-node arch-node--emerald">
                  <Layers size={18} />
                  <span>Call Control console</span>
                  <small>React · live transcript · CRM</small>
                </div>
                <ArrowRight size={16} className="arch-arrow" aria-hidden="true" />
                <div className="arch-node">
                  <Workflow size={18} />
                  <span>Express control plane</span>
                  <small>Vapi API · controls · proxy</small>
                </div>
                <ArrowRight size={16} className="arch-arrow" aria-hidden="true" />
                <div className="arch-node arch-node--emerald">
                  <PhoneCall size={18} />
                  <span>Vapi · Angelina</span>
                  <small>Prompt · voice · transfer tool</small>
                </div>
                <ArrowRight size={16} className="arch-arrow" aria-hidden="true" />
                <div className="arch-node">
                  <PhoneCall size={18} />
                  <span>Vobiz SIP → phone</span>
                  <small>Indian outbound number</small>
                </div>
              </div>

              <div className="arch-loop">
                <span className="arch-loop-label">Live return loop</span>
                <div className="arch-loop-flow">
                  <span><Headphones size={14} /> Listen WebSocket</span>
                  <ArrowRight size={13} />
                  <span>Linear16 audio → Web Audio worklet</span>
                  <ArrowRight size={13} />
                  <span>Live transcript + events</span>
                  <ArrowRight size={13} />
                  <span><SlidersHorizontal size={14} /> Say · inject · mute · transfer</span>
                </div>
              </div>

              <div className="arch-loop arch-loop--light">
                <span className="arch-loop-label">After the call</span>
                <div className="arch-loop-flow">
                  <span>Call ends</span>
                  <ArrowRight size={13} />
                  <span>Summary + transcript + private recording</span>
                  <ArrowRight size={13} />
                  <span><ShieldCheck size={14} /> Server-side recording proxy</span>
                  <ArrowRight size={13} />
                  <span><FileText size={14} /> Note + status on HubSpot contact</span>
                </div>
              </div>
            </div>

            <div className="arch-notes">
              <div>
                <strong>Why a backend proxy?</strong>
                <p>Vapi stores recordings privately. The Express server fetches artifacts with the API key and streams them, including range requests so seeking and downloads work.</p>
              </div>
              <div>
                <strong>Why control via API?</strong>
                <p>Every steering action resolves the current call and its control URL on the server first. That keeps stale UI state from sending commands to a dead call.</p>
              </div>
              <div>
                <strong>Why a CRM in the loop?</strong>
                <p>A call that is not recorded in the CRM did not really happen for a GTM team. Logging is automatic, idempotent per call ID, and never blocks the debrief screen.</p>
              </div>
            </div>
          </section>

          <section className="about-section" id="about-gtm">
            <div className="about-section-head">
              <span className="about-section-num">05</span>
              <h2>How I would take it to market</h2>
            </div>
            <div className="gtm-grid">
              {GTM_CARDS.map((card) => (
                <article className="gtm-card" key={card.label}>
                  <span className="gtm-label">{card.label}</span>
                  <h3>{card.title}</h3>
                  <p>{card.body}</p>
                </article>
              ))}
            </div>

            <div className="gtm-strip">
              <div className="gtm-strip-copy">
                <span className="eyebrow">Pricing hypothesis</span>
                <h3>Charge for completed follow-ups, not seats alone</h3>
                <p>
                  A base workspace fee for the console and CRM sync, plus usage on connected calls.
                  It aligns the price with the value the team already cares about: a booked or
                  confirmed appointment — not another software login.
                </p>
              </div>
              <div className="gtm-strip-tags">
                <span><Target size={15} /> ICP: appointment-led teams</span>
                <span><TrendingUp size={15} /> Entry: missed follow-up audit</span>
                <span><Repeat size={15} /> Retention: CRM data loop</span>
                <span><Users size={15} /> Expansion: more operators &amp; numbers</span>
              </div>
            </div>
          </section>

          <section className="about-section">
            <div className="about-section-head">
              <span className="about-section-num">06</span>
              <h2>What I learned from building it</h2>
            </div>
            <div className="lesson-grid">
              <article className="lesson-card">
                <strong>Latency is a product feature</strong>
                <p>Live listening is only useful if it feels live. Resampling linear16 audio properly through an AudioWorklet and keeping WebSocket handling simple made the difference between a gimmick and a tool.</p>
              </article>
              <article className="lesson-card">
                <strong>State gets stale fast in telephony</strong>
                <p>Calls end while you are looking at them. Transfers complete in the background. The UI has to poll reality, fail fast, and never assume the call is still there because it was a second ago.</p>
              </article>
              <article className="lesson-card">
                <strong>Secrets shape architecture</strong>
                <p>Provider keys, private recordings, and HubSpot tokens stay server-side. Designing around that constraint early prevented a pile of “just expose a signed URL” shortcuts.</p>
              </article>
              <article className="lesson-card">
                <strong>The CRM is the real surface</strong>
                <p>A voice agent is only as good as the record it leaves behind. Mapping outcomes to a follow-up status and writing a clear timeline note turns a demo call into a workflow a team could actually adopt.</p>
              </article>
            </div>
            <div className="roadmap-strip">
              <span className="roadmap-label">If I kept going</span>
              <span>Calendar booking inside the call</span>
              <span>WhatsApp / SMS fallback</span>
              <span>HubSpot workflow triggers</span>
              <span>Team seats &amp; call libraries</span>
              <span>Campaign scheduling by timezone</span>
            </div>
          </section>

          <section className="about-contact" id="about-contact">
            <div className="about-contact-copy">
              <span className="about-kicker about-kicker--light">
                <span className="about-kicker-dot" />
                About me
              </span>
              <h2>About me</h2>
              <p>
                I&apos;m a growth and GTM operator who likes to build the systems I wish teams had. I study
                at Delhi Technological University (DTU) and spend my time around B2B outbound, CRM
                workflows, and product-led growth.
              </p>
              <p>
                Call Control is where I brought those threads together: customer conversations, a real
                product surface, and a CRM feedback loop. If you are working on voice AI, GTM tooling, or
                just want to trade notes — my inbox is open.
              </p>
              <div className="about-contact-actions">
                <a className="btn btn-accent btn-lg" href={`mailto:${EMAIL}`}>
                  <Mail size={16} />
                  {EMAIL}
                </a>
                <a className="btn btn-outline-light btn-lg" href={LINKEDIN} target="_blank" rel="noreferrer">
                  Connect on LinkedIn
                  <ArrowUpRight size={15} />
                </a>
              </div>
              <p className="about-contact-note">
                Delhi Technological University (DTU) · Growth &amp; GTM · B2B outbound · CRM &amp; product
              </p>
            </div>
            <div className="about-contact-card">
              <BrandMark size={54} title="Call Control" />
              <div>
                <span className="about-contact-card-label">Portfolio project</span>
                <strong>Call Control</strong>
                <p>AI voice follow-ups, live human supervision, and a CRM that remembers.</p>
              </div>
              <div className="about-contact-card-links">
                <a href={`mailto:${EMAIL}`}><Mail size={14} /> Email</a>
                <a href={LINKEDIN} target="_blank" rel="noreferrer"><ExternalLink size={14} /> LinkedIn</a>
              </div>
            </div>
          </section>
        </main>

        <footer className="about-footer">
          <div className="about-footer-brand">
            <BrandMark size={28} />
            <span>Call Control — a personal portfolio project by Nikhil Lohia.</span>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            <ArrowLeft size={14} />
            Back to the workspace
          </button>
        </footer>
      </div>
    </div>
  );
};

export default AboutPage;

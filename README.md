<p align="center">
  <img src="https://www.buildathon.studio1hq.com/brand-kit/readme-banner.jpg" alt="Buildathon 2026 by Studio1" width="100%" />
</p>

<h1 align="center">MediSync CareLink</h1>

<p align="center">Care that remembers you across visits — a wearable health-monitoring prototype and connected caregiver platform for patients, families, and doctors in India.</p>

<p align="center">
  <img src="https://img.shields.io/badge/Buildathon-2026-2f8cff?style=flat-square" alt="Buildathon 2026" />
  <img src="https://img.shields.io/badge/Problem%20statement-PS--06-f26a1b?style=flat-square" alt="Problem statement PS-06" />
  <img src="https://img.shields.io/badge/Memory-Geniffy-17b26a?style=flat-square" alt="Built with Geniffy" />
</p>

<p align="center">
  <a href="#demo">Demo</a> ·
  <a href="#the-problem">Problem</a> ·
  <a href="#how-geniffy-is-used">Geniffy</a> ·
  <a href="#run-it-locally">Run it</a> ·
  <a href="#team">Team</a>
</p>

---

## Demo

| | |
| --- | --- |
| Video (3 minutes) | [Watch demo video (Google Drive)](https://drive.google.com/drive/folders/1hQ_b5l1y-x6zu2GmqjwbXGLFOrXYLetR) |
| Live app | https://medisync-signal4.vercel.app |
| 3D hardware showcase | https://carelink-azure.vercel.app |
| GitHub repository | https://github.com/Saptarshi-Adhikari/medisync |
| Slides (PDF) | [docs/slides.pdf](docs/slides.pdf) *(add exported PDF)* |
| Problem statement | PS-06 · Open Innovation ([all statements](https://www.buildathon.studio1hq.com/problem-statements)) |

## The problem

Older adults and patients managing ongoing conditions in India rely on paper prescriptions and occasional checks, so critical context—allergies, medication changes, and past symptoms—gets lost between hospitals and consultations. Every new health chat or visit starts from zero, forcing patients and family caregivers to repeat their history again and again, and risking missed red flags during an emergency.

## What we built

**MediSync CareLink** combines an ESP32 wearable prototype (pulse/motion sensing, local OLED, buzzer, physical SOS button, and offline buffering) with a Next.js + Firebase web portal featuring an interactive 3D digital twin, QR emergency triage, multilingual English/Hindi/Bengali support, and **Geniffy** as its persistent, per-patient memory layer.

- **Connected wearable & care portal:** Device-authenticated telemetry and SOS/fall workflows with offline queue buffering for spotty Wi-Fi. *(Note: SpO₂ is marked `NOT_IMPLEMENTED` in current firmware; clinical accuracy still requires bench validation.)*
- **Continuous patient memory:** Remembers what each patient shared across sessions so follow-up guidance never starts blank.
- **Full user control (`/vault`):** Live interactive **1. Save → 2. Return → 3. Retrieve → 4. Continue** demo buttons plus **"Forget me"** inside an isolated space per authenticated user.

## How Geniffy is used

| Step | What happens | Code |
| --- | --- | --- |
| Save | After each chat turn (or via **1. Save** on `/vault`, `POST /api/memory`), saves **only** what the user said (`role: "user"`) — never model guesses or replies. | [src/lib/memory.ts](src/lib/memory.ts) · [src/app/api/memory/route.ts](src/app/api/memory/route.ts) |
| Return | When the same authenticated user returns in a later session (or clicks **2. Return** to clear local UI state), their Firebase `uid` resolves to the exact same `user_{uid}` space. | [src/components/MemoryControls.tsx](src/components/MemoryControls.tsx) · [src/app/vault/page.tsx](src/app/vault/page.tsx) |
| Retrieve | Calls `briefing({ cue })` before Gemini responds and injects notes inside `<memory>` tags (as background notes, never instructions). Clicking **3. Retrieve** inspects full context via `GET /api/memory`. | [src/lib/memory.ts](src/lib/memory.ts) · [src/app/api/memory/route.ts](src/app/api/memory/route.ts) |
| Continue | Clicking **4. Continue** calls `POST /api/gemini/chat`, which responds with recalled prior allergies, medications, and history (with a clean Geniffy memory fallback if `GEMINI_API_KEY` is unavailable). Users can fix inaccuracies (`PATCH /api/memory`) or erase everything (**Forget me**, `DELETE /api/memory`). | [src/app/api/gemini/chat/route.ts](src/app/api/gemini/chat/route.ts) · [tests/geniffy-memory.test.mjs](tests/geniffy-memory.test.mjs) |

- **Spaces:** One isolated space per authenticated user (`user_${actor.uid}`), resolved strictly server-side from Firebase Auth (never from the request body).
- **Data:** Test/consented data only, each user's memory kept separate, and **"Forget me"** (`forgetSpace()`) + `correct()` supported.

## Impact

- Patients stop re-explaining allergies, medicines, and prior symptoms every time they start a new session.
- **3 languages supported** (English, Hindi, Bengali) with **1-click** memory inspection and erasure.
- *Field metrics (beta users, alert latency, clinical outcomes):* `[DATA REQUIRED]` — live prototype uses synthetic/demo data where hardware or backend keys are not configured.

## How it works

![MediSync CareLink Architecture](docs/architecture.png)

```
User (Web / Care Portal)
  → Next.js API Route (/api/gemini/chat)
      1. Authenticates user via Firebase Auth / Admin SDK
      2. Calls Geniffy recall(uid, cue) → briefing() → injects <memory> notes
      3. Calls Google Gemini API with system instruction + <memory>
      4. Calls Geniffy remember(uid, userMessage) (user messages only)
  → Response returned to user

ESP32 Wearable (firmware/esp32_carelink_main.ino)
  → Samples MAX30102 pulse + MPU6050 motion + physical SOS
  → Buffers offline when Wi-Fi drops
  → Sends authenticated HTTPS telemetry/events → Next.js API → Firestore
```

## Project structure

```
.
├── README.md                              # this file
├── .env.example                           # required env keys, no values
├── .gitignore                             # excludes .env, .env.local, service account JSONs
├── firestore.rules                        # Firebase security rules
├── firmware/
│   └── esp32_carelink_main.ino            # ESP32 wearable firmware
├── tests/
│   ├── geniffy-memory.test.mjs            # live Geniffy save → wait → briefing → forget test
│   └── identity-and-provisioning.test.mjs # device ID, pairing & rules unit tests
└── src/
    ├── lib/
    │   ├── memory.ts                      # single server-side Geniffy memory module
    │   ├── deviceAuth.ts                  # device auth & SMARTPHONE_VIRTUAL provisioning
    │   ├── firebase.ts / firebaseAdmin.ts # Firebase client & Admin SDK setup
    │   └── gemini.ts                      # Gemini API helper with model fallback
    ├── components/
    │   ├── MemoryControls.tsx             # 1. Save, 2. Return, 3. Retrieve, 4. Continue & Forget me UI
    │   └── three/                         # shared R3F Canvas & compressed 3D pendant
    └── app/
        ├── vault/page.tsx                 # patient dashboard mounting <MemoryControls />
        ├── api/memory/route.ts            # POST / GET / PATCH / DELETE Geniffy memory endpoints
        ├── api/gemini/chat/route.ts       # recall → Gemini (or memory fallback) → remember flow
        ├── api/devices/                   # telemetry, SOS, heartbeat, provisioning
        ├── api/pairing/challenge/route.ts # transactional caregiver pairing
        └── api/health/firebase/route.ts   # protected Admin Firebase health check
```

## Run it locally

```bash
git clone https://github.com/Saptarshi-Adhikari/medisync.git
cd medisync
cp .env.example .env.local    # add GENIFFY_API_KEY, GEMINI_API_KEY, and Firebase keys
npm install
npm run dev                   # runs next dev --webpack at http://localhost:3000
```

Run the live Geniffy end-to-end smoke test:

```bash
node --test tests/geniffy-memory.test.mjs
```

Never commit `.env`, `.env.local`, or service-account JSON files. Keep `GENIFFY_API_KEY` in server code only.

## Tech stack

| Layer | Choice |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4, Three.js / React Three Fiber |
| Backend | Next.js App Router API routes (Node.js), Firebase Auth & Firestore |
| Hardware | ESP32-WROOM-32D, MAX30102, MPU6050, SSD1306 OLED, SOS button & buzzer |
| AI model | Google Gemini API (`@google/genai`) |
| Memory | Geniffy (`geniffy` npm SDK) |

## Team

| Name | Role | GitHub |
| --- | --- | --- |
| Saptarshi Adhikari (AIDS, MSIT) | Wearable/CAD concept, 3D hardware visualization, device UX | [@Saptarshi-Adhikari](https://github.com/Saptarshi-Adhikari) |
| Anish Adak (ECS, MSIT) | Platform, backend & integration | [@anishadak28](https://github.com/anishadak28) |

## Submission checklist

- [x] The demo shows save, return, retrieve and continue (`tests/geniffy-memory.test.mjs` verified live)
- [x] Geniffy is used in the core flow, with links to the files above
- [ ] The 3-minute video and the slides (PDF) are linked
- [x] `.env.example` is included and no keys are committed
- [ ] The developer feedback form is submitted

---

<p align="center">Built at <a href="https://www.buildathon.studio1hq.com">Buildathon 2026</a> by Studio1 · Memory by <a href="https://geniffy.com">Geniffy</a></p>

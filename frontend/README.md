# AuraGen: Self-Healing Generative UI via Cognitive Load

AuraGen is a web dashboard that watches how a user interacts with it, estimates their cognitive load, and simplifies the interface automatically when the user seems confused.

## Features

- **Overview tab:** cognitive load score, telemetry status, adaptive mode status and backend status.
- **Telemetry tab:** live counts of clicks, rage clicks (3 or more clicks within 1 second) and page views, plus the score and its source (Backend or Local).
- **Adaptive UI tab:** a simplified financial form (income, expenses, savings) that appears automatically at high load.
- **Auto-adaptation:** when the cognitive load reaches 70 or more, the Overview switches to a simplified view.

## Screenshots

### Overview Dashboard
![Overview](screenshots/overview.png)

### Simplified Interface
![Simplified](screenshots/simplified.png)

### Adaptive UI
![Adaptive](screenshots/adaptive.png)

### Telemetry Dashboard
![Telemetry](screenshots/telemetry.png)

## Architecture

```text
Browser (Next.js + React)
   |  tracks clicks, rage clicks, page views
   |  POST /api/telemetry
   |  POST /api/cognitive-load  -> returns score
   |  POST /api/adaptive-ui     -> returns adaptiveMode
   v
Node.js + Express backend (port 5000)
```

1. The frontend records user interaction in the browser.
2. It sends the counts to the backend after a short delay.
3. The backend calculates the cognitive load: `clicks x 2 + rage clicks x 10 + page views`, capped at 100.
4. The backend decides the adaptive mode: on when the load is 70 or more.
5. The frontend shows the score and switches to the simplified UI.
6. If the backend is offline, the frontend calculates the score locally with the same formula, and the Telemetry tab shows the source as "Local".

## Tech Stack

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express
- **Tools:** Git, GitHub, VS Code

## How to Run

Backend:

```bash
cd server
npm install
node app.js
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000

## Team

- Monisha R: Frontend (Next.js, React, telemetry, adaptive UI)
- Vaishnavi: Backend (Node.js, Express APIs)

## Current Scope and Future Work

- The current version uses a rule-based formula for cognitive load.
- Planned: mouse velocity and hesitation tracking, WebSockets for live streaming, and an LLM that generates the simplified UI on the fly.
# UWOSP Fundraising Thermometer

An interactive, real-time fundraising thermometer built for the **UWOSP Ramadan Iftar 2026** event. Features a beautifully designed display screen and a backend admin panel to manage donations and goals.

## Features

- **Display Screen (`/`)** — A full-screen, presentation-ready thermometer with animated fill, confetti on goal reached, and elegant Islamic-themed design (Playfair Display typography, crimson/gold palette, geometric patterns, arch decorations).
- **Admin Panel (`/admin`)** — Set the fundraising goal, add donations, and reset all data. Changes sync to the display screen within 2 seconds via polling.
- **Fullscreen Mode** — Toggle fullscreen on the display screen for projector/TV use.
- **Confetti Celebration** — Fires confetti when the fundraising goal is reached.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Framer Motion, TanStack React Query
- **Backend:** Node.js, Express 5, TypeScript
- **Routing:** Wouter (client-side)
- **Storage:** In-memory (resets on server restart)

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [npm](https://www.npmjs.com/) (comes with Node.js)

## Running Locally

### 1. Clone or download the project

```bash
git clone <repository-url>
cd <project-folder>
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

This starts both the Express backend and Vite frontend on **port 5000**.

### 4. Open in your browser

- **Display screen:** [http://localhost:5000](http://localhost:5000)
- **Admin panel:** [http://localhost:5000/admin](http://localhost:5000/admin)

## Usage

1. Open the **admin panel** at `/admin` to set your fundraising goal and add donations.
2. Open the **display screen** at `/` on a projector or large screen for your event.
3. As donations are added via the admin panel, the thermometer updates automatically every 2 seconds.
4. Click the fullscreen button (top-left corner) to enter fullscreen mode for presentations.

## Building for Production

```bash
npm run build
npm start
```

The production server runs on port 5000.

## Project Structure

```
├── client/                  # Frontend (React + Vite)
│   ├── src/
│   │   ├── pages/
│   │   │   ├── thermometer.tsx   # Display screen
│   │   │   └── admin.tsx         # Admin panel
│   │   ├── App.tsx               # Router setup
│   │   └── main.tsx              # Entry point
│   └── index.html
├── server/                  # Backend (Express)
│   ├── index.ts             # Server entry
│   ├── routes.ts            # API endpoints
│   └── storage.ts           # In-memory data store
├── shared/
│   └── schema.ts            # Shared types/schemas (Zod)
├── package.json
└── README.md
```

## API Endpoints

| Method | Endpoint                   | Description              |
|--------|---------------------------|--------------------------|
| GET    | `/api/fundraiser`          | Get current fundraiser state |
| POST   | `/api/fundraiser/goal`     | Set the goal amount      |
| POST   | `/api/fundraiser/donate`   | Add a donation           |
| POST   | `/api/fundraiser/reset`    | Reset all data           |

## Notes

- Data is stored **in-memory** and will reset when the server restarts.
- No database or external services are required to run the project.
- The display page is optimized for landscape/widescreen displays.

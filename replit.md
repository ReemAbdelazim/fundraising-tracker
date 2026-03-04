# Fundraising Thermometer

## Overview
An editable fundraising thermometer application with two screens:
1. **Display Screen** (`/`) - Beautiful thermometer visualization with gold goal, blue fill, and large percentage display
2. **Admin Screen** (`/admin`) - Manage fundraiser by setting goals and adding donations

## Architecture
- **Frontend**: React + Vite with TailwindCSS and shadcn/ui components
- **Backend**: Express.js with in-memory storage
- **Routing**: wouter for client-side routing
- **State**: TanStack Query with 2-second polling for real-time updates between screens

## Key Files
- `shared/schema.ts` - Zod schemas for Fundraiser, Donation types
- `server/storage.ts` - In-memory storage for fundraiser data
- `server/routes.ts` - API endpoints: GET /api/fundraiser, POST /api/fundraiser/goal, POST /api/fundraiser/donate
- `client/src/pages/thermometer.tsx` - Display thermometer page
- `client/src/pages/admin.tsx` - Admin management page
- `client/src/App.tsx` - Router setup

## Data Model
- Fundraiser: { goal, totalRaised, donations[] }
- Donation: { id, amount, createdAt }

## API Endpoints
- `GET /api/fundraiser` - Get current fundraiser state
- `POST /api/fundraiser/goal` - Set fundraising goal { goal: number }
- `POST /api/fundraiser/donate` - Add donation { amount: number }

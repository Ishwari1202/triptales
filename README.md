# TripTales

**Every trip has a story.**

TripTales is a travel-memory web application for organizing trip photos, chronological timelines, visited places, scrapbook stories, and travel journals. This repository is configured as a **frontend-only static Vite + React application** ready for deployment on **Vercel**.

---

## Frontend-Only Demo Mode

- **Sample Trips & Dashboard**: Browse sample trip spaces, search, filter by privacy level, favourite trips, and create or remove demo trips stored locally in your browser (`localStorage`).
- **Trip Workspace (7 Tabs)**:
  - `Overview`: Trip cover, summary, member avatars, stats, and recent uploads.
  - `Gallery`: Date-grouped media grid, local browser file preview with Web Crypto SHA-256 duplicate hash detection, favourites, downloads, and full-screen Lightbox.
  - `Timeline`: Day-by-day `Morning` / `Afternoon` / `Evening` chapters and timeline note composer.
  - `Memories`: Digital scrapbook cards with local likes and comments.
  - `Places / Map`: Interactive topographic route canvas with location pins linked to photos.
  - `Members`: Local demo member roster and role previews.
  - `Trip Story`: Editorial magazine view with editable opening narrative.
- **Features Requiring a Future Backend**: Secure user accounts/authentication, cross-device database persistence, cloud photo/video storage, live multi-user collaboration/invite emails, and server-side AI story generation.

---

## Local Development & Vercel Deployment

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the Vite development server:
   ```bash
   npm run dev
   ```
3. Run TypeScript checks and production build (`dist/`):
   ```bash
   npm run lint
   npm run build
   ```
4. Deploy to Vercel:
   ```bash
   npx vercel --prod
   ```

# Visit Nepal - Bagmati Pradesh Tourism Portal

Full-stack **Visit Nepal & Bagmati Pradesh Tourism & Tourist Guide** application built with React, Vite, Tailwind CSS v4, Express 5, and PostgreSQL.

## Repository
- GitHub: `https://github.com/shahbhagirath05-sketch/Bagmati-Tourism`
- Approach Walkthrough Video (under 5m 59s): `<!-- Paste your Loom / YouTube / Drive video link here before submitting -->`

## Sprint 2 Deliverables
1. **Backend Middleware (`backend/src/middleware/`)**
   - `logger.js` — Logs incoming HTTP method and request URL.
   - `authMiddleware.js` (`protect`) — Verifies the JWT cookie (`token`) and attaches `req.userId` for protected routes (`/api/auth/me`, `/api/itineraries`).
   - `notfound.js` (`notFound`) — Returns JSON `404` for unmatched API routes.
   - `errorHandler.js` (`errorHandler`) — Centralized Express error handler for malformed JSON, PostgreSQL unique constraints (`23505`), `AppError` validation/auth errors, and `500` fallbacks.
2. **Frontend Folder Structure (`frontend/src/`)**
   - `components/auth/` — Authentication card wrapper (`AuthCard.jsx`)
   - `components/landing/` — Landing sections (`Hero.jsx`, `Features.jsx`, `FeatureCard.jsx`, `HowItWorks.jsx`, `CallToAction.jsx`)
   - `components/layout/` — Shared shell (`Layout.jsx`, `Navbar.jsx`, `Footer.jsx`, `Container.jsx`)
   - `components/tourism/` — Bagmati tourism modules (`DestinationExplorer.jsx`, `StayExplorer.jsx`, `FoodByLocation.jsx`, `GoogleMapsExplorer.jsx`, `ItineraryBuilder.jsx`, `GuideDirectory.jsx`, `VisitorTools.jsx`)
   - `components/ui/` — Reusable primitives (`Alert.jsx`, `Button.jsx`, `Card.jsx`, `Input.jsx`, `PasswordInput.jsx`)
   - `data/` — Bagmati Pradesh districts, destinations, stays, food, guides, and templates (`bagmatiData.js`)
   - `pages/` — Route pages (`Home.jsx`, `Login.jsx`, `Register.jsx`, `Terms.jsx`, `NotFound.jsx`)
   - `utils/` — Client-side form validation (`validators.js`)
3. **Pages Implemented**
   - **Landing Page** (`/`) — `frontend/src/pages/Home.jsx`
   - **Login Page** (`/login`) — `frontend/src/pages/Login.jsx`
   - **Register Page** (`/register`) — `frontend/src/pages/Register.jsx`
   - **Terms & Conditions Page** (`/terms`) — `frontend/src/pages/Terms.jsx`
   - **404 Page** (`*`) — `frontend/src/pages/NotFound.jsx`

## Sprint 3 Deliverables
1. **Backend Auth & CORS Updates (`backend/`)**
   - `server.js` — Added credentialed CORS headers (`CLIENT_URL`) alongside Vite `/api` proxy support for `/api/auth` and `/api/itineraries`.
   - `src/controllers/authController.js` — Updated `login` to return `created_at` alongside `id`, `name`, `email`, and `role` (matching `register` and `me`), while issuing the `httpOnly` JWT cookie (`token`).
2. **Frontend Auth Integration & Routing (`frontend/src/`)**
   - `App.jsx` — Hydrates the active user session via `GET /api/auth/me` with an `authLoading` guard, handles `POST /api/auth/logout`, and mounts the `/dashboard` route.
   - `pages/Register.jsx` — Connects registration form to `POST /api/auth/register`, creates hashed-password users in PostgreSQL, and redirects to `/login`.
   - `pages/Login.jsx` — Connects login form to `POST /api/auth/login` (`credentials: "include"`), updates session state, and redirects to `/dashboard`.
   - `components/layout/Navbar.jsx` & `components/landing/CallToAction.jsx` — Adds `Dashboard` links and authenticated user controls (`Namaste, <name>`, `Log out`).
3. **Dashboard Page Implemented**
   - **Dashboard Page** (`/dashboard`) — `frontend/src/pages/Dashboard.jsx` verifies the authenticated session via `GET /api/auth/me`, displays the user's **User Name**, **Role**, **Email**, and **Date & Time Created** (`created_at`), and lists/deletes saved Bagmati itineraries from `/api/itineraries`.

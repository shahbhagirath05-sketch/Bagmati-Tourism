# Visit Nepal - Bagmati Pradesh Tourism Portal

Full-stack **Visit Nepal & Bagmati Pradesh Tourism & Tourist Guide** application built with React, Vite, Tailwind CSS v4, Express 5, and PostgreSQL.

## Repository
- GitHub: `https://github.com/shahbhagirath05-sketch/Bagmati-Tourism` (branch `sprint-4`)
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


## Sprint 4 Deliverables (Added for Full Parity with WEBDEV_39BATCH_FULL)
1. **Backend Security, Uploads, Password Reset & Admin (`backend/`)**
   - Packages added: `cors`, `express-rate-limit`, `multer`, `nodemailer`.
   - `src/config/paths.js` & `src/config/seedAdmin.js` — Upload root directory and optional admin seeding (`ADMIN_EMAIL`, `ADMIN_PASSWORD`).
   - `src/models/passwordResetModel.js` & `src/models/userModel.js` — `password_resets` table, `avatar_path` column migration, `upsertAdmin`, `findAllUsers`, `updateRole`, and `setAvatar`.
   - `src/middleware/upload.js`, `src/middleware/checkFileSignature.js`, `src/middleware/rateLimit.js` — Multer uploaders, magic-byte file verification, and password reset rate limiters.
   - `src/middleware/authMiddleware.js` — Attaches full `req.user` and exports `authorize(...roles)`.
   - `src/middleware/errorHandler.js` — Handles `LIMIT_FILE_SIZE` (`413`) and `LIMIT_UNEXPECTED_FILE` (`400`).
   - `src/utils/files.js`, `src/utils/mailer.js`, `src/utils/emailTemplates.js` — Safe upload removal and console/ethereal/SMTP email sending.
   - `src/controllers/passwordController.js`, `src/controllers/profileController.js`, `src/controllers/adminController.js` + `src/routes/profileRoutes.js`, `src/routes/adminRoutes.js`.
   - `src/scripts/showUsers.js` & `src/scripts/resetUsers.js` — Database maintenance scripts.
   - `server.js` — Uses `cors` package, serves `/uploads/avatars`, mounts `/api/profile` and admin-only `/api/admin`.
2. **Frontend Architecture, Auth Guards, Profile & Admin (`frontend/src/`)**
   - `api/` — `client.js`, `auth.js`, `profile.js`, `itineraries.js`, `destinations.js`, `guides.js`, `admin.js`.
   - `context/` — `AuthContext.js`, `AuthProvider.jsx`, `ToastContext.js`, `ToastProvider.jsx`.
   - `hooks/` — `useAuth.js`, `useToast.js`, `useDebounce.js`.
   - `routes/` — `ProtectedRoute.jsx`, `GuestRoute.jsx`, `RoleRoute.jsx`.
   - `components/ui/Avatar.jsx`, `components/ui/ToastContainer.jsx`, `components/profile/AvatarUploader.jsx`.
   - `pages/` — `About.jsx`, `ForgotPassword.jsx`, `ResetPassword.jsx`, `Profile.jsx`, `Forbidden.jsx`, `AdminUsers.jsx`, `GuideDashboard.jsx`, `ManageDestinations.jsx`.
   - `utils/urls.js` & strengthened `utils/validators.js` (`validateRegister`, `validateLogin`, `validateForgot`, `validateReset`, `validateDestinationForm`).
   - `App.jsx` — Lazy-loaded routes wrapped in `Suspense`, `GuestRoute`, `ProtectedRoute`, and `RoleRoute`.
   - `public/favicon.svg` & `.env.example` added.
4. **Final Project Deliverables (User & Admin CRUDs, Mandatory User Avatars, File Uploads & Editorial UI)**
   - **Mandatory User Profile Picture vs. Optional Admin Avatar**:
     - `POST /api/auth/register` runs `uploadAvatar` + `checkFileSignature` and requires a JPG/PNG/WebP picture for traveler signups (`frontend/src/pages/Register.jsx`).
     - `DELETE /api/profile/avatar` permits admins (`role === "admin"`) to remove their avatar (`403` for regular users), and `ProtectedRoute.jsx` redirects non-admin users without an avatar to `/profile`.
     - `POST /api/admin/users` & `DELETE /api/admin/users/:id` in `adminRoutes.js` allow administrators to create users/admins (avatar optional only for `admin`) and remove accounts (`frontend/src/pages/AdminUsers.jsx`).
   - **Additional Full CRUD Modules & File Uploads**:
     - **Travel Permits & Documents Vault (`/api/documents`, `/documents`)** — `documentModel.js`, `documentController.js`, `documentRoutes.js`, `TravelDocuments.jsx`. Users upload PDF/JPG/PNG/WebP permits (`uploadDocument` + magic-byte validation); Admins can verify/reject submissions and publish official province brochures (`isOfficial`).
     - **Destination Field Reviews (`/api/reviews`, `/destinations`)** — `reviewModel.js`, `reviewController.js`, `reviewRoutes.js`, `Destinations.jsx`. Travelers create, edit, and delete reviews with optional field photo uploads (`uploadReviewPhoto`); Admins can feature, hide, or remove reviews.
     - **Destination Image Upload (`POST / PUT /api/destinations`)** — Guides & Admins can attach uploaded image files (`uploadDestinationImage`) alongside destination details in `ManageDestinations.jsx`.
   - **Responsive Classroom Pages & Custom Photography (`frontend/public/images/`)**:
     - Editorial Warm Ivory + Crimson & Mountain Pine typography (`Fraunces` + `Plus Jakarta Sans`), full-width `max-w-[1600px]` responsive layout (`Container.jsx`), dedicated `/destinations`, `/guides`, `/documents`, `/about`, `/profile`, `/guide`, `/manage/destinations`, and `/admin/users` pages, and custom Bagmati photography (`bagmati-hero.jpg`, `langtang-trek.jpg`, `chitwan-safari.jpg`, `bhaktapur-heritage.jpg`).
   - **Complete Postman Collection**:
     - `postman/Visit-Nepal-Bagmati-Portal.postman_collection.json` updated across 10 folders covering every endpoint.

## Guide Role Workflow
1. **Backend (`backend/`)**
   - `src/models/guideModel.js` — PostgreSQL tables `guide_profiles` and `guide_bookings`.
   - `src/controllers/guideController.js` & `src/routes/guideRoutes.js` — Mounted at `/api/guides` (protected):
     - `GET /api/guides/me/profile` & `PUT /api/guides/me/profile` (`guide`, `admin`) — Create/update public guide profile.
     - `GET /api/guides/bookings/incoming` (`guide`, `admin`) — List incoming booking requests (all bookings for `admin`).
     - `PUT /api/guides/bookings/:id/status` (`guide`, `admin`) — Confirm or decline a booking.
     - `POST /api/guides/bookings`, `GET /api/guides/bookings/mine`, `PUT /api/guides/bookings/:id/cancel` — Traveler booking workflow.
   - `GET /api/tourism/guides` now merges published database guide profiles with the default catalog guides.
2. **Frontend (`frontend/src/`)**
   - `api/guides.js` — Guide profile and booking API helpers.
   - `pages/GuideDashboard.jsx` — Protected `/guide` portal for `guide` and `admin` roles to manage their public profile and respond to booking requests.
   - `components/tourism/GuideDirectory.jsx` — Sends real booking requests to PostgreSQL with optional notes and live cost estimation.
   - `pages/Dashboard.jsx` — Shows **My Guide Bookings** with status pills and cancel action.

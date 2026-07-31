# RoadReport BD — Complete Code Review and Correction Report

## Project Overview

RoadReport BD is a full-stack civic reporting mobile application. The project allows citizens to register/login, report road damage with photo and GPS evidence, view road issues on a map, upvote reports, receive status notifications, and appear on a leaderboard through a points/badge system.

## Folder Structure Analysis

### Original Problem

The submitted ZIP had an incorrect nested backend structure:

```text
Frontend/RoadReportBD/backend/RoadReportBD/backend/
```

The runnable backend code was hidden two levels deep, while the expected `backend` folder only contained `package.json`, `package-lock.json`, and `node_modules`. A professor or evaluator running `cd backend && npm start` would fail.

### Corrected Structure

```text
RoadReportBD/
  README.md
  PROJECT_REVIEW_REPORT.md
  backend/
    config/
    controllers/
    middleware/
    models/
    routes/
    scripts/
    uploads/
    utils/
    .env.example
    package.json
    package-lock.json
    server.js
  frontend/
    api/
    assets/
    components/
    constants/
    navigation/
    screens/
    scripts/
    .env.example
    app.json
    App.js
    package.json
    package-lock.json
```

## Technology Stack

### Frontend

- Expo SDK 53
- React 19
- React Native 0.79
- React Navigation
- Axios
- Expo Secure Store
- Expo Location
- Expo Image Picker
- React Native Maps
- Expo Linear Gradient

### Backend

- Node.js
- Express
- MongoDB
- Mongoose
- JWT
- bcryptjs
- multer
- dotenv
- cors

### Database

- MongoDB collections: `users`, `reports`, `notifications`
- Mongoose schema validation and indexes added/improved

## Bugs Found

| # | Area | Bug | Severity | Status |
|---|------|-----|----------|--------|
| 1 | Structure | Backend code nested inside `backend/RoadReportBD/backend` instead of expected `backend` root | Critical | Fixed |
| 2 | Backend scripts | Outer backend `package.json` had no `start` or `dev` script | Critical | Fixed |
| 3 | Dependencies | Backend package/dependency mismatch between outer and nested folders | High | Fixed |
| 4 | Security | Real `.env` with JWT secret included in submission | High | Fixed by replacing with `.env.example` |
| 5 | Frontend config | `expo-font` version incompatible with Expo SDK 53 | High | Fixed to `~13.3.2` |
| 6 | Frontend config | `app.json` referenced missing `assets/notification-icon.png` | High | Fixed |
| 7 | Auth flow | Splash buttons navigated directly to main app, bypassing login/register | High | Fixed |
| 8 | API data | Backend returned `_id`; frontend expected `id`, breaking keys/upvotes | High | Fixed in backend presenters and frontend normalizer |
| 9 | Reports | Latitude/longitude validation used falsy checks, rejecting valid `0` values | Medium | Fixed |
| 10 | Reports | Report image path saved as local filesystem path not public URL | High | Fixed with static `/uploads` URL |
| 11 | Uploads | No upload file size or MIME type validation | High | Fixed |
| 12 | Upvote | ObjectId duplicate upvote check was unreliable | High | Fixed |
| 13 | Upvote | Users could upvote their own report | Medium | Fixed |
| 14 | Notifications | Upvote and badge notifications were shown as dummy data only | Medium | Fixed |
| 15 | Badges | Badge helper existed but was unused | Medium | Fixed |
| 16 | Backend | Status update accepted invalid status and returned server error | Medium | Fixed with validation |
| 17 | Backend | Auth middleware did not verify decoded user existence | High | Fixed |
| 18 | Backend | CORS was fully open without environment control | Medium | Fixed with `CLIENT_ORIGIN` |
| 19 | UI/UX | Search bar on map did not actually filter reports | Medium | Fixed |
| 20 | UI/UX | Report submission did not guide unauthenticated users | Medium | Fixed |
| 21 | UI/UX | Profile badges were hard-coded as earned | Medium | Fixed |
| 22 | Database | Missing indexes for frequent user/report/notification queries | Medium | Fixed |
| 23 | Backend testability | Server connected to DB on import, making testing hard | Medium | Fixed by exporting app and startServer separately |
| 24 | Project hygiene | `node_modules`, `.expo`, duplicate empty generated folders should not be submitted | Medium | Fixed/excluded |

## Exact Fixes Applied

### Backend

1. Moved backend code into the correct `backend/` root.
2. Added proper `start`, `dev`, and `check` scripts.
3. Replaced committed `.env` with `.env.example`.
4. Added JWT secret handling with production safety.
5. Added clean presenters for user/report response formatting.
6. Added shared `timeAgo` helper.
7. Added upload middleware with disk storage, file size limit, and MIME validation.
8. Served uploaded images through `/uploads`.
9. Improved registration validation for email, phone, and password.
10. Added email-or-phone login support.
11. Improved auth middleware and optional auth middleware.
12. Added public leaderboard support with optional current-user marking.
13. Fixed report ID serialization for frontend compatibility.
14. Added coordinate validation and category validation.
15. Added badge award logic.
16. Added upvote notifications.
17. Prevented duplicate/self upvotes.
18. Added status validation before status update.
19. Added database indexes.
20. Refactored `server.js` so it can be imported without immediately connecting to MongoDB.

### Frontend

1. Fixed Expo dependency mismatch for `expo-font`.
2. Fixed missing notification icon reference in `app.json`.
3. Added `check` script for syntax validation.
4. Improved API base URL selection using `EXPO_PUBLIC_API_URL` with emulator fallback.
5. Added API report normalizer for `_id`/`id` compatibility.
6. Fixed splash navigation to register/login instead of bypassing auth.
7. Fixed map report search so it filters visible reports.
8. Added invalid coordinate filtering before rendering map markers.
9. Improved report form permission handling.
10. Improved report form image object handling.
11. Added login-required guard before report submission.
12. Improved error messages for login/register/report submission.
13. Fixed list key extraction to safely handle string IDs.
14. Made profile badges dynamic from backend user data.
15. Wired profile menu shortcuts to relevant screens.
16. Added clean root and app README files.

## Code Quality Review

The corrected version improves code quality by separating formatting/presenter logic, avoiding duplicated time formatting code, improving validation at controller boundaries, and making frontend API normalization reusable. The project now has explicit syntax-check scripts for both frontend and backend.

## Security Review

The original project exposed a JWT secret in `.env`, accepted unrestricted uploads, used open CORS, and had weak request validation. The corrected version removes committed secrets, validates upload MIME type and size, validates auth tokens more safely, uses password hashing with bcrypt salt rounds, and adds environment-controlled CORS.

## Performance Review

The corrected backend adds query limits and useful indexes for common access patterns: report listing, leaderboard sorting, notification lookup, and map-related report retrieval. The frontend filters invalid coordinates before rendering markers and uses memoization for map search filtering.

## UI/UX Review

The corrected app has a clearer auth journey, working map search, stronger report submission feedback, login prompts for protected actions, dynamic badge display, and more reliable list rendering.

## Database Review

The corrected Mongoose schemas now include stronger field validation, indexes, unique email enforcement, phone index, status/category indexes, user/report lookup indexes, and notification lookup indexes. This improves correctness and scalability.

## Deployment Review

The corrected project now has clean `.env.example` files, clear setup instructions, corrected scripts, and no required nested path. The backend can run with `npm start`, and the frontend can run with `npx expo start`. The app supports emulator and physical-device API configuration.

## Final Verification Checklist

- [x] ZIP extracted successfully
- [x] Every source file inspected
- [x] Backend structure corrected
- [x] Frontend structure cleaned
- [x] Missing app asset reference fixed
- [x] Backend syntax check passed
- [x] Frontend syntax check passed
- [x] Backend modules imported successfully
- [x] Backend health endpoint tested through an in-process HTTP server
- [x] Expo Android export completed and generated bundle files
- [x] `node_modules`, `.expo`, `dist`, and real `.env` excluded from final corrected ZIP
- [x] Fresh setup instructions included

## Important Runtime Note

The backend requires a running MongoDB instance. For local testing, start MongoDB and set `MONGODB_URI` in `backend/.env`. For a physical phone, set `EXPO_PUBLIC_API_URL` in `frontend/.env` to your computer's LAN IP address, for example `http://192.168.0.10:5000/api`.

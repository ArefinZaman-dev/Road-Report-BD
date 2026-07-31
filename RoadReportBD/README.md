# RoadReport BD — Real-World Ready Version

RoadReport BD is a full-stack civic road-damage reporting system. Citizens submit road issues from a mobile app, and administrators verify, approve, reject, track, and resolve reports from a secure web dashboard.

## Production-style workflow

1. Citizen submits report from the mobile app with photo, GPS location, category, and description.
2. Report is saved as `pending`.
3. Admin/moderator reviews the report from `/admin`.
4. Admin updates status: `approved`, `rejected`, `in_progress`, or `resolved`.
5. Citizen receives in-app notifications for status changes.
6. Approved reports appear on the public map and can receive upvotes.
7. Leaderboard rewards verified reports and community support.

## Project structure

```text
RoadReportBD/
  backend/              Node.js, Express, MongoDB API, uploads, admin dashboard
  frontend/             Expo / React Native citizen mobile app
  PROJECT_REVIEW_REPORT.md
  REAL_WORLD_UPGRADE_REPORT.md
```

## Quick start

### Backend

```bash
cd backend
cp .env.example .env
npm install
npm run check
npm run create-admin
npm start
```

Backend API:

```text
http://localhost:5000/api/health
```

Admin dashboard:

```text
http://localhost:5000/admin
```

Default admin is created from `.env` values:

```env
ADMIN_EMAIL=admin@roadreportbd.local
ADMIN_PASSWORD=ChangeThisAdminPassword123!
```

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run check
npx expo start --clear
```

For phone testing, set `frontend/.env` like this:

```env
EXPO_PUBLIC_API_URL=http://YOUR_LAPTOP_WIFI_IP:5000/api
EXPO_PUBLIC_GOOGLE_MAPS_KEY=your_google_maps_api_key_here
```

## Real-world deployment recommendation

- Backend: Render, Railway, DigitalOcean, AWS, or VPS
- Database: MongoDB Atlas
- File storage: Cloudinary or AWS S3 for production image storage
- Admin dashboard: served from backend `/admin`, or later separated to Vercel/Netlify
- Mobile app: Expo EAS build and Play Store release
- API URL in production: `https://api.yourdomain.com/api`

## Important production security settings

Never deploy with local/demo secrets. In production, use:

```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://...
JWT_SECRET=a_long_random_secret_at_least_32_chars
CLIENT_ORIGIN=https://your-admin-or-app-domain.com
PUBLIC_BASE_URL=https://api.yourdomain.com
```

Do not commit `.env`, uploads, node_modules, or build artifacts.

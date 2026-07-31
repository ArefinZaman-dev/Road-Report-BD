# RoadReport BD Backend

Node.js + Express + MongoDB backend with built-in admin dashboard.

## Setup

```bash
cd backend
cp .env.example .env
npm install
npm run check
npm run create-admin
npm start
```

## URLs

```text
API health: http://localhost:5000/api/health
Admin dashboard: http://localhost:5000/admin
Uploads: http://localhost:5000/uploads/<filename>
```

## Admin credentials

Set these in `.env` before running `npm run create-admin`:

```env
ADMIN_EMAIL=admin@roadreportbd.local
ADMIN_PASSWORD=ChangeThisAdminPassword123!
```

## Status workflow

```text
pending -> approved -> in_progress -> resolved
pending -> rejected
```

## Main collections

- `users`
- `reports`
- `notifications`
- `auditlogs`

## Production checklist

- Set `NODE_ENV=production`
- Use MongoDB Atlas or production MongoDB
- Use a strong `JWT_SECRET`
- Set `CLIENT_ORIGIN` to trusted domains only
- Set `PUBLIC_BASE_URL` to your deployed API URL
- Use HTTPS
- Move image uploads to Cloudinary/AWS S3 for scalable production use

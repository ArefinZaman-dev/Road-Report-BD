# RoadReport BD — Real-World Upgrade Report

## What was added

### 1. Admin Dashboard

A production-style admin dashboard was added under:

```text
backend/public/admin/
```

It is served from:

```text
http://localhost:5000/admin
```

Dashboard features:

- Admin/moderator login
- Report statistics
- Pending, approved, rejected, in-progress, and resolved report management
- Search/filter reports by status, category, and keyword
- View reporter details, photo, coordinates, and description
- Approve, reject, mark in progress, or mark resolved
- User management
- Role management for admin accounts
- Account enable/disable controls
- Audit log screen for admin accountability

### 2. Real-world report status workflow

The report lifecycle was upgraded from:

```text
pending → in_progress → resolved
```

to:

```text
pending → approved → in_progress → resolved
pending → rejected
```

### 3. Admin notes and status history

Each report now stores:

- `admin_note`
- `status_history`
- `changed_by`
- `changed_at`

This makes the system accountable and suitable for real administrative review.

### 4. Audit logging

A new `AuditLog` model records important admin actions, including:

- Report status updates
- User role changes
- Account enable/disable actions

### 5. Reward system made more realistic

Submitted reports are no longer treated as verified automatically. Reports remain pending until admin verification. Points are awarded after a report is approved, moved in progress, or resolved.

### 6. Security improvements

- Fixed Mongoose password hashing hook
- Removed duplicate email index warning
- Added account active/inactive control
- Added role-based admin protection
- Added basic rate limiting for auth routes
- Added NoSQL-style unsafe key rejection
- Added safer production error messages
- Added basic security headers
- Improved CORS configuration support
- Added admin bootstrap script

### 7. Mobile app improvements

- Added support for `approved` and `rejected` statuses
- My Reports now includes pending, approved, rejected, in-progress, and resolved filters
- Pending reports are clearly described as waiting for admin review
- Upvotes are only enabled for approved public reports
- Leaderboard supports small datasets correctly
- Public map shows approved/in-progress/resolved reports only

## New backend endpoints

```text
GET    /api/admin/stats
GET    /api/admin/reports
GET    /api/admin/reports/:id
PATCH  /api/admin/reports/:id/status
GET    /api/admin/users
PATCH  /api/admin/users/:id/role
PATCH  /api/admin/users/:id/active
GET    /api/admin/audit-logs
```

All admin endpoints require JWT authentication and admin/moderator role, except role/user control and audit logs which require admin role.

## Admin creation

Create or update an admin account using:

```bash
cd backend
npm run create-admin
```

The script uses these `.env` values:

```env
ADMIN_NAME=System Admin
ADMIN_EMAIL=admin@roadreportbd.local
ADMIN_PHONE=01000000000
ADMIN_PASSWORD=ChangeThisAdminPassword123!
```

## Verification completed

- Backend/admin JavaScript syntax check passed.
- Backend server imported successfully after Express route validation.
- Frontend JavaScript syntax check passed.
- Expo Android export completed and produced bundle output.
- Backend package audit: 0 vulnerabilities after install.

## Notes before real deployment

For true public production use, move uploaded images from local `/uploads` storage to Cloudinary or AWS S3, deploy MongoDB to Atlas, configure HTTPS, and replace all local URLs/secrets with secure production values.

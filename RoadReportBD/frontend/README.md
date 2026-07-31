# RoadReport BD Mobile App

Expo / React Native citizen app for reporting road damage.

## Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run check
npx expo start --clear
```

## Local phone testing

Phone and laptop must be on the same Wi-Fi network. Put your laptop IPv4 address in `.env`:

```env
EXPO_PUBLIC_API_URL=http://YOUR_LAPTOP_IP:5000/api
EXPO_PUBLIC_GOOGLE_MAPS_KEY=your_google_maps_api_key_here
```

Example:

```env
EXPO_PUBLIC_API_URL=http://192.168.0.175:5000/api
```

## Production behavior

- Submitted reports are pending until admin review.
- Only approved, in-progress, and resolved reports are shown publicly on the map.
- Rejected reports stay visible to the submitting user in My Reports with admin note.
- Upvotes are disabled until a report is approved.
- Leaderboard uses verified report points and upvotes.

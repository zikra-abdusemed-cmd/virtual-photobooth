# Little Booth

Little Booth makes temporary, two-person photobooth rooms. Camera calls use Daily's custom call SDK; the UI, photo composition, decoration, and downloads stay in the browsers. The app does not upload or save captured photos. Daily carries live camera video, and room recording is disabled.

## Run locally

```sh
npm install
npm run dev
```

The camera works on localhost. Live invitations require the Vercel API function and a Daily API key.

## Configure live rooms

1. Create a Daily account and copy the API key from the Daily developer dashboard.
2. Add `DAILY_API_KEY` to Vercel Project Settings → Environment Variables for Preview and Production. The key must stay server-side and must not use a `VITE_` prefix.
3. Redeploy the project.

The `/api/booth` function creates a private room limited to two participants, disables recording, and expires it after three hours. It returns separate room-scoped tokens for the host and invitee. If `DAILY_API_KEY` is missing, the booth shows a setup message instead of producing a broken link.

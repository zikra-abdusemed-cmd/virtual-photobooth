declare const process: { env: Record<string, string | undefined> };
type VercelRequest = { method?: string; body?: unknown };
type VercelResponse = {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
};

const DAILY_API = 'https://api.daily.co/v1';

async function dailyRequest(path: string, body: unknown) {
  const key = process.env.DAILY_API_KEY;
  if (!key) throw new Error('Live booths are not configured yet. Add DAILY_API_KEY in Vercel project settings.');

  const response = await fetch(`${DAILY_API}${path}`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${key}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const details = [payload?.error, payload?.info].filter(Boolean).join(' · ');
    console.error('Daily API request failed', path, response.status, details);
    throw new Error(`Daily rejected ${path} (${response.status})${details ? `: ${details}` : '.'}`);
  }
  return payload;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Use POST to create a private booth.' });
  }

  try {
    const expiresAt = Math.floor(Date.now() / 1000) + 60 * 60 * 3;
    const room = await dailyRequest('/rooms', {
      name: `little-booth-${crypto.randomUUID().replaceAll('-', '').slice(0, 20)}`,
      privacy: 'private',
      properties: {
        exp: expiresAt,
        max_participants: 2,
      },
    });

    const roomName = room.name as string;
    const [host, guest] = await Promise.all([
      dailyRequest('/meeting-tokens', {
        properties: { room_name: roomName, exp: expiresAt, user_name: 'Bestie 1', is_owner: true },
      }),
      dailyRequest('/meeting-tokens', {
        properties: { room_name: roomName, exp: expiresAt, user_name: 'Bestie 2' },
      }),
    ]);

    return res.status(200).json({
      roomName,
      roomUrl: room.url,
      hostToken: host.token,
      guestToken: guest.token,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not create the live booth.';
    return res.status(500).json({ error: message });
  }
}

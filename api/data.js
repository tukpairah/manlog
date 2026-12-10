// GET  -> { role, data }   (OWNER_KEY or VIEW_KEY in the x-key header)
// PUT  -> saves the data    (OWNER_KEY only)
const STORE_KEY = 'manlog:data';

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  const OWNER = process.env.OWNER_KEY;
  const VIEW = process.env.VIEW_KEY;
  if (!url || !token || !OWNER) return res.status(500).json({ error: 'not_configured' });

  const key = String(req.headers['x-key'] || '');
  const role = key && key === OWNER ? 'owner' : key && VIEW && key === VIEW ? 'viewer' : null;
  if (!role) return res.status(401).json({ error: 'bad_key' });

  const redis = async command => {
    const r = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(command)
    });
    const j = await r.json();
    if (j.error) throw new Error(j.error);
    return j.result;
  };

  try {
    if (req.method === 'GET') {
      const raw = await redis(['GET', STORE_KEY]);
      const data = raw ? JSON.parse(raw) : null;
      if (data && role !== 'owner') delete data.notes; // дневник личный: зрителю не отдаём
      return res.status(200).json({ role, data });
    }
    if (req.method === 'PUT') {
      if (role !== 'owner') return res.status(403).json({ error: 'read_only' });
      const body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || null);
      if (body.length > 900000) return res.status(413).json({ error: 'too_big' });
      const parsed = JSON.parse(body);
      if (!parsed || typeof parsed !== 'object') return res.status(400).json({ error: 'bad_body' });
      await redis(['SET', STORE_KEY, body]);
      return res.status(200).json({ ok: true });
    }
    res.setHeader('Allow', 'GET, PUT');
    return res.status(405).json({ error: 'method' });
  } catch (e) {
    return res.status(500).json({ error: 'storage' });
  }
};

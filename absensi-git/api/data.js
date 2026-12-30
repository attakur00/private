export default async function handler(req, res) {
  const { SUPABASE_URL, SUPABASE_KEY, ADMIN_USER = 'admin', ADMIN_PASS = 'admin' } = process.env;
  const token = Buffer.from(`${ADMIN_USER}:${ADMIN_PASS}`).toString('base64');
  res.setHeader('Cache-Control', 'no-store');
  if (req.headers.authorization !== `Basic ${token}`) return res.status(401).json({ error: 'ID atau password salah' });
  if (!SUPABASE_URL || !SUPABASE_KEY) return res.status(500).json({ error: 'SUPABASE_URL / SUPABASE_KEY belum diisi di Vercel' });
  const headers = { apikey: SUPABASE_KEY, 'Content-Type': 'application/json', Prefer: 'return=representation' };
  if (SUPABASE_KEY.startsWith('eyJ')) headers.Authorization = `Bearer ${SUPABASE_KEY}`;
  const url = `${SUPABASE_URL}/rest/v1/app_data?id=eq.1`;
  let r;
  if (req.method === 'GET') r = await fetch(url, { headers });
  else if (req.method === 'PUT') {
    const { data, ver } = req.body;
    r = await fetch(`${url}&ver=eq.${Number(ver)}`, { method: 'PATCH', headers, body: JSON.stringify({ data, ver: Number(ver) + 1 }) });
  } else return res.status(405).end();
  if (!r.ok) return res.status(502).json({ error: 'Database error: ' + (await r.text()) });
  const [row] = await r.json();
  if (!row) return res.status(409).json({ error: req.method === 'PUT' ? 'Data sudah diubah dari perangkat lain' : 'Tabel kosong, jalankan schema.sql' });
  res.status(200).json(row);
}

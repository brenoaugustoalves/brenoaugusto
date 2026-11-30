export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido' });
  const { name, email } = req.body || {};
  if (!name || !/^\S+@\S+\.\S+$/.test(email || '')) return res.status(400).json({ error: 'Nome e e-mail válidos são obrigatórios' });
  const message = `Novo cadastro na lista de espera\n\nNome: ${String(name).slice(0,120)}\nE-mail: ${String(email).slice(0,160)}`;
  if (!process.env.RESEND_API_KEY || !process.env.SUPPORT_EMAIL) return res.status(503).json({ error: 'Canal de confirmação ainda não configurado' });
  const response = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: process.env.RESEND_FROM || 'Câmbio Claro <onboarding@resend.dev>', to: [process.env.SUPPORT_EMAIL], subject: 'Novo cadastro · lista de espera Câmbio Claro', text: message }) });
  if (!response.ok) return res.status(502).json({ error: 'Não foi possível registrar agora' });
  return res.status(200).json({ ok: true });
}

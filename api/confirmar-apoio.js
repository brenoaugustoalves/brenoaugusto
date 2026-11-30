export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido' });
  const { name, email, amount, transactionId } = req.body || {};
  if (!name || !/^\S+@\S+\.\S+$/.test(email || '') || !transactionId) return res.status(400).json({ error: 'Nome, e-mail e ID da transação são obrigatórios' });
  if (!process.env.RESEND_API_KEY || !process.env.SUPPORT_EMAIL) return res.status(503).json({ error: 'Canal de confirmação ainda não configurado' });
  const text = `Confirmação de apoio\n\nNome: ${String(name).slice(0,120)}\nE-mail: ${String(email).slice(0,160)}\nValor informado: ${String(amount || 'não informado').slice(0,40)}\nID da transação: ${String(transactionId).slice(0,120)}`;
  const response = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: process.env.RESEND_FROM || 'Câmbio Claro <onboarding@resend.dev>', to: [process.env.SUPPORT_EMAIL], subject: 'Confirmação de apoio · Câmbio Claro', text }) });
  if (!response.ok) return res.status(502).json({ error: 'Não foi possível registrar agora' });
  return res.status(200).json({ ok: true });
}

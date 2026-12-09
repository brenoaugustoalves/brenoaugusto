export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido' });
  const { name = '', email = '', consent = false, website = '' } = req.body || {};
  if (website) return res.status(200).json({ ok: true });
  if (!/^\S+@\S+\.\S+$/.test(String(email).trim())) return res.status(400).json({ error: 'Digite um e-mail válido' });
  if (!consent) return res.status(400).json({ error: 'Confirme que deseja receber novidades do projeto' });
  const safeName = String(name).trim().slice(0, 120) || 'Não informado';
  const safeEmail = String(email).trim().slice(0, 160);
  if (!process.env.RESEND_API_KEY) return res.status(503).json({ error: 'Lista de espera ainda não configurada' });
  const message = `Novo cadastro na lista de espera\n\nNome: ${safeName}\nE-mail: ${safeEmail}`;
  const from = process.env.RESEND_FROM || 'Câmbio Claro <onboarding@resend.dev>';
  const headers = { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' };
  const contact = fetch('https://api.resend.com/contacts', { method: 'POST', headers, body: JSON.stringify({ email: safeEmail, first_name: safeName === 'Não informado' ? '' : safeName, unsubscribed: false }) });
  const notification = process.env.SUPPORT_EMAIL ? fetch('https://api.resend.com/emails', { method: 'POST', headers, body: JSON.stringify({ from, to: [process.env.SUPPORT_EMAIL], subject: 'Novo cadastro · lista de espera Câmbio Claro', text: message }) }) : Promise.resolve({ ok: true });
  const confirmation = fetch('https://api.resend.com/emails', { method: 'POST', headers, body: JSON.stringify({ from, to: [safeEmail], subject: 'Você está na lista do Câmbio Claro', text: `Olá, ${safeName}!\n\nSeu interesse no Câmbio Claro foi registrado. Avisaremos quando o app estiver disponível e enviaremos novidades importantes do desenvolvimento.\n\nOs primeiros inscritos poderão testar a versão inicial e enviar sugestões antes do lançamento oficial.\n\nSem spam. Se mudar de ideia, basta responder este e-mail pedindo para sair da lista.\n\nCâmbio Claro\nFontes identificadas, sem achismo.` }) });
  let contactResponse;
  try {
    contactResponse = await contact;
  } catch {
    return res.status(502).json({ error: 'Não foi possível registrar agora' });
  }
  if (!contactResponse.ok) {
    const details = await contactResponse.text().catch(() => '');
    console.error('Resend contact error:', details);
    return res.status(502).json({ error: 'A lista de espera está temporariamente indisponível. Tente novamente mais tarde.' });
  }
  await Promise.allSettled([notification, confirmation]);
  return res.status(200).json({ ok: true });
}

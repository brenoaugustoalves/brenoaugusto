const ccTheme = document.querySelector('.cc-theme');
if (localStorage.getItem('cambio-claro-theme') === 'light') document.body.classList.add('cc-light');
const updateCcTheme = () => {
  const light = document.body.classList.contains('cc-light');
  ccTheme.setAttribute('aria-pressed', String(light));
  ccTheme.setAttribute('aria-label', light ? 'Ativar tema escuro' : 'Ativar tema claro');
  ccTheme.textContent = light ? '☀' : '◐';
};
updateCcTheme();
ccTheme.addEventListener('click', () => {
  document.body.classList.toggle('cc-light');
  localStorage.setItem('cambio-claro-theme', document.body.classList.contains('cc-light') ? 'light' : 'dark');
  updateCcTheme();
});
document.getElementById('cc-year').textContent = new Date().getFullYear();
const ccMenuButton = document.querySelector('.cc-menu-button');
const ccMenu = document.getElementById('cc-menu');
ccMenuButton.addEventListener('click', () => {
  const open = ccMenu.classList.toggle('cc-open');
  ccMenuButton.setAttribute('aria-expanded', String(open));
  ccMenuButton.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
});
ccMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  ccMenu.classList.remove('cc-open');
  ccMenuButton.setAttribute('aria-expanded', 'false');
}));
const interestForm = document.getElementById('cc-interest-form');
interestForm.addEventListener('submit', event => {
  event.preventDefault();
  const name = document.getElementById('cc-name').value.trim();
  const email = document.getElementById('cc-email').value.trim();
  fetch('/api/lista-espera', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({name, email}) })
    .then(response => response.ok ? alert('Cadastro recebido. Você entrou na lista de espera.') : response.json().then(data => { throw new Error(data.error || 'Falha ao registrar'); }))
    .catch(error => alert(error.message));
});
const pixKey = document.getElementById('cc-pix-key');
const copyPix = document.getElementById('cc-copy-pix');
if (pixKey && copyPix && pixKey.textContent.trim() !== 'CHAVE A CONFIGURAR') {
  copyPix.disabled = false;
  copyPix.addEventListener('click', async () => {
    await navigator.clipboard.writeText(pixKey.textContent.trim());
    copyPix.textContent = 'Chave copiada';
    setTimeout(() => { copyPix.textContent = 'Copiar chave Pix'; }, 1800);
  });
}
document.querySelectorAll('.cc-tiers article a').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    const tier = link.closest('article');
    const amount = tier.querySelector('strong')?.textContent.trim() || 'valor livre';
    const label = tier.querySelector('span')?.textContent.trim() || 'apoio';
    const subject = encodeURIComponent(`Confirmação de apoio · Câmbio Claro · ${label}`);
    const body = encodeURIComponent(`Olá, Breno.\n\nFiz um Pix de apoio no valor de ${amount}.\nNome:\nE-mail:\nData e horário:\nID da transação ou comprovante:\n\nEstou ciente de que o Pix é uma contribuição voluntária e não substitui compras na Google Play.`);
    window.location.href = `mailto:brenoaugustoalves@gmail.com?subject=${subject}&body=${body}`;
  });
});
const legacySponsor = document.querySelector('.cc-cta .cc-dark[href^="mailto:"]');
if (legacySponsor) {
  legacySponsor.href = '#pix-apoio';
  legacySponsor.textContent = 'Apoiar via Pix ↗';
}

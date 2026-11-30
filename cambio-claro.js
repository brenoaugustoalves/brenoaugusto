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
    if (label === 'Parceiro') document.querySelector('#pix-apoio')?.scrollIntoView({behavior:'smooth'});
    else document.querySelector('#cc-interest-form')?.scrollIntoView({behavior:'smooth'});
    const note = document.createElement('p');
    note.textContent = label === 'Parceiro' ? `Confira o Pix abaixo e apoie no valor de ${amount}.` : `Preencha seus dados para entrar na lista referente ao plano ${label}.`;
    note.className = 'cc-action-feedback';
    document.querySelector('.cc-cta')?.prepend(note);
    setTimeout(() => note.remove(), 5000);
  });
});
document.querySelectorAll('.cc-plans a').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    document.querySelector('#cc-interest-form')?.scrollIntoView({behavior:'smooth'});
    document.querySelector('#cc-name')?.focus();
  });
});
const legacySponsor = document.querySelector('.cc-cta .cc-dark[href^="mailto:"]');
if (legacySponsor) {
  legacySponsor.href = '#pix-apoio';
  legacySponsor.textContent = 'Apoiar via Pix ↗';
}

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
  ccTheme.classList.remove('cc-theme-flash');
  void ccTheme.offsetWidth;
  ccTheme.classList.add('cc-theme-flash');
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
const nameField = document.getElementById('cc-name');
nameField.required = false;
nameField.previousElementSibling.textContent = 'Nome (opcional)';
const interestStatus = document.createElement('p');
interestStatus.className = 'cc-form-status';
interestStatus.setAttribute('role', 'status');
interestStatus.setAttribute('aria-live', 'polite');
interestForm.appendChild(interestStatus);
const consent = document.createElement('label');
consent.className = 'cc-consent';
consent.innerHTML = '<input id="cc-consent" name="consent" type="checkbox" required><span>Quero receber o aviso de lançamento e novidades do Câmbio Claro. Posso sair da lista quando quiser.</span>';
const emailField = document.getElementById('cc-email');
emailField.insertAdjacentElement('afterend', consent);
const privacyNote = document.createElement('small');
privacyNote.innerHTML = 'Você receberá uma confirmação por e-mail. Consulte a <a href="privacidade.html">política de privacidade</a>.';
const legacyNote = interestForm.querySelector('small');
if (legacyNote) legacyNote.remove();
interestForm.appendChild(privacyNote);
const ctaTitle = document.querySelector('.cc-cta h2');
const ctaIntro = document.querySelector('.cc-cta > p:not(.cc-kicker)');
if (ctaTitle) ctaTitle.textContent = 'Ajude a colocar mais clareza no mercado.';
if (ctaIntro) ctaIntro.textContent = 'Seu apoio financia APIs, testes e o lançamento do Câmbio Claro. Quer acompanhar o projeto antes da estreia? Entre na lista de espera.';
interestForm.addEventListener('submit', async event => {
  event.preventDefault();
  const name = document.getElementById('cc-name').value.trim();
  const email = emailField.value.trim();
  if (!document.getElementById('cc-consent').checked) return;
  const button = interestForm.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = 'Registrando…';
  interestStatus.className = 'cc-form-status';
  interestStatus.textContent = '';
  try {
    const response = await fetch('/api/lista-espera', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({name, email, consent: true, website: ''}) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Não foi possível registrar agora. Tente novamente.');
    interestStatus.className = 'cc-form-status is-success';
    interestStatus.textContent = 'Pronto! Seu e-mail foi registrado. Você receberá avisos do Câmbio Claro quando houver novidades.';
    interestForm.reset();
  } catch (error) {
    interestStatus.className = 'cc-form-status is-error';
    interestStatus.textContent = error.message;
  } finally {
    button.disabled = false;
    button.textContent = 'Quero acompanhar o lançamento ↗';
  }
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
    document.querySelector('#pix-apoio')?.scrollIntoView({behavior:'smooth'});
    const note = document.createElement('p');
    note.textContent = `Confira o Pix abaixo e apoie no valor de ${amount}. Depois, envie a confirmação pelo e-mail indicado.`;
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

// A página pública apresenta o produto, sem chamadas de patrocínio ou apoio financeiro.
document.querySelector('#apoie')?.remove();
document.querySelector('#pix-apoio')?.remove();
document.querySelectorAll('.cc-faq details').forEach(item => {
  if (item.textContent.includes('apoiar antes do lançamento')) item.remove();
});
document.querySelector('.cc-nav-support')?.setAttribute('href', '#recursos');
const navSupport = document.querySelector('.cc-nav-support');
if (navSupport) navSupport.textContent = 'Conhecer o app';
const heroSupport = document.querySelector('.cc-support-hero');
if (heroSupport) {
  heroSupport.href = '#cc-lancamento';
  heroSupport.textContent = 'Acompanhar o lançamento ↗';
}
const cta = document.querySelector('.cc-cta');
if (cta) {
  cta.id = 'cc-lancamento';
  const title = cta.querySelector('h2');
  const intro = cta.querySelector(':scope > p:not(.cc-kicker)');
  const panelTitle = cta.querySelector('.cc-support-grid h3');
  const panelText = cta.querySelector('.cc-support-grid > div > p');
  const action = cta.querySelector('.cc-support-grid > div .cc-dark');
  if (title) title.textContent = 'Tenha mais clareza para acompanhar o mercado.';
  if (intro) intro.textContent = 'Receba o aviso quando o Câmbio Claro estiver disponível na Google Play e conheça as próximas novidades do app.';
  if (panelTitle) panelTitle.textContent = 'Um app feito para explicar o número';
  if (panelText) panelText.textContent = 'Compare moedas, acompanhe PTAX, consulte gráficos e faça conversões entendendo sempre a origem e o horário de cada informação.';
  if (action) { action.href = '#recursos'; action.textContent = 'Ver o app por dentro ↗'; }
}

const resourcesSection = document.querySelector('#recursos');
const resourcesHeading = resourcesSection?.querySelector('.cc-heading');
if (resourcesSection && resourcesHeading && !resourcesSection.querySelector('.cc-resource-preview')) {
  resourcesHeading.insertAdjacentHTML('afterend', `
    <div class="cc-resource-preview" aria-label="Prévia das telas do Câmbio Claro">
      <div class="cc-resource-preview-copy">
        <p class="cc-kicker">POR DENTRO DO APP</p>
        <h3>O cliente vê o dado, a fonte e o contexto.</h3>
        <p>A experiência foi pensada para deixar cada consulta simples de entender: a cotação aparece com horário, origem e histórico, sem esconder o que está por trás do número.</p>
        <div class="cc-preview-points"><span><b>01</b> Cotação e variação</span><span><b>02</b> Gráfico por período</span><span><b>03</b> PTAX com histórico</span></div>
      </div>
      <div class="cc-resource-preview-shots">
        <figure class="cc-preview-shot cc-preview-shot-main"><img src="assets/cambio-claro-grafico.jpeg" loading="lazy" alt="Tela do Câmbio Claro com cotação e gráfico do dólar"></figure>
        <figure class="cc-preview-shot cc-preview-shot-side"><img src="assets/cambio-claro-ptax.png" loading="lazy" alt="Tela do Câmbio Claro com PTAX e histórico"></figure>
      </div>
    </div>`);
}

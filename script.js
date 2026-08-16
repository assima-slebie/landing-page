(() => {
  const content = window.DIRECAO_AUTENTICA_CONTENT || {};
  const contact = content.contact || {};
  const header = document.querySelector('[data-header]');
  const menuButton = document.querySelector('[data-menu-button]');
  const menu = document.querySelector('[data-menu]');
  document.querySelector('[data-year]').textContent = new Date().getFullYear();
  document.querySelectorAll('[data-service-name]').forEach((el) => el.textContent = content.serviceName || 'Leitura de Cenário');
  document.querySelectorAll('[data-primary-cta]').forEach((el) => el.textContent = content.ctas?.primary || el.textContent);
  document.querySelectorAll('[data-secondary-cta]').forEach((el) => { el.firstChild.textContent = `${content.ctas?.secondary || 'Entender como eu trabalho'} `; });
  const setLink = (selector, url, fallback) => { document.querySelectorAll(selector).forEach((el) => { el.href = url || fallback; if (!url) el.setAttribute('aria-disabled', 'true'); }); };
  setLink('[data-instagram]', contact.instagram, '#'); setLink('[data-youtube]', contact.youtube, '#'); setLink('[data-tiktok]', contact.tiktok, '#'); setLink('[data-linkedin]', contact.linkedin, '#'); setLink('[data-email]', contact.email ? `mailto:${contact.email}` : '', '#');
  const updateHeader = () => header?.classList.toggle('is-scrolled', window.scrollY > 12);
  updateHeader(); window.addEventListener('scroll', updateHeader, { passive: true });
  const closeMenu = () => { menu?.classList.remove('is-open'); menuButton?.setAttribute('aria-expanded', 'false'); const label = menuButton?.querySelector('.sr-only'); if (label) label.textContent = 'Abrir menu'; };
  menuButton?.addEventListener('click', () => { const open = menu?.classList.toggle('is-open') || false; menuButton.setAttribute('aria-expanded', String(open)); menuButton.querySelector('.sr-only').textContent = open ? 'Fechar menu' : 'Abrir menu'; });
  menu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu)); document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  const copyEmailButton = document.querySelector('[data-copy-email]');
  const copyEmailStatus = document.querySelector('#copy-email-status');
  const emailAddress = contact.email || 'direcaoautentic4@gmail.com';
  document.querySelectorAll('[data-email-address]').forEach((el) => { el.textContent = emailAddress; });
  copyEmailButton?.addEventListener('click', async () => {
    const originalLabel = copyEmailButton.textContent;
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(emailAddress);
      else {
        const temporaryField = document.createElement('textarea'); temporaryField.value = emailAddress; temporaryField.setAttribute('readonly', ''); temporaryField.style.position = 'fixed'; temporaryField.style.opacity = '0'; document.body.appendChild(temporaryField); temporaryField.select();
        const copied = document.execCommand('copy'); temporaryField.remove(); if (!copied) throw new Error('Cópia não disponível');
      }
      copyEmailButton.textContent = 'E-mail copiado'; if (copyEmailStatus) copyEmailStatus.textContent = 'Endereço copiado para a área de transferência.';
    } catch (_) {
      if (copyEmailStatus) copyEmailStatus.textContent = 'Não foi possível copiar automaticamente. Selecione o endereço acima.';
    }
    window.setTimeout(() => { copyEmailButton.textContent = originalLabel; if (copyEmailStatus) copyEmailStatus.textContent = ''; }, 3200);
  });
  const flowConnectors = Array.from(document.querySelectorAll('[data-flow-connector]'));
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const flowObserver = new IntersectionObserver((entries, observer) => { entries.forEach((entry) => { if (!entry.isIntersecting) return; entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }); }, { threshold: 0.2, rootMargin: '0px 0px -10% 0px' });
    flowConnectors.forEach((connector) => flowObserver.observe(connector));
  } else flowConnectors.forEach((connector) => connector.classList.add('is-visible'));
  document.querySelectorAll('.kanban-board').forEach((board) => {
    board.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (board.scrollWidth <= board.clientWidth) return;
      const column = board.querySelector('.kanban-column');
      if (!column) return;
      event.preventDefault();
      const gap = Number.parseFloat(window.getComputedStyle(board).columnGap) || 0;
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      board.scrollBy({ left: direction * (column.getBoundingClientRect().width + gap), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
  });
})();

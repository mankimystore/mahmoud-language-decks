(() => {
  'use strict';

  const root = document.documentElement;
  const themeButton = document.querySelector('#themeToggle');
  const themeLabel = themeButton?.querySelector('.theme-label');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const THEME_KEY = 'mahmoud-decks-theme-v2';

  // Dark is the first-visit default. Only this versioned preference is respected.
  let savedTheme = null;
  try { savedTheme = localStorage.getItem(THEME_KEY); } catch (_) {}
  const applyTheme = (theme) => {
    const dark = theme === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    themeButton?.setAttribute('aria-checked', String(dark));
    themeButton?.setAttribute('aria-label', dark ? 'الوضع الداكن مفعّل. التبديل إلى الوضع الفاتح' : 'الوضع الفاتح مفعّل. التبديل إلى الوضع الداكن');
    if (themeLabel) themeLabel.textContent = dark ? 'Light mode' : 'Dark mode';
    if (themeMeta) themeMeta.content = dark ? '#17191e' : '#f5f4ef';
  };
  applyTheme(savedTheme === 'light' ? 'light' : 'dark');
  themeButton?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
  });

  const cardsContainer = document.querySelector('.cards');
  const allCards = [...document.querySelectorAll('.deck-card')];
  const filterButtons = [...document.querySelectorAll('.filter')];
  const originalOrder = [...allCards];
  const applyFilter = (filter) => {
    filterButtons.forEach((button) => {
      const active = button.dataset.filter === filter;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    if (filter === 'popular') {
      [...allCards].sort((a, b) => Number(b.dataset.downloads || 0) - Number(a.dataset.downloads || 0))
        .forEach((card) => cardsContainer.append(card));
      allCards.forEach((card) => { card.hidden = false; });
      return;
    }
    originalOrder.forEach((card) => cardsContainer.append(card));
    allCards.forEach((card) => {
      const groups = (card.dataset.group || '').split(/\s+/);
      card.hidden = filter !== 'all' && !groups.includes(filter);
    });
  };
  filterButtons.forEach((button) => button.addEventListener('click', () => applyFilter(button.dataset.filter)));

  const modal = document.querySelector('#sampleModal');
  const modalDialog = modal?.querySelector('.sample-dialog');
  const modalTitle = modal?.querySelector('#sampleDeckName');
  const status = modal?.querySelector('.sample-status');
  const content = modal?.querySelector('.sample-content');
  const closeButton = modal?.querySelector('.sample-close');
  let previousFocus = null;

  const closeModal = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    content?.replaceChildren();
    if (previousFocus?.isConnected) previousFocus.focus();
  };
  allCards.forEach((card) => {
    const trigger = card.querySelector('.sample-trigger');
    const imageUrl = card.dataset.sampleImage;
    const audioUrl = card.dataset.sampleAudio;
    if (!trigger || (!imageUrl && !audioUrl)) return;
    trigger.hidden = false;
    trigger.addEventListener('click', () => {
      previousFocus = trigger;
      if (modalTitle) modalTitle.textContent = card.querySelector('h3')?.textContent || 'عينة من البطاقات';
      if (status) status.textContent = 'جارٍ تحميل العينة…';
      content?.replaceChildren();
      modal.hidden = false;
      document.body.classList.add('modal-open');
      closeButton?.focus();

      if (imageUrl) {
        const img = document.createElement('img');
        img.alt = 'عينة من بطاقات ' + (card.querySelector('h3')?.textContent || 'الرزمة');
        img.decoding = 'async';
        img.addEventListener('load', () => { if (status) status.textContent = ''; });
        img.addEventListener('error', () => { if (status) status.textContent = 'تعذّر تحميل العينة. تحقق من اتصالك وحاول مرة أخرى.'; });
        img.src = imageUrl;
        content?.append(img);
      }
      if (audioUrl) {
        const audio = document.createElement('audio');
        audio.controls = true;
        audio.preload = 'none';
        audio.src = audioUrl;
        content?.append(audio);
        if (status) status.textContent = '';
      }
    });
  });
  closeButton?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (event) => { if (event.target === modal) closeModal(); });
  document.addEventListener('keydown', (event) => {
    if (!modal || modal.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); closeModal(); return; }
    if (event.key === 'Tab' && modalDialog) {
      const focusable = [...modalDialog.querySelectorAll('button:not([disabled]), a[href], audio[controls], [tabindex]:not([tabindex="-1"])')];
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
})();
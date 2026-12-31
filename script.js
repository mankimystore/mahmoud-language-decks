const filters = document.querySelectorAll('.filter');
const cards = document.querySelectorAll('.deck-card');
filters.forEach((button) => button.addEventListener('click', () => {
  filters.forEach((item) => item.classList.remove('active'));
  button.classList.add('active');
  const selected = button.dataset.filter;
  cards.forEach((card) => {
    const groups = card.dataset.group.split(' ');
    card.hidden = selected !== 'all' && !groups.includes(selected);
  });
}));

// Sample viewer: only reveal a sample button when real media is configured.
const sampleModal = document.querySelector('#sampleModal');
const sampleContent = sampleModal?.querySelector('.sample-content');
const sampleClose = sampleModal?.querySelector('.sample-close');
document.querySelectorAll('.deck-card').forEach((card) => {
  const trigger = card.querySelector('.sample-trigger');
  const image = card.dataset.sampleImage;
  const audio = card.dataset.sampleAudio;
  if (!trigger || (!image && !audio)) return;
  trigger.hidden = false;
  trigger.addEventListener('click', () => {
    sampleContent.replaceChildren();
    if (image) { const img = document.createElement('img'); img.src = image; img.alt = 'صورة عينة من بطاقات الرزمة'; sampleContent.append(img); }
    if (audio) { const player = document.createElement('audio'); player.controls = true; player.preload = 'none'; player.src = audio; sampleContent.append(player); }
    sampleModal.hidden = false;
    sampleClose?.focus();
  });
});
sampleClose?.addEventListener('click', () => { sampleModal.hidden = true; });
sampleModal?.addEventListener('click', (event) => { if (event.target === sampleModal) sampleModal.hidden = true; });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && sampleModal && !sampleModal.hidden) sampleModal.hidden = true; });

 


// Reliable theme switch: this code lives in the same external file as the working page scripts.
(() => {
  const button = document.getElementById('themeToggle');
  if (!button || button.dataset.switchReady === 'true') return;
  button.dataset.switchReady = 'true';
  const root = document.documentElement;
  const label = button.querySelector('.theme-label');
  const meta = document.querySelector('meta[name="theme-color"]');

  const setTheme = (isDark) => {
    root.dataset.theme = isDark ? 'dark' : 'light';
    button.setAttribute('aria-checked', isDark ? 'true' : 'false');
    if (label) label.textContent = isDark ? 'Light mode' : 'Dark mode';
    if (meta) meta.content = isDark ? '#17191e' : '#101b2d';
  };

  let dark = false;
  try { dark = localStorage.getItem('mahmoud-decks-theme') === 'dark'; } catch (error) {}
  setTheme(dark);

  button.addEventListener('click', () => {
    dark = root.dataset.theme !== 'dark';
    setTheme(dark);
    try { localStorage.setItem('mahmoud-decks-theme', dark ? 'dark' : 'light'); } catch (error) {}
  });
})();

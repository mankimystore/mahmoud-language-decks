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

 
// Accessible theme switch with a remembered preference.
const themeToggle = document.querySelector('#themeToggle');
const applyTheme = (theme) => {
  const dark = theme === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  if (themeToggle) {
    themeToggle.setAttribute('aria-pressed', String(dark));
    themeToggle.setAttribute('aria-label', dark ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن');
    const icon = themeToggle.querySelector('.theme-icon');
    const label = themeToggle.querySelector('.theme-label');
    if (icon) icon.textContent = dark ? '☀' : '☾';
    if (label) label.textContent = dark ? 'الوضع الفاتح' : 'الوضع الداكن';
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.content = dark ? '#17191e' : '#101b2d';
};
let savedTheme = 'light';
try { savedTheme = localStorage.getItem('mahmoud-decks-theme') || 'light'; } catch (_) {}
applyTheme(savedTheme);
themeToggle?.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try { localStorage.setItem('mahmoud-decks-theme', next); } catch (_) {}
});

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

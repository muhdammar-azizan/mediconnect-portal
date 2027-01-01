// Drawer menu
for (const control of document.querySelectorAll('[data-drawer-toggle]')) {
  control.addEventListener('click', () => document.body.classList.toggle('drawer-open'));
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') document.body.classList.remove('drawer-open');
});

// Ask before destructive actions
for (const form of document.querySelectorAll('form[data-confirm]')) {
  form.addEventListener('submit', (event) => {
    if (!window.confirm(form.dataset.confirm)) event.preventDefault();
  });
}

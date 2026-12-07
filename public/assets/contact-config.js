window.BONZUTTNER_CONTACT = Object.assign({
  endpoint: '/api/sendMail',
  csrfToken: null,
  turnstileSiteKey: document.documentElement.dataset.turnstileSiteKey || null,
}, window.BONZUTTNER_CONTACT || {});

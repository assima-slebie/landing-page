(function () {
  'use strict';

  function sendEvent(name, parameters) {
    if (typeof window.gtag !== 'function') return;
    window.gtag('event', name, parameters || {});
  }

  document.addEventListener('click', function (event) {
    var link = event.target.closest('a');
    if (!link) return;

    var href = link.getAttribute('href') || '';

    if (/^(?:\.\/)?comece-aqui\/?(?:[?#].*)?$/.test(href)) {
      sendEvent('roda_cta_click', {
        link_text: link.textContent.trim(),
        cta_location: link.closest('header') ? 'header' : 'page'
      });
      return;
    }

    if (link.hasAttribute('data-ebook-link')) {
      sendEvent('roda_ebook_click', {
        link_text: link.textContent.trim(),
        link_url: link.href
      });
      return;
    }

    var socialPlatforms = [
      ['instagram', link.hasAttribute('data-instagram')],
      ['youtube', link.hasAttribute('data-youtube')],
      ['linkedin', link.hasAttribute('data-linkedin')],
      ['tiktok', link.hasAttribute('data-tiktok')]
    ];

    var social = socialPlatforms.find(function (entry) { return entry[1]; });
    if (social) {
      sendEvent('social_link_click', {
        platform: social[0],
        link_url: link.href
      });
    }
  });

  window.daAnalytics = { sendEvent: sendEvent };
})();

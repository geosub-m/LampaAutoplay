(function () {
  'use strict';

  function copyText(text, btn) {
    var doneLabel = btn.getAttribute('data-copied') || 'Copied!';
    var origLabel = btn.getAttribute('data-label') || btn.textContent;
    btn.setAttribute('data-label', origLabel);

    function markCopied() {
      btn.textContent = doneLabel;
      btn.classList.add('copied');
      setTimeout(function () {
        btn.textContent = origLabel;
        btn.classList.remove('copied');
      }, 2000);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(markCopied, function () {
        fallbackCopy(text, markCopied);
      });
    } else {
      fallbackCopy(text, markCopied);
    }
  }

  function fallbackCopy(text, cb) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      cb();
    } catch (e) {}
    document.body.removeChild(ta);
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-copy]') : null;
    if (!btn) return;
    var val = btn.getAttribute('data-copy');
    if (val) copyText(val, btn);
  });
})();

(function () {
  var root = document.documentElement;

  function read(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function write(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ } }

  var saved = read('bw-theme');
  if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);

  function isDark() {
    var t = root.getAttribute('data-theme');
    if (t) return t === 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  var themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = isDark() ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      write('bw-theme', next);
    });
  }

  var menuBtn = document.getElementById('menu-toggle');
  var links = document.getElementById('nav-links');
  if (menuBtn && links) {
    menuBtn.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        links.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* campaign cycle on the home page */
  var cycle = document.getElementById('cycle');
  if (cycle) {
    var stages = cycle.querySelectorAll('.stage');
    var now = cycle.querySelector('.cycle-now');
    var desc = cycle.querySelector('.cycle-desc');
    var copy = [
      'We study your market, your audience and your competitors before a single idea goes on paper.',
      'Messaging and copy that state your value proposition in the words your customers use.',
      'Identity, interfaces, campaigns and print, designed together so they look like one brand.',
      'We run the launch and handle media buying across traditional, modern and influencer channels.',
      'Analytics show what worked. We restrategise from the findings and go again.'
    ];
    var index = 0;
    var timer = null;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function show(i) {
      index = i;
      for (var k = 0; k < stages.length; k++) stages[k].setAttribute('aria-pressed', k === i ? 'true' : 'false');
      now.textContent = stages[i].textContent;
      desc.textContent = copy[i];
    }
    function start() {
      if (reduced || timer) return;
      timer = setInterval(function () { show((index + 1) % stages.length); }, 2800);
    }
    function stop() { clearInterval(timer); timer = null; }

    for (var s = 0; s < stages.length; s++) {
      (function (i) {
        stages[i].addEventListener('click', function () { show(i); stop(); });
      })(s);
    }
    cycle.addEventListener('mouseenter', stop);
    cycle.addEventListener('mouseleave', start);
    show(0);
    start();
  }

  /* map chips highlight their marker */
  var chips = document.querySelectorAll('[data-country]');
  chips.forEach(function (chip) {
    function toggle(on) {
      var target = document.querySelector('g.c[data-name="' + chip.getAttribute('data-country') + '"]');
      if (target) target.classList.toggle('on', on);
      chip.classList.toggle('on', on);
    }
    chip.addEventListener('mouseenter', function () { toggle(true); });
    chip.addEventListener('mouseleave', function () { toggle(false); });
    chip.addEventListener('focus', function () { toggle(true); });
    chip.addEventListener('blur', function () { toggle(false); });
  });

  /* copy buttons */
  function fallbackCopy(text, btn) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); btn.textContent = 'Copied'; } catch (e) { btn.textContent = 'Select and copy'; }
    document.body.removeChild(ta);
  }
  function wireCopy(btn) {
    var label = btn.textContent;
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      if (!text) {
        var src = document.getElementById(btn.getAttribute('data-copy-from'));
        text = src ? src.value : '';
      }
      function done() { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = label; }, 1800); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, btn); setTimeout(function () { btn.textContent = label; }, 1800); });
      } else {
        fallbackCopy(text, btn);
        setTimeout(function () { btn.textContent = label; }, 1800);
      }
    });
  }
  document.querySelectorAll('[data-copy], [data-copy-from]').forEach(wireCopy);

  /* project brief form: builds text to copy, sends nothing */
  var form = document.getElementById('brief-form');
  if (form) {
    var out = document.getElementById('brief-out');
    var box = document.getElementById('brief-text');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (id) { return (document.getElementById(id).value || '').trim(); };
      var lines = [
        'Project brief for Brushwood Studios',
        '',
        'Name: ' + v('f-name'),
        'Email: ' + v('f-email'),
        'Company: ' + (v('f-company') || 'Not given'),
        'Service: ' + v('f-service'),
        '',
        v('f-message')
      ];
      box.value = lines.join('\n');
      out.hidden = false;
      out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }
})();

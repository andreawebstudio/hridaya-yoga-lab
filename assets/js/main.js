/* Hridaya Yoga Lab — JavaScript essenziale */
(function () {
  'use strict';

  /* Anno corrente nel copyright */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* Header: bordo leggero dopo lo scroll */
  var header = document.getElementById('header');
  var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Menu mobile accessibile */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('main-nav');
  var label = toggle.querySelector('.visually-hidden');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    label.textContent = open ? 'Chiudi il menu' : 'Apri il menu';
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', function (mq) {
    if (mq.matches) setMenu(false);
  });

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* SERVIZI — elenco nascosto dietro "Scopri di più" */
  document.querySelectorAll('.service__toggle').forEach(function (btn) {
    var card = btn.closest('.service');
    var label = btn.querySelector('span');
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      card.classList.toggle('is-open', open);
      label.textContent = open ? 'Mostra meno' : 'Scopri di più';
    });
  });

  /* FORMA — modal con il calendario */
  var dialog = document.getElementById('forma-dialog');
  var cover = document.querySelector('.forma-cover');
  if (dialog && cover && typeof dialog.showModal === 'function') {
    cover.addEventListener('click', function () { dialog.showModal(); });
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog || e.target.closest('[data-close-dialog]')) dialog.close();
    });
    dialog.addEventListener('close', function () { cover.focus(); });
    var formaCta = dialog.querySelector('[data-forma-cta]');
    if (formaCta) formaCta.addEventListener('click', function () {
      dialog.close();
      var sel = document.getElementById('f-att');
      if (sel) sel.value = 'Progetto FORMA';
    });
  } else if (cover) {
    /* browser senza <dialog>: il calendario resta leggibile sotto la copertina */
    dialog.setAttribute('open', '');
  }

  /* Date passate segnate come concluse, prossimo incontro evidenziato */
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var nextMarked = false;
  document.querySelectorAll('.forma-dates li[data-date]').forEach(function (li) {
    var p = li.getAttribute('data-date').split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    var badge = document.createElement('span');
    badge.className = 'badge';
    if (d < today) {
      li.classList.add('is-past');
      badge.textContent = 'Concluso';
    } else if (!nextMarked) {
      nextMarked = true;
      li.classList.add('is-next');
      badge.textContent = 'Prossimo incontro';
    } else { return; }
    li.querySelector('.m').appendChild(badge);
  });

  /* COME FUNZIONA — la linea si disegna con lo scroll e gli step si accendono */
  var journey = document.querySelector('.journey');
  if (journey) {
    var steps = journey.querySelectorAll('.journey__step');
    var updateJourney = function () {
      var r = journey.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = (vh * 0.85 - r.top) / (vh * 0.6);
      p = Math.max(0, Math.min(1, p));
      if (reduceMotion) p = r.top < vh ? 1 : 0;
      journey.style.setProperty('--progress', p.toFixed(3));
      var n = steps.length - 1;
      steps.forEach(function (s, i) {
        s.classList.toggle('is-active', p >= i / n - 0.02);
      });
    };
    window.addEventListener('scroll', updateJourney, { passive: true });
    window.addEventListener('resize', updateJourney);
    updateJourney();
  }

  /* Accordion FAQ */
  document.querySelectorAll('.acc__btn').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      panel.setAttribute('data-open', String(open));
    });
  });

  /* Comparsa progressiva dei contenuti */
  var reveals = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || reduce) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* Voce di menu attiva */
  var links = Array.prototype.slice.call(document.querySelectorAll('.main-nav__list a[href^="#"]'));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);
  if ('IntersectionObserver' in window) {
    var navIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = '#' + entry.target.id;
        links.forEach(function (a) {
          if (a.getAttribute('href') === id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { navIo.observe(s); });
  }

  /* Modulo contatti
     - Nessuna simulazione di invio.
     - Se data-endpoint è configurato, la richiesta viene inviata via POST a quell'indirizzo.
     - Se non è configurato, il messaggio viene preparato e aperto su WhatsApp al numero ufficiale:
       è l'utente a decidere se inviarlo. */
  var form = document.getElementById('contact-form');
  if (!form) return;
  var status = document.getElementById('form-status');
  var WHATSAPP = '393939144840';

  function setError(input, show) {
    var err = document.getElementById(input.id + '-err');
    if (show) {
      input.setAttribute('aria-invalid', 'true');
      if (err) { err.hidden = false; input.setAttribute('aria-errormessage', err.id); }
    } else {
      input.removeAttribute('aria-invalid');
      if (err) err.hidden = true;
    }
  }

  function validate() {
    var firstInvalid = null;
    ['f-nome', 'f-email', 'f-msg', 'f-privacy'].forEach(function (id) {
      var el = document.getElementById(id);
      var ok = el.type === 'checkbox' ? el.checked : el.value.trim() !== '' && el.checkValidity();
      setError(el, !ok);
      if (!ok && !firstInvalid) firstInvalid = el;
    });
    if (firstInvalid) firstInvalid.focus();
    return !firstInvalid;
  }

  form.addEventListener('input', function (e) {
    if (e.target.getAttribute('aria-invalid') === 'true') {
      var el = e.target;
      var ok = el.type === 'checkbox' ? el.checked : el.value.trim() !== '' && el.checkValidity();
      if (ok) setError(el, false);
    }
  });
  form.addEventListener('change', function (e) {
    if (e.target.type === 'checkbox' && e.target.checked) setError(e.target, false);
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.textContent = '';
    if (!validate()) return;

    var data = new FormData(form);
    var endpoint = form.getAttribute('data-endpoint');

    if (endpoint) {
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      fetch(endpoint, { method: 'POST', body: data, headers: { 'Accept': 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          form.reset();
          status.textContent = 'Grazie, la tua richiesta è stata inviata. Riceverai una risposta al più presto.';
        })
        .catch(function () {
          status.textContent = 'Non è stato possibile inviare la richiesta. Puoi contattarmi direttamente al +39 393 914 4840 o su WhatsApp.';
        })
        .finally(function () { btn.disabled = false; });
      return;
    }

    var lines = [
      'Ciao Wanda, vorrei richiedere una consulenza.',
      '',
      'Nome: ' + data.get('nome'),
      'Email: ' + data.get('email')
    ];
    if (data.get('telefono')) lines.push('Telefono: ' + data.get('telefono'));
    if (data.get('attivita')) lines.push('Attività di interesse: ' + data.get('attivita'));
    lines.push('', data.get('messaggio'));

    var url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(lines.join('\n'));
    window.open(url, '_blank', 'noopener');
    status.textContent = 'Ho preparato il tuo messaggio su WhatsApp: per completare la richiesta premi “Invia” nella finestra di WhatsApp. Se non si è aperta, scrivimi al +39 393 914 4840.';
  });
})();

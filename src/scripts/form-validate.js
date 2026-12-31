/* Validation du formulaire dans la DA du site (remplace les bulles natives du navigateur)
   et saisie du téléphone : chiffres uniquement, groupés deux par deux. */
(() => {
  const form = document.querySelector('form.cf');
  if (!form) return;
  form.noValidate = true;

  const tel = form.querySelector('input[name=telephone]');
  const fmtTel = (v) => {
    const plus = v.trim().startsWith('+');
    let d = v.replace(/\D/g, '');
    if (plus) {
      d = d.slice(0, 15);
      if (d.startsWith('33')) return ('+33 ' + d.slice(2, 3) + ' ' + (d.slice(3).match(/.{1,2}/g) || []).join(' ')).trim();
      return '+' + (d.match(/.{1,2}/g) || []).join(' ');
    }
    return (d.slice(0, 10).match(/.{1,2}/g) || []).join(' ');
  };
  const telOk = (v) => {
    if (!v) return true;
    const d = v.replace(/\D/g, '');
    if (v.startsWith('+33')) return /^33[1-9]\d{8}$/.test(d);
    if (v.startsWith('+')) return d.length >= 8 && d.length <= 15;
    return /^0[1-9]\d{8}$/.test(d);
  };
  if (tel) {
    tel.setAttribute('inputmode', 'tel');
    tel.setAttribute('placeholder', '06 12 34 56 78');
    tel.maxLength = 20;
    tel.addEventListener('beforeinput', (e) => {
      if (e.data && /[^\d+\s]/.test(e.data)) e.preventDefault();
    });
    tel.addEventListener('input', () => {
      const end = tel.selectionStart === tel.value.length;
      tel.value = fmtTel(tel.value);
      if (end) tel.setSelectionRange(tel.value.length, tel.value.length);
    });
  }

  const RULES = {
    nom: (v) => (v.length < 2 ? 'Indiquez votre nom et prénom.' : ''),
    entreprise: (v) => (!v ? 'Indiquez le nom de votre entreprise.' : ''),
    email: (v) => (!v ? 'Indiquez votre adresse e-mail.' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? 'Adresse e-mail invalide, par exemple nom@entreprise.fr.' : ''),
    telephone: (v) => (!v && tel.required ? 'Indiquez le numéro à appeler.' : telOk(v) ? '' : 'Numéro incomplet : 10 chiffres attendus, par exemple 06 12 34 56 78.'),
    message: (v) => (v.length < 10 ? 'Décrivez votre besoin en quelques mots.' : ''),
  };

  const box = (el) => el.closest('.fld') || el.closest('.rgpd');
  const show = (el, msg) => {
    const b = box(el);
    if (!b) return;
    let m = b.querySelector('.fe');
    if (!msg) {
      b.classList.remove('bad');
      el.removeAttribute('aria-invalid');
      if (m) m.remove();
      return;
    }
    if (!m) {
      m = document.createElement('small');
      m.className = 'fe';
      m.id = 'fe-' + el.name;
      m.setAttribute('aria-live', 'polite');
      b.appendChild(m);
    }
    m.textContent = msg;
    b.classList.add('bad');
    el.setAttribute('aria-invalid', 'true');
    el.setAttribute('aria-describedby', m.id);
  };
  const check = (el) => {
    if (el.name === 'consentement') {
      const msg = el.checked ? '' : 'Votre accord est nécessaire pour traiter la demande.';
      show(el, msg);
      return !msg;
    }
    const r = RULES[el.name];
    if (!r) return true;
    const msg = r(el.value.trim());
    show(el, msg);
    return !msg;
  };

  const fields = [...form.querySelectorAll('input[name],textarea[name]')].filter((el) => RULES[el.name] || el.name === 'consentement');
  fields.forEach((el) => {
    el.addEventListener('blur', () => { if (el.value || el.closest('.bad')) check(el); });
    el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', () => { if (box(el)?.classList.contains('bad')) check(el); });
  });

  // Bloque l'envoi tant qu'un champ est invalide (avant le script d'envoi).
  form.addEventListener('submit', (e) => {
    const bad = fields.filter((el) => !check(el));
    if (bad.length) {
      e.preventDefault();
      e.stopImmediatePropagation();
      bad[0].focus();
    }
  }, true);
})();

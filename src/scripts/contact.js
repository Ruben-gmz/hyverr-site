/* Envoi du formulaire de contact vers /contact.php sans recharger la page.
   Sans JavaScript, le formulaire s'envoie normalement et le script PHP redirige vers /merci/. */
const form = document.querySelector('form.cf');
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type=submit]');
    const ok = form.querySelector('.ok');
    const send = form.querySelector('.send');
    let err = form.querySelector('.err');
    if (!err) {
      err = document.createElement('div');
      err.className = 'err';
      err.setAttribute('role', 'alert');
      err.hidden = true;
      form.appendChild(err);
    }
    err.hidden = true;
    btn.disabled = true;
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.message || 'Envoi impossible.');
      ok.hidden = false;
      send.hidden = true;
      form.querySelectorAll('input,select,textarea').forEach((el) => (el.disabled = true));
    } catch (x) {
      err.textContent = `${x.message} Vous pouvez aussi écrire directement à contact@hyverr.fr.`;
      err.hidden = false;
      btn.disabled = false;
    }
  });
}

// Retour du script PHP sans JavaScript (envoi=erreur) : afficher un message.
if (form && new URLSearchParams(location.search).get('envoi') === 'erreur') {
  const err = document.createElement('div');
  err.className = 'err';
  err.setAttribute('role', 'alert');
  err.textContent = "L'envoi n'a pas abouti. Vérifiez les champs obligatoires ou écrivez directement à contact@hyverr.fr.";
  form.appendChild(err);
}

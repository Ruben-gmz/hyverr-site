/* Réservation d'un rappel : affiche les créneaux libres de /rappel.php et envoie la demande.
   La vérification des champs est faite avant, par form-validate.js. */
const form = document.querySelector('#rdv');
const $ = (s) => form.querySelector(s);
const etat = $('.rdv-etat');
const err = $('.err');
const recap = $('#rdv-recap');
let jours = [];

const erreur = (texte) => {
  err.textContent = texte;
  err.hidden = !texte;
};
const choix = (nom, valeur, texte) => {
  const l = document.createElement('label');
  const i = Object.assign(document.createElement('input'), { type: 'radio', name: nom, value: valeur });
  const s = document.createElement('span');
  s.textContent = texte;
  l.append(i, s);
  return l;
};
const viderCreneau = () => {
  form.elements.creneau.value = '';
  recap.textContent = 'Aucun créneau choisi';
};
const montrerJour = (date) => {
  const j = jours.find((x) => x.date === date);
  viderCreneau();
  $('.rdv-heures div').replaceChildren(...j.heures.map((t) => choix('_heure', t, t.replace(':', ' h '))));
  $('.rdv-heures').hidden = false;
};

async function charger() {
  viderCreneau();
  try {
    const res = await fetch('/rappel.php', { headers: { Accept: 'application/json' } });
    const data = await res.json();
    if (!data.ok) throw new Error();
    jours = data.jours;
    if (!jours.length) {
      etat.textContent = 'Aucun créneau libre pour le moment. Écrivez-moi à contact@hyverr.fr.';
      etat.hidden = false;
      return;
    }
    etat.hidden = true;
    $('.rdv-jours div').replaceChildren(...jours.map((j) => choix('_jour', j.date, j.label)));
    $('.rdv-jours').hidden = false;
    $('.rdv-jours input').checked = true;
    montrerJour(jours[0].date);
  } catch {
    etat.textContent = 'Les créneaux ne s\'affichent pas. Écrivez-moi à contact@hyverr.fr avec vos disponibilités.';
    etat.hidden = false;
  }
}

form.addEventListener('change', (e) => {
  if (e.target.name === '_jour') montrerJour(e.target.value);
  if (e.target.name === '_heure') {
    const j = jours.find((x) => x.date === $('[name=_jour]:checked').value);
    form.elements.creneau.value = `${j.date} ${e.target.value}`;
    recap.textContent = `${j.label} à ${e.target.value.replace(':', ' h ')}`;
    erreur('');
  }
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!form.elements.creneau.value) {
    erreur('Choisissez d\'abord un jour et une heure.');
    $('.rdv-choix').scrollIntoView({ block: 'center' });
    return;
  }
  const btn = $('button[type=submit]');
  btn.disabled = true;
  erreur('');
  try {
    const res = await fetch('/rappel.php', { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    const data = await res.json().catch(() => ({}));
    if (!data.ok) {
      if (res.status === 409) await charger();
      throw new Error(data.message || 'La réservation n\'a pas abouti.');
    }
    const ok = $('.ok');
    ok.textContent = `C'est noté. Je vous appelle ${data.quand}. ` + (data.confirme === false ? 'L\'e-mail de confirmation n\'a pas pu partir, notez bien ce créneau.' : 'Une confirmation vient de partir par e-mail, avec un lien pour annuler.');
    $('.rdv-choix').hidden = true;
    $('.rdv-infos').hidden = true;
    ok.hidden = false;
    ok.focus();
  } catch (x) {
    erreur(x instanceof TypeError ? 'La connexion a échoué. Réessayez, ou écrivez-moi à contact@hyverr.fr.' : x.message);
    btn.disabled = false;
  }
});

charger();

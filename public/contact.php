<?php
/**
 * hyverr.fr — réception du formulaire de contact (hébergement o2switch).
 *
 * Envoie la demande à CONTACT_TO avec la fonction mail() d'o2switch.
 * Réponse JSON si le navigateur l'a demandée (envoi en JavaScript),
 * sinon redirection vers /merci/ ou retour au formulaire.
 *
 * La boîte contact@hyverr.fr est hébergée chez o2switch : la livraison est locale.
 * Vérifier SPF et DKIM dans cPanel > Délivrabilité des e-mails.
 */

const CONTACT_TO   = 'contact@hyverr.fr';
const MAIL_FROM    = 'contact@hyverr.fr'; // o2switch exige une boîte existante comme expéditeur
const MAX_PER_HOUR = 10;

$wantsJson = stripos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false;

function reply(bool $ok, string $message, int $code = 200): void {
    global $wantsJson;
    if ($wantsJson) {
        http_response_code($code);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'message' => $message], JSON_UNESCAPED_UNICODE);
    } else {
        header('Location: ' . ($ok ? '/merci/' : '/?envoi=erreur#contact'), true, 303);
    }
    exit;
}

/* Journal technique hors du dossier public (aucune donnée personnelle complète). */
function journal(string $etat, string $detail = ''): void {
    $ligne = date('Y-m-d H:i:s') . "\t" . $etat . "\t" . $detail . "\n";
    @file_put_contents(dirname(__DIR__) . '/contact-log.txt', $ligne, FILE_APPEND | LOCK_EX);
}

function field(string $name, int $max = 200): string {
    $v = trim((string)($_POST[$name] ?? ''));
    $v = str_replace(["\r", "\0"], '', $v);
    return mb_substr($v, 0, $max);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Location: /#contact', true, 303);
    exit;
}

// Pot de miel : un humain ne remplit pas ce champ caché.
if (field('bot-field') !== '') {
    journal('pot-de-miel', 'champ caché rempli, message ignoré');
    reply(true, 'Demande envoyée.');
}

// Limite simple par adresse IP.
$ip = $_SERVER['REMOTE_ADDR'] ?? 'inconnue';
$bucket = sys_get_temp_dir() . '/hyverr-contact-' . hash('sha256', $ip);
$hits = array_filter(
    is_file($bucket) ? (array)json_decode((string)file_get_contents($bucket), true) : [],
    fn($t) => $t > time() - 3600
);
if (count($hits) >= MAX_PER_HOUR) {
    journal('limite', 'trop de demandes depuis la même connexion');
    reply(false, 'Trop de demandes envoyées depuis votre connexion. Réessayez dans une heure.', 429);
}

$nom        = field('nom', 120);
$entreprise = field('entreprise', 160);
$email      = field('email', 200);
$telephone  = field('telephone', 40);
$objet      = field('objet', 80);
$effectif   = field('effectif', 60);
$delai      = field('delai', 60);
$message    = mb_substr(trim((string)($_POST['message'] ?? '')), 0, 5000);
$consent    = field('consentement', 10);

if ($nom === '' || $entreprise === '' || $message === '' || $consent !== 'oui') {
    reply(false, 'Merci de remplir les champs obligatoires.', 422);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    reply(false, "L'adresse e-mail semble incorrecte.", 422);
}

$subject = '[hyverr.fr] ' . ($objet ?: 'Demande') . ' · ' . $entreprise;
$date    = date('d/m/Y à H:i');
$telAff  = $telephone ?: 'non renseigné';

/* Version texte (clients sans HTML). */
$texte = "Nouvelle demande depuis hyverr.fr\n\n"
       . "Objet : $objet\n"
       . "Nom : $nom\n"
       . "Entreprise : $entreprise\n"
       . "E-mail : $email\n"
       . "Téléphone : $telAff\n"
       . "Équipe : $effectif\n"
       . "Délai : $delai\n\n"
       . "Besoin :\n$message\n\n"
       . "---\nEnvoyé le $date · consentement RGPD donné\n";

/* Version HTML, dans la DA du site (tableaux et styles en ligne pour les clients mail). */
$h = fn(string $v): string => htmlspecialchars($v, ENT_QUOTES, 'UTF-8');
$telLien = preg_replace('/[^0-9+]/', '', $telephone);
$urgent  = stripos($delai, 'urgent') !== false;
$ligne = function (string $label, string $valeur) {
    return '<tr><td style="padding:10px 0;border-bottom:1px solid #e6e8f0;width:120px;font:12px/1.4 Menlo,Consolas,monospace;color:#6b7080;text-transform:uppercase;letter-spacing:.06em;vertical-align:top">'
         . $label . '</td><td style="padding:10px 0;border-bottom:1px solid #e6e8f0;font:15px/1.5 -apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#10121a">'
         . $valeur . '</td></tr>';
};
$repondre = 'mailto:' . rawurlencode($email) . '?subject=' . rawurlencode('Re: ' . ($objet ?: 'Votre demande') . ' · hyverr');
$btn = 'display:inline-block;padding:12px 22px;border-radius:999px;font:600 14px/1 -apple-system,Segoe UI,Helvetica,Arial,sans-serif;text-decoration:none';

$html = '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>' . $h($subject) . '</title></head>'
  . '<body style="margin:0;padding:0;background:#f2f3f7">'
  . '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f2f3f7"><tr><td align="center" style="padding:28px 12px">'
  . '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e1e4ee">'
  // En-tête
  . '<tr><td style="background:#010101;padding:26px 32px;border-bottom:3px solid #2c4cfd">'
  . '<div style="font:700 22px/1 -apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#ffffff;letter-spacing:-.02em">hyverr<span style="color:#2c4cfd">.</span></div>'
  . '<div style="margin-top:14px;font:12px/1 Menlo,Consolas,monospace;color:#8f96b3;text-transform:uppercase;letter-spacing:.1em">Nouvelle demande · site web</div>'
  . '<div style="margin-top:8px;font:600 24px/1.25 -apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#ffffff">' . $h($entreprise) . '</div>'
  . '<div style="margin-top:12px">'
  . '<span style="display:inline-block;padding:5px 11px;border-radius:999px;background:#2c4cfd;color:#fff;font:600 12px/1 -apple-system,Segoe UI,Helvetica,Arial,sans-serif">' . $h($objet ?: 'Demande') . '</span>'
  . ($delai !== '' ? ' <span style="display:inline-block;padding:5px 11px;border-radius:999px;border:1px solid ' . ($urgent ? '#ff8a5c;color:#ffb08f' : '#3a3f55;color:#c4c9dc') . ';font:600 12px/1 -apple-system,Segoe UI,Helvetica,Arial,sans-serif">' . $h($delai) . '</span>' : '')
  . '</div></td></tr>'
  // Coordonnées
  . '<tr><td style="padding:26px 32px 6px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0">'
  . $ligne('Nom', $h($nom))
  . $ligne('Entreprise', $h($entreprise))
  . $ligne('E-mail', '<a href="mailto:' . $h($email) . '" style="color:#2c4cfd;text-decoration:none">' . $h($email) . '</a>')
  . $ligne('Téléphone', $telLien !== '' ? '<a href="tel:' . $h($telLien) . '" style="color:#2c4cfd;text-decoration:none">' . $h($telephone) . '</a>' : '<span style="color:#8a8fa0">non renseigné</span>')
  . $ligne('Équipe', $h($effectif ?: '—'))
  . '</table></td></tr>'
  // Besoin
  . '<tr><td style="padding:18px 32px 6px">'
  . '<div style="font:12px/1 Menlo,Consolas,monospace;color:#6b7080;text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px">Besoin</div>'
  . '<div style="background:#f5f7ff;border-left:3px solid #2c4cfd;border-radius:6px;padding:16px 18px;font:15px/1.6 -apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#10121a">' . nl2br($h($message)) . '</div>'
  . '</td></tr>'
  // Actions
  . '<tr><td style="padding:22px 32px 28px">'
  . '<a href="' . $h($repondre) . '" style="' . $btn . ';background:#2c4cfd;color:#ffffff">Répondre</a>'
  . ($telLien !== '' ? ' &nbsp;<a href="tel:' . $h($telLien) . '" style="' . $btn . ';background:#ffffff;color:#2c4cfd;border:1px solid #2c4cfd">Appeler</a>' : '')
  . '</td></tr>'
  // Pied
  . '<tr><td style="padding:16px 32px;background:#f7f8fb;border-top:1px solid #e6e8f0;font:12px/1.5 -apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#8a8fa0">'
  . 'Reçu le ' . $h($date) . ' via le formulaire de hyverr.fr · consentement RGPD donné'
  . '</td></tr>'
  . '</table></td></tr></table></body></html>';

$frontiere = 'hyverr-' . bin2hex(random_bytes(8));
$body = "--$frontiere\r\n"
      . "Content-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
      . chunk_split(base64_encode($texte)) . "\r\n"
      . "--$frontiere\r\n"
      . "Content-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
      . chunk_split(base64_encode($html)) . "\r\n"
      . "--$frontiere--\r\n";

$headers = [
    'From: =?UTF-8?B?' . base64_encode('hyverr.fr') . '?= <' . MAIL_FROM . '>',
    'Reply-To: ' . $email,
    'MIME-Version: 1.0',
    'Content-Type: multipart/alternative; boundary="' . $frontiere . '"',
];

$sent = mail(
    CONTACT_TO,
    '=?UTF-8?B?' . base64_encode($subject) . '?=',
    $body,
    implode("\r\n", $headers),
    '-f' . MAIL_FROM
);

$domaine = substr(strrchr($email, '@') ?: '', 1);
if (!$sent) {
    journal('echec', 'mail() a refusé l\'envoi · visiteur @' . $domaine);
    reply(false, "L'envoi a échoué.", 500);
}
journal('envoye', 'remis au serveur de messagerie · visiteur @' . $domaine);

$hits[] = time();
@file_put_contents($bucket, json_encode(array_values($hits)));
reply(true, 'Demande envoyée.');

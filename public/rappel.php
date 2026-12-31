<?php
/**
 * hyverr.fr — réservation d'un rappel téléphonique (hébergement o2switch).
 *
 *   GET  /rappel.php                 créneaux libres, en JSON
 *   POST /rappel.php                 réserve un créneau, prévient Ruben et le client par e-mail
 *   GET  /rappel.php?annuler=<jeton> page de confirmation d'annulation (aucun effet au simple clic,
 *                                    car certaines messageries ouvrent les liens toutes seules)
 *   POST /rappel.php?annuler=<jeton> annule et prévient l'autre personne
 *
 * Les réservations sont gardées hors du dossier public et effacées 30 jours après l'appel.
 */

date_default_timezone_set('Europe/Paris');

/* ---- Réglages ---- */
// Plages de rappel par jour (1 = lundi … 7 = dimanche). Un jour absent est fermé.
const PLAGES = [
    1 => [['09:00', '12:00'], ['14:00', '18:00']],
    2 => [['09:00', '12:00'], ['14:00', '18:00']],
    3 => [['09:00', '12:00'], ['14:00', '18:00']],
    4 => [['09:00', '12:00'], ['14:00', '18:00']],
    5 => [['09:00', '12:00'], ['14:00', '18:00']],
];
const PAS_MINUTES     = 30;  // un créneau toutes les 30 minutes
const DUREE_MINUTES   = 20;  // durée annoncée de l'appel
const PREAVIS_HEURES  = 3;   // délai minimum avant un rappel
const JOURS_OUVERTS   = 10;  // nombre de jours proposés
// Congés et absences, au format AAAA-MM-JJ. Les jours fériés sont déjà exclus.
const INDISPONIBLES   = [];

const MAIL_HYVERR     = 'contact@hyverr.fr'; // boîte o2switch existante : expéditeur et destinataire
const MAX_PAR_HEURE   = 5;   // réservations par connexion
const MAX_PAR_JOUR    = 20;  // réservations au total, contre les envois en masse
const SITE            = 'https://hyverr.fr';

/* ---- Outils ---- */
header('X-Robots-Tag: noindex');
header('Cache-Control: no-store');

function json(array $data, int $code = 200): never {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}
function refus(string $message, int $code = 422): never {
    json(['ok' => false, 'message' => $message], $code);
}
function h(string $v): string {
    return htmlspecialchars($v, ENT_QUOTES, 'UTF-8');
}
/** Champ sur une seule ligne, sans caractère de contrôle (protège aussi les en-têtes d'e-mail). */
function champ(string $nom, int $max): string {
    $v = $_POST[$nom] ?? '';
    if (!is_string($v) || !mb_check_encoding($v, 'UTF-8')) return '';
    return mb_substr(trim((string)preg_replace('/[\p{Cc}\s]+/u', ' ', $v)), 0, $max);
}
function journal(string $etat): void {
    @file_put_contents(dirname(__DIR__) . '/contact-log.txt', date('Y-m-d H:i:s') . "\trappel\t$etat\n", FILE_APPEND | LOCK_EX);
}
function dateFr(DateTimeImmutable $d): string {
    $j = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
    $m = ['', 'janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    $n = (int)$d->format('j');
    return $j[(int)$d->format('w')] . ' ' . ($n === 1 ? '1er' : $n) . ' ' . $m[(int)$d->format('n')];
}

/* ---- Réservations ---- */
/**
 * Ouvre le fichier des réservations sous verrou, applique $f et enregistre si $f a modifié la liste.
 * Le verrou évite que deux personnes prennent le même créneau au même instant.
 */
function reservations(callable $f): mixed {
    $dossier = dirname(__DIR__) . '/rappel-data';
    if (!is_dir($dossier) && !@mkdir($dossier, 0700, true) && !is_dir($dossier)) {
        journal('echec : dossier des réservations inaccessible');
        refus('La réservation est momentanément indisponible.', 500);
    }
    $fp = @fopen($dossier . '/reservations.json', 'c+');
    if (!$fp || !flock($fp, LOCK_EX)) {
        journal('echec : fichier des réservations inaccessible');
        refus('La réservation est momentanément indisponible.', 500);
    }
    $brut  = (string)stream_get_contents($fp);
    $liste = $brut === '' ? [] : json_decode($brut, true);
    if (!is_array($liste)) { // ne jamais écraser un fichier illisible
        journal('echec : fichier des réservations illisible');
        refus('La réservation est momentanément indisponible.', 500);
    }
    $avant  = $liste;
    $limite = date('Y-m-d H:i', time() - 30 * 86400);
    $liste  = array_filter($liste, fn($r) => $r['creneau'] >= $limite);
    $retour = $f($liste);
    if ($liste !== $avant) {
        $sortie = json_encode($liste, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        rewind($fp);
        ftruncate($fp, 0);
        fwrite($fp, $sortie);
        fflush($fp);
    }
    flock($fp, LOCK_UN);
    fclose($fp);
    return $retour;
}

/* ---- Créneaux ---- */
function feries(int $a): array {
    // Pâques (algorithme de Meeus), puis les fêtes mobiles qui en dépendent.
    $x = $a % 19; $b = intdiv($a, 100); $c = $a % 100;
    $d = (19 * $x + $b - intdiv($b, 4) - intdiv($b - intdiv($b + 8, 25) + 1, 3) + 15) % 30;
    $e = (32 + 2 * ($b % 4) + 2 * intdiv($c, 4) - $d - ($c % 4)) % 7;
    $f = $d + $e - 7 * intdiv($x + 11 * $d + 22 * $e, 451) + 114;
    $paques = new DateTimeImmutable(sprintf('%d-%02d-%02d', $a, intdiv($f, 31), $f % 31 + 1));
    $l = ["$a-01-01", "$a-05-01", "$a-05-08", "$a-07-14", "$a-08-15", "$a-11-01", "$a-11-11", "$a-12-25"];
    foreach ([1, 39, 50] as $n) $l[] = $paques->modify("+$n days")->format('Y-m-d');
    return $l;
}
/** Tous les créneaux ouverts, réservés ou non : ['2027-01-04' => ['09:00', …]]. */
function creneaux(): array {
    $min  = time() + PREAVIS_HEURES * 3600;
    $jour = new DateTimeImmutable('today');
    $tous = [];
    for ($i = 0; $i < 60 && count($tous) < JOURS_OUVERTS; $i++, $jour = $jour->modify('+1 day')) {
        $cle = $jour->format('Y-m-d');
        if (in_array($cle, INDISPONIBLES, true) || in_array($cle, feries((int)$jour->format('Y')), true)) continue;
        foreach (PLAGES[(int)$jour->format('N')] ?? [] as [$de, $a]) {
            $fin = new DateTimeImmutable("$cle $a");
            for ($t = new DateTimeImmutable("$cle $de"); $t < $fin; $t = $t->modify('+' . PAS_MINUTES . ' minutes')) {
                if ($t->getTimestamp() >= $min) $tous[$cle][] = $t->format('H:i');
            }
        }
    }
    return $tous;
}

/* ---- E-mails ---- */
function ics(array $r, string $pour): string {
    $e = fn(string $v) => str_replace(['\\', ';', ',', "\n"], ['\\\\', '\\;', '\\,', '\\n'], $v);
    $u = new DateTimeZone('UTC');
    $d = new DateTimeImmutable($r['creneau']);
    $titre = $pour === 'hyverr' ? "Rappeler {$r['nom']} ({$r['entreprise']})" : 'Appel avec hyverr';
    $desc  = $pour === 'hyverr' ? "Téléphone {$r['telephone']}\nSujet {$r['sujet']}\n{$r['email']}" : "Ruben Gomez vous appelle au {$r['telephone']}.";
    $l = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hyverr//rappel//FR', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
        'UID:' . $r['id'] . '@hyverr.fr',
        'DTSTAMP:' . gmdate('Ymd\THis\Z'),
        'DTSTART:' . $d->setTimezone($u)->format('Ymd\THis\Z'),
        'DTEND:' . $d->modify('+' . DUREE_MINUTES . ' minutes')->setTimezone($u)->format('Ymd\THis\Z'),
        'SUMMARY:' . $e($titre), 'DESCRIPTION:' . $e($desc),
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' . $e($titre), 'TRIGGER:-PT10M', 'END:VALARM',
        'END:VEVENT', 'END:VCALENDAR'];
    // Lignes de 75 octets maximum, sans couper un caractère accentué.
    $plier = function (string $s): string {
        $sortie = '';
        while (strlen($s) > 73) { $m = mb_strcut($s, 0, 73, 'UTF-8'); $sortie .= $m . "\r\n "; $s = substr($s, strlen($m)); }
        return $sortie . $s;
    };
    return implode("\r\n", array_map($plier, $l)) . "\r\n";
}
/** $lignes : [libellé => valeur]. $bouton : [texte, adresse] ou null. */
function envoyer(string $a, string $repondre, string $objet, string $titre, string $intro, array $lignes, ?array $bouton, string $note, ?string $ics = null): bool {
    $police = '-apple-system,Segoe UI,Helvetica,Arial,sans-serif';
    $texte  = "$titre\n\n$intro\n\n";
    $rangs  = '';
    foreach ($lignes as $k => $v) {
        $texte .= "$k : $v\n";
        $rangs .= '<tr><td style="padding:10px 0;border-bottom:1px solid #e6e8f0;width:120px;font:12px/1.4 Menlo,Consolas,monospace;color:#6b7080;vertical-align:top">' . h($k)
                . '</td><td style="padding:10px 0;border-bottom:1px solid #e6e8f0;font:15px/1.5 ' . $police . ';color:#10121a">' . h($v) . '</td></tr>';
    }
    $texte .= ($bouton ? "\n{$bouton[0]} : {$bouton[1]}\n" : '') . "\n$note\n";
    $html = '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#f2f3f7">'
      . '<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:28px 12px">'
      . '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#fff;border:1px solid #e1e4ee">'
      . '<tr><td style="background:#010101;padding:26px 32px;border-bottom:3px solid #2c4cfd"><div style="font:700 22px/1 ' . $police . ';color:#fff">hyverr</div>'
      . '<div style="margin-top:14px;font:600 23px/1.3 ' . $police . ';color:#fff">' . h($titre) . '</div></td></tr>'
      . '<tr><td style="padding:24px 32px 6px;font:15px/1.6 ' . $police . ';color:#10121a">' . h($intro) . '</td></tr>'
      . '<tr><td style="padding:6px 32px 12px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0">' . $rangs . '</table></td></tr>'
      . ($bouton ? '<tr><td style="padding:12px 32px 22px"><a href="' . h($bouton[1]) . '" style="display:inline-block;padding:12px 20px;border:1px solid #2c4cfd;font:600 14px/1 ' . $police . ';color:#2c4cfd;text-decoration:none">' . h($bouton[0]) . '</a></td></tr>' : '')
      . '<tr><td style="padding:16px 32px;background:#f7f8fb;border-top:1px solid #e6e8f0;font:12px/1.5 ' . $police . ';color:#6b7080">' . h($note) . '</td></tr>'
      . '</table></td></tr></table></body></html>';

    $b1 = 'mixte-' . bin2hex(random_bytes(8));
    $b2 = 'corps-' . bin2hex(random_bytes(8));
    $partie = fn(string $type, string $contenu, string $plus = '') => "Content-Type: $type\r\nContent-Transfer-Encoding: base64\r\n$plus\r\n" . chunk_split(base64_encode($contenu)) . "\r\n";
    $corps = "--$b1\r\nContent-Type: multipart/alternative; boundary=\"$b2\"\r\n\r\n"
        . "--$b2\r\n" . $partie('text/plain; charset=UTF-8', $texte)
        . "--$b2\r\n" . $partie('text/html; charset=UTF-8', $html) . "--$b2--\r\n"
        . ($ics !== null ? "--$b1\r\n" . $partie('text/calendar; charset=UTF-8; method=PUBLISH; name="rappel-hyverr.ics"', $ics, "Content-Disposition: attachment; filename=\"rappel-hyverr.ics\"\r\n") : '')
        . "--$b1--\r\n";
    $entetes = ['From: hyverr <' . MAIL_HYVERR . '>', "Reply-To: $repondre", 'MIME-Version: 1.0', "Content-Type: multipart/mixed; boundary=\"$b1\""];
    return mail($a, mb_encode_mimeheader($objet, 'UTF-8', 'B', "\r\n"), $corps, implode("\r\n", $entetes), '-f' . MAIL_HYVERR);
}

/* ---- Annulation ---- */
function page(string $titre, string $texte, string $suite = ''): never {
    header('Content-Type: text/html; charset=utf-8');
    header('Referrer-Policy: no-referrer'); // le jeton ne doit pas partir vers une autre page
    echo '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>' . h($titre) . ' · hyverr</title>'
      . '<link rel="icon" href="/favicon.svg" type="image/svg+xml"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:linear-gradient(#010101,#061d5c 60%,#010101);color:#f6f6f7;font:17px/1.6 system-ui,sans-serif}main{max-width:560px;padding:40px 24px}h1{font-weight:400;font-size:40px;line-height:1.1;letter-spacing:-.025em;margin:0 0 18px}p{color:#d3dbf6;margin:0 0 26px}button{font:500 15px system-ui,sans-serif;color:#fff;background:#2c4cfd;border:1px solid #84a8ff;padding:13px 20px;cursor:pointer}a{color:#84a8ff}</style></head>'
      . '<body><main><h1>' . h($titre) . '</h1><p>' . h($texte) . '</p>' . $suite . '<p style="margin-top:28px"><a href="/">Retour au site</a></p></main></body></html>';
    exit;
}
$methode = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if (isset($_GET['annuler'])) {
    $jeton = is_string($_GET['annuler']) ? $_GET['annuler'] : '';
    $faire = $methode === 'POST';
    $r = preg_match('/^[0-9a-f]{40}$/', $jeton) ? reservations(function (array &$liste) use ($jeton, $faire) {
        foreach ($liste as $cle => $r) {
            foreach (['client', 'hyverr'] as $qui) {
                if (hash_equals($r["jeton_$qui"], $jeton)) {
                    if ($faire && $r['creneau'] > date('Y-m-d H:i')) unset($liste[$cle]);
                    return $r + ['qui' => $qui];
                }
            }
        }
        return null;
    }) : null;
    if (!$r) page('Rendez-vous introuvable', 'Ce rappel a déjà été annulé, ou le lien est incomplet.', '<p><a href="/rappel/">Choisir un autre créneau</a></p>');
    $quand = dateFr(new DateTimeImmutable($r['creneau'])) . ' à ' . substr($r['creneau'], 11);
    if ($r['creneau'] <= date('Y-m-d H:i')) page('Ce rendez-vous est passé', "Le rappel du $quand ne peut plus être annulé.");
    if (!$faire) page('Annuler ce rappel ?', "Rappel prévu le $quand.", '<form method="post"><button type="submit">Confirmer l\'annulation</button></form>');
    if ($r['qui'] === 'client') {
        $ok = envoyer(MAIL_HYVERR, $r['email'], "Rappel annulé · {$r['entreprise']}", 'Rappel annulé', "{$r['nom']} a annulé son rappel. Pensez à le retirer de votre agenda.", ['Créneau' => $quand, 'Entreprise' => $r['entreprise'], 'Téléphone' => $r['telephone']], null, 'Le créneau est de nouveau proposé sur le site.');
    } else {
        $ok = envoyer($r['email'], MAIL_HYVERR, 'Votre rappel doit être déplacé', 'Votre rappel doit être déplacé', "Bonjour, je ne suis finalement pas disponible le $quand, et je vous prie de m'en excuser. Vous pouvez choisir un autre créneau en quelques secondes, ou répondre à cet e-mail.", [], ['Choisir un autre créneau', SITE . '/rappel/'], 'Ruben Gomez, hyverr');
    }
    journal("annulé par {$r['qui']}" . ($ok ? '' : ' · e-mail non envoyé'));
    page('Rappel annulé', $ok ? ($r['qui'] === 'client' ? 'C\'est noté, je ne vous appellerai pas.' : 'Le client vient d\'être prévenu par e-mail.') : 'Le rappel est annulé, mais l\'e-mail d\'information n\'est pas parti. Prévenez directement la personne concernée.', '<p><a href="/rappel/">Choisir un autre créneau</a></p>');
}

/* ---- Liste des créneaux libres ---- */
if ($methode !== 'POST') {
    $pris  = reservations(fn(array &$l) => array_column($l, 'creneau'));
    $jours = [];
    foreach (creneaux() as $jour => $heures) {
        $libres = array_values(array_filter($heures, fn($t) => !in_array("$jour $t", $pris, true)));
        if ($libres) $jours[] = ['date' => $jour, 'label' => dateFr(new DateTimeImmutable($jour)), 'heures' => $libres];
    }
    json(['ok' => true, 'jours' => $jours]);
}

/* ---- Réservation ---- */
if (champ('bot-field', 50) !== '') { // pot de miel
    journal('pot-de-miel');
    json(['ok' => true, 'quand' => '']);
}
$seau = sys_get_temp_dir() . '/hyverr-rappel-' . hash('sha256', $_SERVER['REMOTE_ADDR'] ?? '');
$essais = array_filter(is_file($seau) ? (array)json_decode((string)file_get_contents($seau), true) : [], fn($t) => $t > time() - 3600);
if (count($essais) >= MAX_PAR_HEURE) refus('Trop de réservations depuis votre connexion. Réessayez dans une heure.', 429);

$creneau = champ('creneau', 16);
$r = [
    'creneau'    => $creneau,
    'nom'        => champ('nom', 80),
    'entreprise' => champ('entreprise', 120),
    'email'      => champ('email', 200),
    'telephone'  => champ('telephone', 24),
    'sujet'      => champ('sujet', 300),
];
if ($r['nom'] === '' || $r['entreprise'] === '' || champ('consentement', 5) !== 'oui') refus('Merci de remplir les champs obligatoires.');
if (preg_match('~https?:|www\.|[<>/@]~i', $r['nom'])) refus('Le nom contient des caractères inattendus.');
if (!filter_var($r['email'], FILTER_VALIDATE_EMAIL)) refus("L'adresse e-mail semble incorrecte.");
$chiffres = preg_replace('/\D/', '', $r['telephone']);
if (!preg_match('/^\+?[\d .()-]+$/', $r['telephone']) || strlen($chiffres) < 8 || strlen($chiffres) > 15) refus('Le numéro de téléphone semble incorrect.');
if (!in_array(substr($creneau, 11), creneaux()[substr($creneau, 0, 10)] ?? [], true)) refus("Ce créneau n'est plus proposé. Choisissez-en un autre.", 409);

$r += ['id' => bin2hex(random_bytes(10)), 'jeton_client' => bin2hex(random_bytes(20)), 'jeton_hyverr' => bin2hex(random_bytes(20)), 'cree' => time()];
$probleme = reservations(function (array &$liste) use ($r) {
    if (in_array($r['creneau'], array_column($liste, 'creneau'), true)) return ['Ce créneau vient d\'être pris. Choisissez-en un autre.', 409];
    foreach ($liste as $x) {
        if (strcasecmp($x['email'], $r['email']) === 0 && $x['creneau'] > date('Y-m-d H:i')) return ['Un rappel est déjà prévu avec cette adresse. Pour le déplacer, annulez-le depuis l\'e-mail de confirmation.', 409];
    }
    if (count(array_filter($liste, fn($x) => $x['cree'] > time() - 86400)) >= MAX_PAR_JOUR) return ['La réservation est momentanément indisponible.', 429];
    $liste[$r['id']] = $r;
    return null;
});
if ($probleme) refus(...$probleme);

$quand = dateFr(new DateTimeImmutable($creneau)) . ' à ' . substr($creneau, 11);
$lien  = fn(string $qui) => SITE . '/rappel.php?annuler=' . $r["jeton_$qui"];
$ok = envoyer(MAIL_HYVERR, $r['email'], "Rappel $quand · {$r['entreprise']}", "Rappel à passer $quand", 'Un visiteur du site a réservé un rappel. Ouvrez la pièce jointe pour l\'ajouter à votre agenda.',
    ['Nom' => $r['nom'], 'Entreprise' => $r['entreprise'], 'Téléphone' => $r['telephone'], 'E-mail' => $r['email'], 'Sujet' => $r['sujet'] ?: 'non précisé'],
    ['Je ne suis pas disponible', $lien('hyverr')], 'Ce bouton annule le rappel, après confirmation, et invite le client à choisir un autre créneau.', ics($r, 'hyverr'));
if (!$ok) { // sans e-mail, personne ne rappellerait : on libère le créneau
    reservations(function (array &$liste) use ($r) { unset($liste[$r['id']]); });
    journal('echec : e-mail de réservation refusé');
    refus("La réservation n'a pas abouti.", 500);
}
$confirme = envoyer($r['email'], MAIL_HYVERR, "Votre rappel, $quand", "C'est noté pour $quand", "Bonjour {$r['nom']}, je vous appelle à l'heure convenue. L'échange dure environ " . DUREE_MINUTES . ' minutes et ne vous engage à rien.',
    ['Créneau' => $quand, 'Téléphone' => $r['telephone']], ['Annuler ce rappel', $lien('client')], "Ruben Gomez, hyverr. Vous n'avez rien demandé ? Annulez le rappel avec le lien ci-dessus.", ics($r, 'client'));
journal('réservé' . ($confirme ? '' : ' · confirmation client non envoyée'));

$essais[] = time();
@file_put_contents($seau, json_encode(array_values($essais)));
json(['ok' => true, 'quand' => $quand, 'confirme' => $confirme]);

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
$body = "Nouvelle demande depuis hyverr.fr\n\n"
      . "Objet : $objet\n"
      . "Nom : $nom\n"
      . "Entreprise : $entreprise\n"
      . "E-mail : $email\n"
      . "Téléphone : " . ($telephone ?: 'non renseigné') . "\n"
      . "Équipe : $effectif\n"
      . "Délai : $delai\n\n"
      . "Besoin :\n$message\n\n"
      . "---\nEnvoyé le " . date('d/m/Y à H:i') . " · consentement RGPD donné\n";

$headers = [
    'From: hyverr.fr <' . MAIL_FROM . '>',
    'Reply-To: ' . $email,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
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

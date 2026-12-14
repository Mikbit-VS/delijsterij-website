<?php
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    echo "Dit script kan niet direct geopend worden.";
    exit;
}

function toon_pagina($titel, $tekst)
{
    echo "<html><head><meta charset='utf-8'></head><body style='font-family:sans-serif; text-align:center; padding-top:50px;'>";
    echo "<h1>" . htmlspecialchars($titel) . "</h1><p>" . htmlspecialchars($tekst) . "</p>";
    echo "<a href='index.html#contact' style='color:#000; text-decoration:underline;'>Terug naar de website</a>";
    echo "</body></html>";
    exit;
}

// Is het verzoek groter dan post_max_size, dan laat PHP $_POST en $_FILES leeg.
if (empty($_POST) && (int) ($_SERVER["CONTENT_LENGTH"] ?? 0) > 0) {
    toon_pagina("Foto's te groot", "Uw foto's zijn samen te groot om te versturen. Probeer het opnieuw met minder of kleinere foto's.");
}

// Regeleinden weghalen uit velden die in mailheaders terechtkomen.
function enkele_regel($waarde)
{
    return trim(str_replace(["\r", "\n"], " ", $waarde));
}

$naam = strip_tags(trim($_POST["naam"] ?? ""));
$telefoon = strip_tags(trim($_POST["telefoon"] ?? ""));
$email = filter_var(trim($_POST["email"] ?? ""), FILTER_SANITIZE_EMAIL);
$categorie = enkele_regel(strip_tags($_POST["categorie"] ?? ""));
$bericht = trim($_POST["bericht"] ?? "");

// --- Foto's ---------------------------------------------------------------
$MAX_FOTOS = 3;
$MAX_BYTES_PER_FOTO = 5 * 1024 * 1024;
$MAX_BYTES_TOTAAL = 10 * 1024 * 1024;
$toegestaan = [
    "image/jpeg" => "jpg",
    "image/png" => "png",
    "image/webp" => "webp",
];

$bijlagen = [];
if (!empty($_FILES["fotos"]) && is_array($_FILES["fotos"]["name"])) {
    $totaal = 0;
    $aantal = count($_FILES["fotos"]["name"]);
    for ($i = 0; $i < $aantal; $i++) {
        $fout = $_FILES["fotos"]["error"][$i];
        if ($fout === UPLOAD_ERR_NO_FILE) {
            continue;
        }
        if ($fout === UPLOAD_ERR_INI_SIZE || $fout === UPLOAD_ERR_FORM_SIZE) {
            toon_pagina("Foto te groot", "Een van de foto's is te groot. Kies een kleinere foto (maximaal 5 MB).");
        }
        if ($fout !== UPLOAD_ERR_OK) {
            toon_pagina("Foto niet ontvangen", "Er ging iets mis bij het uploaden van een foto. Probeer het opnieuw.");
        }
        if (count($bijlagen) >= $MAX_FOTOS) {
            toon_pagina("Te veel foto's", "U kunt maximaal $MAX_FOTOS foto's meesturen.");
        }

        $tmp = $_FILES["fotos"]["tmp_name"][$i];
        $grootte = filesize($tmp);
        $totaal += $grootte;
        if ($grootte > $MAX_BYTES_PER_FOTO || $totaal > $MAX_BYTES_TOTAAL) {
            toon_pagina("Foto te groot", "Uw foto's zijn te groot. Per foto mag het maximaal 5 MB zijn.");
        }

        // Het echte bestandstype bepalen uit de inhoud, niet uit de naam.
        $info = @getimagesize($tmp);
        $mime = $info["mime"] ?? "";
        if (!isset($toegestaan[$mime])) {
            toon_pagina("Bestand niet toegestaan", "Alleen foto's in JPG, PNG of WEBP kunnen worden meegestuurd.");
        }

        $basis = pathinfo($_FILES["fotos"]["name"][$i], PATHINFO_FILENAME);
        $basis = preg_replace('/[^A-Za-z0-9_-]+/', '-', $basis);
        $basis = trim($basis, "-");
        if ($basis === "") {
            $basis = "foto-" . (count($bijlagen) + 1);
        }

        $bijlagen[] = [
            "naam" => substr($basis, 0, 60) . "." . $toegestaan[$mime],
            "mime" => $mime,
            "data" => file_get_contents($tmp),
        ];
    }
}

// --- Mail opbouwen ----------------------------------------------------------
$recipient = "info@delijsterij.nl";
$subjectSuffix = $categorie !== "" ? $categorie : "Contactaanvraag";
$subject = "Nieuw bericht van De Lijsterij: $subjectSuffix";
if (preg_match('/[^\x20-\x7E]/', $subject)) {
    // Onderwerp met accenten (é, ë) coderen, zodat mailprogramma's het goed tonen.
    $subject = "=?UTF-8?B?" . base64_encode($subject) . "?=";
}

$email_content = "Naam: $naam\n";
$email_content .= "Telefoon: $telefoon\n";
$email_content .= "E-mail: $email\n";
$email_content .= "Categorie: $categorie\n";
$email_content .= "Foto's: " . count($bijlagen) . "\n\n";
$email_content .= "Bericht:\n$bericht\n";

$email_headers = "From: De Lijsterij <noreply@delijsterij.nl>\r\n";
if ($email !== "" && filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $email_headers .= "Reply-To: $email\r\n";
}
$email_headers .= "MIME-Version: 1.0\r\n";

if (empty($bijlagen)) {
    $email_headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
    $email_headers .= "Content-Transfer-Encoding: 8bit";
    $body = $email_content;
} else {
    $grens = "=_lijsterij_" . bin2hex(random_bytes(12));
    $email_headers .= "Content-Type: multipart/mixed; boundary=\"$grens\"";

    $body = "--$grens\r\n";
    $body .= "Content-Type: text/plain; charset=UTF-8\r\n";
    $body .= "Content-Transfer-Encoding: 8bit\r\n\r\n";
    $body .= $email_content . "\r\n";

    foreach ($bijlagen as $bijlage) {
        $body .= "--$grens\r\n";
        $body .= "Content-Type: {$bijlage["mime"]}; name=\"{$bijlage["naam"]}\"\r\n";
        $body .= "Content-Transfer-Encoding: base64\r\n";
        $body .= "Content-Disposition: attachment; filename=\"{$bijlage["naam"]}\"\r\n\r\n";
        $body .= chunk_split(base64_encode($bijlage["data"])) . "\r\n";
    }
    $body .= "--$grens--";
}

if (mail($recipient, $subject, $body, $email_headers)) {
    toon_pagina("Bedankt!", "Uw bericht is verzonden. Ik neem zo snel mogelijk contact met u op.");
} else {
    echo "Oeps! Er ging iets mis bij het verzenden. Controleer of je hosting PHP mail ondersteunt.";
}

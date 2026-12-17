<?php
// Convite do ABT Restaurante: serve o convite.html com a pré-visualização (WhatsApp, Facebook…) certa para cada link.
// ?para=Nome  → «Nome, tem um convite do ABT Restaurante»
// ?noite=natal|ano-novo → imagem e texto da noite (sem ela: Natal até à manhã de 25 de dezembro, depois Ano Novo)
// Não guarda nada: só lê o link.
$html = @file_get_contents(__DIR__ . '/convite.html');
if ($html === false) { http_response_code(500); exit; }

$e = function ($s) { return htmlspecialchars($s, ENT_QUOTES, 'UTF-8'); };
$para = isset($_GET['para']) ? (string) $_GET['para'] : '';
$para = trim(preg_replace('/[<>"\x00-\x1F]/u', '', $para));
$para = function_exists('mb_substr') ? mb_substr($para, 0, 40, 'UTF-8') : substr($para, 0, 40);

$q = isset($_GET['noite']) ? (string) $_GET['noite'] : '';
if ($q === 'natal' || $q === 'ano-novo') { $noite = $q; }
else { $noite = time() < strtotime('2026-12-25T06:00:00+01:00') ? 'natal' : 'ano-novo'; }

$ev = $noite === 'natal'
  ? ['Véspera de Natal', 'Quinta-feira, 24 de dezembro, a partir das 19h30 no Bairro Azul, Luanda. Abra o envelope.']
  : ['Passagem de Ano', 'Quinta-feira, 31 de dezembro, a partir das 19h30 no Bairro Azul, Luanda. Abra o envelope.'];
$titulo = ($para !== '' ? $para . ', tem' : 'Tem') . ' um convite do ABT Restaurante para a ' . $ev[0];
$base = 'https://' . preg_replace('/[^a-z0-9.\-]/i', '', $_SERVER['HTTP_HOST'] ?? 'convite.africabuildstech.ao');
$img = $base . '/kit/og-' . $noite . '.jpg';
$url = $base . '/?' . http_build_query(array_filter(['para' => $para, 'noite' => $noite]));

$html = preg_replace('/<meta property="og:title" content="[^"]*">/', '<meta property="og:title" content="' . $e($titulo) . '">', $html, 1);
$html = preg_replace('/<meta property="og:description" content="[^"]*">/', '<meta property="og:description" content="' . $e($ev[1]) . '">' . "\n" . '<meta property="og:url" content="' . $e($url) . '">', $html, 1);
$html = preg_replace('/<meta property="og:image" content="[^"]*">/', '<meta property="og:image" content="' . $e($img) . '">', $html, 1);

header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');
echo $html;

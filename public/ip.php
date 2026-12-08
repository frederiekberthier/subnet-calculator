<?php
// IP-adres van de bezoeker voor de toets (#/toets): de browser kent zijn eigen adres niet.
// Geeft enkel het adres terug zoals de server het ziet (achter NAT gedeeld); er wordt niets gelogd of bewaard.
header('Content-Type: text/plain; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
echo $_SERVER['REMOTE_ADDR'] ?? '';

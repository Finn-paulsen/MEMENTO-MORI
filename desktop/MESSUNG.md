# Messprotokoll · Windows x64 · 29.12.2026

RTX 3060, 2560 × 1440, 179 Hz laut Windows, ANGLE D3D11. Jede Variante lief dreimal mit frischem Profil. In allen neun Läufen blieben die gemessenen Szenen bei 2560 × 1440 und WebGL meldete Fehlercode 0. Die Rohwerte stehen in [messungen.jsonl](messungen.jsonl).

## Normale Bildausgabe

Ein Lauf pro Variante. Jede Zelle mit zwei FPS-Werten nennt Mittelwert und 1-%-Low. Die FPS beruhen auf Bildschleifen im Spiel, ohne Messung des Monitors. Die interne dynamische Auflösung war für alle Varianten deaktiviert.

| Version | Start bis bereit | Titel 5 s | Hof 8 s | Explosion 5 s | Privater Speicher |
|---|---:|---:|---:|---:|---:|
| Tauri | 32,7 s | 76,5 / 52,6 | 89,7 / 58,1 | 87,9 / 37,2 | 3887 MiB |
| Electron | 32,8 s | 73,3 / 53,2 | 88,0 / 57,4 | 85,4 / 34,2 | 3884 MiB |
| Edge | 36,1 s | 71,8 / 48,8 | 84,2 / 51,6 | 81,4 / 29,9 | 3943 MiB |

Der private Speicher ist die Summe zugesicherter privater Bytes im Prozessbaum nach der Hofmessung. Im Hof meldete NVIDIA-SMI durchgehend 100 % GPU-Auslastung. Der belegte Grafikspeicher lag systemweit bei 1844–1888 MiB für Tauri, 1795–1818 MiB für Electron und 1829–1874 MiB für Edge. Die grobe CPU-Schätzung aus systemweiten Prozesszeitdifferenzen lag bei 10,9 %, 12,7 % und 9,3 %. Hintergrundprozesse können diese Werte beeinflussen.

Die zwölf synthetischen Tastendrücke nach dem Abriss brauchten bis zum nächsten Animationscallback im Median rund 8 ms bei Tauri, 9 ms bei Electron und 9 ms bei Edge. Das erfasst weder die physische Tastatur noch die Displaylatenz.

## Ohne Bildratenlimit

Mittelwerte aus zwei Durchläufen je Variante in umgekehrter Reihenfolge. Beim zweiten Durchlauf waren Transfermenü und Desktop-Schaltfläche ergänzt.

| Version | Titel | Hof | Explosion |
|---|---:|---:|---:|
| Tauri | 74,8 / 34,4 | 97,7 / 24,1 | 92,9 / 24,1 |
| Electron | 72,6 / 43,8 | 95,4 / 42,1 | 93,4 / 33,8 |
| Edge | 72,0 / 36,5 | 94,5 / 27,3 | 89,1 / 23,5 |

Tauri mit normaler Bildausgabe ist die Empfehlung für die nächste Entwicklungsphase. Der Vorsprung ist klein. Bei aufgehobener Begrenzung hatte Electron die gleichmäßigere Bildfolge. Die 1-%-Lows beim Abriss erreichen in keiner Variante das Ziel von 45 FPS. Vor einem Enginewechsel sollten wir den CPU- und GPU-Aufwand einzelner langer Frames nach der Explosion aufzeichnen.

Die Messungen sind kurze Stichproben auf diesem PC. Der Hof wurde mit fester Kamera, Morgensonne und unverwundbarer Figur aufgerufen. Die Explosion erfolgte bei (554, 42, 636). Physik und KI variierten. Die Ladezeiten enthalten den ersten Start mit leerem Profil und die Wartezeit bis zur nächsten automatischen Abfrage. Eine Langzeitmessung, ein kompletter Gebäudeeinsturz und ein Test auf anderen PCs stehen aus.

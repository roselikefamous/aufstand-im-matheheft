# Aufstand im Matheheft

Ein Strategiespiel auf Karopapier. Du zeichnest Formen, sie werden lebendig und verteidigen deinen Punkt gegen Wörter, die aus Löchern im Heft kriechen.

## Spielen

`docs/index.html` im Browser öffnen. Das Spiel läuft ohne Internet. `docs/spiel.html` ist dieselbe Seite und muss für den Modus „Zu zweit an einem Gerät“ daneben liegen.

## Modi

- **Normales Spiel:** zehn Seiten in drei Schwierigkeiten, dazu eine Tagesaufgabe
- **KI-Duell:** Buchstaben ausbilden, Wörter bauen und durch Löcher ins Heft des Gegners schicken
- **Übungsduell:** beide Hefte auf einem geteilten Bildschirm, langsamer
- **Zu zweit an einem Gerät:** Jeder spielt auf einer Bildschirmhälfte, die obere steht auf dem Kopf
- **Live-Duell:** läuft bisher nur innerhalb von Claude, nicht auf einem eigenen Server

## Bauen

```
python3 build.py
```

Das erzeugt `docs/index.html`, `docs/spiel.html` und `matheheft.war`. Python 3 genügt.

## Auf einen Server stellen

- **Tomcat:** `matheheft.war` nach `webapps` kopieren, dann `http://localhost:8080/matheheft/` öffnen
- **Apache:** `docs/index.html` und `docs/spiel.html` nach `/var/www/html/matheheft/` kopieren, dann `http://localhost/matheheft/` öffnen

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `src/logic.js` | Spielregeln, ohne Oberfläche |
| `src/bot.js` | KI-Gegner |
| `src/view.js` | Zeichnen, Eingabe, Ton, Duell |
| `src/head.html` | Seitengerüst und Gestaltung |
| `test/` | Balance-Simulationen für Node.js |

Tests aus dem Hauptordner starten: `node test/sim.js 1`, `node test/duell-sim.js` oder `node test/spielfluss.js 1 10` (Klasse 1 von 0 bis 2, 10 Hefte: Siege, Dauer und Leerlauf je Seite).

## Schriften

Caveat Brush, Patrick Hand und einige kyrillische Zeichen (`caveat-kyr.woff2`), Lizenzen liegen in `fonts/`.

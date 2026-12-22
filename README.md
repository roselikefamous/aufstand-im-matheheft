# Aufstand im Matheheft

Ein Strategiespiel auf Karopapier. Du zeichnest Formen, sie werden lebendig und verteidigen deinen Punkt gegen Wörter, die aus Löchern im Heft kriechen.

## Spielen

`docs/index.html` im Browser öffnen. Das Spiel ist eine einzige Datei und läuft ohne Internet.

## Modi

- **Normales Spiel:** zehn Seiten in drei Schwierigkeiten, dazu eine Tagesaufgabe
- **KI-Duell:** Buchstaben ausbilden, Wörter bauen und durch Löcher ins Heft des Gegners schicken
- **Übungsduell:** beide Hefte auf einem geteilten Bildschirm, langsamer
- **Live-Duell:** läuft bisher nur innerhalb von Claude, nicht auf einem eigenen Server

## Bauen

```
python3 build.py
```

Das erzeugt `docs/index.html` und `matheheft.war`. Python 3 genügt.

## Auf einen Server stellen

- **Tomcat:** `matheheft.war` nach `webapps` kopieren, dann `http://localhost:8080/matheheft/` öffnen
- **Apache:** `docs/index.html` nach `/var/www/html/matheheft/` kopieren, dann `http://localhost/matheheft/` öffnen

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `src/logic.js` | Spielregeln, ohne Oberfläche |
| `src/bot.js` | KI-Gegner |
| `src/view.js` | Zeichnen, Eingabe, Ton, Duell |
| `src/head.html` | Seitengerüst und Gestaltung |
| `test/` | Balance-Simulationen für Node.js |

Tests aus dem Hauptordner starten: `node test/sim.js 1` oder `node test/duell-sim.js`.

## Schriften

Caveat Brush und Patrick Hand, Lizenzen liegen in `fonts/`.

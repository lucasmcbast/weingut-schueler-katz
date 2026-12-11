# Weingut Schüler Katz – statische Website

Nachbau des Adobe-XD-Prototyps „Flow 1“ (30 Screens, Stand 11.12.2026) als statisches HTML/CSS/JS.
Kein Build-Schritt nötig: Ordner auf GitHub Pages (oder einen beliebigen Webserver) legen, fertig.

## Seiten

| Datei | XD-Screens |
|---|---|
| `index.html` | Startseite / Unsere Weine (+ Varianten 1–6), Start / Unsere Weine (mobil, + 1–6) |
| `events.html` | Unsere Events, Events (mobil) |
| `event-rock-im-hof.html`, `event-beats-im-hof.html`, `event-jazz-im-hof.html` | Unsere Events – 1, Events – 1 (mobil) |
| `weingut.html` | Weingut und Werte, Über uns (mobil) |
| `kontakt.html` | Kontakt & Anfahrt, Kontakt und Anfahrt (mobil) |
| `danke.html` | Sendebestätigung Desktop / Mobil |
| `impressum.html` | Impressum Datenschutz – 1, Impressum / Datenschutz (mobil) |
| `datenschutz.html` | Impressum Datenschutz |
| Menü-Overlay (alle Seiten, mobil) | Shop 1 / Menü |

**Wein kaufen** verlinkt vorerst auf die Preisliste (`assets/preisliste.pdf`, neuer Tab) – wie auf der Coming-Soon-Seite. Shop-Übersicht und Produktseite sind aus dem Build genommen (in `tools/build.py` deaktiviert, Styles/Skripte bleiben für später erhalten). Die Buttons in den Lagen-Dialogen führen ebenfalls zur Preisliste.

**Weinfotos in den Lagen-Dialogen:** Im XD zeigen alle Pop-ups per Bildausschnitt dieselbe Flasche aus dem Gruppenfoto „Etikett-Auswahl“ – laut Etikett „Eltviller Sonnenberg Riesling trocken alte Rebe“. Das Gruppenfoto enthält außerdem Dunja's Liebling, Erbacher Honigberg Pinot Noir Reservé und Rheingau Riesling Cuvée Extra Trocken (freigestellt unter `img/flasche-*.webp`). Zuordnung: Der Sonnenberg-Wein zeigt seine echte Flasche; alle anderen Lagenweine zeigen die neutrale Lagenflasche (`img/flasche-ortswein.webp`), damit kein fremdes Etikett erscheint. Eigene Fotos je Wein unter `img/weine/` ablegen (Dateinamen in `img/weine/LIESMICH.txt`), sie ersetzen die Standardflasche automatisch.

## Verhalten (aus den Screen-Varianten abgeleitet – im XD waren keine Klickpfade verdrahtet)

- **Rail links** (Katze, „seit 1672“, „Weinmacher im Rheingau“) bleibt beim Scrollen fixiert (XD: „Fix position when scrolling“).
- **Hauptnavigation** ist wie im XD unten angedockt (fixiert am unteren Bildschirmrand, Hero füllt den Rest des ersten Bildschirms).
- **Basis-Animationen**: Hero-Auftritt (Bild blurrt auf und zoomt, Logo, Siegel; beim Wegscrollen wird das Bild wieder leicht unscharf), Einblenden der Inhalte beim Scrollen (Flaschen und Raster gestaffelt), Hover auf Flaschen, Buttons und Navigation, weiche Überblendung der Lagenkarte, animierte Panels, Akkordeon und Menü, sanfte Seitenübergänge (View Transitions). Bei „Bewegung reduzieren“ im Betriebssystem ist alles aus.
- **Lagenkarte**: Die Lagenbeschriftungen sind als SVG über die Karte gelegt (in der Kartengrafik selbst entfernt). Desktop nutzt die volle XD-Auflösung (3389 px). Die mobile Hochformat-Karte ist aus dieser HD-Karte gedreht und neu erzeugt (das XD-Original hatte nur 594 px), Orts- und Flussnamen sind dort als scharfer Text gesetzt. Sobald die Karte ins Bild kommt, zeichnen sich nacheinander Linie, Pin und Name jeder Lage; die Pins pulsieren dezent, ein Hinweis „Klicke auf eine Lage“ erscheint. Hover/Fokus färbt die Lage blau.
- **Lagen-Dialog**: Klick (oder Enter) öffnet eine Vollfläche – ohne Rail links und Navigation unten, mobil bildschirmfüllend. Sie öffnet sich kreisförmig aus dem angeklickten Pin, zoomt in der Kartenansicht auf die Lage und blendet Text und Weine gestaffelt ein. Blättern mit Pfeilen (auch Pfeiltasten) bzw. „Einen Hang weiter“, schließen per × oder Esc.
- **Kollektion mobil** als Akkordeon (immer nur eine Kategorie offen).
- **Mobil-Menü** über den „M“-Button, schließen per ×-Button oder Esc.
- **Event-Karussell** mit Pfeilen (Desktop) bzw. Wischen (mobil); Event-Detail mit Vor/Zurück-Pfeilen.
- **Kontaktformular** prüft die Pflichtfelder und leitet zur Sendebestätigung weiter.

## Footer

Desktop: Footer „in der Ecke“ (bündig an Rail und unterer Navigation) ist Standard – Klasse `footer-corner` am `<body>`, wird vom Build gesetzt. Mobil bleibt der Footer wie im XD. Ohne die Klasse erscheint die schwebende XD-Variante.

## Offen / Platzhalter (vor dem Livegang)

- Kontaktformular hat noch keinen Versand: in `js/main.js` (TODO) einen Dienst anbinden (z. B. Formspree oder eigener Endpoint).
- Ticketkauf leitet vorerst auf das Kontaktformular um (TODO in `js/main.js`).
- Platzhalter aus dem Design: Lorem-ipsum-Texte, „20XXer“, „xx.xx.2026 | xx:xx Uhr“, „Max Katz, [X.] Generation“.
- Links „Lieferung & Versand“ und „AGB“ zeigen ins Leere (Seiten fehlen im Design), Social-Links auf die generischen Startseiten von Facebook/Instagram.
- Weingut-Seite: Der zweite Absatz neben „Familie, Wein, Heimat.“ ist im XD pink markiert (Rauenthaler Steinmächer / Rauenthal). Er widerspricht den sechs Lagen der Startseite und sollte inhaltlich geprüft werden.
- Impressum/Datenschutz 1:1 aus dem XD übernommen (u. a. noch TMG-Verweise, Google Analytics/AdSense) und rechtlich prüfen lassen.

## SEO und Ladezeit

- Jede Seite hat Titel, Meta-Beschreibung, Canonical-Link, Open-Graph-/Twitter-Vorschau (Bilder 1200×630 in `img/og/`), Favicon und Apple-Touch-Icon.
- Start- und Kontaktseite tragen strukturierte Daten (schema.org `Winery` mit Adresse, Telefon, Gründungsjahr 1672). Sobald die echten Social-Media-Profile feststehen, als `sameAs` in `tools/build.py` (`jsonld_winery`) ergänzen.
- `sitemap.xml` und `robots.txt` zeigen auf `https://www.weingut-schueler-katz.de/` (Konstante `BASE` in `tools/build.py`). `danke.html` ist auf noindex gesetzt.
- Bilder werden per `srcset` in passender Größe geladen (Varianten `-500/-700/-800/-1000/-1100/-1200/-1920`, erzeugt mit `tools/variants.py`); SVG-Logos optimiert.
- **Staging:** Beim Deploy werden alle Seiten auf `noindex, nofollow` gesetzt und `BASE` auf die Staging-Adresse umgeschrieben, die Sitemap-Zeile in `robots.txt` entfällt. **Beim Livegang** einfach den Ordner ohne diese Anpassungen ausliefern.

## Technik

- Schrift Josefin Sans, lokal eingebunden (`fonts/`, kein Google-CDN). Brandon Grotesque kommt nur in den Kartengrafiken vor.
- Maßsystem: 1rem = 10px bei 1920px (Desktop) bzw. 375px (mobil), dazwischen skaliert. Umbruch auf das Mobil-Layout unter 1200px. Über 1920px wachsen die Layouts mit: Kollektion, Karte, Event-Karussell, Event-Detail, Kontakt und die frei komponierte Seite „Weingut und Werte“ (proportional über Container-Einheiten).
- Bilder als WebP; Vektor-Assets (Logo-Katze, Wortmarke, Footer-Logo, Icons) als SVG direkt aus den XD-Pfaden exportiert.

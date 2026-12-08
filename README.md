# PL/SQL-Labor (`plsql-lab`)

Interaktive Lernseiten zu PL/SQL im Fach DBI (4xHIF, HTL Spengergasse).
Jedes Kapitel gehört zu einem DBI5-Foliensatz und hat zwei Teile:

- **Teil 1 · Verstehen** – Erklärungen, Schritt-für-Schritt-Animationen, Demos
- **Teil 2 · Üben** – kurze Aufgaben, die der Browser selbst prüft (leicht → schwer)

Alle Beispiele verwenden die **Formel1DB**. Eine Datenbank ist zum Üben nicht nötig – die Übungsaufgaben
zur Formel1DB werden gesondert ausgegeben und in DataGrip/DBeaver gegen Oracle gelöst.

Online: https://michel-spg.github.io/plsql-webapp/

## Starten

`index.html` im Browser öffnen (`file://` genügt). Kein Build, keine Installation, keine externen Requests.

## Kapitel

| Nr | Seite | Foliensatz | Demos | Übungen |
|----|-------|------------|-------|---------|
| 01 | `01-einfuehrung.html` | Einführung in PL/SQL | 2 | 8 |
| 02 | `02-zuweisung.html` | Zuweisung von SQL-Ergebnissen | 4 | 8 |
| 03 | `03-prozeduren-funktionen.html` | Procedures and Functions | 3 | 11 |
| 04 | `04-kontrollstrukturen.html` | Control Statements | 4 | 10 |
| 05 | – | Cursor | demnächst | |

## Aufbau

```
index.html                      Startseite: Kapitelkacheln, Gesamtfortschritt
NN-thema.html                   eine Seite pro Kapitel (Teil 1, Teil 2)
impressum.html                  Offenlegung, Datenschutz
assets/lab.css                  Layout und Komponenten, Farben mit light-dark()
assets/lab.js                   Shell: Topbar, Kapitelliste, Drawer (mobil), Scrollspy, Theme, Fortschritt
assets/img/                     Logo, Datenbankdiagramm formel1db.png
assets/js/core/                 chapters.js (Kapitelliste + Anzahl), progress.js (localStorage)
assets/js/editor/               plsqlHighlighter.js (Tokenizer), codeBlock.js, codeEditor.js
assets/js/check/plsqlCheck.js   Strukturprüfung für Code-Aufgaben
assets/js/exercises/            grading.js (Bewertung), Exercise + Übungstypen, registry.js
assets/js/anim/                 dragDrop.js, sceneStepper.js, views.js, schemaPanel.js
assets/js/data/                 schema.js, f1Sample.js (aus formel1db.sql erzeugt)
assets/js/chapters/NN-thema/    demos.js, exercises.js, page.js
tools/extract-f1.mjs            erzeugt schema.js und f1Sample.js aus formel1db.sql
tools/oracle-check.mjs          sammelt alle lauffähigen Codes eines Kapitels zum Testen in Oracle
dev/                            Testseiten (kitchen-sink.html, shell-check.html) und kapitelNN-oracle-check.sql
tests/                          node --test
```

Alle Skripte sind klassische `<script>`-Tags (keine Module), damit die Seiten auch per `file://` laufen.
DOM-freie Dateien (Tokenizer, Prüfung, Bewertung, Fortschritt, Kataloge) exportieren zusätzlich über
`module.exports` und werden in Node getestet. Code und Kommentare sind Englisch, Texte für Schüler*innen Deutsch.

## Übungstypen

| Typ (`type`) | Klasse | Prüfung |
|---|---|---|
| `choice` | `ChoiceQuiz` | Einfach-/Mehrfachauswahl |
| `match` | `DragMatchExercise` | Karten Kategorien zuordnen (Ziehen oder Antippen) |
| `gap` | `GapExercise` | Lücken im Code (`{{0}}`, `{{1}}` …), mehrere richtige Antworten je Lücke |
| `order` | `OrderLinesExercise` | Zeilen ordnen (Griff ziehen oder ↑/↓), optional Störzeilen |
| `output` | `PredictOutputExercise` | DBMS_OUTPUT vorhersagen (Leerzeichen am Zeilenende egal) |
| `bug` | `FindBugExercise` | fehlerhafte Zeile antippen und Fehlerart wählen |
| `code` | `CodeExercise` | freier Code, **Strukturprüfung** + Musterlösung + Testaufruf zum Kopieren |

Die Strukturprüfung (`PlsqlCheck`) führt keinen Code aus. Sie prüft grob die Syntax (Blockpaare, Strings,
Klammern, Strichpunkte), den Kopf (Name, Parameter, Modus, keine Größenangabe, `RETURN`), Pflicht- und
Verbotsmuster und die Namenskonvention. Kommentare und Strings zählen dabei nie.

### Katalog-Eintrag

```js
{ id: 'e03-code-alter', type: 'code', level: 'schwer', title: '…', task: '<p>…</p>', hint: '…', explanation: '<p>…</p>',
  starter: '…', solution: '…', testCall: '…',
  rules: {
    signature: { kind: 'function', name: 'fn_alter', params: [{ name: 'p_f_id', mode: 'in' }], returns: 'number' },
    requires: [{ pattern: 'select .* into', label: 'SELECT … INTO', hint: '…' }],   // Regex auf normalisiertem Code
    forbids:  [{ pattern: 'dbms_output', label: 'Kein dbms_output', hint: '…' }],
    naming: true,
  } }
```

Normalisierter Code: klein geschrieben, Kommentare entfernt, Strings als `'§'`, Tokens mit einem Leerzeichen getrennt
(z. B. `dbms_output . put_line`, `fahrer . f_nummer %type`). Mit `PlsqlCheck.normalize(code)` in Node ausprobieren.

## Neues Kapitel hinzufügen

1. Ordner `assets/js/chapters/NN-thema/` mit `demos.js`, `exercises.js` und `page.js` (Muster: Kapitel 04).
   `page.js` ist ein Aufruf: `PlsqlLab.mountChapter('NN', { 'element-id': 'demo-id', … })`.
2. `NN-thema.html` nach dem Muster einer bestehenden Seite (Sektionen mit `id` und `data-nav`, Container für Demos,
   `#schema`, `#exercises`).
3. In `assets/js/core/chapters.js` `status: 'ready'` und `total` (= Demos + Übungen) setzen.
4. `node --test 'tests/*.test.js'` – der Katalog-Test prüft das neue Kapitel automatisch (Musterlösungen bestehen die
   eigene Prüfung, Lösungen der geschlossenen Aufgaben sind konsistent, `total` stimmt).
5. `node tools/oracle-check.mjs NN` und die erzeugte Datei `dev/kapitelNN-oracle-check.sql` einmal gegen die echte
   Formel1DB laufen lassen.

## Daten neu erzeugen

```
node tools/extract-f1.mjs <pfad>/formel1db.sql assets/js/data
cp <pfad>/Formel1DB-Datenbankdiagramm.png assets/img/formel1db.png
```

Das SQL-Skript selbst liegt nicht im Repo. Rundenzeiten und Boxenstopps werden nicht übernommen.

## Tests

Node ≥ 18, keine Installation:

```
node --test 'tests/*.test.js'
```

## Fortschritt und Datenschutz

Gespeichert wird nur im Browser (`localStorage`): `plsql-lab:progress`, `plsql-lab:code` (Entwürfe der Code-Aufgaben),
`plsql-lab:theme` (nur wenn vom System abweichend), `plsql-lab:rail` (Kapitelliste am Desktop ausgeblendet). Zurücksetzen auf der Startseite.

## Veröffentlichung

GitHub Pages aus dem Branch `main`, Ordner `/`. `.nojekyll` liefert alle Dateien unverändert aus.

GitHub Pages lässt Dateien 10 Minuten im Browser-Cache. Damit nach einem Update keine alten CSS/JS-Dateien mit neuen
Seiten gemischt werden, tragen alle Verweise eine Versionsnummer (`assets/lab.css?v=…`). Vor jedem Push, der CSS oder JS
ändert:

```
node tools/bump-version.mjs
```

Der Test `tests/version.test.js` schlägt fehl, wenn ein Verweis keine oder eine abweichende Version hat.

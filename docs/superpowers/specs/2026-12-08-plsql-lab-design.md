# PL/SQL-Labor (`plsql-lab`) – Design

Stand: 2026-12-08 · Fach DBI, 4xHIF, HTL Spengergasse

## 1 · Wozu

Schüler*innen der 4xHIF lernen PL/SQL nach den DBI5-Foliensätzen. Die Übungsaufgaben zur Formel1DB werden
**gesondert** ausgegeben und in DataGrip/DBeaver gegen Oracle gelöst. Die Webapp soll davor und daneben das
Verständnis aufbauen und Grundlagen trainieren – **ohne Datenbank**, im Browser, auch am Handy.

Pro Foliensatz gibt es eine Kapitelseite mit zwei Teilen (wie im mis-labor):

- **Teil 1 · Verstehen** – Erklärungen, Schritt-Animationen, interaktive Demos zum Stoff des Foliensatzes
- **Teil 2 · Üben** – kurze Trainingsaufgaben, die der Browser selbst prüft (leicht → schwer)

## 2 · Ziele, Nicht-Ziele, Anti-Ziele

**Ziele**
- Läuft ohne Datenbank, ohne Installation, ohne Build, offline, per `file://` und auf GitHub Pages.
- Optik von macrobite-lab (angelehnt an die VS-Code-Landingpage), Hell/Dunkel/System, responsive (Handy und Desktop).
- Beispiele durchgehend mit der **Formel1DB** (dieselbe DB wie in den Übungen), nicht mit dem HR-Schema der Folien.
- Neue Kapitel sind mit wenig Aufwand ergänzbar (Inhalt getrennt vom Code).

**Nicht-Ziele**
- Kein echtes Ausführen von PL/SQL (kein Interpreter, kein Oracle-Backend). Prüfung ist strukturell bzw. über
  geschlossene Aufgabentypen. Ein PL/SQL-Interpreter im Browser ist eine mögliche spätere Ausbaustufe, nicht Teil dieses Designs.
- Die Übungsaufgaben `uebungNN_*` und ihre Musterlösungen kommen **nicht** in die App (auch nicht in den Quelltext).
- Kein Backend-/API-Teil (Teil 2b der Übungen).
- Keine Accounts, keine Serverspeicherung.

**Anti-Ziele** (wäre ein Fehlschlag, auch wenn es technisch läuft)
- Die Prüfung meldet „richtig“ für Code, der in Oracle offensichtlich nicht kompiliert, oder „falsch“ für eine gängige
  korrekte Variante. → Code-Aufgaben eng stellen, Prüfregeln tolerant gegenüber Groß-/Kleinschreibung, Leerraum, Kommentaren, `IS`/`AS`.
- Die App weicht von der Schreibweise der Folien/Übungen ab (Namenskonvention `v_`, `p_`, `k_`, `fn_`, `pr_`; `/` nach Blöcken).
- Am Handy unbenutzbar (Drag & Drop ohne Tipp-Alternative, horizontal scrollende Seiten).

## 3 · Rahmenbedingungen

- Plain HTML, CSS, JavaScript. Keine Frameworks, keine externen Requests/CDNs, klassische `<script>`-Tags (kein ES-Modul-Import, damit `file://` funktioniert).
- Texte für Schüler*innen auf **Deutsch**, Code und Kommentare im Code auf Englisch (wie mis-labor).
- Schriften: Systemschriften wie macrobite-lab (`Segoe UI`/System, `Cascadia Code`/Consolas/Menlo) – keine Webfonts nötig.
- `prefers-reduced-motion` wird respektiert.
- Fortschritt nur im `localStorage`.
- Quellen: Foliensätze in `…/plsql-webapp/unterlagen/` (Einführung, Zuweisung, Procedures and Functions, Control Statements, Cursor),
  `formel1db.sql`, `Formel1DB-Datenbankdiagramm.png`.

## 4 · Ansätze (entschieden)

| Ansatz | Bewertung |
|---|---|
| **1 · macrobite-lab als Gerüst + Übungstypen nach mis-labor** | **gewählt.** Gewünschter Stack und Optik; Shell (Topbar, Rail, Fortschritt, Theme) existiert; die Übungs-Architektur (`Exercise`-Basisklasse, Drag & Drop mit Klick-Alternative, `SceneStepper`) wird aus dem mis-labor übernommen und an die Optik angepasst. |
| 2 · mis-labor als Gerüst | verworfen: mehr Wiederverwendung, aber falsche Optik/Struktur gegenüber dem Wunsch „wie macrobite-lab“. |
| Framework/Build (Vite, React …) | verworfen: beide Vorlagen bewusst ohne Build; `file://`-Betrieb ginge verloren. |

Prüfung von Lösungen:

| Variante | Bewertung |
|---|---|
| **A · Strukturprüfung + geschlossene Aufgabentypen** | **gewählt** – Üben ohne DB ist wichtiger als exakte Ausführung. |
| B · PL/SQL-Interpreter im Browser | später möglich, sehr aufwendig. |
| C · Echtes Oracle über Backend | verworfen: bricht den statischen Aufbau. |

## 5 · Kapitel

| Nr | Datei | Foliensatz | Status |
|---|---|---|---|
| 01 | `01-einfuehrung.html` | Einführung in PL/SQL | Phase 1 |
| 02 | `02-zuweisung.html` | Zuweisung von SQL-Ergebnissen | Phase 1 |
| 03 | `03-prozeduren-funktionen.html` | Procedures and Functions | Phase 1 (aktueller Unterrichtsstand) |
| 04 | `04-kontrollstrukturen.html` | Control Statements | Phase 2 (nächster Stoff) |
| 05 | `05-cursor.html` | Cursor | später, Kachel „Demnächst“ |

### 01 · Einführung in PL/SQL
Teil 1:
- SQL vs. PL – was „prozedural“ bedeutet; Einordnung PL/SQL (Oracle) vs. T-SQL, PL/pgSQL.
- Programmtypen-Baum (anonyme vs. benannte Blöcke: Prozedur, Funktion, Trigger, Package) als klickbares Diagramm.
- **Block-Anatomie**: `DECLARE` / `BEGIN` / `EXCEPTION` / `END;` – Animation, die die Teile hervorhebt; welcher Teil optional ist.
- Variablen deklarieren: `name [CONSTANT] typ [NOT NULL] [:= | DEFAULT wert]`, Datentypen (NUMBER, INTEGER, VARCHAR2, CHAR, DATE, BOOLEAN).
- `dbms_output.put_line` / `put` / `new_line`, `||`, `TO_CHAR`, `''` für Hochkomma; Hinweis DataGrip/DBeaver „Enable DBMS_OUTPUT“ statt `SET SERVEROUTPUT ON`.
- Exception-Teil kurz (`zero_divide`) – nur Ausblick.
- Der `/` nach einem Block und warum (Tool erkennt das Blockende).
Teil 2 (Beispiele): Block-Teile ordnen, Ausgabe vorhersagen (String-Verkettung, `''`), Deklarationen auf Gültigkeit prüfen, Kreis-Fläche/Umfang als Code-Aufgabe (Folienaufgabe).

### 02 · Zuweisung von SQL-Ergebnissen
Teil 1:
- Operatoren (Vergleich, logisch, `**`, `sqrt`), `<>` statt `!=`.
- Verschachtelte Blöcke und Scope – Animation: welche `v_test` gilt wo (Überdeckung).
- DDL geht in PL/SQL nicht, SELECT/DML schon.
- **`SELECT … INTO`** – Animation: Ergebniszeile aus der Formel1DB „fliegt“ in die Variablen; Anzahl/Reihenfolge muss passen; genau **eine** Zeile (0 → `NO_DATA_FOUND`, >1 → `TOO_MANY_ROWS`) als Demo mit Schalter.
- `%TYPE` – Typ an Spalte binden (`Fahrer.F_Zuname%TYPE`).
- DML mit Variablen (`UPDATE … SET … WHERE … = v_…`).
- **Namensauflösung** Spalte → Variable → Tabelle: Demo, warum `WHERE f_zuname = f_zuname` alle Zeilen trifft; Formel1DB-Falle `v_f_id` (Spalte `V_F_ID` in `Vertrag`!).
- Namenskonvention `v_`, `g_`, `k_`, `c_`.
Teil 2: Präfix zuordnen, Fehler finden (SELECT ohne INTO, falsche Variablenanzahl), „Wie viele Zeilen liefert diese Abfrage? → Fehler ja/nein“, Lücken (`INTO`, `%TYPE`), Code-Aufgabe `SELECT … INTO` mit Ausgabe.

### 03 · Procedures and Functions
Teil 1:
- Benannte vs. anonyme Blöcke (gespeichert, einmal kompiliert, Parameter).
- Syntax `CREATE OR REPLACE PROCEDURE … (…) IS|AS … BEGIN … END;` – Schritt-Aufbau.
- **Parametermodi** `IN` / `OUT` / `IN OUT` – Animation: Wert fließt vom Aufrufer hinein, hinaus oder beides; Default `IN`; `DEFAULT`-Werte; **keine Größenangabe** (`VARCHAR2` statt `VARCHAR2(30)`); keine leeren Klammern; `NULL;` für leeren Rumpf.
- Aufruf aus einem Block, `EXEC`; benannte Parameter `p => wert` (Ausblick).
- **Funktionen**: `RETURN typ`, `RETURN ausdruck;` – drei Aufrufarten (in Ausdruck, als Parameter, in SQL) als Demo.
- Compile-Fehler: Objekt wird trotzdem angelegt, `SHOW ERRORS` bzw. Fehleranzeige im Tool.
- Prozedur vs. Funktion: Entscheidungshilfe.
Teil 2: Modus zuordnen (Szenario → IN/OUT/IN OUT), Fehler finden (`VARCHAR2(30)` im Parameter, `()` ohne Parameter, fehlendes `RETURN`, Zuweisung an IN-Parameter), Ausgabe vorhersagen (OUT-Parameter, DEFAULT), Signatur ordnen, Code-Aufgaben (Funktion `fn_…` mit `%TYPE`-Parameter und SELECT INTO; Prozedur mit OUT-Parameter).

### 04 · Control Statements (Phase 2)
Teil 1:
- `IF / ELSIF / ELSE`, verschachteltes IF – Ablauf-Animation (Pfad leuchtet auf).
- `CASE` mit Selektor vs. `CASE` mit Bedingungen – Gegenüberstellung; Reihenfolge der WHEN zählt.
- Schleifen `FOR [REVERSE] … IN a .. b`, `WHILE`, `LOOP … EXIT WHEN` – **Trockenlauf-Animation** (Variablen-Tabelle pro Durchlauf, Ausgabe-Konsole), Zähler implizit deklariert.
- Labels `<<outer>>`, `EXIT outer`, `CONTINUE`, `GOTO` (nur zeigen, nicht empfehlen); Richtlinien wann welche Schleife.
Teil 2: Ausgabe vorhersagen (Schleifen mit CONTINUE/EXIT), Bedingung → Zweig zuordnen, Fehler finden (`END IF` fehlt, `ELSEIF`, Endlosschleife), Lücken, Code-Aufgaben (Fakultät, Einstufung mit CASE).

Die Trockenlauf-/Ablauf-Animationen sind **vorberechnete Szenen** (Daten in der Kapiteldatei), kein Interpreter.

## 6 · Seitenaufbau und Optik

Basis ist die Shell von macrobite-lab (VS-Code-Anmutung):
- **Topbar** dunkel (`--bar`), Brand „PL/SQL-Labor“, Kapiteltitel, Theme-Schalter (zwei Zustände: System und Gegenteil, nach Modern Web Guidance `dark-mode-toggle`), Sidebar-Toggle.
- **Rail** links (Desktop): Kapitelliste, darunter die Abschnitte des aktuellen Kapitels (Teil 1 / Teil 2 / Aufgaben), Fortschrittsbalken.
- **Hauptbereich**: Hero (Eyebrow „DBI · PL/SQL · Kapitel N“, Titel, Lead), dann Teil 1 und Teil 2 als Sektionen.
- Code wird wie ein VS-Code-Editor dargestellt (dunkler Editor auch im Light-Mode, Zeilennummern, PL/SQL-Syntax-Hervorhebung, Ausgabe-Panel „DBMS_OUTPUT“).
- Farben/Tokens aus `macrobite-lab/assets/lab.css` übernehmen; Light- und Dark-Werte wie dort.

**Responsive**
- ≥ 1024 px: Rail sichtbar, Inhalt max. ~1240 px.
- < 1024 px: Rail wird zur ausklappbaren Leiste (Overlay) über den Sidebar-Toggle; Topbar bleibt sticky.
- < 640 px: alles einspaltig; Code-Blöcke scrollen horizontal **innerhalb** des Blocks, nie die Seite; Buttons ≥ 44 px Tippfläche.
- Drag & Drop hat immer eine Tipp-Alternative (antippen = auswählen, Ziel antippen = ablegen) und Tastatur-Bedienung.

**Startseite `index.html`**: Hero, Kacheln pro Kapitel mit Fortschritt (x / y Aufgaben), Kachel „Demnächst“ für noch fehlende Kapitel, „Fortschritt zurücksetzen“.
**`impressum.html`**: Offenlegung/Datenschutz nach Vorlage macrobite-lab/mis-labor, `localStorage`-Schlüssel aufgelistet.

## 7 · Bausteine

### 7.1 Shell (`assets/lab.js`)
Wie macrobite-lab: Kapitelliste `CHAPTERS` (id, file, title, short, text, status), Topbar/Rail-Aufbau, Theme, Fortschritt.
Fortschritt pro Kapitel: Teil-1-Demos gelten als erledigt, wenn sie einmal durchgespielt wurden; Teil-2-Aufgaben, wenn sie richtig gelöst wurden
(„Lösung zeigen“ zählt **nicht** als gelöst, wird aber vermerkt).
`localStorage`-Schlüssel: `plsql-lab:progress`, `plsql-lab:theme`, `plsql-lab:code` (Entwürfe der Code-Aufgaben).

### 7.2 Code-Editor (`assets/js/editor/`)
- `PlsqlHighlighter`: Tokenizer für PL/SQL (Schlüsselwörter, Strings mit `''`, Zahlen, Kommentare `--` und `/* */`, Bezeichner, Operatoren `:=`, `||`, `..`, `=>`, `%TYPE`). Wird auch für statische Code-Beispiele genutzt.
- `CodeEditor`: `<textarea>` mit darübergelegter Hervorhebung (Overlay-Technik), Zeilennummern, Tab → 4 Leerzeichen, Entwurf automatisch speichern. Am Handy normales Textfeld-Verhalten.

### 7.3 Strukturprüfung (`assets/js/check/plsqlCheck.js`)
Reine Funktionen, ohne DOM, mit Node testbar.
- **Normalisieren**: Kommentare entfernen, Strings maskieren, Groß-/Kleinschreibung und Leerraum vereinheitlichen, `IS`≡`AS`.
- **Grobe Syntaxprüfung**: Klammern ausgeglichen, Blockpaare (`BEGIN`/`END`, `IF`/`END IF`, `LOOP`/`END LOOP`, `CASE`/`END CASE`) passen, Strings geschlossen, Anweisungen enden mit `;`. Jeder Fund mit Zeilennummer und deutscher Meldung.
- **Regeln pro Aufgabe** (deklarativ im Übungskatalog), z. B.:
  - `requires: ["select … into", "%type"]`, `forbids: ["dbms_output"]` (Muster auf normalisiertem Text)
  - `signature: { kind: "function", name: "fn_alter", params: [{ name: "p_f_id", mode: "in" }], returns: "number" }`
  - `naming: true` → Variablen `v_`, Parameter `p_`, Konstanten `k_`
  - Jede Regel hat einen **Hinweistext** bei Verstoß.
- Ergebnis: Liste von Prüfpunkten ✓/✗ (wie eine Checkliste) – keine Behauptung, dass der Code läuft. Zusatztext: „In Oracle testen“ mit Testaufruf zum Kopieren.

### 7.4 Übungstypen (`assets/js/exercises/`)
Basisklasse `Exercise` (Template Method wie mis-labor: `renderBody`, `evaluate`, `applySolution`; Buttons Prüfen / Hinweis / Lösung zeigen / Zurücksetzen; Fortschritt melden).

| Klasse | Art | automatisch prüfbar |
|---|---|---|
| `ChoiceQuiz` | Einfach-/Mehrfachauswahl | ja |
| `DragMatchExercise` | Karten Kategorien zuordnen (z. B. Szenario → IN/OUT/IN OUT) | ja |
| `GapExercise` | Lücken im Code füllen (Eingabe oder Auswahlliste) | ja, mit Alternativen je Lücke |
| `OrderLinesExercise` | Code-Zeilen in die richtige Reihenfolge bringen (Parsons-Aufgabe), optional mit Störzeilen | ja |
| `PredictOutputExercise` | Ausgabe von `dbms_output` vorhersagen (oder: „Fehler – welcher?“) | ja (Vergleich zeilenweise, tolerant bei Leerraum am Ende) |
| `FindBugExercise` | fehlerhafte Zeile(n) antippen, dann Fehlerart wählen | ja |
| `CodeExercise` | freier PL/SQL-Code im Editor | Strukturprüfung (7.3) + Musterlösung zum Vergleich |

Die Inhalte (Fragen, Code, Regeln, Lösungen) stehen pro Kapitel in `assets/js/chapters/NN-…/exercises.js`, getrennt vom Code.

### 7.5 Animationen/Demos
- `SceneStepper` (aus mis-labor): vor/zurück, Auto, Punkte, Pfeiltasten. Jede Szene beschreibt den kompletten sichtbaren Zustand.
- Wiederkehrende Bausteine: `CodeView` (Code mit hervorgehobenen Zeilen), `VarTable` (Variablen und ihre Werte), `OutputConsole` (DBMS_OUTPUT), `RowView` (Tabellenzeilen der Formel1DB).

### 7.6 Formel1DB im Browser
- `assets/img/formel1db.png` (Datenbankdiagramm) und `assets/js/data/schema.js` (Tabellen, Spalten, Typen, PK/FK) → **Schema-Panel**, auf jeder Kapitelseite aufklappbar.
- `assets/js/data/f1Sample.js`: kleiner fester Datenausschnitt (z. B. Saison 2024, wenige Rennen, Fahrer, Teams, Ergebnisse von 2–3 Rennen) für Demos und „Ausgabe vorhersagen“.
- Erzeugt einmalig mit `tools/extract-f1.mjs <pfad/zu/formel1db.sql>` (Node, ohne Abhängigkeiten). Das komplette SQL-Skript kommt nicht ins Repo.

## 8 · Ordnerstruktur

```
index.html                      Startseite, Kapitelkacheln, Gesamtfortschritt
01-einfuehrung.html … 04-kontrollstrukturen.html
impressum.html
assets/lab.css                  Tokens + Shell (aus macrobite-lab), Komponenten
(Theme-Script inline im <head> jeder Seite)
assets/lab.js                   Kapitelliste, Topbar, Rail, Fortschritt
assets/img/                     Logo, formel1db.png
assets/js/editor/               PlsqlHighlighter, CodeEditor
assets/js/check/                plsqlCheck (Strukturprüfung)
assets/js/exercises/            Exercise + Übungstypen
assets/js/anim/                 SceneStepper, CodeView, VarTable, OutputConsole, RowView, DragDrop
assets/js/data/                 schema.js, f1Sample.js
assets/js/chapters/NN-name/     demos.js, exercises.js, page.js (Einstieg)
tools/extract-f1.mjs            erzeugt f1Sample.js/schema.js aus formel1db.sql
tests/*.test.js                 node --test (Highlighter, Strukturprüfung, Übungs-Auswertung, Katalog-Konsistenz)
README.md                       wie macrobite-lab/mis-labor: Starten, Kapitel, Aufbau, neues Kapitel hinzufügen
.nojekyll
```

## 9 · Qualität

- `node --test 'tests/*.test.js'` (Node ≥ 18, keine Installation):
  - Highlighter: Tokens für typische Folienbeispiele.
  - Strukturprüfung: für **jede** Code-Aufgabe besteht die Musterlösung alle Regeln; definierte Fehlvarianten fallen durch.
  - Übungstypen: `evaluate` für richtige/falsche Eingaben.
  - Katalog: jede Aufgabe hat Lösung und Hinweis; IDs eindeutig; Summen pro Kapitel passen zur Startseite.
- Manueller Check pro Kapitel: Desktop + Handy (≈ 375 px), Hell + Dunkel, Tastatur-Bedienung, `file://`.
- Alle PL/SQL-Beispiele und Musterlösungen einmal gegen die echte Formel1DB (Oracle) laufen lassen, bevor ein Kapitel freigegeben wird (Lehrkraft).

## 10 · Phasen

1. Gerüst: Shell, Theme, Startseite, Impressum, Editor + Highlighter, Strukturprüfung, Übungstypen, Schema-Panel, Daten-Extraktion, Tests.
2. Kapitel 03 Procedures and Functions (aktueller Stand – zuerst fertig).
3. Kapitel 01 und 02.
4. Kapitel 04 Control Statements (inkl. Trockenlauf-Animation).
5. Später: 05 Cursor; optional PL/SQL-Interpreter (Variante B).

## 11 · Entscheidungen des Builders (zur Prüfung)

- Name `plsql-lab`, Anzeige „PL/SQL-Labor“; Repo-Ordner bleibt `plsql-webapp`.
- Nummerierung 01 Einführung, 02 Zuweisung, 03 Procedures/Functions, 04 Control Statements.
- Beispiele mit Formel1DB statt HR-Schema der Folien.
- Reihenfolge der Umsetzung: erst Kapitel 03 (aktueller Unterrichtsstand), dann 01/02, dann 04.
- Musterlösungen der Trainingsaufgaben sind im Quelltext sichtbar (es sind eigene, kurze Aufgaben, nicht die Übungsaufgaben).
- Konkrete Aufgabentexte und Anzahl (Richtwert 6–10 pro Kapitel) legt der Builder fest; Kapitel-Inhalte oben sind die Leitlinie.

/* Chapter 02 · Zuweisung von SQL-Ergebnissen – exercise catalog (part 2). */
(() => {
  const exercises = [
    {
      id: 'e02-praefix', type: 'match', level: 'leicht', title: 'Welches Präfix?',
      task: '<p>Ordne jedem Namen das Präfix der Namenskonvention zu.</p>',
      categories: [{ id: 'v', label: 'v_ lokale Variable' }, { id: 'k', label: 'k_ Konstante' }, { id: 'c', label: 'c_ Cursor' }, { id: 'g', label: 'g_ globale Variable' }],
      cards: [
        { id: 'a', label: 'die Punkte eines Fahrers im Block' }, { id: 'b', label: 'die maximale Rundenzahl, die sich nie ändert' },
        { id: 'c', label: 'ein Cursor über alle Teams' }, { id: 'd', label: 'eine Saison, die für das ganze Package gilt' }, { id: 'e', label: 'der Name einer Strecke im Block' },
      ],
      solution: { a: 'v', b: 'k', c: 'c', d: 'g', e: 'v' },
      explanation: '<p>Die Präfixe verhindern, dass eine Variable wie eine Spalte heißt. Parameter beginnen mit <code>p_</code>.</p>',
    },
    {
      id: 'e02-bug-into', type: 'bug', level: 'leicht', title: 'Die Abfrage landet nirgends',
      task: '<p>Der Compiler meldet <code>PLS-00428: In dieser SELECT-Anweisung wird eine INTO-Klausel erwartet</code>. Welche Zeile muss ergänzt werden?</p>',
      code: `DECLARE
    v_name Fahrer.F_Zuname%TYPE;
BEGIN
    SELECT f_zuname
    FROM fahrer
    WHERE f_kuerzel = 'HAM';
    dbms_output.put_line(v_name);
END;`,
      bugLines: [4],
      kinds: ['INTO fehlt', 'WHERE fehlt', '%TYPE ist falsch geschrieben', 'Strichpunkt fehlt'],
      expectedKind: 'INTO fehlt',
      explanation: '<p>In PL/SQL braucht jedes <code>SELECT</code> ein Ziel: <code>SELECT f_zuname INTO v_name FROM …</code>.</p>',
    },
    {
      id: 'e02-bug-anzahl', type: 'bug', level: 'mittel', title: 'Spalten und Variablen',
      task: '<p>Dieser Block meldet <code>PL/SQL: ORA-00913: Zu viele Werte</code>. Wo ist der Fehler?</p>',
      code: `DECLARE
    v_name Fahrer.F_Zuname%TYPE;
BEGIN
    SELECT f_vorname, f_zuname INTO v_name
    FROM fahrer
    WHERE f_id = 3;
    dbms_output.put_line(v_name);
END;`,
      bugLines: [4],
      kinds: ['Mehr Spalten als Variablen', 'Variable falsch deklariert', 'Mehr als eine Zeile', 'Keine Zeile gefunden'],
      expectedKind: 'Mehr Spalten als Variablen',
      explanation: '<p>Für jede Spalte im <code>SELECT</code> braucht es eine Variable nach <code>INTO</code> – in derselben Reihenfolge.</p>',
    },
    {
      id: 'e02-zeilen', type: 'choice', level: 'mittel', multi: true, title: 'Welche Abfrage scheitert?',
      task: '<p>Jede Abfrage steht als <code>SELECT … INTO</code> in einem Block. Welche führen zu einem Laufzeitfehler? (In der Formel1DB gibt es drei Fahrer aus Großbritannien, <code>F_La_ID = 3</code>, und zehn Teams.)</p>',
      options: [
        "<code>SELECT f_zuname INTO v_name FROM fahrer WHERE f_kuerzel = 'NOR'</code>",
        '<code>SELECT f_zuname INTO v_name FROM fahrer WHERE f_la_id = 3</code>',
        '<code>SELECT COUNT(*) INTO v_anzahl FROM fahrer WHERE f_la_id = 99</code>',
        '<code>SELECT t_name INTO v_team FROM team WHERE t_id = 42</code>',
        '<code>SELECT MAX(r_datum) INTO v_datum FROM rennen</code>',
      ],
      correct: [1, 3],
      explanation: '<p>Drei Zeilen → <code>TOO_MANY_ROWS</code>, keine Zeile → <code>NO_DATA_FOUND</code>. <code>COUNT</code> und <code>MAX</code> liefern immer genau eine Zeile (notfalls 0 bzw. NULL).</p>',
    },
    {
      id: 'e02-gap', type: 'gap', level: 'mittel', title: 'Strecke laden',
      task: '<p>Ergänze den Block, der Name und Länge der Strecke mit <code>S_ID = 4</code> ausgibt.</p>',
      code: `DECLARE
    v_name   Strecke.S_Name{{0}};
    v_laenge Strecke.{{1}}%TYPE;
BEGIN
    SELECT s_name, s_laenge_km
    {{2}} v_name, v_laenge
    FROM strecke
    WHERE s_id = 4;
    dbms_output.put_line(v_name || ': ' || v_laenge || ' km');
END;
/`,
      accepted: [['%TYPE'], ['S_Laenge_km'], ['INTO']],
      hint: 'Der Typ wird mit Tabelle.Spalte%TYPE übernommen.',
      explanation: '<p>Ausgabe in Oracle: <code>Circuit de Monaco: 3.337 km</code> (je nach Spracheinstellung mit Komma).</p>',
    },
    {
      id: 'e02-output-scope', type: 'output', level: 'mittel', title: 'Welche Variable gilt?',
      task: '<p>Was gibt der Block aus?</p>',
      code: `DECLARE
    v_runde NUMBER := 1;
BEGIN
    DECLARE
        v_runde NUMBER := 2;
    BEGIN
        v_runde := v_runde + 10;
        dbms_output.put_line('innen ' || v_runde);
    END;
    v_runde := v_runde + 1;
    dbms_output.put_line('außen ' || v_runde);
END;
/`,
      expected: 'innen 12\naußen 2',
      hint: 'Der innere Block hat eine eigene v_runde.',
      explanation: '<p>Innen wird die lokale <code>v_runde</code> (2) geändert, die äußere (1) bleibt davon unberührt.</p>',
    },
    {
      id: 'e02-order', type: 'order', level: 'mittel', title: 'Startnummer ändern',
      task: '<p>Der Block ändert die Startnummer von Logan Sargeant (<code>SAR</code>) auf 99 und nimmt die Änderung zum Testen gleich wieder zurück. Bringe die Zeilen in die richtige Reihenfolge – eine Zeile ist in PL/SQL nicht erlaubt.</p>',
      lines: [
        { id: 'l1', code: 'DECLARE' },
        { id: 'l2', code: "    v_kuerzel Fahrer.F_Kuerzel%TYPE := 'SAR';" },
        { id: 'l3', code: '    v_nummer  Fahrer.F_Nummer%TYPE := 99;' },
        { id: 'l4', code: 'BEGIN' },
        { id: 'l5', code: '    UPDATE fahrer' },
        { id: 'l6', code: '    SET f_nummer = v_nummer' },
        { id: 'l7', code: '    WHERE f_kuerzel = v_kuerzel;' },
        { id: 'l8', code: '    ROLLBACK;' },
        { id: 'l9', code: 'END;' },
      ],
      distractors: [{ id: 'x1', code: '    CREATE TABLE fahrer_alt (f_id NUMBER);' }],
      solution: [['l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9'], ['l1', 'l3', 'l2', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9']],
      explanation: '<p>DML (<code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code>) mit Variablen ist in PL/SQL erlaubt, DDL wie <code>CREATE TABLE</code> nicht direkt.</p>',
    },
    {
      id: 'e02-code', type: 'code', level: 'schwer', title: 'Fahrer zum Kürzel ausgeben',
      task: '<p>Schreibe einen anonymen Block, der zum Kürzel in <code>v_kuerzel</code> (<code>\'NOR\'</code>) Vorname, Zuname und Startnummer lädt und so ausgibt:</p><pre>Lando Norris (Startnummer 4)</pre><p>Verwende <code>%TYPE</code> und ein einziges <code>SELECT … INTO</code>.</p>',
      starter: `DECLARE
    v_kuerzel Fahrer.F_Kuerzel%TYPE := 'NOR';
BEGIN
    NULL;
END;
/`,
      rules: {
        requires: [
          { pattern: 'select .* into .* from fahrer', label: 'SELECT … INTO aus Fahrer', hint: 'Lade die drei Spalten mit einem SELECT … INTO aus der Tabelle Fahrer.' },
          { pattern: '(\\w+ \\. )?f_kuerzel = v_kuerzel|v_kuerzel = (\\w+ \\. )?f_kuerzel', label: 'Filter mit der Variablen v_kuerzel', hint: 'WHERE f_kuerzel = v_kuerzel' },
          { pattern: 'f_nummer %type', label: 'Typ der Startnummer mit %TYPE', hint: 'v_nummer Fahrer.F_Nummer%TYPE;' },
          { pattern: 'dbms_output \\. put_line', label: 'Ausgabe mit dbms_output.put_line', hint: 'Setze die Ausgabe mit || zusammen.' },
        ],
        naming: true,
      },
      solution: `DECLARE
    v_kuerzel Fahrer.F_Kuerzel%TYPE := 'NOR';
    v_vorname Fahrer.F_Vorname%TYPE;
    v_zuname  Fahrer.F_Zuname%TYPE;
    v_nummer  Fahrer.F_Nummer%TYPE;
BEGIN
    SELECT f_vorname, f_zuname, f_nummer
    INTO v_vorname, v_zuname, v_nummer
    FROM fahrer
    WHERE f_kuerzel = v_kuerzel;
    dbms_output.put_line(v_vorname || ' ' || v_zuname || ' (Startnummer ' || v_nummer || ')');
END;
/`,
      testCall: `-- Block direkt ausführen. Erwartet:
--   Lando Norris (Startnummer 4)
-- Mit v_kuerzel := 'HAM': Lewis Hamilton (Startnummer 44)
-- Mit v_kuerzel := 'XYZ': ORA-01403 (keine Daten gefunden)`,
      hint: 'Du brauchst drei weitere Variablen.',
      explanation: '<p>Mit <code>v_kuerzel := \'XYZ\'</code> scheitert der Block mit <code>NO_DATA_FOUND</code> – das fängst du im Kapitel Exceptions ab.</p>',
    },
  ];
  globalThis.PLSQL_EXERCISES = globalThis.PLSQL_EXERCISES || {};
  globalThis.PLSQL_EXERCISES['02'] = exercises;
  if (typeof module !== 'undefined') module.exports = { exercises };
})();

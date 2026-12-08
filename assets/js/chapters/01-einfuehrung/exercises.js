/* Chapter 01 · Einführung in PL/SQL – exercise catalog (part 2). */
(() => {
  const exercises = [
    {
      id: 'e01-pflicht', type: 'choice', level: 'leicht', title: 'Was ist Pflicht?',
      task: '<p>Welcher Teil eines PL/SQL-Blocks muss immer vorhanden sein?</p>',
      options: ['<code>DECLARE</code>', '<code>BEGIN … END;</code>', '<code>EXCEPTION</code>', 'alle drei'],
      correct: [1],
      explanation: '<p>Nur der Ausführungsteil <code>BEGIN … END;</code> ist Pflicht. <code>DECLARE</code> und <code>EXCEPTION</code> sind optional.</p>',
    },
    {
      id: 'e01-typen', type: 'match', level: 'leicht', title: 'Passender Datentyp',
      task: '<p>Welcher Datentyp passt zu welchem Wert?</p>',
      categories: [{ id: 'number', label: 'NUMBER' }, { id: 'varchar2', label: 'VARCHAR2' }, { id: 'date', label: 'DATE' }, { id: 'boolean', label: 'BOOLEAN' }],
      cards: [
        { id: 'a', label: 'Streckenlänge 5.793 km' }, { id: 'b', label: 'Name der Strecke' }, { id: 'c', label: 'Renndatum' },
        { id: 'd', label: 'Ist das Rennen schon gefahren?' }, { id: 'e', label: 'Anzahl der Runden' }, { id: 'f', label: 'Vorname des Fahrers' },
      ],
      solution: { a: 'number', b: 'varchar2', c: 'date', d: 'boolean', e: 'number', f: 'varchar2' },
      explanation: '<p><code>BOOLEAN</code> kennt <code>TRUE</code>, <code>FALSE</code> und <code>NULL</code>. Für ganze Zahlen geht auch <code>INTEGER</code>.</p>',
    },
    {
      id: 'e01-order', type: 'order', level: 'leicht', title: 'Block zusammensetzen',
      task: '<p>Bringe die Zeilen in die richtige Reihenfolge. Eine Zeile wird in DataGrip/DBeaver nicht verwendet.</p>',
      lines: [
        { id: 'l1', code: 'DECLARE' },
        { id: 'l2', code: "    v_strecke VARCHAR2(40) := 'Monza';" },
        { id: 'l3', code: 'BEGIN' },
        { id: 'l4', code: "    dbms_output.put_line('Strecke: ' || v_strecke);" },
        { id: 'l5', code: 'EXCEPTION' },
        { id: 'l6', code: '    WHEN OTHERS THEN' },
        { id: 'l7', code: "        dbms_output.put_line('Fehler');" },
        { id: 'l8', code: 'END;' },
      ],
      distractors: [{ id: 'x1', code: 'SET SERVEROUTPUT ON;' }],
      solution: ['l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'l8'],
      explanation: '<p>Reihenfolge immer <code>DECLARE</code> → <code>BEGIN</code> → <code>EXCEPTION</code> → <code>END;</code>. <code>SET SERVEROUTPUT ON</code> ist ein SQL*Plus-Befehl – in DataGrip/DBeaver schaltest du die Ausgabe im Tool ein.</p>',
    },
    {
      id: 'e01-out-concat', type: 'output', level: 'leicht', title: 'Hochkommas in Texten',
      task: '<p>Was gibt der Block aus?</p>',
      code: `DECLARE
    v_team VARCHAR2(20) := 'McLaren';
BEGIN
    dbms_output.put_line('Team: ' || v_team);
    dbms_output.put_line('It''s ' || v_team || '''s Sieg');
END;
/`,
      expected: "Team: McLaren\nIt's McLaren's Sieg",
      hint: "Zwei Hochkommas hintereinander im Text ergeben ein Hochkomma.",
      explanation: "<p><code>'''s Sieg'</code>: Das erste Hochkomma beginnt den Text, <code>''</code> wird zu einem Hochkomma, dann folgt <code>s Sieg</code>.</p>",
    },
    {
      id: 'e01-out-put', type: 'output', level: 'mittel', title: 'put, put_line und new_line',
      task: '<p>Was steht im DBMS_OUTPUT-Fenster?</p>',
      code: `BEGIN
    dbms_output.put('P1 ');
    dbms_output.put('NOR');
    dbms_output.new_line;
    dbms_output.put_line('P2 ' || 'PIA');
    dbms_output.put_line('P3 HAM');
END;
/`,
      expected: 'P1 NOR\nP2 PIA\nP3 HAM',
      explanation: '<p><code>put</code> setzt die Zeile fort, erst <code>new_line</code> (oder <code>put_line</code>) beendet sie.</p>',
    },
    {
      id: 'e01-gap', type: 'gap', level: 'mittel', title: 'Variablen deklarieren',
      task: '<p>Ergänze die Deklarationen.</p>',
      code: `DECLARE
    v_runden  {{0}} := 53;
    v_strecke {{1}}(40) := 'Monza';
    k_laenge  {{2}} NUMBER := 5.793;
    v_fertig  BOOLEAN {{3}} TRUE;
BEGIN
    NULL;
END;
/`,
      accepted: [['NUMBER', 'INTEGER'], ['VARCHAR2'], ['CONSTANT'], [':=', 'DEFAULT']],
      hint: 'Syntax: name [CONSTANT] datentyp [NOT NULL] [:= | DEFAULT wert]',
      explanation: '<p>Eine Konstante braucht <code>CONSTANT</code> und einen Wert. Statt <code>:=</code> kann man auch <code>DEFAULT</code> schreiben.</p>',
    },
    {
      id: 'e01-bug', type: 'bug', level: 'mittel', title: 'Fehler in der Deklaration',
      task: '<p>Dieser Block lässt sich nicht kompilieren. Wo liegt der Fehler?</p>',
      code: `DECLARE
    v_runden NUMBER := 78;
    k_pi     CONSTANT NUMBER;
    v_name   VARCHAR2(30) := 'Monaco';
BEGIN
    dbms_output.put_line(v_name || ': ' || v_runden);
END;`,
      bugLines: [3],
      kinds: ['Konstante ohne Wert', 'Zahl ohne Größenangabe', 'Fehlendes DECLARE', 'Hochkommas falsch'],
      expectedKind: 'Konstante ohne Wert',
      explanation: '<p>Eine Konstante muss bei der Deklaration einen Wert bekommen: <code>k_pi CONSTANT NUMBER := 3.14159;</code> – dasselbe gilt für <code>NOT NULL</code>.</p>',
    },
    {
      id: 'e01-code-kreis', type: 'code', level: 'schwer', title: 'Fläche und Umfang eines Kreises',
      task: '<p>Schreibe einen anonymen Block, der Fläche und Umfang eines Kreises mit Radius 10 ausgibt (gerundet auf 2 Stellen). Verwende eine Konstante <code>k_pi</code>.</p><p>Was musst du ändern, um Radius 20 zu rechnen?</p>',
      starter: `DECLARE
    -- Konstante und Variablen
BEGIN
    NULL;
END;
/`,
      rules: {
        requires: [
          { pattern: 'k_\\w+ constant', label: 'Konstante mit CONSTANT', hint: 'Deklariere k_pi CONSTANT NUMBER := 3.14159;' },
          { pattern: 'v_radius', label: 'Variable v_radius', hint: 'Lege den Radius in einer Variablen v_radius ab – dann musst du für Radius 20 nur eine Stelle ändern.' },
          { pattern: 'dbms_output \\. put_line', label: 'Ausgabe mit dbms_output.put_line', hint: 'Gib beide Werte mit dbms_output.put_line aus.' },
          { pattern: 'round \\(', label: 'Gerundet mit ROUND', hint: 'ROUND(wert, 2) rundet auf zwei Nachkommastellen.' },
        ],
        naming: true,
      },
      solution: `DECLARE
    k_pi      CONSTANT NUMBER := 3.14159;
    v_radius  NUMBER := 10;
    v_flaeche NUMBER;
    v_umfang  NUMBER;
BEGIN
    v_flaeche := k_pi * v_radius ** 2;
    v_umfang  := 2 * k_pi * v_radius;
    dbms_output.put_line('Fläche: ' || ROUND(v_flaeche, 2));
    dbms_output.put_line('Umfang: ' || ROUND(v_umfang, 2));
END;
/`,
      testCall: `-- Den Block direkt ausführen. Erwartet bei Radius 10:
--   Fläche: 314.16
--   Umfang: 62.83
-- Mit v_radius := 20: Fläche 1256.64, Umfang 125.66
-- (je nach Spracheinstellung mit Komma statt Punkt)`,
      hint: '<code>**</code> ist der Potenz-Operator: <code>v_radius ** 2</code>.',
      explanation: '<p>Für Radius 20 änderst du nur den Startwert von <code>v_radius</code> – genau deshalb lohnt sich eine Variable.</p>',
    },
  ];
  globalThis.PLSQL_EXERCISES = globalThis.PLSQL_EXERCISES || {};
  globalThis.PLSQL_EXERCISES['01'] = exercises;
  if (typeof module !== 'undefined') module.exports = { exercises };
})();

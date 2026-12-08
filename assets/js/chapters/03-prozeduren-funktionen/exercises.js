/* Chapter 03 · Procedures and Functions – exercise catalog (part 2). Own tasks, not the Übung 02 sheet. */
(() => {
  const exercises = [
    {
      id: 'e03-modus', type: 'match', level: 'leicht', title: 'Welcher Parametermodus?',
      task: '<p>Ordne jedem Parameter den passenden Modus zu.</p>',
      categories: [{ id: 'in', label: 'IN' }, { id: 'out', label: 'OUT' }, { id: 'inout', label: 'IN OUT' }],
      cards: [
        { id: 'a', label: 'Die Fahrer-ID, nach der gesucht wird' },
        { id: 'b', label: 'Der gefundene Teamname für den Aufrufer' },
        { id: 'c', label: 'Ein Punktestand, der hineinkommt, erhöht wird und zurückgeht' },
        { id: 'd', label: 'Das Jahr der Saison für eine Auswertung' },
        { id: 'e', label: 'Die Anzahl der Siege als zweites Ergebnis' },
      ],
      solution: { a: 'in', b: 'out', c: 'inout', d: 'in', e: 'out' },
      explanation: '<p><code>IN</code> = nur lesen (Standard), <code>OUT</code> = Ergebnis für den Aufrufer (startet mit NULL), <code>IN OUT</code> = hinein, ändern, zurück.</p>',
    },
    {
      id: 'e03-procfn', type: 'choice', level: 'leicht', multi: true, title: 'Prozedur oder Funktion?',
      task: '<p>Welche Aussagen stimmen?</p>',
      options: [
        'Eine Funktion gibt mit <code>RETURN</code> genau einen Wert zurück.',
        'Eine Prozedur kann man in einem <code>SELECT</code> aufrufen.',
        'Eine Prozedur kann über <code>OUT</code>-Parameter mehrere Werte liefern.',
        'Prozeduren werden bei jedem Aufruf neu kompiliert.',
        'Eine Funktion kann direkt als Parameter von <code>dbms_output.put_line</code> stehen.',
      ],
      correct: [0, 2, 4],
      explanation: '<p>Nur Funktionen liefern einen Wert und passen deshalb in Ausdrücke und SQL. Benannte Blöcke werden <b>einmal</b> kompiliert und gespeichert – anonyme Blöcke bei jeder Ausführung.</p>',
    },
    {
      id: 'e03-bug-size', type: 'bug', level: 'leicht', title: 'Fehler im Prozedurkopf',
      task: '<p>Diese Prozedur lässt sich nicht kompilieren. Finde die Zeile mit dem Fehler.</p>',
      code: `CREATE OR REPLACE PROCEDURE pr_team_info (
    p_name IN VARCHAR2(50)
) AS
BEGIN
    dbms_output.put_line('Team: ' || p_name);
END;`,
      bugLines: [2],
      kinds: ['Größenangabe beim Parametertyp', 'Modus IN fehlt', 'AS muss IS heißen', 'Strichpunkt fehlt'],
      expectedKind: 'Größenangabe beim Parametertyp',
      explanation: '<p>Parametertypen stehen <b>ohne Größe</b>: <code>p_name IN VARCHAR2</code> oder <code>p_name IN Team.T_Name%TYPE</code>.</p>',
    },
    {
      id: 'e03-bug-in', type: 'bug', level: 'mittel', title: 'Zuweisung an einen Parameter',
      task: '<p>Der Compiler meldet <code>PLS-00363: Ausdruck kann nicht als Zuweisungsziel verwendet werden</code>. In welcher Zeile tritt der Fehler auf?</p>',
      code: `CREATE OR REPLACE PROCEDURE pr_runden_plus (
    p_runden IN NUMBER
) AS
BEGIN
    p_runden := p_runden + 1;
    dbms_output.put_line(p_runden);
END;`,
      bugLines: [5],
      kinds: ['Einem IN-Parameter wird ein Wert zugewiesen', 'DECLARE fehlt vor den Variablen', 'NUMBER braucht eine Größe', 'put_line kann keine Zahl ausgeben'],
      expectedKind: 'Einem IN-Parameter wird ein Wert zugewiesen',
      hint: 'Welche Parameter darf eine Prozedur verändern?',
      explanation: '<p>Ein <code>IN</code>-Parameter ist in der Prozedur nur lesbar. Entweder den Modus auf <code>IN OUT</code> ändern oder mit einer lokalen Variablen <code>v_runden</code> rechnen.</p>',
    },
    {
      id: 'e03-bug-parens', type: 'bug', level: 'leicht', title: 'Prozedur ohne Parameter',
      task: '<p>Diese Prozedur lässt sich nicht kompilieren. Wo ist der Fehler?</p>',
      code: `CREATE OR REPLACE PROCEDURE pr_saison_info()
AS
BEGIN
    dbms_output.put_line('Saison 2024: 6 Rennen');
END;`,
      bugLines: [1],
      kinds: ['Leere Klammern ohne Parameter', 'IS statt AS nötig', 'DECLARE fehlt', 'NULL; fehlt im Rumpf'],
      expectedKind: 'Leere Klammern ohne Parameter',
      explanation: '<p>Hat eine Prozedur keine Parameter, fallen die Klammern ganz weg: <code>CREATE OR REPLACE PROCEDURE pr_saison_info AS</code>.</p>',
    },
    {
      id: 'e03-bug-return', type: 'bug', level: 'mittel', title: 'Funktion ohne Ergebnis',
      task: '<p>Die Funktion kompiliert, aber jeder Aufruf scheitert mit <code>ORA-06503: PL/SQL: Funktion ohne Wert zurückgegeben</code>. Tippe auf die Zeile, <b>nach</b> der die fehlende Anweisung stehen müsste.</p>',
      code: `CREATE OR REPLACE FUNCTION fn_team_motor (
    p_t_id IN Team.T_ID%TYPE
) RETURN VARCHAR2 AS
    v_motor Team.T_Motor%TYPE;
BEGIN
    SELECT t_motor INTO v_motor FROM team WHERE t_id = p_t_id;
END;`,
      bugLines: [6],
      kinds: ['RETURN v_motor; fehlt', 'RETURN VARCHAR2 im Kopf ist falsch', 'INTO fehlt', 'Der Parameter braucht OUT'],
      expectedKind: 'RETURN v_motor; fehlt',
      hint: 'Was muss eine Funktion am Ende tun?',
      explanation: '<p>Das <code>RETURN VARCHAR2</code> im Kopf nennt nur den Typ. Im Rumpf muss der Wert mit <code>RETURN v_motor;</code> zurückgegeben werden – sonst gibt es zur Laufzeit ORA-06503.</p>',
    },
    {
      id: 'e03-gap', type: 'gap', level: 'mittel', title: 'Funktionskopf ergänzen',
      task: '<p>Ergänze die Funktion, die zu einer Team-ID den Teamnamen liefert.</p>',
      code: `CREATE OR REPLACE FUNCTION fn_team_name (
    p_t_id IN Team.T_ID{{0}}
) {{1}} VARCHAR2 {{2}}
    v_name Team.T_Name%TYPE;
BEGIN
    SELECT t_name {{3}} v_name FROM team WHERE t_id = p_t_id;
    {{4}} v_name;
END;
/`,
      accepted: [['%TYPE'], ['RETURN'], ['AS', 'IS'], ['INTO'], ['RETURN']],
      choices: [null, ['RETURN', 'RETURNS', 'OUT'], null, null, null],
      hint: 'Der Typ des Parameters kommt von der Spalte, der Rückgabetyp steht im Kopf und der Wert wird am Ende zurückgegeben.',
      explanation: '<p>Im Kopf steht <code>RETURN VARCHAR2</code> (ohne S, ohne Größe), im Rumpf <code>RETURN v_name;</code>.</p>',
    },
    {
      id: 'e03-output', type: 'output', level: 'mittel', title: 'OUT-Parameter und DEFAULT',
      task: '<p>Was gibt der anonyme Block aus? (Die Prozedur ist bereits angelegt.)</p>',
      code: `CREATE OR REPLACE PROCEDURE pr_gruss_laenge (
    p_laenge OUT NUMBER,
    p_name   IN  VARCHAR2 DEFAULT 'Team'
) AS
BEGIN
    dbms_output.put_line('Hallo ' || p_name);
    p_laenge := LENGTH(p_name);
END;
/
DECLARE
    v_len NUMBER;
BEGIN
    pr_gruss_laenge(v_len, 'Lando');
    dbms_output.put_line(v_len);
    pr_gruss_laenge(v_len);
    dbms_output.put_line(v_len);
END;
/`,
      expected: 'Hallo Lando\n5\nHallo Team\n4',
      hint: 'Beim zweiten Aufruf fehlt der Name – welcher Wert wird dann verwendet?',
      explanation: '<p>Fehlt ein Parameter mit <code>DEFAULT</code>, wird der Standardwert verwendet. Der <code>OUT</code>-Parameter überschreibt <code>v_len</code> bei jedem Aufruf.</p>',
    },
    {
      id: 'e03-order', type: 'order', level: 'mittel', title: 'Funktion zusammensetzen',
      task: '<p>Die Funktion <code>fn_renndistanz</code> liefert die Länge eines Rennens in km (Runden × Streckenlänge). Bringe die Zeilen in die richtige Reihenfolge. Zwei Zeilen gehören nicht dazu.</p>',
      lines: [
        { id: 'l1', code: 'CREATE OR REPLACE FUNCTION fn_renndistanz (' },
        { id: 'l2', code: '    p_r_id IN Rennen.R_ID%TYPE' },
        { id: 'l3', code: ') RETURN NUMBER AS' },
        { id: 'l4', code: '    v_distanz NUMBER;' },
        { id: 'l5', code: 'BEGIN' },
        { id: 'l6', code: '    SELECT r.r_runden * s.s_laenge_km INTO v_distanz' },
        { id: 'l7', code: '    FROM rennen r JOIN strecke s ON r.r_s_id = s.s_id' },
        { id: 'l8', code: '    WHERE r.r_id = p_r_id;' },
        { id: 'l9', code: '    RETURN v_distanz;' },
        { id: 'l10', code: 'END;' },
      ],
      distractors: [{ id: 'x1', code: 'DECLARE' }, { id: 'x2', code: ') RETURN NUMBER(10) AS' }],
      solution: ['l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9', 'l10'],
      explanation: '<p>In benannten Blöcken ersetzt <code>AS</code> das <code>DECLARE</code>. Auch der Rückgabetyp steht ohne Größe.</p>',
    },
    {
      id: 'e03-code-alter', type: 'code', level: 'schwer', title: 'Funktion fn_alter',
      task: '<p>Schreibe die Funktion <code>fn_alter</code>, die zu einer Fahrer-ID das <b>Alter in ganzen Jahren</b> liefert.</p><p>Kopf: <code>FUNCTION fn_alter (p_f_id IN Fahrer.F_ID%TYPE) RETURN NUMBER</code> · Tipp: <code>MONTHS_BETWEEN(SYSDATE, datum) / 12</code> und <code>TRUNC</code>.</p>',
      starter: `CREATE OR REPLACE FUNCTION fn_alter (p_f_id IN Fahrer.F_ID%TYPE) RETURN NUMBER AS
BEGIN
    NULL;
END;
/`,
      rules: {
        signature: { kind: 'function', name: 'fn_alter', params: [{ name: 'p_f_id', mode: 'in' }], returns: 'number' },
        requires: [
          { pattern: 'select .* into .* from fahrer', label: 'Geburtsdatum mit SELECT … INTO aus Fahrer lesen', hint: 'Lies F_Gebdatum mit SELECT … INTO in eine Variable.' },
          { pattern: 'months_between', label: 'MONTHS_BETWEEN verwendet', hint: 'Das Alter in Jahren: TRUNC(MONTHS_BETWEEN(SYSDATE, v_geb) / 12).' },
        ],
        forbids: [{ pattern: 'dbms_output', label: 'Kein dbms_output in der Funktion', hint: 'Eine Funktion liefert ihr Ergebnis mit RETURN, nicht mit dbms_output.' }],
        naming: true,
      },
      solution: `CREATE OR REPLACE FUNCTION fn_alter (p_f_id IN Fahrer.F_ID%TYPE) RETURN NUMBER AS
    v_geb Fahrer.F_Gebdatum%TYPE;
BEGIN
    SELECT f_gebdatum INTO v_geb FROM fahrer WHERE f_id = p_f_id;
    RETURN TRUNC(MONTHS_BETWEEN(SYSDATE, v_geb) / 12);
END;
/`,
      testCall: `BEGIN
    dbms_output.put_line('Norris ist ' || fn_alter(7) || ' Jahre alt.');
END;
/`,
      hint: 'Du brauchst eine Variable v_geb für das Geburtsdatum.',
      explanation: '<p>Auch in SQL verwendbar: <code>SELECT f_zuname, fn_alter(f_id) FROM fahrer;</code></p>',
    },
    {
      id: 'e03-code-punkte', type: 'code', level: 'schwer', title: 'Prozedur pr_punkte mit OUT-Parameter',
      task: '<p>Schreibe die Prozedur <code>pr_punkte</code>, die die <b>Punkte eines Fahrers in einer Saison</b> über einen <code>OUT</code>-Parameter liefert. Hat der Fahrer keine Ergebnisse, soll 0 herauskommen.</p><p>Parameter: <code>p_f_id IN</code>, <code>p_jahr IN</code>, <code>p_punkte OUT</code> · kein <code>dbms_output</code> in der Prozedur.</p>',
      starter: `CREATE OR REPLACE PROCEDURE pr_punkte (
    -- Parameter ergänzen
) AS
BEGIN
    NULL;
END;
/`,
      rules: {
        signature: { kind: 'procedure', name: 'pr_punkte', params: [{ name: 'p_f_id', mode: 'in' }, { name: 'p_jahr', mode: 'in' }, { name: 'p_punkte', mode: 'out' }] },
        requires: [
          { pattern: 'sum \\(', label: 'Punkte mit SUM addieren', hint: 'Addiere E_Punkte mit SUM(…).' },
          { pattern: 'into p_punkte|p_punkte :=', label: 'Ergebnis landet in p_punkte', hint: 'Schreib das Ergebnis mit SELECT … INTO p_punkte (oder p_punkte := …) in den OUT-Parameter.' },
          { pattern: 'nvl \\(|coalesce \\(|is null', label: 'Keine Ergebnisse ergeben 0 (NVL oder IS NULL)', hint: 'SUM liefert NULL, wenn es keine Zeilen gibt: NVL(SUM(e_punkte), 0).' },
        ],
        forbids: [{ pattern: 'dbms_output', label: 'Kein dbms_output in der Prozedur', hint: 'Das Ergebnis geht über p_punkte an den Aufrufer.' }],
        naming: true,
      },
      solution: `CREATE OR REPLACE PROCEDURE pr_punkte (
    p_f_id   IN  Fahrer.F_ID%TYPE,
    p_jahr   IN  Saison.Sa_Jahr%TYPE,
    p_punkte OUT NUMBER
) AS
BEGIN
    SELECT NVL(SUM(e.e_punkte), 0)
    INTO p_punkte
    FROM ergebnis e JOIN rennen r ON e.e_r_id = r.r_id
    WHERE e.e_f_id = p_f_id AND r.r_sa_jahr = p_jahr;
END;
/`,
      testCall: `DECLARE
    v_punkte NUMBER;
BEGIN
    pr_punkte(7, 2024, v_punkte);
    dbms_output.put_line('Norris 2024: ' || v_punkte || ' Punkte');
END;
/`,
      hint: 'Verbinde Ergebnis und Rennen, damit du nach dem Jahr filtern kannst.',
      explanation: '<p>Eine Aggregatfunktion ohne <code>GROUP BY</code> liefert immer genau eine Zeile – <code>SELECT … INTO</code> kann also nicht an „keine Zeile“ scheitern. In der Formel1DB hat Norris 2024 (6 Rennen) 84 Punkte.</p>',
    },
  ];

  globalThis.PLSQL_EXERCISES = globalThis.PLSQL_EXERCISES || {};
  globalThis.PLSQL_EXERCISES['03'] = exercises;
  if (typeof module !== 'undefined') module.exports = { exercises };
})();

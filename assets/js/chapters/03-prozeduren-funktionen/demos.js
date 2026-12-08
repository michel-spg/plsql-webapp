/* Chapter 03 · Procedures and Functions – step animations (part 1). */
(() => {
  const PROC = `CREATE OR REPLACE PROCEDURE pr_fahrer_info (
    p_kuerzel IN Fahrer.F_Kuerzel%TYPE
) AS
    v_name VARCHAR2(70);
BEGIN
    SELECT f_vorname || ' ' || f_zuname
    INTO v_name
    FROM fahrer
    WHERE f_kuerzel = p_kuerzel;
    dbms_output.put_line('Fahrer: ' || v_name);
END;
/`;
  const CALL = `BEGIN
    pr_fahrer_info('NOR');
END;
/`;
  const NOR = { table: 'Fahrer', columns: ['F_ID', 'F_Vorname', 'F_Zuname', 'F_Kuerzel'],
    rows: [{ F_ID: 3, F_Vorname: 'Lewis', F_Zuname: 'Hamilton', F_Kuerzel: 'HAM' }, { F_ID: 7, F_Vorname: 'Lando', F_Zuname: 'Norris', F_Kuerzel: 'NOR' }, { F_ID: 8, F_Vorname: 'Oscar', F_Zuname: 'Piastri', F_Kuerzel: 'PIA' }] };

  const MODES = `CREATE OR REPLACE PROCEDURE pr_wertung (
    p_punkte IN     NUMBER,
    p_bonus  IN OUT NUMBER,
    p_gesamt OUT    NUMBER
) AS
BEGIN
    p_bonus  := p_bonus + 1;
    p_gesamt := p_punkte + p_bonus;
END;
/
DECLARE
    v_punkte NUMBER := 25;
    v_bonus  NUMBER := 1;
    v_gesamt NUMBER := 99;
BEGIN
    pr_wertung(v_punkte, v_bonus, v_gesamt);
    dbms_output.put_line(v_bonus || ' / ' || v_gesamt);
END;
/`;

  const FN = `CREATE OR REPLACE FUNCTION fn_fahrer_name (
    p_f_id IN Fahrer.F_ID%TYPE
) RETURN VARCHAR2 AS
    v_name VARCHAR2(70);
BEGIN
    SELECT f_vorname || ' ' || f_zuname || ' (' || f_kuerzel || ')'
    INTO v_name
    FROM fahrer
    WHERE f_id = p_f_id;
    RETURN v_name;
END;
/`;
  const FN_CALLS = `DECLARE
    v_text VARCHAR2(100);
BEGIN
    v_text := fn_fahrer_name(7);
    dbms_output.put_line(fn_fahrer_name(8));
END;
/`;
  const FN_SQL = `SELECT e_platz, fn_fahrer_name(e_f_id) AS fahrer
FROM ergebnis
WHERE e_r_id = 9 AND e_platz <= 3
ORDER BY e_platz;`;

  const demos = [
    { id: 'd03-aufbau', title: 'Aufbau einer Prozedur', scenes: [
      { code: PROC, highlight: [1], caption: '<code>CREATE OR REPLACE PROCEDURE</code> legt eine <b>benannte</b> Prozedur in der Datenbank an. <code>OR REPLACE</code> überschreibt eine ältere Version – so kannst du das Skript beliebig oft ausführen.' },
      { highlight: [2], caption: 'In Klammern stehen die <b>Parameter</b>: Name, Modus (<code>IN</code>) und Typ. Der Typ hat <b>keine Größenangabe</b> – hier ist er mit <code>%TYPE</code> an die Spalte <code>Fahrer.F_Kuerzel</code> gebunden.' },
      { highlight: [3, 4], caption: '<code>AS</code> (oder gleichwertig <code>IS</code>) ersetzt das <code>DECLARE</code> eines anonymen Blocks. Danach folgen die lokalen Variablen.' },
      { highlight: [5, 6, 7, 8, 9], rows: { ...NOR, mark: [1], note: 'WHERE f_kuerzel = p_kuerzel' }, caption: 'Zwischen <code>BEGIN</code> und <code>END;</code> steht der Rumpf – genau wie in einem anonymen Block. Der Parameter wird wie eine Variable verwendet.' },
      { highlight: [10, 11, 12], caption: 'Nach <code>END;</code> folgt eine eigene Zeile mit <code>/</code>. Ausgeführt wird dabei noch nichts: Oracle <b>kompiliert</b> die Prozedur nur und speichert sie.' },
      { code: CALL, highlight: [2], vars: { p_kuerzel: "'NOR'" }, changed: ['p_kuerzel'], caption: 'Aufgerufen wird die Prozedur aus einem anonymen Block. Der Wert <code>\'NOR\'</code> landet im Parameter <code>p_kuerzel</code>.' },
      { highlight: [2], vars: { p_kuerzel: "'NOR'", v_name: "'Lando Norris'" }, changed: ['v_name'], output: ['Fahrer: Lando Norris'], caption: 'Die Prozedur läuft: <code>SELECT … INTO</code> füllt <code>v_name</code>, <code>dbms_output</code> gibt die Zeile aus.' },
    ] },
    { id: 'd03-modi', title: 'IN, OUT und IN OUT', scenes: [
      { code: MODES, highlight: [11, 12, 13, 14], vars: { Aufrufer: { v_punkte: '25', v_bonus: '1', v_gesamt: '99' } }, changed: ['v_punkte', 'v_bonus', 'v_gesamt'], caption: 'Der aufrufende Block hat drei Variablen. Achte auf <code>v_gesamt = 99</code>.' },
      { highlight: [16], vars: { Aufrufer: { v_punkte: '25', v_bonus: '1', v_gesamt: '99' }, pr_wertung: { 'p_punkte (IN)': '25', 'p_bonus (IN OUT)': '1', 'p_gesamt (OUT)': null } }, changed: ['p_punkte (IN)', 'p_bonus (IN OUT)', 'p_gesamt (OUT)'], caption: 'Beim Aufruf werden <code>IN</code>- und <code>IN OUT</code>-Werte <b>hineinkopiert</b>. Ein <code>OUT</code>-Parameter startet mit <b>NULL</b> – die 99 kommt nicht an.' },
      { highlight: [7], vars: { Aufrufer: { v_punkte: '25', v_bonus: '1', v_gesamt: '99' }, pr_wertung: { 'p_punkte (IN)': '25', 'p_bonus (IN OUT)': '2', 'p_gesamt (OUT)': null } }, changed: ['p_bonus (IN OUT)'], caption: '<code>p_bonus</code> ist <code>IN OUT</code>: Die Prozedur darf den Wert lesen <b>und</b> ändern.' },
      { highlight: [8], vars: { Aufrufer: { v_punkte: '25', v_bonus: '1', v_gesamt: '99' }, pr_wertung: { 'p_punkte (IN)': '25', 'p_bonus (IN OUT)': '2', 'p_gesamt (OUT)': '27' } }, changed: ['p_gesamt (OUT)'], caption: '<code>p_gesamt</code> bekommt das Ergebnis. <code>p_punkte</code> wird nur gelesen – eine Zuweisung an einen <code>IN</code>-Parameter wäre ein Compile-Fehler.' },
      { highlight: [9], vars: { Aufrufer: { v_punkte: '25', v_bonus: '2', v_gesamt: '27' } }, changed: ['v_bonus', 'v_gesamt'], caption: 'Bei <code>END</code> werden <code>OUT</code>- und <code>IN OUT</code>-Werte <b>zurückkopiert</b>. <code>v_punkte</code> bleibt unverändert.' },
      { highlight: [17], vars: { Aufrufer: { v_punkte: '25', v_bonus: '2', v_gesamt: '27' } }, output: ['2 / 27'], caption: 'Der Aufrufer arbeitet mit den neuen Werten weiter. So liefert eine Prozedur über <code>OUT</code> mehrere Ergebnisse.' },
    ] },
    { id: 'd03-funktion', title: 'Eine Funktion – drei Aufrufe', scenes: [
      { code: FN, highlight: [1, 2, 3], caption: 'Eine Funktion hat im Kopf zusätzlich <code>RETURN typ</code> – den Typ des <b>einen</b> Werts, den sie liefert. Auch hier ohne Größenangabe.' },
      { highlight: [6, 7, 8, 9], rows: { table: 'Fahrer', columns: ['F_ID', 'F_Vorname', 'F_Zuname', 'F_Kuerzel'], rows: NOR.rows, mark: [1], note: 'WHERE f_id = 7' }, caption: 'Der Rumpf holt die Daten wie gewohnt mit <code>SELECT … INTO</code>.' },
      { highlight: [10], vars: { v_name: "'Lando Norris (NOR)'" }, changed: ['v_name'], caption: '<code>RETURN v_name;</code> beendet die Funktion und gibt den Wert zurück. Ohne <code>RETURN</code> gibt es zur Laufzeit einen Fehler.' },
      { code: FN_CALLS, highlight: [4], vars: { v_text: "'Lando Norris (NOR)'" }, changed: ['v_text'], caption: '<b>Aufruf 1 – in einem Ausdruck:</b> Das Ergebnis wird einer Variablen zugewiesen.' },
      { highlight: [5], vars: { v_text: "'Lando Norris (NOR)'" }, output: ['Oscar Piastri (PIA)'], caption: '<b>Aufruf 2 – als Parameter:</b> Der Rückgabewert geht direkt an <code>dbms_output.put_line</code>.' },
      { code: FN_SQL, highlight: [1], rows: { table: 'Ergebnis (Monaco 2024)', columns: ['E_PLATZ', 'FAHRER'], rows: [{ E_PLATZ: 1, FAHRER: 'Lando Norris (NOR)' }, { E_PLATZ: 2, FAHRER: 'Oscar Piastri (PIA)' }, { E_PLATZ: 3, FAHRER: 'Lewis Hamilton (HAM)' }] }, caption: '<b>Aufruf 3 – in SQL:</b> Die Funktion läuft für jede Zeile. Das geht nur mit Funktionen, nicht mit Prozeduren.' },
    ] },
  ];

  globalThis.PLSQL_DEMOS = globalThis.PLSQL_DEMOS || {};
  globalThis.PLSQL_DEMOS['03'] = demos;
  if (typeof module !== 'undefined') module.exports = { demos };
})();

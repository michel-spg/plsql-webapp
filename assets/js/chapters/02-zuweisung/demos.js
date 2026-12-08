/* Chapter 02 · Zuweisung von SQL-Ergebnissen – step animations (part 1). */
(() => {
  const SCOPE = `DECLARE
    v_text VARCHAR2(30) := 'Äußerer Block';
BEGIN
    DECLARE
        v_text VARCHAR2(30) := 'Innerer Block';
    BEGIN
        dbms_output.put_line('Innen: ' || v_text);
    END;
    dbms_output.put_line('Außen: ' || v_text);
END;
/`;
  const INTO = `DECLARE
    v_vorname Fahrer.F_Vorname%TYPE;
    v_zuname  Fahrer.F_Zuname%TYPE;
    v_geb     Fahrer.F_Gebdatum%TYPE;
BEGIN
    SELECT f_vorname, f_zuname, f_gebdatum
    INTO v_vorname, v_zuname, v_geb
    FROM fahrer
    WHERE f_kuerzel = 'PIA';
    dbms_output.put_line(v_vorname || ' ' || v_zuname || ', geboren ' || TO_CHAR(v_geb, 'DD.MM.YYYY'));
END;
/`;
  const FAHRER = { table: 'Fahrer', columns: ['F_ID', 'F_Vorname', 'F_Zuname', 'F_Gebdatum', 'F_La_ID', 'F_Kuerzel'], rows: [
    { F_ID: 3, F_Vorname: 'Lewis', F_Zuname: 'Hamilton', F_Gebdatum: '1985-01-07', F_La_ID: 3, F_Kuerzel: 'HAM' },
    { F_ID: 4, F_Vorname: 'George', F_Zuname: 'Russell', F_Gebdatum: '1998-02-15', F_La_ID: 3, F_Kuerzel: 'RUS' },
    { F_ID: 7, F_Vorname: 'Lando', F_Zuname: 'Norris', F_Gebdatum: '1999-11-13', F_La_ID: 3, F_Kuerzel: 'NOR' },
    { F_ID: 8, F_Vorname: 'Oscar', F_Zuname: 'Piastri', F_Gebdatum: '2001-04-06', F_La_ID: 6, F_Kuerzel: 'PIA' },
  ] };
  const one = (where) => `DECLARE
    v_name Fahrer.F_Zuname%TYPE;
BEGIN
    SELECT f_zuname INTO v_name
    FROM fahrer
    WHERE ${where};
    dbms_output.put_line(v_name);
END;
/`;
  const RES = `DECLARE
    f_zuname VARCHAR2(30) := 'Norris';
    v_anzahl NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_anzahl
    FROM fahrer
    WHERE f_zuname = f_zuname;
    dbms_output.put_line(v_anzahl || ' Fahrer gefunden');
END;
/`;
  const RES_OK = RES.replace("f_zuname VARCHAR2(30)", "v_zuname VARCHAR2(30)").replace('WHERE f_zuname = f_zuname', 'WHERE f_zuname = v_zuname');
  const VERTRAG = `DECLARE
    v_f_id   NUMBER := 7;
    v_anzahl NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_anzahl
    FROM vertrag
    WHERE v_f_id = v_f_id;
    dbms_output.put_line(v_anzahl || ' Verträge');
END;
/`;

  const demos = [
    { id: 'd02-scope', title: 'Verschachtelte Blöcke und Scope', scenes: [
      { code: SCOPE, highlight: [1, 2], vars: { 'Äußerer Block': { v_text: "'Äußerer Block'" } }, changed: ['v_text'], output: [], caption: 'Der äußere Block deklariert <code>v_text</code>.' },
      { highlight: [4, 5], vars: { 'Äußerer Block': { v_text: "'Äußerer Block'" }, 'Innerer Block': { v_text: "'Innerer Block'" } }, changed: ['v_text'], output: [], caption: 'Ein Block kann in einem anderen stehen. Der innere Block deklariert eine <b>eigene</b> Variable mit demselben Namen.' },
      { highlight: [7], vars: { 'Äußerer Block': { v_text: "'Äußerer Block'" }, 'Innerer Block': { v_text: "'Innerer Block'" } }, output: ['Innen: Innerer Block'], caption: 'Im inneren Block gilt die <b>lokale</b> Variable – sie verdeckt die äußere.' },
      { highlight: [8], vars: { 'Äußerer Block': { v_text: "'Äußerer Block'" } }, output: ['Innen: Innerer Block'], caption: 'Mit <code>END;</code> des inneren Blocks verschwindet seine Variable wieder.' },
      { highlight: [9], vars: { 'Äußerer Block': { v_text: "'Äußerer Block'" } }, output: ['Innen: Innerer Block', 'Außen: Äußerer Block'], caption: 'Außen gilt wieder die äußere Variable. Hätte der innere Block keine eigene <code>v_text</code>, könnte er die äußere lesen und ändern.' },
    ] },
    { id: 'd02-into', title: 'SELECT … INTO', scenes: [
      { code: INTO, highlight: [2, 3, 4], caption: '<code>Fahrer.F_Vorname%TYPE</code> übernimmt den Datentyp der Spalte. Ändert sich die Spalte, passt die Variable automatisch.' },
      { highlight: [6, 8, 9], rows: { ...FAHRER, mark: [3], note: "WHERE f_kuerzel = 'PIA'" }, caption: 'Das <code>SELECT</code> sucht wie gewohnt – die <code>WHERE</code>-Bedingung trifft genau eine Zeile.' },
      { highlight: [6, 7], rows: { ...FAHRER, mark: [3] }, vars: { v_vorname: "'Oscar'", v_zuname: "'Piastri'", v_geb: '06.04.2001' }, changed: ['v_vorname', 'v_zuname', 'v_geb'], caption: '<code>INTO</code> schreibt die Spalten der Reihe nach in die Variablen: 1. Spalte → 1. Variable usw. Anzahl und Reihenfolge müssen passen.' },
      { highlight: [10], vars: { v_vorname: "'Oscar'", v_zuname: "'Piastri'", v_geb: '06.04.2001' }, output: ['Oscar Piastri, geboren 06.04.2001'], caption: 'Ab jetzt arbeitest du mit den Variablen weiter.' },
    ] },
    { id: 'd02-zeilen', title: 'Genau eine Zeile', scenes: [
      { code: one("f_kuerzel = 'PIA'"), highlight: [6], rows: { ...FAHRER, mark: [3], note: '1 Zeile' }, vars: { v_name: "'Piastri'" }, output: ['Piastri'], caption: '<b>Genau eine Zeile</b> – alles in Ordnung.' },
      { code: one("f_kuerzel = 'XYZ'"), highlight: [4, 6], rows: { ...FAHRER, mark: [], note: '0 Zeilen' }, vars: { v_name: null }, output: ['ORA-01403: Keine Daten gefunden (NO_DATA_FOUND)'], caption: '<b>Keine Zeile</b>: Oracle löst <code>NO_DATA_FOUND</code> aus, der Block bricht ab.' },
      { code: one('f_la_id = 3'), highlight: [4, 6], rows: { ...FAHRER, mark: [0, 1, 2], note: '3 Zeilen (Großbritannien)' }, vars: { v_name: null }, output: ['ORA-01422: Exakter Abruf gibt mehr als die angeforderte Zeilenzahl zurück (TOO_MANY_ROWS)'], caption: '<b>Mehrere Zeilen</b>: <code>TOO_MANY_ROWS</code>. Eine Variable kann nur einen Wert aufnehmen – für mehrere Zeilen gibt es später Cursor.' },
      { code: `DECLARE
    v_anzahl NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_anzahl
    FROM fahrer
    WHERE f_la_id = 3;
    dbms_output.put_line(v_anzahl);
END;
/`, highlight: [4], vars: { v_anzahl: '3' }, output: ['3'], caption: 'Aggregatfunktionen wie <code>COUNT</code>, <code>SUM</code> oder <code>MAX</code> liefern (ohne <code>GROUP BY</code>) immer genau eine Zeile – auch wenn nichts gefunden wird.' },
    ] },
    { id: 'd02-aufloesung', title: 'Spalte oder Variable?', scenes: [
      { code: RES, highlight: [2], vars: { f_zuname: "'Norris'" }, caption: 'Die Variable heißt hier genauso wie eine Spalte der Tabelle <code>Fahrer</code>. Das ist erlaubt …' },
      { highlight: [7], rows: { ...FAHRER, mark: [0, 1, 2, 3], note: '… und alle übrigen Zeilen' }, vars: { f_zuname: "'Norris'" }, caption: '… aber im SQL gilt die Reihenfolge <b>Spalte → Variable → Tabelle</b>. Beide Seiten von <code>f_zuname = f_zuname</code> sind die Spalte – die Bedingung ist für jede Zeile wahr.' },
      { highlight: [8], vars: { f_zuname: "'Norris'", v_anzahl: '20' }, changed: ['v_anzahl'], output: ['20 Fahrer gefunden'], caption: 'Statt 1 kommen alle 20 Fahrer heraus – ohne Fehlermeldung.' },
      { code: RES_OK, highlight: [2, 7], vars: { v_zuname: "'Norris'", v_anzahl: '1' }, output: ['1 Fahrer gefunden'], caption: 'Mit dem Präfix <code>v_</code> ist die Variable eindeutig. Genau dafür gibt es die Namenskonvention.' },
      { code: VERTRAG, highlight: [2, 7], vars: { v_f_id: '7', v_anzahl: '40' }, output: ['40 Verträge'], caption: '<b>Falle in der Formel1DB:</b> Die Spalten von <code>Vertrag</code> heißen <code>V_F_ID</code>, <code>V_T_ID</code> … Eine Variable <code>v_f_id</code> ist dort eine Spalte! Nimm <code>v_fahrer_id</code>.' },
    ] },
  ];
  globalThis.PLSQL_DEMOS = globalThis.PLSQL_DEMOS || {};
  globalThis.PLSQL_DEMOS['02'] = demos;
  if (typeof module !== 'undefined') module.exports = { demos };
})();

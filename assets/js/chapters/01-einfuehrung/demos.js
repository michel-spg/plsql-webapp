/* Chapter 01 · Einführung in PL/SQL – step animations (part 1). */
(() => {
  const BLOCK = `DECLARE
    v_zaehler INTEGER := 5;
    v_divisor INTEGER := 0;
BEGIN
    dbms_output.put_line('Ergebnis: ' || v_zaehler / v_divisor);
EXCEPTION
    WHEN zero_divide THEN
        dbms_output.put_line('Division durch 0 ist nicht erlaubt');
END;
/`;
  const OUT = `DECLARE
    v_name   VARCHAR2(30) := 'Norris';
    v_punkte NUMBER := 84;
BEGIN
    dbms_output.put('Fahrer: ');
    dbms_output.put_line(v_name);
    dbms_output.put_line('Punkte: ' || TO_CHAR(v_punkte));
    dbms_output.new_line;
    dbms_output.put_line('It''s a ' || 'win!');
END;
/`;
  const demos = [
    { id: 'd01-block', title: 'Die Teile eines PL/SQL-Blocks', scenes: [
      { code: BLOCK, highlight: [1, 2, 3], vars: { v_zaehler: '5', v_divisor: '0' }, changed: ['v_zaehler', 'v_divisor'], caption: '<b>DECLARE</b> – der Deklarationsteil ist <b>optional</b>. Hier werden Variablen angelegt: Name, Datentyp und mit <code>:=</code> ein Startwert.' },
      { highlight: [4, 5], vars: { v_zaehler: '5', v_divisor: '0' }, output: [], caption: '<b>BEGIN</b> – der Ausführungsteil ist <b>Pflicht</b>. Jede Anweisung endet mit <code>;</code>. Hier wird 5 / 0 gerechnet …' },
      { highlight: [5], vars: { v_zaehler: '5', v_divisor: '0' }, output: [], caption: '… und das geht nicht: Oracle löst die Exception <code>ZERO_DIVIDE</code> aus (ORA-01476). Der Rest des Ausführungsteils wird übersprungen, <code>put_line</code> gibt nichts aus.' },
      { highlight: [6, 7, 8], vars: { v_zaehler: '5', v_divisor: '0' }, output: ['Division durch 0 ist nicht erlaubt'], caption: '<b>EXCEPTION</b> – der optionale Fehlerteil fängt die Exception ab. Ohne ihn würde der Block mit einer Fehlermeldung abbrechen. (Mehr dazu im Kapitel Exceptions.)' },
      { highlight: [9, 10], output: ['Division durch 0 ist nicht erlaubt'], caption: '<b>END;</b> schließt den Block. Der <code>/</code> in einer eigenen Zeile zeigt dem Tool, wo der Block zu Ende ist – wichtig, wenn mehrere Blöcke in einem Skript stehen.' },
    ] },
    { id: 'd01-ausgabe', title: 'Ausgabe mit dbms_output', scenes: [
      { code: OUT, highlight: [2, 3], vars: { v_name: "'Norris'", v_punkte: '84' }, output: [], caption: 'Zwei Variablen: eine Zeichenkette in einfachen Hochkommas und eine Zahl.' },
      { highlight: [5], vars: { v_name: "'Norris'", v_punkte: '84' }, output: ['Fahrer: '], caption: '<code>put</code> schreibt in den Puffer <b>ohne</b> Zeilenumbruch – die Zeile bleibt offen.' },
      { highlight: [6], vars: { v_name: "'Norris'", v_punkte: '84' }, output: ['Fahrer: Norris'], caption: '<code>put_line</code> hängt den Text an und beendet die Zeile.' },
      { highlight: [7], vars: { v_name: "'Norris'", v_punkte: '84' }, output: ['Fahrer: Norris', 'Punkte: 84'], caption: '<code>||</code> verbindet Zeichenketten. Zahlen wandelst du mit <code>TO_CHAR</code> um – so bleibt klar, wie sie aussehen.' },
      { highlight: [8], vars: { v_name: "'Norris'", v_punkte: '84' }, output: ['Fahrer: Norris', 'Punkte: 84', ''], caption: '<code>new_line</code> erzeugt einen Zeilenumbruch – hier eine leere Zeile.' },
      { highlight: [9], vars: { v_name: "'Norris'", v_punkte: '84' }, output: ['Fahrer: Norris', 'Punkte: 84', '', "It's a win!"], caption: 'Ein Hochkomma <b>im</b> Text schreibst du doppelt: <code>\'It\'\'s\'</code> ergibt <code>It\'s</code>.' },
    ] },
  ];
  globalThis.PLSQL_DEMOS = globalThis.PLSQL_DEMOS || {};
  globalThis.PLSQL_DEMOS['01'] = demos;
  if (typeof module !== 'undefined') module.exports = { demos };
})();

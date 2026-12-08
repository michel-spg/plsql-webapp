/**
 * Chapter list shared by the shell (browser) and the catalog test (node).
 * total = number of demos in part 1 + number of exercises in part 2 (checked by tests/catalog.test.js).
 */
const CHAPTERS = [
  { id: '01', file: '01-einfuehrung.html', title: 'Einführung in PL/SQL', short: 'Einführung', status: 'ready', total: 10,
    text: 'Blöcke mit DECLARE, BEGIN, EXCEPTION und END, Variablen, Datentypen und die Ausgabe mit dbms_output.' },
  { id: '02', file: '02-zuweisung.html', title: 'Zuweisung von SQL-Ergebnissen', short: 'Zuweisung', status: 'ready', total: 12,
    text: 'SELECT … INTO, %TYPE, verschachtelte Blöcke, DML mit Variablen und die Namensauflösung.' },
  { id: '03', file: '03-prozeduren-funktionen.html', title: 'Procedures and Functions', short: 'Prozeduren & Funktionen', status: 'ready', total: 14,
    text: 'Benannte Blöcke mit Parametern: IN, OUT und IN OUT, RETURN und Aufrufe aus Blöcken und SQL.' },
  { id: '04', file: '04-kontrollstrukturen.html', title: 'Control Statements', short: 'Kontrollstrukturen', status: 'ready', total: 14,
    text: 'IF, CASE mit Selektor und mit Bedingungen, FOR-, WHILE- und LOOP-Schleifen, EXIT und CONTINUE.' },
  { id: '05', file: '05-cursor.html', title: 'Cursor', short: 'Cursor', status: 'soon', total: 0,
    text: 'Mehrere Zeilen verarbeiten: expliziter Cursor, Cursor-FOR-Schleife und Cursor-Attribute.' },
];

if (typeof module !== 'undefined') module.exports = { CHAPTERS };

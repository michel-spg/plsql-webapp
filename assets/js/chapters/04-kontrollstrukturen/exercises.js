/* Chapter 04 · Control Statements – exercise catalog (part 2). Own tasks, not the Übung 03 sheet. */
(() => {
  const exercises = [
    {
      id: 'e04-match', type: 'match', level: 'leicht', title: 'Welcher Zweig läuft?',
      task: `<p>Welcher Zweig läuft für welchen Wert von <code>v_platz</code>?</p>
<pre><code class="plsql">
IF v_platz IS NULL THEN       v_text := 'Ausfall';
ELSIF v_platz = 1 THEN        v_text := 'Sieg';
ELSIF v_platz &lt;= 3 THEN       v_text := 'Podium';
ELSIF v_platz &lt;= 10 THEN      v_text := 'Punkte';
ELSE                          v_text := 'Keine Punkte';
END IF;
</code></pre>`,
      categories: [{ id: 'ausfall', label: 'Ausfall' }, { id: 'sieg', label: 'Sieg' }, { id: 'podium', label: 'Podium' }, { id: 'punkte', label: 'Punkte' }, { id: 'keine', label: 'Keine Punkte' }],
      cards: [{ id: 'a', label: 'NULL' }, { id: 'b', label: '1' }, { id: 'c', label: '2' }, { id: 'd', label: '3' }, { id: 'e', label: '7' }, { id: 'f', label: '10' }, { id: 'g', label: '15' }],
      solution: { a: 'ausfall', b: 'sieg', c: 'podium', d: 'podium', e: 'punkte', f: 'punkte', g: 'keine' },
      explanation: '<p>Es läuft immer nur der <b>erste</b> Zweig, dessen Bedingung wahr ist. Für 1 wäre auch <code>&lt;= 3</code> wahr – aber <code>= 1</code> kommt vorher.</p>',
    },
    {
      id: 'e04-out-continue', type: 'output', level: 'leicht', title: 'CONTINUE in der FOR-Schleife',
      task: '<p>Was gibt der Block aus?</p>',
      code: `BEGIN
    FOR v_i IN 1..6 LOOP
        IF MOD(v_i, 2) = 0 THEN
            CONTINUE;
        END IF;
        dbms_output.put_line(v_i);
    END LOOP;
END;
/`,
      expected: '1\n3\n5',
      explanation: '<p><code>MOD(v_i, 2) = 0</code> trifft auf gerade Zahlen zu – für sie springt <code>CONTINUE</code> sofort zum nächsten Durchlauf.</p>',
    },
    {
      id: 'e04-out-reverse', type: 'output', level: 'leicht', title: 'Countdown mit REVERSE',
      task: '<p>Was gibt der Block aus?</p>',
      code: `BEGIN
    FOR v_start IN REVERSE 1..3 LOOP
        dbms_output.put_line('Start in ' || v_start);
    END LOOP;
    dbms_output.put_line('Lights out!');
END;
/`,
      expected: 'Start in 3\nStart in 2\nStart in 1\nLights out!',
      explanation: '<p>Mit <code>REVERSE</code> läuft der Zähler rückwärts. Die Grenzen bleiben trotzdem in der Reihenfolge <code>1..3</code> stehen.</p>',
    },
    {
      id: 'e04-gap-case', type: 'gap', level: 'mittel', title: 'CASE mit Selektor',
      task: '<p>Ergänze die CASE-Anweisung, die zur Reifenmischung die Pirelli-Bezeichnung liefert.</p>',
      code: `DECLARE
    v_reifen VARCHAR2(10) := 'Hard';
    v_text   VARCHAR2(10);
BEGIN
    CASE v_reifen
        {{0}} 'Soft' THEN v_text := 'C5';
        WHEN 'Hard' {{1}} v_text := 'C1';
        {{2}} v_text := 'C3';
    END {{3}};
    dbms_output.put_line(v_text);
END;
/`,
      accepted: [['WHEN'], ['THEN'], ['ELSE'], ['CASE']],
      hint: 'Jeder Zweig: WHEN wert THEN anweisung; – der Rest landet im ELSE.',
      explanation: '<p>Eine CASE-<b>Anweisung</b> endet mit <code>END CASE;</code>, ein CASE-<b>Ausdruck</b> (z. B. in SQL) nur mit <code>END</code>.</p>',
    },
    {
      id: 'e04-bug-elseif', type: 'bug', level: 'leicht', title: 'Fast richtig geschrieben',
      task: '<p>Dieser Block lässt sich nicht kompilieren. Wo ist der Fehler?</p>',
      code: `DECLARE
    v_runden NUMBER := 78;
BEGIN
    IF v_runden > 70 THEN
        dbms_output.put_line('langes Rennen');
    ELSEIF v_runden > 50 THEN
        dbms_output.put_line('normales Rennen');
    END IF;
END;`,
      bugLines: [6],
      kinds: ['ELSIF falsch geschrieben', 'THEN fehlt', 'END IF fehlt', 'Vergleich braucht =='],
      expectedKind: 'ELSIF falsch geschrieben',
      explanation: '<p>Das Schlüsselwort heißt <code>ELSIF</code> – ohne E in der Mitte und ohne Leerzeichen.</p>',
    },
    {
      id: 'e04-bug-endif', type: 'bug', level: 'mittel', title: 'Ein END zu wenig',
      task: '<p>Der Compiler meldet <code>PLS-00103: Fand das Symbol ";", als eines der folgenden erwartet wurde: if</code>. In welcher Zeile fehlt etwas?</p>',
      code: `DECLARE
    v_punkte NUMBER := 25;
BEGIN
    IF v_punkte >= 25 THEN
        dbms_output.put_line('Sieg');
    ELSE
        dbms_output.put_line('kein Sieg');
END;`,
      bugLines: [8],
      kinds: ['END IF; fehlt vor END;', 'ELSE braucht ein THEN', 'IF braucht Klammern', 'DECLARE ist überflüssig'],
      expectedKind: 'END IF; fehlt vor END;',
      hint: 'Zu jedem IF gehört ein eigenes END.',
      explanation: '<p>Jede IF-Anweisung endet mit <code>END IF;</code>. Das <code>END;</code> in Zeile 8 schließt den Block, nicht das IF.</p>',
    },
    {
      id: 'e04-bug-endlos', type: 'bug', level: 'mittel', title: 'Die Schleife hört nicht auf',
      task: '<p>Dieser Block kompiliert, läuft aber endlos. Tippe auf die Zeile, <b>nach</b> der die fehlende Anweisung stehen müsste.</p>',
      code: `DECLARE
    v_runde NUMBER := 1;
BEGIN
    WHILE v_runde <= 3 LOOP
        dbms_output.put_line('Runde ' || v_runde);
    END LOOP;
END;`,
      bugLines: [5],
      kinds: ['Der Zähler wird nie erhöht', 'Die Bedingung ist falsch herum', 'WHILE braucht EXIT', 'v_runde muss INTEGER sein'],
      expectedKind: 'Der Zähler wird nie erhöht',
      explanation: '<p>Nach Zeile 5 fehlt <code>v_runde := v_runde + 1;</code>. Bei einer FOR-Schleife kann das nicht passieren – dort erhöht PL/SQL den Zähler selbst.</p>',
    },
    {
      id: 'e04-out-exit', type: 'output', level: 'schwer', title: 'EXIT mit Label',
      task: '<p>Was gibt der Block aus?</p>',
      code: `BEGIN
    <<aussen>>
    FOR v_i IN 1..3 LOOP
        FOR v_j IN 1..3 LOOP
            EXIT aussen WHEN v_i * v_j = 4;
            dbms_output.put_line(v_i * v_j);
        END LOOP;
    END LOOP aussen;
END;
/`,
      expected: '1\n2\n3\n2',
      hint: 'Rechne die Produkte Zeile für Zeile durch: v_i = 1, dann v_i = 2 …',
      explanation: '<p>Für <code>v_i = 1</code>: 1, 2, 3. Für <code>v_i = 2</code>: 2, dann ist 2 × 2 = 4 → <code>EXIT aussen</code> beendet beide Schleifen.</p>',
    },
    {
      id: 'e04-code-fak', type: 'code', level: 'schwer', title: 'Funktion fn_fakultaet',
      task: '<p>Schreibe die Funktion <code>fn_fakultaet(p_n IN NUMBER) RETURN NUMBER</code>, die n! mit einer <b>FOR-Schleife</b> berechnet: 3! = 1·2·3 = 6, 5! = 120, 0! = 1.</p>',
      starter: `CREATE OR REPLACE FUNCTION fn_fakultaet (p_n IN NUMBER) RETURN NUMBER AS
BEGIN
    RETURN NULL;
END;
/`,
      rules: {
        signature: { kind: 'function', name: 'fn_fakultaet', params: [{ name: 'p_n', mode: 'in' }], returns: 'number' },
        requires: [
          { pattern: 'for \\w+ in .* \\.\\. .* loop', label: 'FOR-Schleife', hint: 'FOR v_i IN 1..p_n LOOP … END LOOP;' },
          { pattern: ':= \\w+ \\* \\w+', label: 'Ergebnis in der Schleife multiplizieren', hint: 'In jedem Durchlauf: v_ergebnis := v_ergebnis * v_i;' },
        ],
        forbids: [{ pattern: 'dbms_output', label: 'Kein dbms_output in der Funktion', hint: 'Das Ergebnis kommt mit RETURN zurück.' }],
        naming: true,
      },
      solution: `CREATE OR REPLACE FUNCTION fn_fakultaet (p_n IN NUMBER) RETURN NUMBER AS
    v_ergebnis NUMBER := 1;
BEGIN
    FOR v_i IN 1..p_n LOOP
        v_ergebnis := v_ergebnis * v_i;
    END LOOP;
    RETURN v_ergebnis;
END;
/`,
      testCall: `BEGIN
    dbms_output.put_line('3! = ' || fn_fakultaet(3));
    dbms_output.put_line('5! = ' || fn_fakultaet(5));
    dbms_output.put_line('0! = ' || fn_fakultaet(0));
END;
/`,
      hint: 'Starte mit v_ergebnis := 1 – dann stimmt auch 0! = 1, weil die Schleife FOR v_i IN 1..0 gar nicht läuft.',
      explanation: '<p><code>FOR v_i IN 1..0</code> läuft null Mal – deshalb liefert die Funktion für 0 den Startwert 1.</p>',
    },
    {
      id: 'e04-code-einstufung', type: 'code', level: 'schwer', title: 'Funktion fn_einstufung mit CASE',
      task: '<p>Schreibe <code>fn_einstufung(p_platz IN NUMBER) RETURN VARCHAR2</code> mit einer <b>CASE-Anweisung mit Bedingungen</b>:</p><ul><li>NULL → <code>Ausfall</code></li><li>1 → <code>Sieg</code></li><li>2–3 → <code>Podium</code></li><li>4–10 → <code>Punkte</code></li><li>sonst → <code>Keine Punkte</code></li></ul>',
      starter: `CREATE OR REPLACE FUNCTION fn_einstufung (p_platz IN NUMBER) RETURN VARCHAR2 AS
    v_text VARCHAR2(20);
BEGIN
    RETURN v_text;
END;
/`,
      rules: {
        signature: { kind: 'function', name: 'fn_einstufung', params: [{ name: 'p_platz', mode: 'in' }], returns: 'varchar2' },
        requires: [
          { pattern: 'case when', label: 'CASE mit Bedingungen (kein Selektor)', hint: 'Nach CASE steht direkt WHEN bedingung THEN …' },
          { pattern: 'is null', label: 'NULL mit IS NULL prüfen', hint: 'Ein Ausfall hat E_Platz NULL – prüfe mit p_platz IS NULL (= NULL ist nie wahr).' },
          { pattern: 'else', label: 'ELSE-Zweig', hint: 'Ohne ELSE gibt es bei Platz 15 den Fehler CASE_NOT_FOUND.' },
          { pattern: 'end case', label: 'END CASE;', hint: 'Die CASE-Anweisung endet mit END CASE;' },
        ],
        forbids: [{ pattern: 'dbms_output', label: 'Kein dbms_output in der Funktion', hint: 'Das Ergebnis kommt mit RETURN zurück.' }],
        naming: true,
      },
      solution: `CREATE OR REPLACE FUNCTION fn_einstufung (p_platz IN NUMBER) RETURN VARCHAR2 AS
    v_text VARCHAR2(20);
BEGIN
    CASE
        WHEN p_platz IS NULL THEN v_text := 'Ausfall';
        WHEN p_platz = 1 THEN v_text := 'Sieg';
        WHEN p_platz <= 3 THEN v_text := 'Podium';
        WHEN p_platz <= 10 THEN v_text := 'Punkte';
        ELSE v_text := 'Keine Punkte';
    END CASE;
    RETURN v_text;
END;
/`,
      testCall: `SELECT e_platz, fn_einstufung(e_platz) AS einstufung
FROM ergebnis
WHERE e_r_id = 9
ORDER BY e_platz NULLS LAST;`,
      hint: 'Die Reihenfolge der WHEN-Zweige ist wichtig: erst = 1, dann <= 3.',
      explanation: '<p>Monaco 2024 (R_ID 9): Norris Sieg, Piastri und Hamilton Podium, zwei Ausfälle.</p>',
    },
  ];
  globalThis.PLSQL_EXERCISES = globalThis.PLSQL_EXERCISES || {};
  globalThis.PLSQL_EXERCISES['04'] = exercises;
  if (typeof module !== 'undefined') module.exports = { exercises };
})();

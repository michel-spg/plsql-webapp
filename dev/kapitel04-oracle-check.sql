/* ============================================================================
   PL/SQL-Labor · Kapitel 04 – alle lauffähigen Codes der Seite zum Prüfen in Oracle
   Erzeugt mit: node tools/oracle-check.mjs 04   (nicht von Hand bearbeiten)
   Formel1DB einspielen, DBMS_OUTPUT einschalten, Skript ausführen (DataGrip: Run SQL Script).
   Fehlerhafte Beispiele (Fehler-finden-Aufgaben) sind bewusst nicht enthalten.
   ============================================================================ */

-- Beispiel aus der Seite
DECLARE
    v_wetter  VARCHAR2(10) := 'trocken';
    v_reifen  VARCHAR2(10) := 'Soft';
BEGIN
    IF v_wetter = 'trocken' THEN
        IF v_reifen = 'Soft' THEN
            dbms_output.put_line('Angriff!');
        ELSE
            dbms_output.put_line('Reifen schonen');
        END IF;
    END IF;
END;
/

-- Demo d04-if (IF, ELSIF, ELSE) 1
DECLARE
    v_platz Ergebnis.E_Platz%TYPE;
BEGIN
    SELECT e_platz INTO v_platz
    FROM ergebnis
    WHERE e_r_id = 9 AND e_f_id = 3;
    IF v_platz IS NULL THEN
        dbms_output.put_line('Ausfall');
    ELSIF v_platz = 1 THEN
        dbms_output.put_line('Sieg!');
    ELSIF v_platz <= 3 THEN
        dbms_output.put_line('Podium (P' || v_platz || ')');
    ELSE
        dbms_output.put_line('P' || v_platz);
    END IF;
END;
/

-- Demo d04-case (CASE mit Selektor und mit Bedingungen) 1
DECLARE
    v_reifen VARCHAR2(10) := 'Medium';
BEGIN
    CASE v_reifen
        WHEN 'Soft'   THEN dbms_output.put_line('schnell, hält kurz');
        WHEN 'Medium' THEN dbms_output.put_line('der Kompromiss');
        WHEN 'Hard'   THEN dbms_output.put_line('langsam, hält lange');
        ELSE dbms_output.put_line('unbekannte Mischung');
    END CASE;
END;
/

-- Demo d04-case (CASE mit Selektor und mit Bedingungen) 2
DECLARE
    v_dauer_ms NUMBER := 2400;
BEGIN
    CASE
        WHEN v_dauer_ms < 2500 THEN dbms_output.put_line('sehr schneller Stopp');
        WHEN v_dauer_ms < 4000 THEN dbms_output.put_line('normaler Stopp');
        ELSE dbms_output.put_line('langsamer Stopp');
    END CASE;
END;
/

-- Demo d04-loops (FOR, WHILE und LOOP) 1
BEGIN
    FOR v_runde IN 1..3 LOOP
        dbms_output.put_line('Runde ' || v_runde);
    END LOOP;
END;
/

-- Demo d04-loops (FOR, WHILE und LOOP) 2
DECLARE
    v_runde NUMBER := 1;
BEGIN
    WHILE v_runde <= 3 LOOP
        dbms_output.put_line('Runde ' || v_runde);
        v_runde := v_runde + 1;
    END LOOP;
END;
/

-- Demo d04-loops (FOR, WHILE und LOOP) 3
DECLARE
    v_runde NUMBER := 1;
BEGIN
    LOOP
        dbms_output.put_line('Runde ' || v_runde);
        v_runde := v_runde + 1;
        EXIT WHEN v_runde > 3;
    END LOOP;
END;
/

-- Demo d04-exit (Labels, CONTINUE und EXIT) 1
BEGIN
    <<aussen>>
    FOR v_i IN 1..3 LOOP
        FOR v_j IN 1..3 LOOP
            CONTINUE WHEN v_j = 2;
            EXIT aussen WHEN v_i = 2;
            dbms_output.put_line(v_i || '-' || v_j);
        END LOOP;
    END LOOP aussen;
END;
/

-- e04-out-continue: Ausgabe soll sein: 1 | 3 | 5
BEGIN
    FOR v_i IN 1..6 LOOP
        IF MOD(v_i, 2) = 0 THEN
            CONTINUE;
        END IF;
        dbms_output.put_line(v_i);
    END LOOP;
END;
/

-- e04-out-reverse: Ausgabe soll sein: Start in 3 | Start in 2 | Start in 1 | Lights out!
BEGIN
    FOR v_start IN REVERSE 1..3 LOOP
        dbms_output.put_line('Start in ' || v_start);
    END LOOP;
    dbms_output.put_line('Lights out!');
END;
/

-- e04-gap-case: Lückentext gelöst
DECLARE
    v_reifen VARCHAR2(10) := 'Hard';
    v_text   VARCHAR2(10);
BEGIN
    CASE v_reifen
        WHEN 'Soft' THEN v_text := 'C5';
        WHEN 'Hard' THEN v_text := 'C1';
        ELSE v_text := 'C3';
    END CASE;
    dbms_output.put_line(v_text);
END;
/

-- e04-out-exit: Ausgabe soll sein: 1 | 2 | 3 | 2
BEGIN
    <<aussen>>
    FOR v_i IN 1..3 LOOP
        FOR v_j IN 1..3 LOOP
            EXIT aussen WHEN v_i * v_j = 4;
            dbms_output.put_line(v_i * v_j);
        END LOOP;
    END LOOP aussen;
END;
/

-- e04-code-fak: Musterlösung
CREATE OR REPLACE FUNCTION fn_fakultaet (p_n IN NUMBER) RETURN NUMBER AS
    v_ergebnis NUMBER := 1;
BEGIN
    FOR v_i IN 1..p_n LOOP
        v_ergebnis := v_ergebnis * v_i;
    END LOOP;
    RETURN v_ergebnis;
END;
/

-- e04-code-fak: Testaufruf
BEGIN
    dbms_output.put_line('3! = ' || fn_fakultaet(3));
    dbms_output.put_line('5! = ' || fn_fakultaet(5));
    dbms_output.put_line('0! = ' || fn_fakultaet(0));
END;
/

-- e04-code-einstufung: Musterlösung
CREATE OR REPLACE FUNCTION fn_einstufung (p_platz IN NUMBER) RETURN VARCHAR2 AS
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
/

-- e04-code-einstufung: Testaufruf
SELECT e_platz, fn_einstufung(e_platz) AS einstufung
FROM ergebnis
WHERE e_r_id = 9
ORDER BY e_platz NULLS LAST;

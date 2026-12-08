/* ============================================================================
   PL/SQL-Labor · Kapitel 03 – alle lauffähigen Codes der Seite zum Prüfen in Oracle
   Erzeugt mit: node tools/oracle-check.mjs 03   (nicht von Hand bearbeiten)
   Formel1DB einspielen, DBMS_OUTPUT einschalten, Skript ausführen (DataGrip: Run SQL Script).
   Fehlerhafte Beispiele (Fehler-finden-Aufgaben) sind bewusst nicht enthalten.
   ============================================================================ */

-- Beispiel aus der Seite
BEGIN
    dbms_output.put_line('Hallo');
END;
/

-- Beispiel aus der Seite
CREATE OR REPLACE PROCEDURE pr_hallo AS
BEGIN
    dbms_output.put_line('Hallo');
END;
/

-- Beispiel aus der Seite
CREATE OR REPLACE PROCEDURE pr_spaeter AS
BEGIN
    NULL;
END;
/

-- Beispiel aus der Seite
CREATE OR REPLACE PROCEDURE pr_gruss (
    p_name IN VARCHAR2 DEFAULT 'World'
) AS
BEGIN
    dbms_output.put_line('Hello ' || p_name);
END;
/

-- Demo d03-aufbau (Aufbau einer Prozedur) 1
CREATE OR REPLACE PROCEDURE pr_fahrer_info (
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
/

-- Demo d03-aufbau (Aufbau einer Prozedur) 2
BEGIN
    pr_fahrer_info('NOR');
END;
/

-- Demo d03-modi (IN, OUT und IN OUT) 1
CREATE OR REPLACE PROCEDURE pr_wertung (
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
/

-- Demo d03-funktion (Eine Funktion – drei Aufrufe) 1
CREATE OR REPLACE FUNCTION fn_fahrer_name (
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
/

-- Demo d03-funktion (Eine Funktion – drei Aufrufe) 2
DECLARE
    v_text VARCHAR2(100);
BEGIN
    v_text := fn_fahrer_name(7);
    dbms_output.put_line(fn_fahrer_name(8));
END;
/

-- Demo d03-funktion (Eine Funktion – drei Aufrufe) 3
SELECT e_platz, fn_fahrer_name(e_f_id) AS fahrer
FROM ergebnis
WHERE e_r_id = 9 AND e_platz <= 3
ORDER BY e_platz;

-- e03-gap: Lückentext gelöst
CREATE OR REPLACE FUNCTION fn_team_name (
    p_t_id IN Team.T_ID%TYPE
) RETURN VARCHAR2 AS
    v_name Team.T_Name%TYPE;
BEGIN
    SELECT t_name INTO v_name FROM team WHERE t_id = p_t_id;
    RETURN v_name;
END;
/

-- e03-output: Ausgabe soll sein: Hallo Lando | 5 | Hallo Team | 4
CREATE OR REPLACE PROCEDURE pr_gruss_laenge (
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
/

-- e03-order: richtige Reihenfolge
CREATE OR REPLACE FUNCTION fn_renndistanz (
    p_r_id IN Rennen.R_ID%TYPE
) RETURN NUMBER AS
    v_distanz NUMBER;
BEGIN
    SELECT r.r_runden * s.s_laenge_km INTO v_distanz
    FROM rennen r JOIN strecke s ON r.r_s_id = s.s_id
    WHERE r.r_id = p_r_id;
    RETURN v_distanz;
END;
/

-- e03-code-alter: Musterlösung
CREATE OR REPLACE FUNCTION fn_alter (p_f_id IN Fahrer.F_ID%TYPE) RETURN NUMBER AS
    v_geb Fahrer.F_Gebdatum%TYPE;
BEGIN
    SELECT f_gebdatum INTO v_geb FROM fahrer WHERE f_id = p_f_id;
    RETURN TRUNC(MONTHS_BETWEEN(SYSDATE, v_geb) / 12);
END;
/

-- e03-code-alter: Testaufruf
BEGIN
    dbms_output.put_line('Norris ist ' || fn_alter(7) || ' Jahre alt.');
END;
/

-- e03-code-punkte: Musterlösung
CREATE OR REPLACE PROCEDURE pr_punkte (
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
/

-- e03-code-punkte: Testaufruf
DECLARE
    v_punkte NUMBER;
BEGIN
    pr_punkte(7, 2024, v_punkte);
    dbms_output.put_line('Norris 2024: ' || v_punkte || ' Punkte');
END;
/

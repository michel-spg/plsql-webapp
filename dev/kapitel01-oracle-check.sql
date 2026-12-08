/* ============================================================================
   PL/SQL-Labor · Kapitel 01 – alle lauffähigen Codes der Seite zum Prüfen in Oracle
   Erzeugt mit: node tools/oracle-check.mjs 01   (nicht von Hand bearbeiten)
   Formel1DB einspielen, DBMS_OUTPUT einschalten, Skript ausführen (DataGrip: Run SQL Script).
   Fehlerhafte Beispiele (Fehler-finden-Aufgaben) sind bewusst nicht enthalten.
   ============================================================================ */

-- Beispiel aus der Seite
DECLARE     -- optional
    -- Deklarationsteil: Variablen, Konstanten, Cursor
BEGIN       -- Pflicht
    -- Ausführungsteil: der eigentliche Programmcode
EXCEPTION   -- optional
    -- Fehlerbehandlung
END;
/

-- Beispiel aus der Seite
DECLARE
    k_pi       CONSTANT NUMBER := 3.14159;
    v_runden   INTEGER NOT NULL := 78;
    v_strecke  VARCHAR2(40) DEFAULT 'Monaco';
    v_kuerzel  CHAR(3) := 'NOR';
    v_datum    DATE := DATE '2024-05-26';
    v_gefahren BOOLEAN := TRUE;
BEGIN
    NULL;
END;
/

-- Demo d01-block (Die Teile eines PL/SQL-Blocks) 1
DECLARE
    v_zaehler INTEGER := 5;
    v_divisor INTEGER := 0;
BEGIN
    dbms_output.put_line('Ergebnis: ' || v_zaehler / v_divisor);
EXCEPTION
    WHEN zero_divide THEN
        dbms_output.put_line('Division durch 0 ist nicht erlaubt');
END;
/

-- Demo d01-ausgabe (Ausgabe mit dbms_output) 1
DECLARE
    v_name   VARCHAR2(30) := 'Norris';
    v_punkte NUMBER := 84;
BEGIN
    dbms_output.put('Fahrer: ');
    dbms_output.put_line(v_name);
    dbms_output.put_line('Punkte: ' || TO_CHAR(v_punkte));
    dbms_output.new_line;
    dbms_output.put_line('It''s a ' || 'win!');
END;
/

-- e01-order: richtige Reihenfolge
DECLARE
    v_strecke VARCHAR2(40) := 'Monza';
BEGIN
    dbms_output.put_line('Strecke: ' || v_strecke);
EXCEPTION
    WHEN OTHERS THEN
        dbms_output.put_line('Fehler');
END;
/

-- e01-out-concat: Ausgabe soll sein: Team: McLaren | It's McLaren's Sieg
DECLARE
    v_team VARCHAR2(20) := 'McLaren';
BEGIN
    dbms_output.put_line('Team: ' || v_team);
    dbms_output.put_line('It''s ' || v_team || '''s Sieg');
END;
/

-- e01-out-put: Ausgabe soll sein: P1 NOR | P2 PIA | P3 HAM
BEGIN
    dbms_output.put('P1 ');
    dbms_output.put('NOR');
    dbms_output.new_line;
    dbms_output.put_line('P2 ' || 'PIA');
    dbms_output.put_line('P3 HAM');
END;
/

-- e01-gap: Lückentext gelöst
DECLARE
    v_runden  NUMBER := 53;
    v_strecke VARCHAR2(40) := 'Monza';
    k_laenge  CONSTANT NUMBER := 5.793;
    v_fertig  BOOLEAN := TRUE;
BEGIN
    NULL;
END;
/

-- e01-code-kreis: Musterlösung
DECLARE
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
/

-- e01-code-kreis: Testaufruf
-- Den Block direkt ausführen. Erwartet bei Radius 10:
--   Fläche: 314.16
--   Umfang: 62.83
-- Mit v_radius := 20: Fläche 1256.64, Umfang 125.66
-- (je nach Spracheinstellung mit Komma statt Punkt)

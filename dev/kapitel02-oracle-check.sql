/* ============================================================================
   PL/SQL-Labor · Kapitel 02 – alle lauffähigen Codes der Seite zum Prüfen in Oracle
   Erzeugt mit: node tools/oracle-check.mjs 02   (nicht von Hand bearbeiten)
   Formel1DB einspielen, DBMS_OUTPUT einschalten, Skript ausführen (DataGrip: Run SQL Script).
   Fehlerhafte Beispiele (Fehler-finden-Aufgaben) sind bewusst nicht enthalten.
   ============================================================================ */

-- Beispiel aus der Seite
DECLARE
    v_kuerzel Fahrer.F_Kuerzel%TYPE := 'NOR';
    v_neu     Fahrer.F_Nummer%TYPE := 1;
BEGIN
    UPDATE fahrer
    SET f_nummer = v_neu
    WHERE f_kuerzel = v_kuerzel;
    dbms_output.put_line('Startnummer geändert');
    ROLLBACK;
END;
/

-- Demo d02-scope (Verschachtelte Blöcke und Scope) 1
DECLARE
    v_text VARCHAR2(30) := 'Äußerer Block';
BEGIN
    DECLARE
        v_text VARCHAR2(30) := 'Innerer Block';
    BEGIN
        dbms_output.put_line('Innen: ' || v_text);
    END;
    dbms_output.put_line('Außen: ' || v_text);
END;
/

-- Demo d02-into (SELECT … INTO) 1
DECLARE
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
/

-- Demo d02-zeilen (Genau eine Zeile) 1
DECLARE
    v_name Fahrer.F_Zuname%TYPE;
BEGIN
    SELECT f_zuname INTO v_name
    FROM fahrer
    WHERE f_kuerzel = 'PIA';
    dbms_output.put_line(v_name);
END;
/

-- Demo d02-zeilen (Genau eine Zeile) 2 – ERWARTET FEHLER: ORA-01403
DECLARE
    v_name Fahrer.F_Zuname%TYPE;
BEGIN
    SELECT f_zuname INTO v_name
    FROM fahrer
    WHERE f_kuerzel = 'XYZ';
    dbms_output.put_line(v_name);
END;
/

-- Demo d02-zeilen (Genau eine Zeile) 3 – ERWARTET FEHLER: ORA-01422
DECLARE
    v_name Fahrer.F_Zuname%TYPE;
BEGIN
    SELECT f_zuname INTO v_name
    FROM fahrer
    WHERE f_la_id = 3;
    dbms_output.put_line(v_name);
END;
/

-- Demo d02-zeilen (Genau eine Zeile) 4
DECLARE
    v_anzahl NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_anzahl
    FROM fahrer
    WHERE f_la_id = 3;
    dbms_output.put_line(v_anzahl);
END;
/

-- Demo d02-aufloesung (Spalte oder Variable?) 1
DECLARE
    f_zuname VARCHAR2(30) := 'Norris';
    v_anzahl NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_anzahl
    FROM fahrer
    WHERE f_zuname = f_zuname;
    dbms_output.put_line(v_anzahl || ' Fahrer gefunden');
END;
/

-- Demo d02-aufloesung (Spalte oder Variable?) 2
DECLARE
    v_zuname VARCHAR2(30) := 'Norris';
    v_anzahl NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_anzahl
    FROM fahrer
    WHERE f_zuname = v_zuname;
    dbms_output.put_line(v_anzahl || ' Fahrer gefunden');
END;
/

-- Demo d02-aufloesung (Spalte oder Variable?) 3
DECLARE
    v_f_id   NUMBER := 7;
    v_anzahl NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_anzahl
    FROM vertrag
    WHERE v_f_id = v_f_id;
    dbms_output.put_line(v_anzahl || ' Verträge');
END;
/

-- e02-gap: Lückentext gelöst
DECLARE
    v_name   Strecke.S_Name%TYPE;
    v_laenge Strecke.S_Laenge_km%TYPE;
BEGIN
    SELECT s_name, s_laenge_km
    INTO v_name, v_laenge
    FROM strecke
    WHERE s_id = 4;
    dbms_output.put_line(v_name || ': ' || v_laenge || ' km');
END;
/

-- e02-output-scope: Ausgabe soll sein: innen 12 | außen 2
DECLARE
    v_runde NUMBER := 1;
BEGIN
    DECLARE
        v_runde NUMBER := 2;
    BEGIN
        v_runde := v_runde + 10;
        dbms_output.put_line('innen ' || v_runde);
    END;
    v_runde := v_runde + 1;
    dbms_output.put_line('außen ' || v_runde);
END;
/

-- e02-order: richtige Reihenfolge
DECLARE
    v_kuerzel Fahrer.F_Kuerzel%TYPE := 'SAR';
    v_nummer  Fahrer.F_Nummer%TYPE := 99;
BEGIN
    UPDATE fahrer
    SET f_nummer = v_nummer
    WHERE f_kuerzel = v_kuerzel;
    ROLLBACK;
END;
/

-- e02-code: Musterlösung
DECLARE
    v_kuerzel Fahrer.F_Kuerzel%TYPE := 'NOR';
    v_vorname Fahrer.F_Vorname%TYPE;
    v_zuname  Fahrer.F_Zuname%TYPE;
    v_nummer  Fahrer.F_Nummer%TYPE;
BEGIN
    SELECT f_vorname, f_zuname, f_nummer
    INTO v_vorname, v_zuname, v_nummer
    FROM fahrer
    WHERE f_kuerzel = v_kuerzel;
    dbms_output.put_line(v_vorname || ' ' || v_zuname || ' (Startnummer ' || v_nummer || ')');
END;
/

-- e02-code: Testaufruf
-- Block direkt ausführen. Erwartet:
--   Lando Norris (Startnummer 4)
-- Mit v_kuerzel := 'HAM': Lewis Hamilton (Startnummer 44)
-- Mit v_kuerzel := 'XYZ': ORA-01403 (keine Daten gefunden)

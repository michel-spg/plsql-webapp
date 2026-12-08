const test = require('node:test');
const assert = require('node:assert/strict');

const SQL = `
-- Kommentar mit CREATE TABLE Fake (
CREATE TABLE Land (
    La_ID        NUMBER(10)        NOT NULL CONSTRAINT PK_Land PRIMARY KEY,
    La_Name      VARCHAR2(50 CHAR) NOT NULL,
    La_Kuerzel   CHAR(3 CHAR)      NOT NULL CONSTRAINT UQ_Land_Kuerzel UNIQUE
);
CREATE TABLE Strecke (
    S_ID        NUMBER(10)        NOT NULL CONSTRAINT PK_Strecke PRIMARY KEY,
    S_La_ID     NUMBER(10)        NOT NULL CONSTRAINT FK_Strecke_Land REFERENCES Land (La_ID),
    S_Laenge_km NUMBER(5,3)       NOT NULL,
    S_Kurven    NUMBER(10)        NULL,
    CONSTRAINT UQ_X UNIQUE (S_ID, S_La_ID)
);
INSERT ALL
    INTO Land (La_ID, La_Name, La_Kuerzel) VALUES (1, 'Côte d''Ivoire', 'CIV')
    INTO Land (La_ID, La_Name, La_Kuerzel) VALUES (2, 'Monaco', 'MON')
    INTO Strecke (S_ID, S_La_ID, S_Laenge_km, S_Kurven) VALUES (4, 2, 3.337, NULL)
SELECT * FROM dual;
INSERT INTO Rennen (R_ID, R_Datum) VALUES (9, DATE '2024-05-26');
`;

test('parseCreateTables reads columns, types, PK, FK and nullability', async () => {
  const { parseCreateTables } = await import('../tools/extract-f1.mjs');
  const t = parseCreateTables(SQL);
  assert.deepEqual(t.map((x) => x.table), ['Land', 'Strecke']);
  const land = t[0].columns;
  assert.deepEqual(land[0], { name: 'La_ID', type: 'NUMBER(10)', pk: true, nullable: false });
  assert.equal(land[1].type, 'VARCHAR2(50 CHAR)');
  const s = t[1].columns;
  assert.equal(s.length, 4);
  assert.equal(s[1].fk, 'Land.La_ID');
  assert.equal(s[2].type, 'NUMBER(5,3)');
  assert.equal(s[3].nullable, true);
});

test('parseInserts reads rows with strings, doubled quotes, NULL, numbers and DATE literals', async () => {
  const { parseInserts } = await import('../tools/extract-f1.mjs');
  assert.deepEqual(parseInserts(SQL, 'Land'), [
    { La_ID: 1, La_Name: "Côte d'Ivoire", La_Kuerzel: 'CIV' },
    { La_ID: 2, La_Name: 'Monaco', La_Kuerzel: 'MON' },
  ]);
  assert.deepEqual(parseInserts(SQL, 'Strecke'), [{ S_ID: 4, S_La_ID: 2, S_Laenge_km: 3.337, S_Kurven: null }]);
  assert.deepEqual(parseInserts(SQL, 'Rennen'), [{ R_ID: 9, R_Datum: '2024-05-26' }]);
});

/**
 * Pure grading functions for the exercise types. No DOM.
 * Every function returns {ok: boolean, wrong: (number|string)[], message: string}.
 * Line/position numbers in `wrong` are 1-based for output, 0-based indexes for gaps and order.
 */
const Grading = (() => {
  const result = (ok, wrong, okMsg, badMsg) => ({ ok, wrong, message: ok ? okMsg : badMsg });
  const norm = (s) => String(s ?? '').trim().replace(/\s+/g, ' ').toLowerCase();

  function choice(answer, correct) {
    const a = new Set(answer), c = new Set(correct);
    const wrong = [...new Set([...a, ...c])].filter((x) => a.has(x) !== c.has(x));
    return result(wrong.length === 0, wrong, 'Richtig!',
      a.size === 0 ? 'Wähle zuerst eine Antwort.' : c.size > 1 ? 'Noch nicht ganz – es sind mehrere Antworten richtig.' : 'Leider falsch. Versuch es noch einmal.');
  }

  function match(placement, solution) {
    const wrong = Object.keys(solution).filter((card) => placement[card] !== solution[card]);
    const missing = Object.keys(solution).filter((card) => placement[card] === undefined).length;
    return result(wrong.length === 0, wrong, 'Alles richtig zugeordnet!',
      missing ? `Ordne zuerst alle Karten zu (${missing} fehlen noch).` : `${wrong.length} Karte(n) sind noch falsch zugeordnet.`);
  }

  function gaps(values, accepted) {
    const wrong = accepted.map((alts, i) => (alts.some((a) => norm(a) === norm(values[i])) ? -1 : i)).filter((i) => i >= 0);
    return result(wrong.length === 0, wrong, 'Alle Lücken richtig!', `${wrong.length} Lücke(n) stimmen noch nicht.`);
  }

  function order(lineIds, solution) {
    const sols = Array.isArray(solution[0]) ? solution : [solution];
    let best = null;
    for (const sol of sols) {
      const wrong = [];
      const len = Math.max(sol.length, lineIds.length);
      for (let i = 0; i < len; i++) if (lineIds[i] !== sol[i]) wrong.push(i);
      if (!best || wrong.length < best.length) best = wrong;
    }
    return result(best.length === 0, best, 'Die Reihenfolge stimmt!',
      lineIds.length !== sols[0].length ? 'Prüfe, welche Zeilen wirklich dazugehören.' : `${best.length} Zeile(n) stehen noch an der falschen Stelle.`);
  }

  function output(text, expected) {
    const lines = (s) => {
      const l = String(s ?? '').replace(/\r\n?/g, '\n').split('\n').map((x) => x.replace(/\s+$/, ''));
      while (l.length && l.at(-1) === '') l.pop();
      while (l.length && l[0] === '') l.shift();
      return l;
    };
    const got = lines(text), exp = lines(expected);
    const wrong = [];
    for (let i = 0; i < Math.max(got.length, exp.length); i++) if (got[i] !== exp[i]) wrong.push(i + 1);
    return result(wrong.length === 0, wrong, 'Genau diese Ausgabe erscheint!',
      `Zeile ${wrong.join(', ')} stimmt noch nicht. Achte auf Leerzeichen, Groß-/Kleinschreibung und die Reihenfolge.`);
  }

  function bug(selectedLines, bugLines, kind, expectedKind) {
    const s = new Set(selectedLines), b = new Set(bugLines);
    const wrong = [...new Set([...s, ...b])].filter((x) => s.has(x) !== b.has(x));
    const linesOk = wrong.length === 0;
    const kindOk = kind === expectedKind;
    return result(linesOk && kindOk, wrong, 'Fehler gefunden und richtig benannt!',
      !s.size ? 'Tippe zuerst auf die fehlerhafte Zeile.' : !linesOk ? 'Die markierte Zeile ist nicht (nur) die fehlerhafte.' : 'Die Zeile stimmt, aber die Fehlerart noch nicht.');
  }

  return { choice, match, gaps, order, output, bug };
})();

if (typeof module !== 'undefined') module.exports = { Grading };

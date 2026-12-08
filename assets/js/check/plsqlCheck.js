/**
 * Structural check for PL/SQL written by students. It does NOT execute code; it checks
 * rough syntax (block pairs, strings, parentheses), the procedure/function header,
 * required/forbidden constructs and naming conventions. Works on tokens, so text in
 * comments and strings never counts.
 */
const PlsqlCheck = (() => {
  const HL = typeof PlsqlHighlighter !== 'undefined'
    ? PlsqlHighlighter
    : require('../editor/plsqlHighlighter.js').PlsqlHighlighter;

  /** Significant tokens (no whitespace/comments) with lower-case value and line number. */
  function significant(src) {
    const out = [];
    let line = 1;
    for (const t of HL.tokenize(src)) {
      if (t.type !== 'ws' && t.type !== 'comment') out.push({ ...t, v: t.text.toLowerCase(), line });
      line += (t.text.match(/\n/g) || []).length;
    }
    return out;
  }

  function normalize(src) {
    const toks = significant(src).map((t) => (t.type === 'string' ? "'§'" : t.v));
    if (toks.at(-1) === '/') toks.pop();
    return toks.join(' ');
  }

  /* ---------------- rough syntax ---------------- */
  function syntax(src) {
    const errors = [];
    let line = 1;
    for (const t of HL.tokenize(src)) {
      if (t.type === 'string' && !/^'(?:[^']|'')*'$/.test(t.text)) errors.push({ line, message: 'String nicht geschlossen: es fehlt ein Hochkomma \'.' });
      if (t.type === 'comment' && t.text.startsWith('/*') && !t.text.endsWith('*/')) errors.push({ line, message: 'Kommentar /* … nicht geschlossen: es fehlt */.' });
      line += (t.text.match(/\n/g) || []).length;
    }
    const toks = significant(src);
    if (toks.at(-1)?.v === '/') toks.pop();

    const parens = [];
    for (const t of toks) {
      if (t.text === '(') parens.push(t);
      if (t.text === ')' && !parens.pop()) errors.push({ line: t.line, message: 'Schließende Klammer ) ohne öffnende Klammer.' });
    }
    parens.forEach((t) => errors.push({ line: t.line, message: 'Klammer ( wird nicht geschlossen.' }));

    const NAMES = { begin: 'BEGIN', if: 'IF', loop: 'LOOP', case: 'CASE' };
    const MISSING = { begin: 'BEGIN ohne passendes END;', if: 'IF ohne END IF;', loop: 'LOOP ohne END LOOP;', case: 'CASE ohne END CASE;' };
    const stack = [];
    const needSemicolon = (idx, allowLabel) => {
      let n = toks[idx + 1];
      if (allowLabel && n && n.type === 'ident') n = toks[idx + 2];
      return n && n.text === ';';
    };
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i], prev = toks[i - 1], next = toks[i + 1];
      if (t.type === 'ident' && t.v === 'elseif') { errors.push({ line: t.line, message: 'Das Schlüsselwort heißt ELSIF (ohne E in der Mitte).' }); continue; }
      if (t.type !== 'keyword') continue;
      const closing = prev && prev.v === 'end';
      if (t.v === 'begin') stack.push({ kind: 'begin', line: t.line });
      else if ((t.v === 'if' || t.v === 'loop' || t.v === 'case') && !closing) {
        // CASE right at the start of a statement is a CASE statement (needs END CASE), otherwise an expression
        const stmt = t.v === 'case' && (!prev || [';', 'then', 'else', 'loop', 'begin', 'exception', '>>'].includes(prev.v));
        stack.push({ kind: t.v, line: t.line, stmt });
      }
      else if ((t.v === 'if' || t.v === 'loop' || t.v === 'case') && closing) {
        const top = stack.pop();
        if (!top) errors.push({ line: t.line, message: `END ${NAMES[t.v]} ohne passenden Anfang.` });
        else if (top.kind !== t.v) { errors.push({ line: top.line, message: MISSING[top.kind] }); }
        if (!needSemicolon(i, t.v === 'loop')) errors.push({ line: t.line, message: `Strichpunkt fehlt nach END ${NAMES[t.v]}.` });
      } else if (t.v === 'end' && !(next && next.type === 'keyword' && ['if', 'loop', 'case'].includes(next.v))) {
        let top = stack.pop();
        if (!top) { errors.push({ line: t.line, message: 'END ohne passenden Anfang.' }); continue; }
        if (top.kind === 'case' && !top.stmt) continue; // CASE … END is an expression
        if (top.kind === 'case') { errors.push({ line: t.line, message: 'Eine CASE-Anweisung endet mit END CASE; (nur ein CASE-Ausdruck endet mit END).' }); continue; }
        // a plain END closes the enclosing BEGIN: everything opened inside it was never closed
        while (top && top.kind !== 'begin') { errors.push({ line: top.line, message: MISSING[top.kind] }); top = stack.pop(); }
        if (!needSemicolon(i, true)) errors.push({ line: t.line, message: 'Strichpunkt fehlt nach END.' });
      }
    }
    stack.forEach((s) => errors.push({ line: s.line, message: MISSING[s.kind] }));
    errors.push(...semicolonErrors(toks));
    return errors.sort((a, b) => a.line - b.line);
  }

  /**
   * Missing ";" between statements. Tracks whether we are in a declaration section or an
   * executable section and reports a statement that starts right after a token that cannot
   * end a statement without ";" (identifier, number, string, ")" …). Reported at the line of
   * the previous token, where the ";" belongs.
   */
  const SEPARATORS = new Set([';', 'then', 'else', 'loop', 'begin', 'declare', 'exception', '>>', 'is', 'as']);
  const ENDS_EXPR = (t) => t && (t.type === 'ident' || t.type === 'number' || t.type === 'string' || t.type === 'type' || t.text === ')' || /^%(row)?type$/i.test(t.text) || (t.type === 'keyword' && ['null', 'true', 'false'].includes(t.v)));
  const STMT_KEYWORDS = new Set(['if', 'for', 'while', 'return', 'exit', 'continue', 'raise', 'goto', 'commit', 'rollback', 'update', 'insert', 'delete']);

  function semicolonErrors(toks) {
    const errs = [];
    const seen = new Set();
    const report = (prev) => { if (!seen.has(prev.line)) { seen.add(prev.line); errs.push({ line: prev.line, message: 'Strichpunkt fehlt am Ende dieser Anweisung.' }); } };
    let mode = 'none'; // none | header | decl | exec
    const caseStack = []; // true = CASE expression (closed by plain END), false = CASE statement
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i], prev = toks[i - 1], next = toks[i + 1];
      if (t.type === 'keyword') {
        if (t.v === 'create' || t.v === 'procedure' || t.v === 'function') { if (mode !== 'decl' || t.v === 'create') mode = 'header'; }
        else if ((t.v === 'is' || t.v === 'as') && mode === 'header') { mode = 'decl'; continue; }
        else if (t.v === 'declare') { mode = 'decl'; continue; }
        else if (t.v === 'begin') {
          if (mode === 'decl' && prev && ENDS_EXPR(prev) && !SEPARATORS.has(prev.v)) report(prev); // last declaration without ";"
          mode = 'exec';
          continue;
        }
      }
      if (t.text === '/' && (!next || next.line > t.line)) { mode = 'none'; continue; }
      if (t.type === 'keyword' && t.v === 'case' && !(prev && prev.v === 'end')) caseStack.push(!(prev && SEPARATORS.has(prev.v)));
      if (!prev) continue;

      // END of a block or of IF/LOOP/CASE statement needs ";" before it
      if (t.type === 'keyword' && t.v === 'end') {
        const closesCaseExpr = !(next && next.type === 'keyword' && ['if', 'loop', 'case'].includes(next.v)) && caseStack.length && caseStack.at(-1) === true;
        if (next && next.v === 'case') caseStack.pop();
        else if (closesCaseExpr) { caseStack.pop(); continue; }
        if (ENDS_EXPR(prev) && !SEPARATORS.has(prev.v)) report(prev);
        continue;
      }
      if (mode === 'exec') {
        // assignment target: ident [. ident]* :=   (look back over the dotted chain)
        if (t.type === 'ident' || t.type === 'builtin') {
          let j = i + 1;
          while (toks[j] && toks[j].text === '.' && toks[j + 1]) j += 2;
          const after = toks[j];
          const isAssign = after && after.text === ':=';
          const isCall = toks[i + 1] && (toks[i + 1].text === '(' || toks[i + 1].text === '.');
          // an assignment, or a call that starts on a new line, directly after the end of an expression
          if ((isAssign || (isCall && prev.line < t.line)) && ENDS_EXPR(prev) && !SEPARATORS.has(prev.v)) report(prev);
        } else if (t.type === 'keyword' && STMT_KEYWORDS.has(t.v)) {
          const isEndPart = prev.v === 'end';
          const forUpdate = t.v === 'for' && next && next.v === 'update';
          if (!isEndPart && !forUpdate && ENDS_EXPR(prev) && !SEPARATORS.has(prev.v)) report(prev);
        } else if (t.type === 'keyword' && t.v === 'select' && prev && (prev.type === 'number' || prev.type === 'string' || (prev.type === 'keyword' && prev.v === 'null'))) {
          report(prev);
        } else if (t.type === 'keyword' && t.v === 'null' && next && next.text === ';' && ENDS_EXPR(prev) && !SEPARATORS.has(prev.v) && prev.line < t.line) {
          report(prev);
        }
      } else if (mode === 'decl') {
        // a new declaration on a new line, but the previous line did not end with ";"
        if (t.type === 'ident' && prev.line < t.line && ENDS_EXPR(prev) && !SEPARATORS.has(prev.v)) report(prev);
      }
    }
    return errs;
  }

  /* ---------------- header of a procedure/function ---------------- */
  function parseHeader(toks) {
    const k = toks.findIndex((t) => t.type === 'keyword' && (t.v === 'procedure' || t.v === 'function'));
    if (k < 0 || !toks[k + 1]) return null;
    const h = { kind: toks[k].v, name: toks[k + 1].v, params: [], emptyParens: false, returns: null, bodyStart: k + 2 };
    let i = k + 2;
    if (toks[i] && toks[i].text === '(') {
      let depth = 0, cur = [];
      const groups = [];
      for (i = i + 1; i < toks.length; i++) {
        const t = toks[i];
        if (t.text === '(') depth++;
        if (t.text === ')') { if (depth === 0) break; depth--; }
        if (t.text === ',' && depth === 0) { groups.push(cur); cur = []; continue; }
        cur.push(t);
      }
      groups.push(cur);
      i++;
      if (groups.length === 1 && groups[0].length === 0) h.emptyParens = true;
      else h.params = groups.map(parseParam);
    }
    if (toks[i] && toks[i].v === 'return') { h.returns = toks[i + 1] ? toks[i + 1].v : null; i += 2; }
    while (toks[i] && toks[i].v !== 'is' && toks[i].v !== 'as') i++;
    h.bodyStart = i + 1;
    return h;
  }

  function parseParam(tokens) {
    const p = { name: tokens[0] ? tokens[0].v : '', mode: 'in', sized: false };
    let j = 1;
    if (tokens[j] && tokens[j].v === 'in' && tokens[j + 1] && tokens[j + 1].v === 'out') { p.mode = 'in out'; j += 2; }
    else if (tokens[j] && (tokens[j].v === 'in' || tokens[j].v === 'out')) { p.mode = tokens[j].v; j++; }
    const end = tokens.findIndex((t, x) => x >= j && (t.v === 'default' || t.text === ':='));
    const type = tokens.slice(j, end < 0 ? undefined : end);
    p.sized = type.some((t) => t.text === '(');
    p.type = type.map((t) => t.v).join('');
    return p;
  }

  const KIND_DE = { procedure: 'Prozedur', function: 'Funktion' };

  function signatureChecks(toks, sig) {
    const h = parseHeader(toks);
    const res = [];
    const want = sig.params || [];
    const label = want.length ? `Parameter: ${want.map((p) => `${p.name} ${(p.mode || 'in').toUpperCase()}`).join(', ')}` : 'Keine Parameter';
    if (!h || h.kind !== sig.kind || h.name !== sig.name.toLowerCase()) {
      const hint = !h ? `Kein Kopf gefunden. Beginne mit CREATE OR REPLACE ${sig.kind.toUpperCase()} ${sig.name}.`
        : h.kind !== sig.kind ? `Gefordert ist eine ${KIND_DE[sig.kind]} (${sig.kind.toUpperCase()}), nicht eine ${KIND_DE[h.kind]}.`
          : `Der Name muss ${sig.name} lauten (gefunden: ${h.name}).`;
      res.push({ id: 'sig-kind', ok: false, label: `${KIND_DE[sig.kind]} ${sig.name}`, hint });
      if (!h || h.kind !== sig.kind) return res;
    } else res.push({ id: 'sig-kind', ok: true, label: `${KIND_DE[sig.kind]} ${sig.name}` });

    res.push({ id: 'sig-parens', ok: !h.emptyParens, label: 'Keine leeren Klammern hinter dem Namen',
      hint: 'Ohne Parameter schreibt man keine leeren Klammern: CREATE PROCEDURE pr_x AS … (keine leeren Klammern).' });

    let paramHint = '';
    if (h.params.length !== want.length) paramHint = `Erwartet ${want.length} Parameter, gefunden ${h.params.length}.`;
    else {
      want.forEach((w, x) => {
        const got = h.params[x];
        if (!paramHint && got.name !== w.name.toLowerCase()) paramHint = `Parameter ${x + 1} soll ${w.name} heißen (gefunden: ${got.name}).`;
        else if (!paramHint && got.mode !== (w.mode || 'in')) paramHint = `${w.name} braucht den Modus ${(w.mode || 'in').toUpperCase()} (gefunden: ${got.mode.toUpperCase()}).`;
        else if (!paramHint && w.type && !got.type.startsWith(w.type.toLowerCase())) paramHint = `${w.name} soll vom Typ ${w.type} sein.`;
      });
    }
    res.push({ id: 'sig-params', ok: !paramHint, label, hint: paramHint || undefined });

    const sized = h.params.filter((p) => p.sized).map((p) => p.name);
    res.push({ id: 'sig-nosize', ok: sized.length === 0, label: 'Parametertypen ohne Größenangabe',
      hint: sized.length ? `Parametertypen stehen ohne Größenangabe: ${sized.join(', ')} → VARCHAR2 statt VARCHAR2(30), oder %TYPE.` : undefined });

    if (sig.kind === 'function') {
      const okRet = !!h.returns && (!sig.returns || h.returns === sig.returns.toLowerCase());
      res.push({ id: 'sig-returns', ok: okRet, label: `Kopf mit RETURN ${(sig.returns || 'Typ').toUpperCase()}`,
        hint: okRet ? undefined : `Im Kopf fehlt RETURN ${(sig.returns || '<Typ>').toUpperCase()} vor IS/AS.` });
      const hasReturn = toks.slice(h.bodyStart).some((t) => t.v === 'return');
      res.push({ id: 'sig-return-stmt', ok: hasReturn, label: 'RETURN-Anweisung im Rumpf',
        hint: hasReturn ? undefined : 'Eine Funktion muss ihren Wert mit RETURN ausdruck; zurückgeben.' });
    }
    return res;
  }

  /* ---------------- naming convention ---------------- */
  function namingCheck(toks) {
    const bad = [];
    const h = parseHeader(toks);
    if (h) h.params.forEach((p) => { if (p.name && !p.name.startsWith('p_')) bad.push(`${p.name} → p_${p.name}`); });
    const starts = [];
    toks.forEach((t, i) => { if (t.type === 'keyword' && t.v === 'declare') starts.push(i + 1); });
    if (h) starts.push(h.bodyStart);
    for (const s of starts) {
      let decl = [];
      for (let i = s; i < toks.length && toks[i].v !== 'begin'; i++) {
        if (toks[i].text !== ';') { decl.push(toks[i]); continue; }
        checkDecl(decl, bad);
        decl = [];
      }
    }
    return { id: 'naming', ok: bad.length === 0, label: 'Namenskonvention: v_ Variablen, k_ Konstanten, c_ Cursor, p_ Parameter',
      hint: bad.length ? `Umbenennen: ${bad.join(', ')}` : undefined };
  }

  function checkDecl(d, bad) {
    if (!d.length) return;
    const first = d[0].v;
    if (['pragma', 'type', 'subtype', 'procedure', 'function'].includes(first)) return;
    if (first === 'cursor') { if (d[1] && !d[1].v.startsWith('c_')) bad.push(`${d[1].v} → c_${d[1].v}`); return; }
    if (d[1] && d[1].v === 'exception') return;
    if (d[1] && d[1].v === 'constant') { if (!first.startsWith('k_')) bad.push(`${first} → k_${first}`); return; }
    if (!/^[vg]_/.test(first)) bad.push(`${first} → v_${first}`);
  }

  /**
   * @param {string} src student code
   * @param {object} rules see README / plan task 3
   * @returns {{id: string, ok: boolean, label: string, hint?: string}[]}
   */
  function run(src, rules = {}) {
    const res = [];
    const errs = syntax(src);
    res.push({ id: 'syntax', ok: errs.length === 0, label: 'Syntax grob in Ordnung',
      hint: errs.length ? errs.slice(0, 3).map((e) => `Zeile ${e.line}: ${e.message}`).join(' ') : undefined });
    const toks = significant(src);
    if (rules.signature) res.push(...signatureChecks(toks, rules.signature));
    const norm = normalize(src);
    (rules.requires || []).forEach((r, i) => {
      const ok = new RegExp(r.pattern, 'i').test(norm);
      res.push({ id: `req-${i}`, ok, label: r.label, hint: ok ? undefined : r.hint });
    });
    (rules.forbids || []).forEach((r, i) => {
      const ok = !new RegExp(r.pattern, 'i').test(norm);
      res.push({ id: `forb-${i}`, ok, label: r.label, hint: ok ? undefined : r.hint });
    });
    if (rules.naming) res.push(namingCheck(toks));
    return res;
  }

  return { normalize, syntax, run };
})();

if (typeof module !== 'undefined') module.exports = { PlsqlCheck };

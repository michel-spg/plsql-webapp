/**
 * Small PL/SQL tokenizer and highlighter. Lossless: joining all token texts gives the source back.
 * Token types: keyword, type, builtin, string, number, comment, operator, ident, punct, ws
 */
const PlsqlHighlighter = (() => {
  const KEYWORDS = new Set(`declare begin end exception when then else elsif if case loop for while exit continue in out
    reverse return is as create or replace procedure function select into from where and not null update set insert
    values delete constant default goto exec execute commit rollback others raise like between order by group having
    join on distinct true false all any exists drop`.split(/\s+/));
  const TYPES = new Set('number integer varchar2 varchar char date boolean decimal nvarchar2 pls_integer binary_integer float timestamp'.split(' '));
  const BUILTINS = new Set(`dbms_output put_line put new_line enable to_char to_date to_number trunc round mod lpad rpad sqrt
    upper lower length substr instr nvl coalesce sysdate months_between count sum avg min max abs floor ceil
    no_data_found too_many_rows zero_divide sqlcode sqlerrm raise_application_error`.split(/\s+/));
  const OPERATORS = [':=', '||', '..', '=>', '<<', '>>', '<=', '>=', '<>', '!=', '**', '=', '<', '>', '+', '-', '*', '/'];

  /** @param {string} src @returns {{type: string, text: string}[]} */
  function tokenize(src) {
    const out = [];
    let i = 0;
    const push = (type, text) => { out.push({ type, text }); i += text.length; };
    while (i < src.length) {
      const c = src[i];
      const rest = src.slice(i);
      let m;
      if ((m = /^\s+/.exec(rest))) { push('ws', m[0]); continue; }
      if (rest.startsWith('--')) { const end = src.indexOf('\n', i); push('comment', end < 0 ? rest : src.slice(i, end)); continue; }
      if (rest.startsWith('/*')) { const end = src.indexOf('*/', i + 2); push('comment', end < 0 ? rest : src.slice(i, end + 2)); continue; }
      if (c === "'") {
        let j = i + 1;
        while (j < src.length) {
          if (src[j] === "'" && src[j + 1] === "'") { j += 2; continue; }
          if (src[j] === "'") { j++; break; }
          j++;
        }
        push('string', src.slice(i, Math.min(j, src.length)));
        continue;
      }
      if ((m = /^%(type|rowtype)\b/i.exec(rest))) { push('operator', m[0]); continue; }
      if ((m = /^\d+(\.\d+)?/.exec(rest))) { push('number', m[0]); continue; }
      if ((m = /^[A-Za-z_][A-Za-z0-9_$#]*/.exec(rest))) {
        const w = m[0].toLowerCase();
        push(KEYWORDS.has(w) ? 'keyword' : TYPES.has(w) ? 'type' : BUILTINS.has(w) ? 'builtin' : 'ident', m[0]);
        continue;
      }
      if (c === '"') { const end = src.indexOf('"', i + 1); push('ident', end < 0 ? rest : src.slice(i, end + 1)); continue; }
      const op = OPERATORS.find((o) => rest.startsWith(o));
      if (op) { push('operator', op); continue; }
      push('punct', c);
    }
    return out;
  }

  const esc = (t) => t.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

  /** @param {string} src @returns {string} HTML with <span class="tok-TYPE"> */
  function toHtml(src) {
    return tokenize(src).map((t) => (t.type === 'ws' || t.type === 'punct' || t.type === 'ident'
      ? esc(t.text)
      : `<span class="tok-${t.type}">${esc(t.text)}</span>`)).join('');
  }

  return { tokenize, toHtml };
})();

if (typeof module !== 'undefined') module.exports = { PlsqlHighlighter };

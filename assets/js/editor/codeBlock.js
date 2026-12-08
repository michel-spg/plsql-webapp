/**
 * Read-only code blocks with PL/SQL highlighting and optional line numbers / marked lines.
 * Needs PlsqlHighlighter.
 */
const CodeBlock = (() => {
  const HL = typeof PlsqlHighlighter !== 'undefined' ? PlsqlHighlighter : require('./plsqlHighlighter.js').PlsqlHighlighter;
  /** Splits highlighted HTML into lines without breaking spans (re-opens them per line). */
  function highlightedLines(code) {
    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const plain = new Set(['ws', 'punct', 'ident']);
    const lines = [''];
    for (const t of HL.tokenize(code)) {
      t.text.split('\n').forEach((part, i) => {
        if (i > 0) lines.push('');
        if (part) lines[lines.length - 1] += plain.has(t.type) ? esc(part) : `<span class="tok-${t.type}">${esc(part)}</span>`;
      });
    }
    return lines;
  }

  /**
   * @param {string} code
   * @param {{numbers?: boolean, mark?: number[], label?: string}} [opts] mark: 1-based lines
   * @returns {string} HTML
   */
  function html(code, opts = {}) {
    const mark = new Set(opts.mark || []);
    const rows = highlightedLines(code).map((l, i) =>
      `<span class="cl${mark.has(i + 1) ? ' mark' : ''}"${opts.numbers ? ` data-n="${i + 1}"` : ''}>${l || ' '}</span>`).join('');
    return `<pre class="code${opts.numbers ? ' numbered' : ''}"${opts.label ? ` aria-label="${opts.label}"` : ''}><code>${rows}</code></pre>`;
  }

  /** Highlights every <pre><code class="plsql"> on the page in place. */
  function highlightAll(root = document) {
    root.querySelectorAll('pre > code.plsql').forEach((el) => {
      const pre = el.parentElement;
      const wrap = document.createElement('div');
      wrap.innerHTML = html(el.textContent.replace(/^\n/, '').replace(/\s+$/, ''), { numbers: pre.hasAttribute('data-numbers') });
      pre.replaceWith(wrap.firstElementChild);
    });
  }

  return { html, highlightedLines, highlightAll };
})();

if (typeof module !== 'undefined') module.exports = { CodeBlock };

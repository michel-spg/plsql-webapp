/**
 * Lightweight code editor: a native <textarea> with a highlighted <pre> overlay behind it
 * (same font metrics, synced scroll) and a line-number gutter. Drafts are kept in
 * localStorage under "plsql-lab:code" -> {[exerciseId]: text}.
 * Tab inserts 4 spaces; Esc followed by Tab leaves the editor (no keyboard trap).
 */
class CodeEditor {
  static KEY = 'plsql-lab:code';

  /**
   * @param {HTMLElement} host empty container
   * @param {{id: string, initial?: string, label: string, storage?: Storage|null}} opts
   */
  constructor(host, opts) {
    this.id = opts.id;
    this.storage = opts.storage ?? null;
    this.initial = opts.initial || '';
    const hintId = `${opts.id}-edhint`;
    host.classList.add('editor');
    host.innerHTML = `
      <div class="editor-gutter" aria-hidden="true"></div>
      <div class="editor-area">
        <pre class="editor-hl" aria-hidden="true"><code></code></pre>
        <textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"
          aria-label="${opts.label}" aria-describedby="${hintId}"></textarea>
      </div>
      <p class="editor-hint" id="${hintId}">Tab rückt ein · Esc, dann Tab verlässt den Editor</p>`;
    this.ta = host.querySelector('textarea');
    this.hl = host.querySelector('.editor-hl code');
    this.hlPre = host.querySelector('.editor-hl');
    this.gutter = host.querySelector('.editor-gutter');
    this.escaped = false;
    this.ta.value = this.#loadDraft() ?? this.initial;
    this.ta.addEventListener('input', () => { this.#render(); this.#saveDraft(); });
    this.ta.addEventListener('scroll', () => this.#syncScroll());
    this.ta.addEventListener('keydown', (e) => this.#keydown(e));
    this.#render();
  }

  get value() { return this.ta.value; }
  set value(v) { this.ta.value = v; this.#render(); this.#saveDraft(); }

  reset() { this.value = this.initial; this.#clearDraft(); }

  #keydown(e) {
    if (e.key === 'Escape') { this.escaped = true; return; }
    if (e.key === 'Tab' && !this.escaped && !e.shiftKey) {
      e.preventDefault();
      const { selectionStart: s, selectionEnd: end } = this.ta;
      this.ta.setRangeText('    ', s, end, 'end');
      this.ta.dispatchEvent(new Event('input'));
      return;
    }
    if (e.key !== 'Shift') this.escaped = false;
  }

  #render() {
    const v = this.ta.value;
    this.hl.innerHTML = PlsqlHighlighter.toHtml(v) + '\n';
    const n = v.split('\n').length;
    this.gutter.innerHTML = Array.from({ length: n }, (_, i) => `<span>${i + 1}</span>`).join('');
    this.#syncScroll();
  }

  #syncScroll() {
    this.hlPre.scrollTop = this.ta.scrollTop;
    this.hlPre.scrollLeft = this.ta.scrollLeft;
    this.gutter.scrollTop = this.ta.scrollTop;
  }

  #all() { try { return JSON.parse(this.storage?.getItem(CodeEditor.KEY) || '{}') || {}; } catch { return {}; } }
  #loadDraft() { const d = this.#all()[this.id]; return typeof d === 'string' ? d : null; }
  #saveDraft() { try { const all = this.#all(); all[this.id] = this.ta.value; this.storage?.setItem(CodeEditor.KEY, JSON.stringify(all)); } catch { /* not persisted */ } }
  #clearDraft() { try { const all = this.#all(); delete all[this.id]; this.storage?.setItem(CodeEditor.KEY, JSON.stringify(all)); } catch { /* ignore */ } }
}

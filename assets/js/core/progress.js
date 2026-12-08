/**
 * Learning progress per chapter, stored in localStorage under "plsql-lab:progress".
 * Every storage access is guarded: blocked or broken storage falls back to memory only.
 * Shape: { [chapterId]: { done: string[], solutionShown: string[] } }
 */
class Progress {
  static KEY = 'plsql-lab:progress';

  /** @param {Storage|null} storage localStorage-like object or null */
  constructor(storage) {
    this.storage = storage;
    this.data = this.#load();
  }

  /** @returns {{done: string[], solutionShown: string[]}} */
  get(chapterId) {
    const entry = this.data[chapterId] || {};
    return { done: [...(entry.done || [])], solutionShown: [...(entry.solutionShown || [])] };
  }

  markDone(chapterId, itemId) { this.#add(chapterId, 'done', itemId); }

  markSolutionShown(chapterId, itemId) { this.#add(chapterId, 'solutionShown', itemId); }

  count(chapterId) { return this.get(chapterId).done.length; }

  reset() {
    this.data = {};
    try { this.storage?.removeItem(Progress.KEY); } catch { /* storage blocked */ }
  }

  #add(chapterId, list, itemId) {
    const entry = this.data[chapterId] || (this.data[chapterId] = { done: [], solutionShown: [] });
    entry[list] = entry[list] || [];
    if (entry[list].includes(itemId)) return;
    entry[list].push(itemId);
    try { this.storage?.setItem(Progress.KEY, JSON.stringify(this.data)); } catch { /* storage blocked */ }
  }

  #load() {
    try {
      const parsed = JSON.parse(this.storage?.getItem(Progress.KEY) || '{}');
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }
}

if (typeof module !== 'undefined') module.exports = { Progress };

(function (root) {
  const MAX = 200;
  const FILTERS = { all: () => true, active: (t) => !t.done, completed: (t) => t.done };

  function clean(text) {
    if (typeof text !== 'string') throw new Error('Text must be a string');
    const s = text.trim();
    if (!s) throw new Error('Text is empty');
    if (s.length > MAX) throw new Error('Text is longer than ' + MAX + ' characters');
    return s;
  }
  function nextId(list) {
    const n = list.reduce((m, t) => Math.max(m, parseInt(String(t.id).slice(1), 10) || 0), 0);
    return 't' + (n + 1);
  }
  const add = (list, text) => list.concat([{ id: nextId(list), text: clean(text), done: false }]);
  const toggle = (list, id) => list.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
  const remove = (list, id) => list.filter((t) => t.id !== id);
  const edit = (list, id, text) => {
    const s = clean(text);
    return list.map((t) => (t.id === id ? { ...t, text: s } : t));
  };
  function filter(list, name) {
    if (!Object.prototype.hasOwnProperty.call(FILTERS, name)) throw new Error('Unknown filter: ' + name);
    return list.filter(FILTERS[name]);
  }
  const clearCompleted = (list) => list.filter((t) => !t.done);
  const remaining = (list) => list.filter((t) => !t.done).length;
  const serialize = (list) => JSON.stringify(list);
  function valid(t) {
    return t && typeof t === 'object' && typeof t.id === 'string' && typeof t.done === 'boolean' &&
      typeof t.text === 'string' && t.text.trim() !== '' && t.text.length <= MAX;
  }
  function parse(str) {
    try {
      const data = JSON.parse(str);
      return Array.isArray(data) ? data.filter(valid).map((t) => ({ id: t.id, text: t.text, done: t.done })) : [];
    } catch (e) {
      return [];
    }
  }

  const api = { add, toggle, remove, edit, filter, clearCompleted, remaining, serialize, parse };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Todo = api;
})(typeof window !== 'undefined' ? window : globalThis);

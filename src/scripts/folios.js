const subjectReader = (() => {
  const get = id => document.getElementById(id);
  const positions = new Map(SUBJECTS.map((subject, index) => [subject.id, index]));
  // Keep the original key so existing readers retain their bookmarks.
  const storageKey = 'math-atlas-codex-folios-v1';
  const bookmarks = new Set();
  let selected = null, turnTimer = null;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(saved)) {
      saved.filter(id => positions.has(id)).forEach(id => bookmarks.add(id));
    }
  } catch {}

  function showBookmark() {
    const button = get('bookmark-toggle');
    const saved = bookmarks.has(selected.id);
    button.setAttribute('aria-pressed', String(saved));
    button.setAttribute('aria-label', 'Bookmark ' + selected.title);
    button.title = saved ? 'Remove bookmark' : 'Bookmark this subject';
    document.querySelectorAll('#tree-host [data-subject]').forEach(node => {
      node.classList.toggle('at-bookmarked', bookmarks.has(node.dataset.subject));
    });
  }

  function showBookmarks() {
    const list = get('bookmarked-subjects');
    list.replaceChildren();
    if (!bookmarks.size) {
      const empty = document.createElement('p');
      empty.textContent = 'Use the bookmark button on a subject to save it here.';
      list.append(empty);
    }
    for (const subject of SUBJECTS) {
      if (!bookmarks.has(subject.id)) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'drow';
      button.dataset.open = subject.id;
      const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      icon.setAttribute('class', 'mini-glyph');
      icon.setAttribute('viewBox', '0 0 32 32');
      icon.setAttribute('aria-hidden', 'true');
      icon.style.color = BRANCH_COLORS[subject.branch];
      icon.innerHTML = subjectGlyph(subject.id);
      const title = document.createElement('strong');
      title.textContent = subject.title;
      button.append(icon, title);
      list.append(button);
    }
    get('bookmarks-dialog').showModal();
  }

  get('bookmarks-open').addEventListener('click', showBookmarks);
  get('bookmark-toggle').addEventListener('click', () => {
    if (!selected) return;
    const add = !bookmarks.has(selected.id);
    if (add) bookmarks.add(selected.id);
    else bookmarks.delete(selected.id);
    const storageMessage = get('bookmark-storage-message');
    try {
      localStorage.setItem(storageKey, JSON.stringify([...bookmarks]));
      storageMessage.hidden = true;
    } catch {
      storageMessage.hidden = false;
    }
    showBookmark();
    get('announcement').textContent = selected.title + (add ? ' bookmarked.' : ' removed from bookmarks.')
      + (storageMessage.hidden ? '' : ' Saved for this session only.');
  });

  function setNeighbour(button, target, label) {
    button.hidden = !target;
    if (!target) {
      delete button.dataset.inspect;
      return;
    }
    button.dataset.inspect = target.id;
    button.querySelector('span').textContent = target.title;
    button.setAttribute('aria-label', label + ', ' + target.title);
    button.title = label;
  }

  function inspect(subject, changed) {
    const previous = selected;
    selected = subject;
    const index = positions.get(subject.id);
    setNeighbour(get('subject-prev'), SUBJECTS[index - 1], 'Previous subject');
    setNeighbour(get('subject-next'), SUBJECTS[index + 1], 'Next subject');
    showBookmark();
    if (!previous || !changed || document.documentElement.classList.contains('motion-off')) return;
    const page = get('subject-scroll');
    clearTimeout(turnTimer);
    page.classList.remove('page-turning');
    void page.offsetWidth;
    page.classList.add('page-turning');
    turnTimer = setTimeout(() => page.classList.remove('page-turning'), 600);
  }

  return {inspect};
})();

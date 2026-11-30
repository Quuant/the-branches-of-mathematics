// Follow the tree's engraved lines, including any intermediate tracks between stages.
(() => {
  const tree = document.getElementById('tree-host');
  const wiring = tree.querySelector('.at-wiring');
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const subjectIds = new Set(Array.from(tree.querySelectorAll('[data-subject]'), node => node.dataset.subject));
  const inputs = new Map();
  for (const edge of wiring.querySelectorAll('.at-edge')) {
    const destination = edge.dataset.to;
    if (!inputs.has(destination)) inputs.set(destination, []);
    inputs.get(destination).push(edge);
  }

  function routeTo(edge) {
    const edges = [edge];
    while (!subjectIds.has(edges[0].dataset.from)) {
      // Intermediate tracks have exactly one incoming edge, even where they later branch.
      edges.unshift(inputs.get(edges[0].dataset.from)[0]);
    }
    const pieces = edges.flatMap(part => Array.from(part.querySelectorAll('.at-path'), path => path.getAttribute('d')));
    // Continue the same stroke across joins so its moving dash never starts over.
    return pieces.map((piece, index) => index ? piece.replace(/^M/, 'L') : piece).join(' ');
  }

  let active;
  function clearTrace() {
    if (!active) return;
    for (const animation of active.getAnimations({subtree:true})) animation.cancel();
    active.remove();
    active = null;
  }

  function trace(id) {
    const finalEdges = inputs.get(id);
    if (!finalEdges || !wiring.animate) return;
    const group = document.createElementNS(wiring.namespaceURI, 'g');
    group.setAttribute('class', 'night-selection-trace');
    group.setAttribute('fill', 'none');
    group.setAttribute('stroke', 'var(--selection-glint, #ead29a)');
    group.setAttribute('stroke-width', '2');
    group.setAttribute('stroke-linecap', 'round');
    group.style.pointerEvents = 'none';
    wiring.append(group);
    active = group;
    const duration = 1280;
    for (const edge of finalEdges) {
      const path = document.createElementNS(wiring.namespaceURI, 'path');
      path.setAttribute('d', routeTo(edge));
      group.append(path);
      const length = path.getTotalLength();
      const glint = Math.min(20, length * 0.1);
      path.setAttribute('stroke-dasharray', glint + ' ' + (length + 2 * glint));
      path.animate([
        {strokeDashoffset: glint + 'px'},
        {strokeDashoffset: -length + 'px'}
      ], {duration, easing:'cubic-bezier(.29,.12,.5,.92)', fill:'both'});
    }
    const fade = group.animate([
      {opacity:0}, {opacity:.85, offset:.16}, {opacity:.85, offset:.82}, {opacity:0}
    ], {duration, fill:'both'});
    fade.onfinish = () => { if (group === active) clearTrace(); };
  }

  const selection = () => tree.querySelector('.at-selected').dataset.subject;
  let selected = selection();
  function update() {
    const next = selection();
    const changed = next !== selected;
    selected = next;
    const paused = root.classList.contains('motion-off') || reduced.matches || document.hidden;
    if (paused || changed) clearTrace();
    if (changed && !paused) trace(next);
  }
  // Every entry point renders the same subject panel and tree before the observer runs.
  const observer = new MutationObserver(update);
  observer.observe(document.getElementById('subject-title'), {childList:true});
  observer.observe(root, {attributes:true, attributeFilter:['class']});
  reduced.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
  addEventListener('pagehide', clearTrace);
})();

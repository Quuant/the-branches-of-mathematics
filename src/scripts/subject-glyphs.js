// Each plate fits a 32-unit square. The enclosing medallion supplies the ink colour.
const mathAtlasGlyphs = (() => {
  const path = (d, extra = '') => '<path d="' + d + '" ' + extra + '/>';
  const dot = (x, y, radius = 1.65) => '<circle cx="' + x + '" cy="' + y + '" r="' + radius + '" fill="currentColor" stroke="none"/>';
  const ring = (x, y, radius) => '<circle cx="' + x + '" cy="' + y + '" r="' + radius + '"/>';
  const fine = d => path(d, 'stroke-width="1" opacity=".66"');
  const dotted = d => path(d, 'stroke-width="1.15" stroke-dasharray="1 2.4" opacity=".8"');
  const wash = d => path(d, 'fill="currentColor" fill-opacity=".12"');
  const dots = (...points) => points.map(([x,y,r]) => dot(x,y,r)).join('');

  return {
    counting: dots([6,8],[13,8],[20,8],[27,8],[6,16],[13,16],[20,16],[27,16],[6,24],[13,24],[20,24],[27,24]),
    measurement: wash('M5 6h22v13H5Z') + path('M5 23v4h22v-4') + fine('M10.5 24v3m5.5-5v5m5.5-3v3'),
    // The same whole divided into halves and quarters.
    ratios: path('M4 6h24v7H4ZM4 19h24v7H4Z') + fine('M16 6v7m-6 6v7m6-7v7m6-7v7') +
      path('M4 6h12v7H4ZM4 19h12v7H4Z', 'fill="currentColor" fill-opacity=".4"'),
    equations: path('M6 9h20M16 6v21m-5 0h10') + fine('M7 9 3 19h8L7 9Zm18 0-4 10h8L25 9Z') +
      wash('M3 19h8a4.2 4.2 0 0 1-8 0Zm18 0h8a4.2 4.2 0 0 1-8 0Z') + dot(16,9,1.8),
    functions: fine('M3 16h26M5 27V5') + path('M5 16c3-12 8.5-12 11 0s8.5 12 11 0'),
    'data-chance': fine('M3 26h26') + wash('M5 25V15h4v10Zm9 0V6h4v19Zm9 0V11h4v14Z'),
    // Two inference rules, with the last claim closed by a QED square.
    proofs: path('M4 13h12m-9 4h6m2-4h11m-9 4h7M8 21h16m-11 4h6') +
      path('M6 9l2-4 2 4m1-3 2 2 2-2m4 3 2-4 2 4M23 23h4v4h-4z'),
    // An area under a curve and its bounding ordinates.
    calculus: fine('M3 25.5h26M6 28V4') + wash('M9 23c4-1 6-7 9-11 2.6-3.6 5-4.1 7-4v17H9Z') +
      fine('M12 22v3m4-8v8m4-14v14') + path('M4 23.8C14 26 15 7 28 8'),
    // A basis and the parallelogram spanned by its two vectors.
    linear: wash('M6 24 11 8 26 5 21 21Z') +
      path('M6 24 11 8m-3 2.3L11 8l1.2 3.8M6 24l15-3m-3.6-1.6L21 21l-2.6 2.8') + dot(6,24),
    // An additive walk on a seven-position residue clock.
    number: ring(16,16,11.3) + fine('M16 4.7 27 18.5 11 26.1 7.2 9 24.8 9 21 26.1 5 18.5Z') +
      dots([16,4.7],[24.8,9],[27,18.5],[21,26.1],[11,26.1],[5,18.5],[7.2,9]),
    // Pascal's triangle grows by passing a contribution to each adjacent entry.
    discrete: fine('M16 5 4 26m12-21 12 21M12 12l8 14m0-14-8 14M8 19l4 7m12-7-4 7') +
      dots([16,5,1.8],[12,12,1.5],[20,12,1.5],[8,19,1.5],[16,19,1.8],[24,19,1.5],[4,26,1.4],[12,26,2],[20,26,2],[28,26,1.4]),
    // A rotational symmetry carries the marked vertex to its next position.
    algebra: wash('M16 7 26.5 24H5.5Z') + dot(16,7,2.2) +
      path('M21 5a13 13 0 0 1 7.1 12.4m-2.5-2.8 2.5 3 1.8-3.5') + fine('M16 11v9m-3 3h6'),
    // A sequence eventually enters the prescribed strip about its limit.
    real: wash('M3 12.3h26v6.2H3Z') + dotted('M3 15.4h26') +
      dots([5,4.5,1.5],[9,25.5,1.5],[13,9,1.5],[17,20.5,1.5],[20.7,13,1.5],[24.1,17,1.5],[27.5,14.7,1.5]),
    // A gradient cuts across nested level sets.
    multi: '<g transform="rotate(-23 14 18)"><ellipse cx="14" cy="18" rx="11.5" ry="7"/><ellipse cx="14" cy="18" rx="7.5" ry="4.3"/><ellipse cx="14" cy="18" rx="3.1" ry="1.6"/></g>' +
      path('M15 16 23.1 4.2m-5.3 1.3 5.3-1.3.2 5') + dot(15,16,1.25),
    graphs: path('M5 10 16 5 26.4 12 23 25 12 27 5 10 18 16 26.4 12M16 5l2 11-6 11m6-11 5 9') +
      dots([5,10,2],[16,5,2],[26.4,12,2],[23,25,2],[12,27,2],[18,16,2]),
    // The seven points and seven lines of the projective plane over F2.
    rings: path('M16 4 3.4 25.8h25.2ZM16 4v21.8M3.4 25.8l18.9-10.9m6.3 10.9L9.7 14.9') + ring(16,18.5,7.3) +
      dots([16,4,1.45],[3.4,25.8,1.45],[28.6,25.8,1.45],[16,25.8,1.45],[22.3,14.9,1.45],[9.7,14.9,1.45],[16,18.5,1.45]),
    // A loop and one open neighbourhood of a point on it.
    topology: path('M3.6 20.1C1.5 13.5 8.6 4.4 16.4 5c6 .5 11.6 6.8 11.2 13.6-.4 7.4-6.3 9.5-10.3 6.3-5.8-4.7-11.2 2.9-13.7-4.8Z') +
      dotted('M20.5 4c7.5-1.1 10.8 7.8 4.4 11.7-5.4 3.1-11.3-2.9-8.3-7.9 1-1.8 2.2-3.1 3.9-3.8Z') + dot(23,8.5,1.7),
    // The exponential sends a rectangular coordinate net to rays and circles.
    complex: fine('M3 25h26M6 28V4') + path('M6 18a7 7 0 0 1 7 7M6 12a13 13 0 0 1 13 13M6 5a20 20 0 0 1 20 20') +
      path('M6 25 22.4 9.2M6 25l9.1-19.4') + dot(6,25,1.5),
    // A lower simple function approximates a nonnegative function in layers.
    measure: fine('M3 26h26M5 27V4') + wash('M6 25v-5h5v-6h6v-5h6v-4h3v20Z') +
      fine('M6 20h20m-15-6h15m-9-5h9') + path('M6 22c5-2 6.4-8 10-10.1 4-2.7 6.2-7.2 11-8.7'),
    // A derivative is the best local linear approximation.
    several: fine('M4 26.5h25m-22 2V3') + path('M4.6 23.6c6.3 2.4 9.6-2.1 12.6-7.8 2-3.9 5-8.7 10.1-10.1') +
      path('M10.9 26.2 23.2 4.7') + dot(17.2,15.2,2),
    probability: fine('M3 25h26') + wash('M19.2 12.3C21.7 18.2 23.2 23.8 28.1 24.7h-8.9Z') +
      path('M3.6 24.7C11.3 24.6 10.6 6.1 16 6.1c5.4 0 4.7 18.5 12.4 18.6') + dotted('M16 8.1v16.8'),
    // The subgroup lattice of the Klein four group.
    galois: path('M16 4.2 4.4 15.7 16 27.7l11.6-12L16 4.2v23.5') +
      dots([16,4.2,1.95],[16,27.7,1.95],[4.4,15.7,1.7],[16,15.7,1.7],[27.6,15.7,1.7]),
    // A Gaussian integer ideal appears as a rotated sublattice.
    algnumber: fine('M5 8h23M5 16h23M5 24h23M8 5v23m8-23v23m8-23v23') +
      wash('M16 8l8 8-8 8-8-8Z') + dots([16,8],[24,16],[16,24],[8,16],[16,16,1]),
    // Based loops in a figure eight give two independent generators.
    algtop: path('M16 18C4 .8-1 21.7 7.2 24c4 1.1 6.5-3.4 8.8-6Zm0 0C27.3.6 35 21.2 25.5 24c-4.4 1.3-7.5-3.4-9.5-6Z') +
      path('m4.2 14 2.3-.9.4 2.6m18.7-3.9 2 .8-1.2 2.5') + dot(16,18,2),
    // A small patch of a curved surface with a tangent direction.
    differential: wash('M3.7 18.7C9 17 10.6 10.1 13 6.2c4.3 3.7 9 5.7 15.4 3.6-1.4 6.5-4.6 11.6-8.5 16.4-5.9-5.8-11.2-7.5-16.2-7.5Z') +
      fine('M8.2 13.5c5.7.3 10.1 6 16.8 3.6m-15.5 2.4c3.4-3.4 7.7-9.2 9.3-10.1') +
      path('M9.8 12.8 24 18.6m-2.1-3.4 2.3 3.5-4 .5') + dot(15.7,15.2,1.6),
    // An orthogonal projection onto a subspace, a Hilbert-space construction.
    functional: wash('M3 23.4 15.3 17l13.6 3.6-12.5 6.1Z') + path('M7.2 23 19.8 5.3m-3.8 1.5 3.9-1.6.1 4') +
      dotted('M19.8 5.3v16') + path('m19.8 18.4-2.8-.7v2.8') + dot(19.8,21.3,1.6),
    // A measurable event as a union of atoms in a finite probability space.
    random: path('M4 6.5h24v19H4Z') + wash('M4 6.5h8v10H4Zm8 10h8v9h-8Zm8-10h8v10h-8Z') +
      fine('M12 6.5v19m8-19v19M4 16.5h24') + dots([8,11.5,1.4],[16,21,1.4],[24,11.5,1.4]),
    // Multiplication by two ring elements gives a commuting square.
    commutative: path('M9 7h12m-2.8-2.1L21 7l-2.8 2.1M7 10v12m-2-2.8L7 22l2-2.8M25 10v12m-2-2.8 2 2.8 2-2.8M10 25h11m-2.8-2 2.8 2-2.8 2') +
      dots([7,7,1.7],[25,7,1.7],[7,25,1.7],[25,25,1.7]) + fine('M13.5 18.5 18 14m-1 4.3 2-2'),
    // A group element acts by the quarter-turn matrix on a plane.
    representation: fine('M4 24h24M9 28V4') + path('M9 24h15m-4-2.5 4 2.5-4 2.5M9 24V9m-2.5 4L9 9l2.5 4') +
      path('M23.2 20.7A14.6 14.6 0 0 0 12.5 9.8m2.5-1.6-2.8 1.6 2 2.5') + dot(9,24,1.7),
    // A truncated Fourier series near a square-wave jump.
    fourier: dotted('M3 23h7V8h12v15h7') +
      path('M3 22.8c1 .8 1.8-1 3-.1 1.9 1.5 2.5 5.2 4-6.7 1.3-11.3 2.6-10.4 4.2-8.8 1.5 1.4 2.1 1.2 3.6.1 1.6-1.5 3.1-2.4 4.2 8.7 1.5 11.6 3.1 8.8 4.1 7 1-1.2 2 0 2.9-.3'),
    // A nodal real cubic, with two distinct branches through one singular point.
    alggeom: fine('M2.8 16h26.4m-13.6 12V4') + path('M27.6 3.6C22 10 18.6 13 15.6 16 1.3 28.7 1.3 3.3 15.6 16c3 3 6.4 6 12 12.4') + dot(15.6,16,1.5),
    // An octant of a sphere bounded by three great-circle arcs.
    riemannian: ring(16,16,11.9) + wash('M16 6.25Q23.7 11.6 24.45 20.9q-8.45 4.2-16.9 0Q8.3 11.6 16 6.25Z') +
      dots([16,6.25,1.4],[24.45,20.9,1.4],[7.55,20.9,1.4]),
    // Positive, critical, and negative levels of a local Morse saddle.
    difftop: dotted('M4 4l24 24M4 28 28 4') +
      path('M7.4 4.8c5.8 7 11.4 7 17.2 0M7.4 27.2c5.8-7 11.4-7 17.2 0M4.8 7.4c7 5.8 7 11.4 0 17.2m22.4-17.2c-7 5.8-7 11.4 0 17.2') + dot(16,16,1.7),
    // A one-parameter subgroup on a circle and its tangent at the identity.
    liegroups: '<ellipse cx="14" cy="17" rx="9" ry="9"/>' + dotted('M5 17h18') + path('M23 27V4.5m-2.3 3 2.3-3.1 2.3 3.1M17.5 23.6a7.8 7.8 0 0 0 3.4-4.1m.4 2.6-.4-2.6-2.1 1.3') +
      dot(23,17,1.75),
    // A simplicial cycle enclosing a missing face.
    homology: path('M16 3.7 27.4 10v12L16 28.5 4.6 22V10Z') + wash('M16 10.8 21.3 20.7H10.7Z') +
      fine('M16 3.7v7.1L4.6 10l6.1 10.7-6.1 1.3m6.1-1.3 5.3 7.8 5.3-7.8 6.1 1.3m-6.1-1.3L27.4 10 16 10.8') + dots([16,10.8,1.3],[10.7,20.7,1.3],[21.3,20.7,1.3]),
    // A localised wave packet and the magnitude of its frequency spectrum.
    harmonic: fine('M3 10h26M3 26h26') + path('M3.3 10c1.8 0 2.1 3.9 4.1.3 1.4-2.5 1.7-6.6 3.6-.4 2.2 8.1 3 8.3 5-.9 2-9.2 2.8-6.1 4.5 1.1 1.4 5.7 2.5 3.3 3.8.2s1.9-.4 4.4-.3') +
      path('M3.3 26c2.4 0 3.3-.2 4.5-4.3 1-4 2-4 3.1 0 1.2 4.1 2 4.3 5.1 4.3s3.9-.1 5.1-4.3c1.2-4 2.2-4 3.2 0 1.2 4.1 2.4 4.3 4.4 4.3'),
    // Three possible trajectories of one discrete-time random walk.
    stochastic: fine('M4.5 27h24M5 28V4') + path('m5 17 4-4 4 4 4-4 4-4 4-4') +
      path('m9 13 4-4 4 4 4 4 4-4') + path('m5 17 4 4 4-4 4 4 4-4 4 4') + dot(5,17,1.65),
    // Prime-counting jumps against a smooth approximation.
    analyticnumber: fine('M3 26h26M5 27V5') + path('M5 25h2v-3h1.7v-2.8h3.3v-2.8h3.4v-2.8h6.5v-2.8h3.4V8h3') +
      dotted('M5.7 23.5q8.1-12 22.3-17.7'),
    // Two chain complexes joined by a chain map.
    homological: path('M7 9h6m-2-1.5L13 9l-2 1.5m8-1.5h6m-2-1.5L25 9l-2 1.5M7 23h6m-2-1.5 2 1.5-2 1.5m8-1.5h6m-2-1.5 2 1.5-2 1.5') +
      fine('M4.5 12v8m-1.5-2 1.5 2 1.5-2M16 12v8m-1.5-2 1.5 2 1.5-2m10-6v8m-1.5-2 1.5 2 1.5-2') +
      dots([4.5,9,1.4],[16,9,1.4],[27.5,9,1.4],[4.5,23,1.4],[16,23,1.4],[27.5,23,1.4]),
    // A closed one-form has a nonzero period around the puncture.
    derham: ring(16,16,2.1) + '<ellipse cx="16" cy="16" rx="10.9" ry="9.5" transform="rotate(-23 16 16)" stroke-dasharray="2.4 1.9"/>' +
      path('m6.2 17.4 1.6 5.3m-2.7-1.5 2.7 1.5 1.2-2.7M14.4 6.7l-4.9 2.1m1.1-2.8-1.3 2.9 2.9.9m14 4.5-2-4.2m2.9 1.1-2.9-1.3-.8 2.8m-4.9 12.7 4.2-2.4m-.5 2.6.6-2.7-2.8-.4'),
    // Equipotential curves of a harmonic function on a rectangular domain.
    elliptic: path('M4.3 5.3h23.4v21.4H4.3Z') + fine('M7.6 5.4c.5 5.6 2.5 8.2 6.1 10.7 4.4 3 9.1 5.1 13.9 5.5M12.5 5.4c1.1 4.7 3.4 7.7 6.1 9.1 3 1.7 5.6 2.9 9 3.2m-8.2-12.3c1.1 3.7 3.9 6.1 8.2 7.1') +
      path('M4.4 10.4c1.7 6.6 4.8 9.8 10.2 13.2 1.9 1.3 4 2.4 6.1 3') + dots([4.3,5.3,1.5],[27.7,5.3,1.5],[27.7,26.7,1.5],[4.3,26.7,1.5])
  };
})();

function subjectGlyph(id) {
  const drawing = mathAtlasGlyphs[id];
  if (!drawing) return '';
  return '<g fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">' + drawing + '</g>';
}

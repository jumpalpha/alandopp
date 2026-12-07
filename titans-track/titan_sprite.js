// Cartoon Titan athlete for the Thunder Ridge games. Original drawing (not the school logo).
// Loads after pet_sprite.js and replaces petSpriteSVG so every game character becomes a Titan.
// petSpriteSVG({color, mood_label, alive}) -> SVG string. "color" picks the singlet.
(function () {
  const JERSEY = {
    royal: ['#3a5bb5', '#2a3f8a'], black: ['#26262b', '#0d0d10'], silver: ['#c9ced6', '#8b9098'],
    gold: ['#e0a52a', '#9c6d10'], sky: ['#3a8dde', '#1d5a99'], violet: ['#7d55d6', '#4b2f99'],
    crimson: ['#3a5bb5', '#2a3f8a'], emerald: ['#3a5bb5', '#2a3f8a']
  };
  const INK = '#10131c', SKIN = '#e9b48a', SKIN_L = '#f6cfa8', SKIN_D = '#c48a5e', HAIR = '#e8e9ee',
    HELM = '#c9ced6', HELM_D = '#8b9098', CREST = '#3a5bb5', BOLT = '#ffd23f';
  let UID = 0;

  function eyes(mood) {
    const L = 80, R = 120, Y = 92;
    if (mood === 'ghost') return ['M' + (L - 8) + ' ' + (Y - 8) + 'l16 16M' + (L + 8) + ' ' + (Y - 8) + 'l-16 16', 'M' + (R - 8) + ' ' + (Y - 8) + 'l16 16M' + (R + 8) + ' ' + (Y - 8) + 'l-16 16']
      .map(d => '<path d="' + d + '" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>').join('');
    const big = mood === 'sugar' ? 1.18 : 1, lid = mood === 'tired';
    return [L, R].map(x =>
      '<ellipse cx="' + x + '" cy="' + Y + '" rx="' + 11 * big + '" ry="' + 13 * big + '" fill="#fff" stroke="' + INK + '" stroke-width="3"/>' +
      '<ellipse cx="' + (x + 2) + '" cy="' + (Y + 3) + '" rx="' + 6.5 * big + '" ry="' + 8 * big + '" fill="#3a5bb5"/>' +
      '<ellipse cx="' + (x + 2) + '" cy="' + (Y + 4) + '" rx="' + 3.5 * big + '" ry="' + 5 * big + '" fill="' + INK + '"/>' +
      '<circle cx="' + (x - 1) + '" cy="' + (Y - 2) + '" r="3" fill="#fff"/>' +
      (lid ? '<path d="M' + (x - 12) + ' ' + (Y - 4) + 'Q' + x + ' ' + (Y - 16) + ' ' + (x + 12) + ' ' + (Y - 4) + 'Z" fill="' + SKIN + '" stroke="' + INK + '" stroke-width="2.5"/>' : '') +
      '<path d="M' + (x - 12) + ' ' + (Y - 18) + 'q12 -7 24 0" fill="none" stroke="' + HAIR + '" stroke-width="5" stroke-linecap="round"/>'
    ).join('');
  }

  function mouth(mood) {
    if (mood === 'ghost') return '<path d="M90 124q10-6 20 0" fill="none" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>';
    if (mood === 'tired') return '<ellipse cx="100" cy="124" rx="7" ry="5" fill="#5a1f2b" stroke="' + INK + '" stroke-width="2.5"/>';
    return '<path d="M86 117q14 15 28 0" fill="#5a1f2b" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/><path d="M93 123q7 4 14 0" fill="#ff8fa0"/>';
  }

  function petSpriteSVG(pet, opts) {
    pet = pet || {};
    const u = ++UID, j = JERSEY[pet.color] || JERSEY.royal;
    const alive = pet.alive !== false, mood = alive ? (pet.mood_label || 'happy') : 'ghost';
    const ghost = mood === 'ghost';
    const defs = '<defs><radialGradient id="ts' + u + '" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="' + SKIN_L + '"/><stop offset=".6" stop-color="' + SKIN + '"/><stop offset="1" stop-color="' + SKIN_D + '"/></radialGradient>' +
      '<linearGradient id="tj' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + j[0] + '"/><stop offset="1" stop-color="' + j[1] + '"/></linearGradient>' +
      '<linearGradient id="th' + u + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1f3f7"/><stop offset=".55" stop-color="' + HELM + '"/><stop offset="1" stop-color="' + HELM_D + '"/></linearGradient></defs>';
    const skin = 'url(#ts' + u + ')', s = ' stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"';
    const legs = '<ellipse cx="82" cy="188" rx="13" ry="8" fill="#26262b"' + s + '/><ellipse cx="118" cy="188" rx="13" ry="8" fill="#26262b"' + s + '/>';
    const body = '<path d="M64 146q36-20 72 0l6 32q-42 14-84 0z" fill="url(#tj' + u + ')"' + s + '/>' +
      '<path d="M96 152l10 0-6 10 8 0-14 16 4-12-7 0z" fill="' + BOLT + '" stroke="' + INK + '" stroke-width="1.5"/>' +
      '<ellipse cx="57" cy="162" rx="10" ry="15" fill="' + skin + '"' + s + ' transform="rotate(20 57 162)"/><ellipse cx="143" cy="162" rx="10" ry="15" fill="' + skin + '"' + s + ' transform="rotate(-20 143 162)"/>';
    const beard = '<path d="M60 104q4 40 40 46q36-6 40-46q-10 14-22 12q-8 8-18 8q-10 0-18-8q-12 2-22-12z" fill="' + HAIR + '"' + s + '/>' +
      '<path d="M76 128q4 6 0 12M100 136q4 6 0 12M124 128q-4 6 0 12" fill="none" stroke="#b8bcc6" stroke-width="2.5" stroke-linecap="round"/>';
    const face = '<ellipse cx="100" cy="98" rx="46" ry="44" fill="' + skin + '"' + s + '/>' +
      '<ellipse cx="54" cy="100" rx="7" ry="10" fill="' + skin + '"' + s + '/><ellipse cx="146" cy="100" rx="7" ry="10" fill="' + skin + '"' + s + '/>';
    const helmet = '<path d="M50 84q0-48 50-50q50 2 50 50l-10 4q-4-26-40-30q-36 4-40 30z" fill="url(#th' + u + ')"' + s + '/>' +
      '<path d="M100 36v44" stroke="' + HELM_D + '" stroke-width="3"/>' +
      '<path d="M66 40q34-44 68 0q-34-18-68 0z" fill="' + CREST + '"' + s + '/>' +
      '<path d="M76 34q24-26 48 0" fill="none" stroke="#8aa3e6" stroke-width="3" stroke-linecap="round"/>';
    const nose = '<path d="M95 100q5 10 0 14q6 2 10 0" fill="none" stroke="' + SKIN_D + '" stroke-width="3" stroke-linecap="round"/>';
    const extra = (mood === 'tired' ? '<path d="M150 70q8 12 0 18q-8-6 0-18z" fill="#8fd3ff" stroke="' + INK + '" stroke-width="2"/>' : '') +
      (mood === 'happy' || mood === 'sugar' ? '<ellipse cx="68" cy="110" rx="7" ry="4" fill="#ff8fa0" opacity=".45"/><ellipse cx="132" cy="110" rx="7" ry="4" fill="#ff8fa0" opacity=".45"/>' : '');
    const vb = (opts && opts.tight) ? '16 4 194 194' : '0 0 200 200';
    return '<svg class="pet-sprite" viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cartoon Titan athlete"' + (ghost ? ' opacity=".55"' : '') + '>' +
      defs + legs + body + face + beard + eyes(mood) + nose + mouth(mood) + extra + helmet + '</svg>';
  }

  window.PET_COLORS = ['royal', 'black', 'silver'];
  window.petSpriteSVG = petSpriteSVG;
})();

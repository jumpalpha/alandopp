// Everything team-specific for Field Day lives here.
window.GM_TEAM = {
  key: 'tr_field_day_v2', best: 'tr_field_day_best', tag: 'Seven events under the lights.',
  led: ['GO TITANS', 'THUNDER RIDGE', 'RUN FAST', 'JUMP FAR', 'THROW FARTHER', 'RAISE THE BAR'],
  tint: 'blue', skinBase: [232, 168, 120], skins: ['#f3c39c', '#e8a878', '#b87a4c', '#7d4d30'], toneName: 'Skin tone', looks: ['Crest helmet athlete', 'Winged helmet athlete'],
  suits: [
    { n: 'Titan Blue', need: 0, c: '#2c55d4' }, { n: 'Blackout', need: 3, c: '#23262f' }, { n: 'Silver Storm', need: 8, c: '#dfe5f0' }, { n: 'Ice', need: 15, c: '#7cc8ff', t: '#9fe0ff' },
    { n: 'Thunder Gold', need: 25, c: '#ffc226', t: '#ffd95e' }, { n: 'Night Storm', need: 40, c: '#5a34c9', t: '#a98bff' }, { n: 'Titan Legend', need: 60, c: '#0e1d5e', t: '#6fa0ff' }
  ],
  // rivals for each meet, best first: name, look, uniform, skin tone
  meets: [
    { n: 'Practice Meet', r: [['Zippy', 'a', '#e9a52b', 0], ['Comet', 'b', '#f1f3f8', 2], ['Dash', 'a', '#23262f', 3]] },
    { n: 'Home Invite', r: [['Turbo', 'a', '#f1f3f8', 3], ['Echo', 'b', '#23a6b8', 1], ['Rook', 'a', '#23262f', 0]] },
    { n: 'District Meet', r: [['Nova', 'b', '#e9a52b', 3], ['Jet', 'a', '#23262f', 2], ['Pepper', 'b', '#c8433c', 0]] },
    { n: 'State Meet', r: [['Onyx', 'a', '#23262f', 3], ['Frost', 'b', '#9fd8ff', 1], ['Ace', 'a', '#2f9e62', 2]] },
    { n: 'Legends Night', r: [['Zenith', 'a', '#ffcf3f', 2], ['Vega', 'b', '#8c5cf0', 3], ['Goliath', 'a', '#14161d', 0]] }
  ]
};

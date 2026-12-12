// Amer Karim Reactivity Series - whether a metal displaces another from its salt, and what is left (no DOM)
(function (root) {
  'use strict';

  // The order of the series, most reactive first, with hydrogen where it belongs.
  var SERIES = [
    { symbol: 'K', ion: 1, name: 'potassium', nameAr: 'بوتاسيوم' },
    { symbol: 'Na', ion: 1, name: 'sodium', nameAr: 'صوديوم' },
    { symbol: 'Ca', ion: 2, name: 'calcium', nameAr: 'كالسيوم' },
    { symbol: 'Mg', ion: 2, name: 'magnesium', nameAr: 'ماغنسيوم' },
    { symbol: 'Al', ion: 3, name: 'aluminium', nameAr: 'ألومنيوم' },
    { symbol: 'Zn', ion: 2, name: 'zinc', nameAr: 'زنك' },
    { symbol: 'Fe', ion: 2, name: 'iron', nameAr: 'حديد' },
    { symbol: 'Pb', ion: 2, name: 'lead', nameAr: 'رصاص' },
    { symbol: 'H', ion: 1, name: 'hydrogen', nameAr: 'هيدروجين' },
    { symbol: 'Cu', ion: 2, name: 'copper', nameAr: 'نحاس' },
    { symbol: 'Ag', ion: 1, name: 'silver', nameAr: 'فضة' },
    { symbol: 'Au', ion: 3, name: 'gold', nameAr: 'ذهب' }
  ];

  // The salts the course uses: the metal in the salt, its ion and the salt's formula with the common anions.
  var SALTS = {
    'CuSO4': { metal: 'Cu', metalName: 'copper', anion: 'SO4', anionName: 'sulfate', anionCharge: -2 },
    'CuCl2': { metal: 'Cu', metalName: 'copper', anion: 'Cl', anionName: 'chloride', anionCharge: -2 },
    'ZnSO4': { metal: 'Zn', metalName: 'zinc', anion: 'SO4', anionName: 'sulfate', anionCharge: -2 },
    'FeSO4': { metal: 'Fe', metalName: 'iron', anion: 'SO4', anionName: 'sulfate', anionCharge: -2 },
    'MgSO4': { metal: 'Mg', metalName: 'magnesium', anion: 'SO4', anionName: 'sulfate', anionCharge: -2 },
    'Pb(NO3)2': { metal: 'Pb', metalName: 'lead', anion: 'NO3', anionName: 'nitrate', anionCharge: -2 },
    'AgNO3': { metal: 'Ag', metalName: 'silver', anion: 'NO3', anionName: 'nitrate', anionCharge: -1 },
    'NaCl': { metal: 'Na', metalName: 'sodium', anion: 'Cl', anionName: 'chloride', anionCharge: -1 }
  };

  function tidy(x) { return Math.round(x * 1e9) / 1e9; }

  function entry(symbol) {
    var s = String(symbol === undefined || symbol === null ? '' : symbol).trim();
    for (var i = 0; i < SERIES.length; i++) if (SERIES[i].symbol.toLowerCase() === s.toLowerCase()) return SERIES[i];
    throw new Error('العنصر ' + symbol + ' مش في سلسلة النشاط الكيميائي المحفوظة');
  }

  function position(symbol) { return SERIES.indexOf(entry(symbol)); }

  // A metal higher in the series pushes out a metal lower down from its salt.
  function displaces(metal, saltMetal) {
    var a = position(metal), b = position(saltMetal);
    if (a === b) throw new Error('نفس المعدن، مفيش إحلال');
    return a < b;
  }

  // A metal above hydrogen gives hydrogen with a dilute acid.
  function reactsWithAcid(metal) {
    return position(metal) < position('H');
  }

  // The smallest whole numbers that balance the two ions, for writing the salt produced.
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }

  function saltFormula(cationSymbol, cationCharge, anionSymbol, anionCharge) {
    var c = Math.abs(Number(cationCharge)), a = Math.abs(Number(anionCharge));
    var g = gcd(c, a);
    var nc = a / g, na = c / g;
    var polyCation = ['NH4'].indexOf(cationSymbol) >= 0;
    var polyAnion = ['OH', 'NO3', 'SO4', 'CO3', 'PO4', 'CH3COO'].indexOf(anionSymbol) >= 0;
    var one = function (s, n, poly) { return n === 1 ? s : (poly ? '(' + s + ')' + n : s + n); };
    return one(cationSymbol, nc, polyCation) + one(anionSymbol, na, polyAnion);
  }

  // The whole displacement reaction, in words and in symbols.
  function displacement(metal, saltFormulaText) {
    var key = String(saltFormulaText === undefined || saltFormulaText === null ? '' : saltFormulaText).replace(/\s+/g, '');
    if (!(key in SALTS)) throw new Error('الملح ' + saltFormulaText + ' مش في الجدول المحفوظ');
    var salt = SALTS[key];
    var m = entry(metal);
    var s = entry(salt.metal);
    var happens = m.symbol !== s.symbol && position(m.symbol) < position(s.symbol);
    if (!happens) {
      return {
        happens: false,
        metal: m.symbol,
        salt: key,
        text: 'مفيش تفاعل: ' + m.nameAr + ' أقل نشاطاً من ' + s.nameAr + '، فمش بيقدر يزيحه من محله'
      };
    }
    // the new salt is the metal that did the displacing with the anion that was already there
    var produced = saltFormula(m.symbol, m.ion, salt.anion, salt.anionCharge);
    return {
      happens: true,
      metal: m.symbol,
      salt: key,
      newSalt: produced,
      displaced: s.symbol,
      equation: m.symbol + ' + ' + key + ' → ' + produced + ' + ' + s.symbol,
      text: m.nameAr + ' بيزيح ' + s.nameAr + ' من محلول ' + key + '، والناتج ' + produced + ' و' + s.nameAr
    };
  }

  // The metals that would displace a given metal from its salt. Hydrogen sits in the series but it is
  // not a metal you drop into a solution, so it is left out of the list.
  function metalsThatDisplace(saltMetal) {
    var b = position(saltMetal);
    var out = [];
    for (var i = 0; i < b; i++) if (SERIES[i].symbol !== 'H') out.push(SERIES[i].symbol);
    return out;
  }

  var api = {
    SERIES: SERIES,
    SALTS: Object.keys(SALTS),
    position: position,
    displaces: displaces,
    reactsWithAcid: reactsWithAcid,
    saltFormula: saltFormula,
    displacement: displacement,
    metalsThatDisplace: metalsThatDisplace
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.ReactivitySeries = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
# Amer Karim - Reactivity Series

The reactivity series part of the Thanawiya chemistry course as a working page: whether one metal displaces
another from a solution of its salt, which metals give hydrogen with a dilute acid, the equation of the
displacement, and the list of metals that could displace a given one.

Every number and formula on the page comes from `lib.js`, the same file the test suite runs, so the page
and the tests cannot drift apart.

## What it does

- **The series**: potassium, sodium, calcium, magnesium, aluminium, zinc, iron, lead, hydrogen, copper,
  silver and gold, in order, with hydrogen where it belongs between lead and copper.
- **Displacement**: a metal above another pushes it out of its salt, so zinc displaces copper from copper
  sulfate and copper cannot touch zinc sulfate. Each answer gives the equation and a sentence saying why,
  and the "no reaction" case says plainly that the metal is the less reactive of the two.
- **The new salt**: built from the metal that did the displacing and the anion that was already there, with
  each metal's own ion charge, so copper with silver nitrate gives Cu(NO3)2 and aluminium with copper
  sulfate gives Al2(SO4)3. A first version used the salt's anion charge for the metal as well, which
  happened to be right for the sulfates and wrong for silver nitrate; the test caught it.
- **Dilute acids**: a metal above hydrogen gives hydrogen, so zinc and magnesium do and copper and silver
  do not, with hydrogen itself refused as "no reaction with itself".
- **Who can displace a given metal**: the list of everything above it in the series.
- Refusals: a metal that is not in the saved series, a salt that is not in the saved table, and a metal
  asked to displace itself.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`. One test loads the file in a bare context with no module and asserts the global the page
calls exists.

## Files

- `lib.js` - the series and salt tables and every calculation, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/reactivity-series.test.mjs` - the suite.

## License

MIT, Amer Karim.
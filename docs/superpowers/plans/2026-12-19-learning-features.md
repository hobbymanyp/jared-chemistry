# Learning Features Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Make Element Party useful for school: students in grades 4–8 learn what the table means (atoms, protons, electrons, rows and columns, metals, states of matter, discovery history), not just fun facts.

**Architecture:** Pure helper module `js/learn.js` (`window.Learn`) computes everything from the existing data: particle counts, electron shells, state at room temperature, metal type, discovery year, and an electron-shell diagram as an SVG string. `js/quiz.js` gains "Scientist" (middle-school) question generators. `js/app.js` adds a Learn guide dialog, a "Color by" switch, a discovery-year slider, an "Inside the atom" section in the drawer, and a quiz level picker. All new on-screen text goes through a `t(key)` lookup in `js/i18n/en.js`, so the language step that follows only adds dictionaries.

**Tech Stack:** Same as before: vanilla JS, CSS, headless-Chrome tests, Python data checks.

**Spec:** the user's request on 2026-12-19: "Add anything that could be useful for middle school students… also students who are interested in chemistry as grade 4 in elementary school."

## Global Constraints

- Language at a grade 4 reading level for explanations, with the precise word in bold (e.g. "**protons**, tiny particles with a plus charge").
- No new required data fields for the 118 elements. Everything is computed, with the few true exceptions listed explicitly.
- Neutron count = rounded atomic mass − protons (the standard school method), labeled "about".
- Works on phones: every new control is reachable at 390px wide.

## Review Focus

1. **Electron shells for the irregular elements** (Cr, Cu, Pd, Au, La, U, Lr…). Test the known values, and that every element's shells add up to its atomic number.
2. **Superheavy elements with unknown properties.** State "unknown" (never made in visible amounts), metal type "unknown"; challenge questions never ask about them.
3. **The year slider with "Ancient" and "c. 1250" years.** Parses to numbers; ancient counts as known at every year.
4. **A Scientist round with only 3 options** (metal / nonmetal / metalloid). The tests accept 3- or 4-option choice questions, all distinct.
5. **Phone layout** with the extra controls. The view bar wraps cleanly; the drawer's atom diagram fits 390px.

## File Structure

| File | Responsibility |
|---|---|
| `js/learn.js` | `Learn.shells`, `Learn.particles`, `Learn.state`, `Learn.metalType`, `Learn.year`, `Learn.knownBy`, `Learn.bohrSvg`, `Learn.COLOR_MODES` |
| `js/i18n/en.js` | English strings for all new UI text and the Learn guide (`window.I18N.en`) |
| `js/quiz.js` | New generators `protonsChoice`, `stateChoice`, `metalChoice`, `positionChoice`; `makeRound(…, level)` |
| `index.html`, `css/styles.css`, `js/app.js` | Learn dialog, Color-by switch, year slider, drawer atom section, quiz level start screen |
| `tests/test-learn.js` | Tests for `Learn` and the new quiz levels |

### Task 1: `Learn` helpers (test first)
- [x] Tests: shells Fe `[2,8,14,2]`, Cu `[2,8,18,1]`, Pd `[2,8,18,18]`, Au `[2,8,18,32,18,1]`, U `[2,8,18,32,21,9,2]`, Lr `[2,8,18,32,32,8,3]`, Og `[2,8,18,32,32,18,8]`, and the sum equals the atomic number for all 118. Particles C `{p:6,n:6,e:6}`, Cl `{p:17,n:18,e:17}`, Og `{p:118,n:176,e:118}`. States Br/Hg liquid, the 11 gases, Fe solid, Og unknown. Metal types Na metal, Si metalloid, O nonmetal, Og unknown. `year("Ancient") === -Infinity`, `year("c. 1250") === 1250`. `knownBy(1800)` includes Fe and O but not He. `bohrSvg` for Na has 11 electron dots.
- [x] Implement with the Madelung filling order plus an explicit exceptions table.
- [x] Commit.

### Task 2: Scientist quiz level (test first)
- [x] Tests: `makeRound(…, "scientist")` returns 10 well-formed questions; no question about an `unknown` state or metal type; the protons answer equals the atomic number; `makeRound` without a level still behaves exactly as before ("explorer").
- [x] Implement the generators and the level patterns.
- [x] Commit.

### Task 3: UI
- [x] A Learn button opens the guide: what an element is, how to read a tile (labeled example), inside an atom, rows and columns, metals/nonmetals/metalloids, solid/liquid/gas, a glossary, and "Try this" scavenger-hunt challenges.
- [x] "Color by: Family / Solid-liquid-gas / Metal or not", with the legend following the mode.
- [x] "Time machine" slider: dims elements not yet discovered by the chosen year and shows the count.
- [x] Drawer: an "Inside the atom" section with the shell diagram, protons/neutrons/electrons, state and metal type.
- [x] Quiz start screen: Explorer (grade 4+) or Scientist (middle school); the choice is remembered.
- [x] Screenshots at laptop and phone sizes; fix issues; commit; publish.

## Execution Notes

- 30 logic tests pass, including electron shells for every element (sums checked for all 118, irregular ones pinned) and the Scientist level.
- Bug found while driving the page: a local `var t` in `applyFilters` hid the new `t()` text helper, which blanked the time-machine label. Renamed.
- The view toggle used to select every `.seg button`, which would have caught the new Color-by buttons; it now targets `[data-view]`.

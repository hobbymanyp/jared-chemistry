/* English text for the page. Other languages copy these keys. */
window.I18N = window.I18N || {};
window.I18N.en = {
  name: "English",
  ui: {
    "learn.button": "📘 Learn",
    "learn.title": "How the periodic table works",
    "colorBy.label": "Color by",
    "colorBy.family": "Family",
    "colorBy.state": "Solid, liquid, gas",
    "colorBy.metal": "Metal or not",
    "state.solid": "Solid", "state.liquid": "Liquid", "state.gas": "Gas", "state.unknown": "Unknown (too few atoms ever made)",
    "metal.metal": "Metal", "metal.nonmetal": "Nonmetal", "metal.metalloid": "Metalloid", "metal.unknown": "Unknown (too few atoms ever made)",
    "time.label": "Time machine",
    "time.all": "Today: all 118 known",
    "time.year": "In {year}: {count} known",
    "time.reset": "Back to today",
    "atom.title": "Inside the atom",
    "atom.protons": "Protons",
    "atom.neutrons": "Neutrons (about)",
    "atom.electrons": "Electrons",
    "atom.shells": "Electron shells",
    "atom.state": "At room temperature",
    "atom.type": "Type",
    "atom.note": "Protons = the atomic number. Electrons = protons in a normal atom. Neutrons ≈ atomic mass (rounded) − protons.",
    "quiz.chooseLevel": "Pick your level",
    "quiz.explorer": "🧭 Explorer",
    "quiz.explorerHint": "Grade 4 and up: fun facts, symbols and discoveries",
    "quiz.scientist": "🔬 Scientist",
    "quiz.scientistHint": "Middle school: protons, groups and periods, metals, solids, liquids and gases",
    "quiz.changeLevel": "Change level"
  },
  learnHtml: [
    '<section><h3>What is an element?</h3>',
    '<p>Everything around you (your desk, the air, even you) is made of tiny pieces called <b>atoms</b>. An <b>element</b> is a substance made of only one kind of atom. There are 118 known elements, and everything in the universe is built from them, like LEGO bricks.</p></section>',

    '<section><h3>How to read a tile</h3>',
    '<div class="tile-anatomy"><div class="big-tile"><span class="bt-num">26</span><span class="bt-sym">Fe</span><span class="bt-name">Iron</span><span class="bt-mass">55.845</span></div>',
    '<ul class="anatomy-list">',
    '<li><b>26: atomic number.</b> The number of <b>protons</b> in one atom. No two elements share a number. It’s the element’s ID card.</li>',
    '<li><b>Fe: symbol.</b> A one- or two-letter nickname. Some come from Latin: Fe is from <i>ferrum</i>.</li>',
    '<li><b>Iron: name.</b></li>',
    '<li><b>55.845: atomic mass.</b> How heavy one atom is, on average, compared with other atoms.</li>',
    '</ul></div></section>',

    '<section><h3>Inside an atom</h3>',
    '<p>The middle of an atom is the <b>nucleus</b>. It holds <b>protons</b> (plus charge, +) and <b>neutrons</b> (no charge). Tiny <b>electrons</b> (minus charge, −) zoom around the nucleus in layers called <b>shells</b>.</p>',
    '<p>The number of protons decides which element an atom is. 1 proton is always hydrogen, 6 is always carbon, 79 is always gold. Open any element and look for “Inside the atom” to see its shells!</p></section>',

    '<section><h3>Rows and columns</h3>',
    '<p>Each row is a <b>period</b>. Atoms in the same period have the same number of electron shells: period 1 atoms have 1 shell, period 4 atoms have 4.</p>',
    '<p>Each column is a <b>group</b>. Elements in the same group act alike, like members of a family. Group 1 metals all fizz in water. Group 18, the noble gases, almost never react with anything.</p></section>',

    '<section><h3>Metals, nonmetals and metalloids</h3>',
    '<p><b>Metals</b> (most of the table, on the left and middle) are usually shiny, can be bent or hammered, and carry electricity and heat well. <b>Nonmetals</b> (top right) are often gases, or dull solids that break easily. <b>Metalloids</b> sit along the “staircase” between them and are a bit of both, which makes them perfect for computer chips.</p>',
    '<p>Try <b>Color by → Metal or not</b> above the table to see the staircase.</p></section>',

    '<section><h3>Solid, liquid or gas?</h3>',
    '<p>At room temperature most elements are solids. Only 11 are gases (like oxygen and neon) and only 2 are liquids: mercury and bromine. Try <b>Color by → Solid, liquid, gas</b>.</p></section>',

    '<section><h3>Time machine</h3>',
    '<p>People didn’t always know all 118 elements! Gold, iron and copper have been known for thousands of years. Most were discovered in the 1700s and 1800s, and the newest ones were made in labs after 2000. Drag the <b>Time machine</b> slider to travel through history.</p></section>',

    '<section><h3>Word list</h3><dl class="glossary">',
    '<dt>Atom</dt><dd>The smallest piece of an element.</dd>',
    '<dt>Element</dt><dd>A substance made of only one kind of atom.</dd>',
    '<dt>Compound</dt><dd>Two or more elements joined together. Water (H₂O) is hydrogen + oxygen.</dd>',
    '<dt>Molecule</dt><dd>A group of atoms stuck together, like one water molecule.</dd>',
    '<dt>Proton</dt><dd>A particle with a plus charge, in the nucleus.</dd>',
    '<dt>Neutron</dt><dd>A particle with no charge, in the nucleus.</dd>',
    '<dt>Electron</dt><dd>A tiny particle with a minus charge that moves around the nucleus.</dd>',
    '<dt>Atomic number</dt><dd>The number of protons in an atom.</dd>',
    '<dt>Atomic mass</dt><dd>How heavy an atom is on average.</dd>',
    '<dt>Isotope</dt><dd>Atoms of the same element with different numbers of neutrons.</dd>',
    '<dt>Radioactive</dt><dd>An atom that breaks apart over time and gives off energy.</dd>',
    '<dt>Half-life</dt><dd>The time it takes for half of a radioactive sample to break down.</dd>',
    '<dt>Alloy</dt><dd>A mix of metals, like steel (iron + carbon) or bronze (copper + tin).</dd>',
    '</dl></section>',

    '<section><h3>Try this</h3><ol class="challenges">',
    '<li>Find the element that makes bananas a tiny bit radioactive.</li>',
    '<li>Find three elements named after places. (Hint: one is a whole continent.)</li>',
    '<li>Use Color by → Solid, liquid, gas. Which two elements are liquids?</li>',
    '<li>Set the Time machine to 1800. How many elements did people know?</li>',
    '<li>Open sodium and chlorine. What do they make together?</li>',
    '<li>Which group has elements that almost never react? (Hint: look for “lazy” in a fun fact.)</li>',
    '</ol></section>'
  ].join("")
};

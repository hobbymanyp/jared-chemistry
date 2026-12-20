/* Unit 6: Bonds, compounds and formulas. Strict JSON inside the wrapper. */
(window.COURSE_DATA = window.COURSE_DATA || {})["en.u6"] = {
"lessons":[
{"title":"Why atoms bond","body":[
"Most atoms don’t stay alone. They join with other atoms using <b>chemical bonds</b>: forces that hold atoms together.",
"Atoms bond to reach a stable, full outer shell. For most atoms that means 8 valence electrons, sometimes called an <b>octet</b>. Hydrogen and helium need only 2.",
"An atom can reach a full shell in two ways: by passing electrons to another atom or taking them, or by sharing electrons with another atom. Either way, only the valence electrons take part.",
"Noble gases already have full shells. That is why they almost never bond."
]},
{"title":"Ionic, covalent and metallic bonds","body":[
["<b>Ionic bonds</b> form between a metal and a nonmetal. The metal gives electrons to the nonmetal, making a positive ion and a negative ion that attract each other. In sodium chloride, Na<sup>+</sup> and Cl<sup>−</sup> stack into a cube-shaped crystal. Ionic compounds have high melting points and conduct electricity when dissolved in water.","<b>Covalent bonds</b> form between nonmetals. The atoms share pairs of electrons, making <b>molecules</b> such as water (H<sub>2</sub>O), carbon dioxide (CO<sub>2</sub>) and oxygen gas (O<sub>2</sub>). Many covalent substances melt or boil at low temperatures.","<b>Metallic bonds</b> hold metal atoms together. Their valence electrons move freely through the whole metal like a “sea”. That is why metals conduct electricity and can bend without shattering."]
]},
{"title":"Reading chemical formulas","body":[
"A <b>chemical formula</b> uses element symbols and small numbers to show what a substance is made of.",
["A <b>subscript</b> (small number after a symbol) tells how many atoms of that element are in one unit. H<sub>2</sub>O has 2 hydrogen atoms and 1 oxygen atom. A subscript of 1 is never written.","<b>Parentheses</b> multiply everything inside. Ca(OH)<sub>2</sub> has 1 calcium, 2 oxygen and 2 hydrogen atoms.","A <b>coefficient</b> (big number in front) tells how many units there are. 3H<sub>2</sub>O means 3 water molecules: 6 hydrogen atoms and 3 oxygen atoms."],
"In an ionic compound the charges must add up to zero. Na<sup>+</sup> and Cl<sup>−</sup> combine one to one: NaCl. Mg<sup>2+</sup> needs two Cl<sup>−</sup>: MgCl<sub>2</sub>.",
"Seven elements exist as pairs of atoms, called <b>diatomic</b> molecules: H<sub>2</sub>, N<sub>2</sub>, O<sub>2</sub>, F<sub>2</sub>, Cl<sub>2</sub>, Br<sub>2</sub> and I<sub>2</sub>."
]},
{"title":"Molecules and extended structures","body":[
"Substances are built in two main ways.",
["A <b>molecule</b> is a small, separate group of atoms. A glass of water holds countless separate H<sub>2</sub>O molecules. Sugar, carbon dioxide and oxygen gas are also made of molecules.","An <b>extended structure</b> is a pattern of atoms or ions that repeats in every direction, with no separate molecules. Table salt, diamond and metals are extended structures."],
"The same element can form different structures. Diamond and graphite are both pure carbon. In diamond, every carbon atom is bonded to 4 others in a strong 3D network, making it the hardest natural material. In graphite, carbon atoms form flat sheets that slide over each other, so it is soft enough to write with.",
"How atoms are arranged and bonded decides a substance’s properties."
]}
],
"keys":[
{"front":"What is an ionic bond?","back":"Electrons pass from a metal to a nonmetal, and the oppositely charged ions attract. Example: NaCl."},
{"front":"What is a covalent bond?","back":"Nonmetal atoms share pairs of electrons, forming molecules such as H<sub>2</sub>O and CO<sub>2</sub>."},
{"front":"What is a metallic bond?","back":"Metal atoms share a “sea” of moving electrons. This explains why metals conduct electricity and bend."},
{"front":"What does the subscript in H<sub>2</sub>O mean?","back":"Each molecule has 2 hydrogen atoms (and 1 oxygen atom)."},
{"front":"What does the coefficient in 3H<sub>2</sub>O mean?","back":"3 water molecules: 6 hydrogen atoms and 3 oxygen atoms in all."},
{"front":"Count the atoms in Ca(OH)<sub>2</sub>","back":"1 calcium, 2 oxygen and 2 hydrogen: the 2 multiplies everything in the parentheses."},
{"front":"The seven diatomic elements","back":"H<sub>2</sub>, N<sub>2</sub>, O<sub>2</sub>, F<sub>2</sub>, Cl<sub>2</sub>, Br<sub>2</sub>, I<sub>2</sub>."},
{"front":"Molecule versus extended structure","back":"A molecule is a small, separate group of atoms (H<sub>2</sub>O). An extended structure repeats in every direction (salt, diamond, metals)."}
],
"equations":[
{"words":"hydrogen + chlorine → hydrogen chloride","formula":"H2 + Cl2 → 2HCl","note":"Two nonmetals share electrons, so the bonds are covalent."},
{"words":"magnesium + chlorine → magnesium chloride","formula":"Mg + Cl2 → MgCl2","note":"Magnesium gives away 2 electrons, so each Mg<sup>2+</sup> ion pairs with two Cl<sup>−</sup> ions. The bonds are ionic."},
{"words":"nitrogen + hydrogen → ammonia","formula":"N2 + 3H2 → 2NH3","note":"Factories make ammonia this way to produce fertilizer that feeds billions of people."}
],
"labs":[
{"title":"Build molecules with gumdrops","kind":"home",
"safety":"Toothpicks are sharp: point them away from your face. Don’t eat candy that has been used as a model.",
"materials":["Gumdrops or mini marshmallows in three colors (hydrogen, oxygen, carbon)","Toothpicks (each toothpick is one shared pair of electrons)"],
"steps":["Build water, H<sub>2</sub>O: one oxygen joined to two hydrogens.","Build methane, CH<sub>4</sub>: one carbon joined to four hydrogens.","Build carbon dioxide, CO<sub>2</sub>: one carbon with two toothpicks to each oxygen (double bonds).","Build oxygen gas, O<sub>2</sub>: two oxygens joined by two toothpicks.","Count the toothpicks each atom has."],
"result":"Every hydrogen ends up with 1 toothpick, every oxygen with 2 and every carbon with 4.",
"why":"Each atom shares just enough electrons to fill its outer shell. Hydrogen needs 1 more electron, oxygen 2 and carbon 4, so they always make that many bonds."},
{"title":"Does it conduct? Salt water and sugar water","kind":"class",
"safety":"In a school lab with a teacher, using a low-voltage battery tester. Never test liquids with wall electricity.",
"materials":["A conductivity tester (battery and bulb or LED with two probes)","Distilled water","Salt water","Sugar water"],
"steps":["Dip the probes into distilled water and watch the bulb.","Rinse, then test the salt water.","Rinse, then test the sugar water."],
"result":"Only the salt water lights the bulb. Distilled water and sugar water don’t.",
"why":"Dissolved salt splits into Na<sup>+</sup> and Cl<sup>−</sup> ions that can carry electric charge. Sugar is made of covalent molecules with no charge."}
],
"mistakes":[
{"wrong":"The 2 in H<sub>2</sub>O means two water molecules.","right":"The subscript means 2 hydrogen atoms in one molecule. Two molecules would be written 2H<sub>2</sub>O."},
{"wrong":"In an ionic bond, atoms share electrons.","right":"In an ionic bond, electrons are passed from the metal to the nonmetal. Sharing is a covalent bond."},
{"wrong":"Salt is made of separate NaCl molecules.","right":"Salt is an extended structure: a crystal of Na<sup>+</sup> and Cl<sup>−</sup> ions repeating in every direction."},
{"wrong":"The oxygen in the air is single O atoms.","right":"It is O<sub>2</sub>: molecules of two oxygen atoms bonded together."},
{"wrong":"Changing a subscript is a fine way to show more of a substance.","right":"Changing a subscript makes a different substance: H<sub>2</sub>O<sub>2</sub> is hydrogen peroxide, not water. To show more, use a coefficient."}
],
"questions":[
{"q":"How many hydrogen atoms are in one molecule of glucose, C<sub>6</sub>H<sub>12</sub>O<sub>6</sub>?","options":["12","6","24","1"],"answer":0,"explain":"The subscript after H is 12."},
{"q":"How many oxygen atoms are shown in 2Ca(OH)<sub>2</sub>?","options":["4","2","1","6"],"answer":0,"explain":"Each Ca(OH)<sub>2</sub> has 2 oxygen atoms, and the coefficient 2 doubles that to 4."},
{"q":"Which pair of elements is most likely to form an ionic bond?","options":["Sodium and chlorine","Carbon and oxygen","Hydrogen and hydrogen","Nitrogen and oxygen"],"answer":0,"explain":"Ionic bonds form between a metal (sodium) and a nonmetal (chlorine). The other pairs are all nonmetals, which share electrons."},
{"q":"What kind of bond holds the atoms of a water molecule together?","options":["Covalent","Ionic","Metallic","Magnetic"],"answer":0,"explain":"Hydrogen and oxygen are both nonmetals, so they share electrons."},
{"q":"Copper wire can be bent and it carries electricity. What explains both properties?","options":["Metallic bonding: a sea of electrons shared by all the atoms","Ionic bonding between copper ions and chloride ions","Covalent bonds holding copper molecules together","Copper atoms having no electrons"],"answer":0,"explain":"Free-moving electrons carry the current, and metal atoms can slide past each other without breaking apart."},
{"q":"Magnesium forms Mg<sup>2+</sup> ions and chlorine forms Cl<sup>−</sup> ions. What is the formula of magnesium chloride?","options":["MgCl<sub>2</sub>","MgCl","Mg<sub>2</sub>Cl","Mg<sub>2</sub>Cl<sub>3</sub>"],"answer":0,"explain":"Two −1 charges are needed to balance one +2 charge: MgCl<sub>2</sub>."},
{"q":"Which substance is most likely an ionic compound?","table":[["Substance","Melting point (°C)","Conducts when dissolved?"],["A","801","Yes"],["B","186","No"],["C","0","No"]],"options":["Substance A","Substance B","Substance C","Substances B and C"],"answer":0,"explain":"A high melting point and conducting when dissolved are signs of ions. Substance A is table salt."},
{"q":"Diamond and graphite are both pure carbon, but diamond is very hard and graphite is soft. Why?","options":["Their carbon atoms are bonded in different arrangements","Diamond contains a different element","Graphite atoms have more protons","Diamond is a mixture"],"answer":0,"explain":"Diamond is a 3D network; graphite is flat sheets that slide. Structure decides properties."},
{"q":"Which of these is a diatomic element?","options":["Nitrogen, N<sub>2</sub>","Water, H<sub>2</sub>O","Neon, Ne","Carbon dioxide, CO<sub>2</sub>"],"answer":0,"explain":"N<sub>2</sub> is two atoms of one element. Water and CO<sub>2</sub> are compounds; neon exists as single atoms."},
{"q":"A student wants to show more water and writes H<sub>2</sub>O<sub>2</sub>. What is wrong?","options":["H<sub>2</sub>O<sub>2</sub> is a different substance; more water is shown with a coefficient, like 2H<sub>2</sub>O","Nothing is wrong","The 2 should go in front of the O","Water’s formula is really HO<sub>2</sub>"],"answer":0,"explain":"Changing a subscript changes the substance. H<sub>2</sub>O<sub>2</sub> is hydrogen peroxide."}
],
"map":{"label":"Bonds and formulas","children":[
{"label":"Why atoms bond","children":[{"label":"To fill the outer shell"},{"label":"Only valence electrons take part"}]},
{"label":"Kinds of bonds","children":[{"label":"Ionic: transfer, metal + nonmetal"},{"label":"Covalent: share, nonmetals"},{"label":"Metallic: sea of electrons"}]},
{"label":"Formulas","children":[{"label":"Subscript: atoms in one unit"},{"label":"Coefficient: number of units"},{"label":"Parentheses multiply"}]},
{"label":"Structures","children":[{"label":"Molecules: water, CO2"},{"label":"Extended: salt, diamond, metals"}]}
]}
};

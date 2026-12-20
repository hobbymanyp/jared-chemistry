/* Unit 8: Balancing equations and reaction types. Strict JSON inside the wrapper. */
(window.COURSE_DATA = window.COURSE_DATA || {})["en.u8"] = {
"lessons":[
{"title":"Coefficients versus subscripts","body":[
"Because mass is conserved, a chemical equation must have the same number of each kind of atom on both sides. Then it is <b>balanced</b>.",
"Look at H<sub>2</sub> + O<sub>2</sub> → H<sub>2</sub>O. The left side has 2 oxygen atoms, but the right side has only 1. This equation is not balanced.",
"You fix it with <b>coefficients</b>: whole numbers in front of formulas. A coefficient multiplies every atom in its formula, so 2H<sub>2</sub>O means 4 hydrogen atoms and 2 oxygen atoms.",
"Never change a <b>subscript</b>. Subscripts are part of the substance’s identity. Changing H<sub>2</sub>O to H<sub>2</sub>O<sub>2</sub> would turn water into hydrogen peroxide, a different chemical."
]},
{"title":"Balancing step by step","body":[
["Write the correct formulas for every reactant and product.","Count the atoms of each element on each side. A small table helps.","Add coefficients to balance one element at a time. Start with elements that appear in only one substance on each side; leave hydrogen and oxygen until last.","Recount every element after each change.","Check that the coefficients are the smallest whole numbers that work."],
"Example: methane burning, CH<sub>4</sub> + O<sub>2</sub> → CO<sub>2</sub> + H<sub>2</sub>O.",
["Carbon: 1 on each side. Balanced.","Hydrogen: 4 on the left, 2 on the right. Put a 2 before H<sub>2</sub>O: now 4 and 4.","Oxygen: the right now has 2 (in CO<sub>2</sub>) + 2 (in 2H<sub>2</sub>O) = 4. Put a 2 before O<sub>2</sub>: now 4 and 4."],
"Balanced: CH<sub>4</sub> + 2O<sub>2</sub> → CO<sub>2</sub> + 2H<sub>2</sub>O."
]},
{"title":"Synthesis and decomposition","body":[
"Many reactions follow a few patterns. Spotting the pattern helps you predict the products.",
["<b>Synthesis</b>: two or more substances join to make one. A + B → AB. Example: hydrogen and oxygen make water, 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O.","<b>Decomposition</b>: one substance breaks down into two or more simpler ones. AB → A + B. Example: electricity splits water into hydrogen and oxygen gas, 2H<sub>2</sub>O → 2H<sub>2</sub> + O<sub>2</sub>."],
"Decomposition usually needs energy, such as heat, light or electricity. Heating limestone (CaCO<sub>3</sub>) breaks it into lime (CaO) and carbon dioxide; that is the first step in making cement."
]},
{"title":"Replacement and combustion","body":[
["<b>Single replacement</b>: one element takes the place of another in a compound. A + BC → AC + B. Put copper wire into silver nitrate solution, and silver crystals grow on the wire: Cu + 2AgNO<sub>3</sub> → Cu(NO<sub>3</sub>)<sub>2</sub> + 2Ag. Only a more reactive element can push out a less reactive one.","<b>Double replacement</b>: two compounds swap partners. AB + CD → AD + CB. Often one product is a precipitate. Mixing silver nitrate and salt water makes white silver chloride.","<b>Combustion</b>: a fuel reacts quickly with oxygen, releasing heat and light. When the fuel contains carbon and hydrogen, the products are carbon dioxide and water: CH<sub>4</sub> + 2O<sub>2</sub> → CO<sub>2</sub> + 2H<sub>2</sub>O."],
"Both products of combustion are invisible gases, which is why a burning candle seems to vanish."
]}
],
"keys":[
{"front":"What is a balanced equation?","back":"One with the same number of each kind of atom on both sides, because mass is conserved."},
{"front":"When balancing, what may you change?","back":"Only coefficients (numbers in front). Never subscripts: they would change the substance."},
{"front":"Synthesis reaction pattern","back":"A + B → AB: two or more substances join to make one."},
{"front":"Decomposition reaction pattern","back":"AB → A + B: one substance breaks down, usually with heat, light or electricity."},
{"front":"Single replacement pattern","back":"A + BC → AC + B. A more reactive element replaces a less reactive one."},
{"front":"Double replacement pattern","back":"AB + CD → AD + CB. Two compounds swap partners, often making a precipitate."},
{"front":"Combustion of a hydrocarbon","back":"Fuel + oxygen → carbon dioxide + water, releasing heat and light."},
{"front":"Balancing tip","back":"Balance elements that appear in only one substance per side first. Save hydrogen and oxygen for last. Recount after every change."}
],
"equations":[
{"words":"hydrogen + oxygen → water","formula":"2H2 + O2 → 2H2O","note":"Synthesis. Each side has 4 hydrogen atoms and 2 oxygen atoms."},
{"words":"water → hydrogen + oxygen","formula":"2H2O → 2H2 + O2","note":"Decomposition, using electricity. You get twice as much hydrogen gas as oxygen gas."},
{"words":"copper + silver nitrate → copper(II) nitrate + silver","formula":"Cu + 2AgNO3 → Cu(NO3)2 + 2Ag","note":"Single replacement. Copper is more reactive than silver, so it takes silver’s place."},
{"words":"methane + oxygen → carbon dioxide + water","formula":"CH4 + 2O2 → CO2 + 2H2O","note":"Combustion of natural gas, as in a gas stove."}
],
"labs":[
{"title":"Balance with paper clips","kind":"home",
"safety":"No special safety needs.",
"materials":["Paper clips or building bricks in two colors (one for hydrogen, one for oxygen)","Two sheets of paper labeled “Reactants” and “Products”"],
"steps":["On the reactants sheet, build 2 H<sub>2</sub> molecules (pairs of hydrogen) and 1 O<sub>2</sub> molecule (a pair of oxygen).","Take them apart and rebuild them on the products sheet as water molecules, H<sub>2</sub>O.","How many water molecules can you make? Are any pieces left over?","Now try to build water from only 1 H<sub>2</sub> and 1 O<sub>2</sub>. What goes wrong?"],
"result":"2 H<sub>2</sub> and 1 O<sub>2</sub> make exactly 2 H<sub>2</sub>O with no pieces left over. With 1 H<sub>2</sub> and 1 O<sub>2</sub>, an oxygen is always left over.",
"why":"A balanced equation uses every atom: 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O. The pieces are only rearranged, never added or lost."},
{"title":"Silver crystals on copper wire","kind":"class",
"safety":"Only in a school lab with a teacher. Silver nitrate stains skin black and harms eyes: wear goggles and gloves.",
"materials":["A coil of bare copper wire","Silver nitrate solution in a test tube or beaker","Goggles and gloves"],
"steps":["Hang the copper coil in the silver nitrate solution.","Watch for 10 minutes, then check again after an hour.","Record the changes to the wire and the liquid."],
"result":"Shiny gray-silver crystals grow on the wire within minutes. Over an hour the colorless solution turns blue.",
"why":"Copper is more reactive than silver, so it replaces silver in the compound: Cu + 2AgNO<sub>3</sub> → Cu(NO<sub>3</sub>)<sub>2</sub> + 2Ag. The blue color comes from the copper ions now in solution."}
],
"mistakes":[
{"wrong":"To balance H<sub>2</sub> + O<sub>2</sub> → H<sub>2</sub>O, change the product to H<sub>2</sub>O<sub>2</sub>.","right":"That changes water into hydrogen peroxide. Use coefficients: 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O."},
{"wrong":"A balanced equation has the same number of molecules on each side.","right":"It has the same number of each kind of atom. In 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O, 3 molecules become 2."},
{"wrong":"A coefficient multiplies only the first element in a formula.","right":"It multiplies the whole formula: 2H<sub>2</sub>O has 4 hydrogen atoms and 2 oxygen atoms."},
{"wrong":"The products of burning disappear.","right":"They are carbon dioxide and water vapor, invisible gases that mix into the air."},
{"wrong":"Any metal can replace any other metal in a compound.","right":"Only a more reactive metal replaces a less reactive one. Silver can’t replace copper."}
],
"questions":[
{"q":"Which equation is balanced?","options":["2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O","H<sub>2</sub> + O<sub>2</sub> → H<sub>2</sub>O","H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O","2H<sub>2</sub> + 2O<sub>2</sub> → 2H<sub>2</sub>O"],"answer":0,"explain":"Both sides have 4 hydrogen and 2 oxygen atoms. In the others, the hydrogen or oxygen doesn’t match."},
{"q":"What coefficient goes in front of O<sub>2</sub> to balance CH<sub>4</sub> + __O<sub>2</sub> → CO<sub>2</sub> + 2H<sub>2</sub>O?","options":["2","1","3","4"],"answer":0,"explain":"The right side has 2 + 2 = 4 oxygen atoms, so the left needs 2O<sub>2</sub>."},
{"q":"What type of reaction is 2H<sub>2</sub>O → 2H<sub>2</sub> + O<sub>2</sub>?","options":["Decomposition","Synthesis","Single replacement","Combustion"],"answer":0,"explain":"One substance breaks down into two simpler ones."},
{"q":"What type of reaction is Cu + 2AgNO<sub>3</sub> → Cu(NO<sub>3</sub>)<sub>2</sub> + 2Ag?","options":["Single replacement","Double replacement","Synthesis","Decomposition"],"answer":0,"explain":"One element (copper) takes the place of another (silver) in a compound."},
{"q":"A student balances N<sub>2</sub> + H<sub>2</sub> → NH<sub>3</sub> by writing N<sub>2</sub> + H<sub>2</sub> → N<sub>2</sub>H<sub>2</sub>. What did she do wrong?","options":["She changed the product’s formula, making a different substance","She needed to add more nitrogen to the right","Nothing: the equation is balanced","She should remove hydrogen from the left"],"answer":0,"explain":"Ammonia is NH<sub>3</sub>. The correct way is coefficients: N<sub>2</sub> + 3H<sub>2</sub> → 2NH<sub>3</sub>."},
{"q":"A student counts the atoms in 2C<sub>2</sub>H<sub>6</sub> + 7O<sub>2</sub> → 4CO<sub>2</sub> + 6H<sub>2</sub>O. How many oxygen atoms are on the right side?","table":[["Element","Left side","Right side"],["Carbon","4","4"],["Hydrogen","12","12"],["Oxygen","14","?"]],"options":["14","7","10","12"],"answer":0,"explain":"4CO<sub>2</sub> has 8 oxygen atoms and 6H<sub>2</sub>O has 6: 8 + 6 = 14. The equation is balanced."},
{"q":"What are the products when methane burns completely?","options":["Carbon dioxide and water","Carbon and hydrogen","Oxygen and hydrogen","Methane and oxygen"],"answer":0,"explain":"Complete combustion of a hydrocarbon makes CO<sub>2</sub> and H<sub>2</sub>O."},
{"q":"Silver nitrate solution and salt water are mixed, and a white solid appears. What type of reaction is this most likely?","options":["Double replacement","Synthesis","Decomposition","Combustion"],"answer":0,"explain":"Two compounds swap partners, and one product, silver chloride, is a precipitate."},
{"q":"How many hydrogen atoms are in 3H<sub>2</sub>O?","options":["6","2","3","5"],"answer":0,"explain":"The coefficient 3 multiplies the 2 hydrogen atoms in each molecule: 3 × 2 = 6."},
{"q":"A strip of silver is placed in copper(II) nitrate solution. Nothing happens. Why?","options":["Silver is less reactive than copper, so it can’t replace it","Silver is more reactive than copper","The solution was too cold","Silver and copper are the same element"],"answer":0,"explain":"In single replacement, only a more reactive metal pushes out a less reactive one."}
],
"map":{"label":"Balancing and reaction types","children":[
{"label":"Balancing","children":[{"label":"Same atoms on both sides"},{"label":"Change coefficients only"},{"label":"Count, adjust, recount"}]},
{"label":"Reaction types","children":[{"label":"Synthesis: A + B → AB"},{"label":"Decomposition: AB → A + B"},{"label":"Single replacement: A + BC → AC + B"},{"label":"Double replacement: AB + CD → AD + CB"},{"label":"Combustion: fuel + O2 → CO2 + H2O"}]}
]}
};

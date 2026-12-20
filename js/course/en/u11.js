/* Unit 11: Acids, bases and pH. Strict JSON inside the wrapper. */
(window.COURSE_DATA = window.COURSE_DATA || {})["en.u11"] = {
"lessons":[
{"title":"Properties of acids and bases","body":[
"<b>Acids</b> are all around you: citric acid in lemons, acetic acid in vinegar, carbonic acid in soda and hydrochloric acid in your stomach. Acids:",
["taste sour (but never taste a lab chemical)","react with many metals, giving off hydrogen gas","react with carbonates like baking soda or chalk, giving off carbon dioxide","turn blue litmus paper red","release hydrogen ions, H<sup>+</sup>, in water"],
"<b>Bases</b> are the chemical opposites of acids: baking soda, soap, ammonia cleaner and drain cleaner. Bases:",
["taste bitter and feel slippery","turn red litmus paper blue","release hydroxide ions, OH<sup>−</sup>, in water"],
"Strong acids and strong bases are <b>corrosive</b>: they can burn skin and eyes. Drain cleaner is a strong base, and battery acid is a strong acid. Weak acids, like those in fruit, are safe to eat."
]},
{"title":"The pH scale","body":[
"The <b>pH scale</b> measures how acidic or basic a solution is. It usually runs from 0 to 14.",
["pH below 7: <b>acidic</b>. The lower the number, the stronger the acid.","pH 7: <b>neutral</b>, like pure water.","pH above 7: <b>basic</b> (also called alkaline). The higher the number, the stronger the base."],
"Each step on the scale is a factor of 10. A solution at pH 3 is 10 times more acidic than one at pH 4, and 100 times more acidic than one at pH 5.",
["Stomach acid: about 1.5","Lemon juice: about 2","Vinegar: about 3","Coffee: about 5","Pure water: 7","Blood: about 7.4","Seawater: about 8","Baking soda in water: about 8.5","Household ammonia: about 11","Drain cleaner: about 14"]
]},
{"title":"Indicators","body":[
"An <b>indicator</b> is a substance that changes color depending on pH. It shows whether something is an acid or a base without tasting or touching it.",
["<b>Litmus paper</b> turns red in acids and blue in bases.","<b>Phenolphthalein</b> stays colorless in acids and neutral solutions and turns pink in bases.","<b>Universal indicator</b> shows a rainbow of colors, from red (strong acid) through green (neutral) to purple (strong base), so you can estimate the pH.","<b>Red cabbage juice</b> is a natural indicator: pink or red in acids, purple near neutral, and blue, green or yellow in bases."],
"A <b>pH meter</b> measures pH electronically and gives an exact number."
]},
{"title":"Neutralization","body":[
"When an acid and a base react, they cancel each other out. This is <b>neutralization</b>: acid + base → salt + water. The H<sup>+</sup> from the acid and the OH<sup>−</sup> from the base join to make H<sub>2</sub>O.",
"Example: HCl + NaOH → NaCl + H<sub>2</sub>O. Hydrochloric acid and sodium hydroxide, both dangerous, make salt water.",
"Neutralization is everywhere:",
["<b>Antacid</b> tablets are mild bases that neutralize extra stomach acid and relieve heartburn.","Farmers and gardeners add <b>lime</b> (a base) to soil that is too acidic.","Toothpaste is slightly basic, which helps neutralize acids made by bacteria on your teeth."],
"An acid and a base only reach pH 7 when their amounts match. Add too much base and the mixture ends up basic."
]}
],
"keys":[
{"front":"Properties of acids","back":"Sour, react with metals and carbonates, turn blue litmus red, pH below 7, release H<sup>+</sup> ions in water."},
{"front":"Properties of bases","back":"Bitter, slippery, turn red litmus blue, pH above 7, release OH<sup>−</sup> ions in water."},
{"front":"What does pH 7 mean?","back":"Neutral: neither acidic nor basic, like pure water."},
{"front":"How much does one step on the pH scale change?","back":"10 times. pH 3 is 10 times more acidic than pH 4 and 100 times more acidic than pH 5."},
{"front":"What is an indicator?","back":"A substance that changes color depending on pH, such as litmus, phenolphthalein or red cabbage juice."},
{"front":"What is neutralization?","back":"Acid + base → salt + water. Example: HCl + NaOH → NaCl + H<sub>2</sub>O."},
{"front":"Red cabbage juice colors","back":"Pink or red in acids, purple near neutral, blue, green or yellow in bases."},
{"front":"How do antacids work?","back":"They are mild bases that neutralize some of the extra acid in your stomach."}
],
"equations":[
{"words":"hydrochloric acid + sodium hydroxide → sodium chloride + water","formula":"HCl + NaOH → NaCl + H2O","note":"Neutralization: an acid and a base make a salt and water."},
{"words":"baking soda + vinegar → sodium acetate + water + carbon dioxide","formula":"NaHCO3 + CH3COOH → CH3COONa + H2O + CO2","note":"An acid reacting with a carbonate. The fizz is carbon dioxide gas."},
{"words":"calcium carbonate (antacid) + hydrochloric acid (stomach acid) → calcium chloride + water + carbon dioxide","formula":"CaCO3 + 2HCl → CaCl2 + H2O + CO2","note":"This is how chalky antacid tablets calm heartburn."}
],
"labs":[
{"title":"Red cabbage indicator","kind":"home",
"safety":"An adult should cut the cabbage and pour the hot water. Use kitchen liquids only: never bleach, drain cleaner or oven cleaner.",
"materials":["¼ of a red cabbage","Hot tap water","A strainer and a jug","5 clear cups","Lemon juice, vinegar, plain water, baking soda dissolved in water, and soapy water"],
"steps":["Chop the cabbage, cover it with hot tap water and let it soak for 10 minutes.","Strain the purple juice into the jug.","Pour a little juice into each cup.","Add a spoonful of a different test liquid to each cup, and record the color.","Put the cups in order from most acidic to most basic."],
"result":"Lemon juice and vinegar turn the juice pink or red. Plain water leaves it purple. Baking soda water turns it blue-green, and soapy water green.",
"why":"Red cabbage contains a pigment that changes shape, and therefore color, as the pH changes. It works as a natural indicator."},
{"title":"Neutralize it","kind":"home",
"safety":"Use kitchen ingredients only. Work over a sink or tray; the cup may fizz over.",
"materials":["Red cabbage indicator from the previous lab","Vinegar","Baking soda dissolved in water","A clear cup and a spoon"],
"steps":["Pour some indicator into the cup and add a spoonful of vinegar. Note the color.","Add the baking soda solution one spoonful at a time, stirring after each.","Stop when the color turns purple, and count the spoonfuls.","Add one or two more spoonfuls and watch the color."],
"result":"The pink mixture fizzes and slowly turns purple as you add baking soda. Extra baking soda turns it blue-green.",
"why":"The base neutralizes the acid. At purple, the amounts match and the mixture is close to neutral. Adding more base makes it basic."}
],
"mistakes":[
{"wrong":"All acids are dangerous and burn.","right":"Weak acids are in many foods, like oranges, vinegar and yogurt. Only strong acids are corrosive."},
{"wrong":"pH 4 is just a little more acidic than pH 5.","right":"Each step is 10 times. pH 4 is 10 times more acidic than pH 5, and pH 3 is 100 times more acidic."},
{"wrong":"Mixing any acid with any base always gives exactly pH 7.","right":"It reaches pH 7 only when the amounts match. Extra base leaves it basic; extra acid leaves it acidic."},
{"wrong":"You can identify an acid by tasting it.","right":"Never taste lab chemicals. Use an indicator or a pH meter."},
{"wrong":"Bases are harmless because they are the opposite of acids.","right":"Strong bases, like drain cleaner, are just as corrosive as strong acids."}
],
"questions":[
{"q":"A solution has a pH of 3. What is it?","options":["Acidic","Basic","Neutral","Pure water"],"answer":0,"explain":"Below 7 is acidic."},
{"q":"Unknown liquid X turns red cabbage juice green. What is X most likely?","table":[["Liquid","Red cabbage color"],["Lemon juice","Pink"],["Plain water","Purple"],["Baking soda water","Green"],["Unknown X","Green"]],"options":["A base, like soapy water","An acid, like vinegar","Neutral, like pure water","Lemon juice"],"answer":0,"explain":"X gives the same color as baking soda water, which is a base."},
{"q":"How many times more acidic is a solution at pH 3 than one at pH 5?","options":["100 times","2 times","10 times","1,000 times"],"answer":0,"explain":"Each step is ×10, and there are two steps: 10 × 10 = 100."},
{"q":"What does a neutralization reaction produce?","options":["A salt and water","An acid and a base","Hydrogen and oxygen gas","Only carbon dioxide"],"answer":0,"explain":"Acid + base → salt + water."},
{"q":"Which household substance is a base?","options":["Baking soda","Lemon juice","Vinegar","Orange juice"],"answer":0,"explain":"Baking soda dissolved in water has a pH of about 8.5. The others are acidic."},
{"q":"Heartburn is caused by extra stomach acid. Why does an antacid tablet help?","options":["It is a base that neutralizes some of the acid","It is an acid that adds to the stomach acid","It makes the stomach warmer","It turns the acid into sugar"],"answer":0,"explain":"Antacids are mild bases, so they neutralize acid."},
{"q":"Which ion do acids release in water?","options":["H<sup>+</sup>","OH<sup>−</sup>","Na<sup>+</sup>","Cl<sup>−</sup>"],"answer":0,"explain":"Acids release hydrogen ions; bases release hydroxide ions."},
{"q":"A gardener tests her soil and finds pH 5. Her plants grow best near pH 7. What should she add?","options":["A base, such as garden lime","An acid, such as vinegar","Only more water","Sugar"],"answer":0,"explain":"A base raises the pH toward neutral by neutralizing some of the acid."},
{"q":"Phenolphthalein turns pink in a solution. What does that tell you?","options":["The solution is basic","The solution is acidic","The solution is exactly neutral","The solution contains sugar"],"answer":0,"explain":"Phenolphthalein is colorless in acids and turns pink only in bases."},
{"q":"Baking soda and vinegar fizz when they are mixed. What is the gas?","options":["Carbon dioxide","Oxygen","Hydrogen","Water vapor"],"answer":0,"explain":"An acid reacting with a carbonate releases CO<sub>2</sub>."}
],
"map":{"label":"Acids, bases and pH","children":[
{"label":"Acids","children":[{"label":"Sour, pH below 7"},{"label":"Release H<sup>+</sup> ions"},{"label":"Turn blue litmus red"}]},
{"label":"Bases","children":[{"label":"Bitter, slippery, pH above 7"},{"label":"Release OH<sup>−</sup> ions"},{"label":"Turn red litmus blue"}]},
{"label":"pH scale","children":[{"label":"0 to 14, with 7 neutral"},{"label":"Each step is 10 times"}]},
{"label":"Reactions","children":[{"label":"Indicators change color"},{"label":"Acid + base → salt + water"}]}
]}
};

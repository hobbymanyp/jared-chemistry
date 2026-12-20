/* The chemistry course's 12 units: emoji, the NGSS standards they cover, the elements they link to on the
   periodic table, and how many lessons each has. Titles are UI text (unit.u1 … unit.u12).
   COURSE_LANGS lists the languages the course content is finished in; the others show English for now.
   Strict JSON inside the wrappers so tests/check_data.py can read it. */
window.COURSE_LANGS = ["en", "zh", "fr", "es"];
window.COURSE_UNITS = [
{"id":"u1","emoji":"🥽","ngss":["Science practices","MS-PS1-2"],"elements":[],"lessons":4},
{"id":"u2","emoji":"🧊","ngss":["MS-PS1-2"],"elements":[13,26,29,79],"lessons":4},
{"id":"u3","emoji":"💨","ngss":["MS-PS1-4","MS-PS3-4"],"elements":[7,8,35,80],"lessons":4},
{"id":"u4","emoji":"⚛️","ngss":["MS-PS1-1"],"elements":[1,2,6,8],"lessons":4},
{"id":"u5","emoji":"🗺️","ngss":["MS-PS1-1","MS-PS1-2"],"elements":[3,9,10,11,14,17,18,19],"lessons":4},
{"id":"u6","emoji":"🔗","ngss":["MS-PS1-1"],"elements":[1,6,8,11,17,29],"lessons":4},
{"id":"u7","emoji":"🔥","ngss":["MS-PS1-2","MS-PS1-5"],"elements":[6,8,12,26],"lessons":4},
{"id":"u8","emoji":"⚖️","ngss":["MS-PS1-5"],"elements":[1,6,8,29,47],"lessons":4},
{"id":"u9","emoji":"🌡️","ngss":["MS-PS1-6","MS-PS3-4"],"elements":[7,20,26],"lessons":4},
{"id":"u10","emoji":"🥤","ngss":["MS-PS1-2"],"elements":[11,17],"lessons":3},
{"id":"u11","emoji":"🍋","ngss":["MS-PS1-2"],"elements":[1,11,20],"lessons":4},
{"id":"u12","emoji":"🌍","ngss":["MS-PS1-3"],"elements":[1,6,14,92],"lessons":4}
];

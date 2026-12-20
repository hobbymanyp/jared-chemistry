/* Unité 8 : équilibrer les équations et types de réactions. Strict JSON inside the wrapper. */
(window.COURSE_DATA = window.COURSE_DATA || {})["fr.u8"] = {
"lessons":[
{"title":"Coefficients et indices","body":[
"Comme la masse se conserve, une équation chimique doit avoir le même nombre de chaque sorte d’atome des deux côtés. Elle est alors <b>équilibrée</b>.",
"Regarde H<sub>2</sub> + O<sub>2</sub> → H<sub>2</sub>O. Le côté gauche a 2 atomes d’oxygène, mais le côté droit n’en a qu’un. Cette équation n’est pas équilibrée.",
"On la corrige avec des <b>coefficients</b> : des nombres entiers devant les formules. Un coefficient multiplie tous les atomes de sa formule, donc 2H<sub>2</sub>O veut dire 4 atomes d’hydrogène et 2 atomes d’oxygène.",
"Ne change jamais un <b>indice</b>. Les indices font partie de l’identité de la substance. Changer H<sub>2</sub>O en H<sub>2</sub>O<sub>2</sub> transformerait l’eau en peroxyde d’hydrogène, un autre produit chimique."
]},
{"title":"Équilibrer étape par étape","body":[
["Écris les formules correctes de tous les réactifs et produits.","Compte les atomes de chaque élément de chaque côté. Un petit tableau aide.","Ajoute des coefficients pour équilibrer un élément à la fois. Commence par les éléments présents dans une seule substance de chaque côté ; garde l’hydrogène et l’oxygène pour la fin.","Recompte tous les éléments après chaque changement.","Vérifie que les coefficients sont les plus petits nombres entiers qui marchent."],
"Exemple : la combustion du méthane, CH<sub>4</sub> + O<sub>2</sub> → CO<sub>2</sub> + H<sub>2</sub>O.",
["Carbone : 1 de chaque côté. Équilibré.","Hydrogène : 4 à gauche, 2 à droite. Mets un 2 devant H<sub>2</sub>O : maintenant 4 et 4.","Oxygène : la droite a maintenant 2 (dans CO<sub>2</sub>) + 2 (dans 2H<sub>2</sub>O) = 4. Mets un 2 devant O<sub>2</sub> : maintenant 4 et 4."],
"Équilibrée : CH<sub>4</sub> + 2O<sub>2</sub> → CO<sub>2</sub> + 2H<sub>2</sub>O."
]},
{"title":"Synthèse et décomposition","body":[
"Beaucoup de réactions suivent quelques modèles. Reconnaître le modèle aide à prévoir les produits.",
["<b>Synthèse</b> : deux substances ou plus s’unissent pour en former une seule. A + B → AB. Exemple : le dihydrogène et le dioxygène forment de l’eau, 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O.","<b>Décomposition</b> : une substance se décompose en deux substances plus simples ou plus. AB → A + B. Exemple : l’électricité décompose l’eau en dihydrogène et en dioxygène, 2H<sub>2</sub>O → 2H<sub>2</sub> + O<sub>2</sub>."],
"Une décomposition a en général besoin d’énergie : chaleur, lumière ou électricité. Chauffer du calcaire (CaCO<sub>3</sub>) le décompose en chaux (CaO) et en dioxyde de carbone ; c’est la première étape de la fabrication du ciment."
]},
{"title":"Déplacement et combustion","body":[
["<b>Déplacement simple</b> : un élément prend la place d’un autre dans un composé. A + BC → AC + B. Plonge un fil de cuivre dans une solution de nitrate d’argent : des cristaux d’argent poussent sur le fil. Cu + 2AgNO<sub>3</sub> → Cu(NO<sub>3</sub>)<sub>2</sub> + 2Ag. Seul un élément plus réactif peut chasser un élément moins réactif.","<b>Double déplacement</b> : deux composés échangent leurs partenaires. AB + CD → AD + CB. Souvent, un des produits est un précipité. Mélanger du nitrate d’argent et de l’eau salée donne du chlorure d’argent blanc.","<b>Combustion</b> : un combustible réagit vite avec le dioxygène, en libérant chaleur et lumière. Quand le combustible contient du carbone et de l’hydrogène, les produits sont le dioxyde de carbone et l’eau : CH<sub>4</sub> + 2O<sub>2</sub> → CO<sub>2</sub> + 2H<sub>2</sub>O."],
"Les deux produits de la combustion sont des gaz invisibles : c’est pour cela qu’une bougie qui brûle semble disparaître."
]}
],
"keys":[
{"front":"Qu’est-ce qu’une équation équilibrée ?","back":"Une équation avec le même nombre de chaque sorte d’atome des deux côtés, parce que la masse se conserve."},
{"front":"Pour équilibrer, que peut-on changer ?","back":"Seulement les coefficients (nombres devant). Jamais les indices : ils changeraient la substance."},
{"front":"Le modèle de la synthèse","back":"A + B → AB : deux substances ou plus s’unissent pour en former une."},
{"front":"Le modèle de la décomposition","back":"AB → A + B : une substance se décompose, en général grâce à la chaleur, la lumière ou l’électricité."},
{"front":"Le modèle du déplacement simple","back":"A + BC → AC + B. Un élément plus réactif remplace un élément moins réactif."},
{"front":"Le modèle du double déplacement","back":"AB + CD → AD + CB. Deux composés échangent leurs partenaires, souvent avec un précipité."},
{"front":"La combustion d’un hydrocarbure","back":"Combustible + dioxygène → dioxyde de carbone + eau, avec libération de chaleur et de lumière."},
{"front":"Astuce pour équilibrer","back":"Équilibre d’abord les éléments présents dans une seule substance de chaque côté. Garde l’hydrogène et l’oxygène pour la fin. Recompte après chaque changement."}
],
"equations":[
{"words":"dihydrogène + dioxygène → eau","note":"Synthèse. Chaque côté a 4 atomes d’hydrogène et 2 atomes d’oxygène."},
{"words":"eau → dihydrogène + dioxygène","note":"Décomposition, grâce à l’électricité. On obtient deux fois plus de dihydrogène que de dioxygène."},
{"words":"cuivre + nitrate d’argent → nitrate de cuivre(II) + argent","note":"Déplacement simple. Le cuivre est plus réactif que l’argent : il prend sa place."},
{"words":"méthane + dioxygène → dioxyde de carbone + eau","note":"Combustion du gaz naturel, comme sur une gazinière."}
],
"labs":[
{"title":"Équilibrer avec des trombones",
"safety":"Pas de consigne de sécurité particulière.",
"materials":["Des trombones ou des briques de construction de deux couleurs (une pour l’hydrogène, une pour l’oxygène)","Deux feuilles marquées « Réactifs » et « Produits »"],
"steps":["Sur la feuille des réactifs, construis 2 molécules H<sub>2</sub> (paires d’hydrogène) et 1 molécule O<sub>2</sub> (une paire d’oxygène).","Démonte-les et reconstruis-les sur la feuille des produits sous forme de molécules d’eau, H<sub>2</sub>O.","Combien de molécules d’eau peux-tu faire ? Reste-t-il des pièces ?","Essaie maintenant de faire de l’eau avec seulement 1 H<sub>2</sub> et 1 O<sub>2</sub>. Qu’est-ce qui ne va pas ?"],
"result":"2 H<sub>2</sub> et 1 O<sub>2</sub> donnent exactement 2 H<sub>2</sub>O, sans pièce en trop. Avec 1 H<sub>2</sub> et 1 O<sub>2</sub>, il reste toujours un oxygène.",
"why":"Une équation équilibrée utilise chaque atome : 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O. Les pièces sont seulement réarrangées, jamais ajoutées ni perdues."},
{"title":"Des cristaux d’argent sur un fil de cuivre",
"safety":"Seulement au labo de l’école avec un professeur. Le nitrate d’argent tache la peau en noir et abîme les yeux : porte des lunettes et des gants.",
"materials":["Un fil de cuivre nu enroulé","Une solution de nitrate d’argent dans un tube à essai ou un bécher","Des lunettes et des gants"],
"steps":["Suspends le fil de cuivre dans la solution de nitrate d’argent.","Observe pendant 10 minutes, puis de nouveau au bout d’une heure.","Note les changements du fil et du liquide."],
"result":"Des cristaux gris argenté brillants poussent sur le fil en quelques minutes. En une heure, la solution incolore devient bleue.",
"why":"Le cuivre est plus réactif que l’argent : il le remplace dans le composé. Cu + 2AgNO<sub>3</sub> → Cu(NO<sub>3</sub>)<sub>2</sub> + 2Ag. La couleur bleue vient des ions cuivre passés dans la solution."}
],
"mistakes":[
{"wrong":"Pour équilibrer H<sub>2</sub> + O<sub>2</sub> → H<sub>2</sub>O, on change le produit en H<sub>2</sub>O<sub>2</sub>.","right":"Cela change l’eau en peroxyde d’hydrogène. On utilise des coefficients : 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O."},
{"wrong":"Une équation équilibrée a le même nombre de molécules de chaque côté.","right":"Elle a le même nombre de chaque sorte d’atome. Dans 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O, 3 molécules en donnent 2."},
{"wrong":"Un coefficient ne multiplie que le premier élément d’une formule.","right":"Il multiplie toute la formule : 2H<sub>2</sub>O contient 4 atomes d’hydrogène et 2 atomes d’oxygène."},
{"wrong":"Les produits d’une combustion disparaissent.","right":"Ce sont du dioxyde de carbone et de la vapeur d’eau, des gaz invisibles qui se mélangent à l’air."},
{"wrong":"N’importe quel métal peut remplacer n’importe quel autre métal dans un composé.","right":"Seul un métal plus réactif remplace un métal moins réactif. L’argent ne peut pas remplacer le cuivre."}
],
"questions":[
{"q":"Quelle équation est équilibrée ?","options":["2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O","H<sub>2</sub> + O<sub>2</sub> → H<sub>2</sub>O","H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O","2H<sub>2</sub> + 2O<sub>2</sub> → 2H<sub>2</sub>O"],"explain":"Les deux côtés ont 4 atomes d’hydrogène et 2 atomes d’oxygène. Dans les autres, l’hydrogène ou l’oxygène ne correspond pas."},
{"q":"Quel coefficient faut-il devant O<sub>2</sub> pour équilibrer CH<sub>4</sub> + __O<sub>2</sub> → CO<sub>2</sub> + 2H<sub>2</sub>O ?","options":["2","1","3","4"],"explain":"Le côté droit a 2 + 2 = 4 atomes d’oxygène, donc il faut 2O<sub>2</sub> à gauche."},
{"q":"Quel type de réaction est 2H<sub>2</sub>O → 2H<sub>2</sub> + O<sub>2</sub> ?","options":["Une décomposition","Une synthèse","Un déplacement simple","Une combustion"],"explain":"Une substance se décompose en deux substances plus simples."},
{"q":"Quel type de réaction est Cu + 2AgNO<sub>3</sub> → Cu(NO<sub>3</sub>)<sub>2</sub> + 2Ag ?","options":["Un déplacement simple","Un double déplacement","Une synthèse","Une décomposition"],"explain":"Un élément (le cuivre) prend la place d’un autre (l’argent) dans un composé."},
{"q":"Une élève équilibre N<sub>2</sub> + H<sub>2</sub> → NH<sub>3</sub> en écrivant N<sub>2</sub> + H<sub>2</sub> → N<sub>2</sub>H<sub>2</sub>. Quelle est son erreur ?","options":["Elle a changé la formule du produit, ce qui donne une autre substance","Il fallait ajouter de l’azote à droite","Aucune : l’équation est équilibrée","Il fallait enlever de l’hydrogène à gauche"],"explain":"L’ammoniac est NH<sub>3</sub>. La bonne méthode utilise des coefficients : N<sub>2</sub> + 3H<sub>2</sub> → 2NH<sub>3</sub>."},
{"q":"Un élève compte les atomes dans 2C<sub>2</sub>H<sub>6</sub> + 7O<sub>2</sub> → 4CO<sub>2</sub> + 6H<sub>2</sub>O. Combien y a-t-il d’atomes d’oxygène à droite ?","table":[["Élément","Côté gauche","Côté droit"],["Carbone","4","4"],["Hydrogène","12","12"],["Oxygène","14","?"]],"options":["14","7","10","12"],"explain":"4CO<sub>2</sub> contient 8 atomes d’oxygène et 6H<sub>2</sub>O en contient 6 : 8 + 6 = 14. L’équation est équilibrée."},
{"q":"Quels sont les produits de la combustion complète du méthane ?","options":["Le dioxyde de carbone et l’eau","Le carbone et l’hydrogène","Le dioxygène et le dihydrogène","Le méthane et le dioxygène"],"explain":"La combustion complète d’un hydrocarbure donne CO<sub>2</sub> et H<sub>2</sub>O."},
{"q":"On mélange une solution de nitrate d’argent et de l’eau salée, et un solide blanc apparaît. Quel type de réaction est-ce probablement ?","options":["Un double déplacement","Une synthèse","Une décomposition","Une combustion"],"explain":"Deux composés échangent leurs partenaires, et un des produits, le chlorure d’argent, est un précipité."},
{"q":"Combien d’atomes d’hydrogène y a-t-il dans 3H<sub>2</sub>O ?","options":["6","2","3","5"],"explain":"Le coefficient 3 multiplie les 2 atomes d’hydrogène de chaque molécule : 3 × 2 = 6."},
{"q":"On plonge une lame d’argent dans une solution de nitrate de cuivre(II). Rien ne se passe. Pourquoi ?","options":["L’argent est moins réactif que le cuivre, donc il ne peut pas le remplacer","L’argent est plus réactif que le cuivre","La solution était trop froide","L’argent et le cuivre sont le même élément"],"explain":"Dans un déplacement simple, seul un métal plus réactif chasse un métal moins réactif."}
],
"map":{"label":"Équilibrer et types de réactions","children":[
{"label":"Équilibrer","children":[{"label":"Mêmes atomes des deux côtés"},{"label":"Changer seulement les coefficients"},{"label":"Compter, ajuster, recompter"}]},
{"label":"Types de réactions","children":[{"label":"Synthèse : A + B → AB"},{"label":"Décomposition : AB → A + B"},{"label":"Déplacement : A + BC → AC + B"},{"label":"Double déplacement : AB + CD → AD + CB"},{"label":"Combustion : combustible + O2 → CO2 + H2O"}]}
]}
};

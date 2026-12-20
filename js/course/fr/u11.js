/* Unité 11 : acides, bases et pH. Strict JSON inside the wrapper. */
(window.COURSE_DATA = window.COURSE_DATA || {})["fr.u11"] = {
"lessons":[
{"title":"Les propriétés des acides et des bases","body":[
"Les <b>acides</b> sont partout autour de toi : l’acide citrique du citron, l’acide acétique du vinaigre, l’acide carbonique des sodas et l’acide chlorhydrique de ton estomac. Les acides :",
["ont un goût aigre (mais ne goûte jamais un produit de labo)","réagissent avec beaucoup de métaux en dégageant du dihydrogène","réagissent avec les carbonates, comme le bicarbonate ou la craie, en dégageant du dioxyde de carbone","font virer au rouge le papier de tournesol bleu","libèrent des ions hydrogène, H<sup>+</sup>, dans l’eau"],
"Les <b>bases</b> sont les opposées chimiques des acides : le bicarbonate de soude, le savon, l’ammoniaque ménagère et le déboucheur. Les bases :",
["ont un goût amer et sont glissantes au toucher","font virer au bleu le papier de tournesol rouge","libèrent des ions hydroxyde, OH<sup>−</sup>, dans l’eau"],
"Les acides forts et les bases fortes sont <b>corrosifs</b> : ils peuvent brûler la peau et les yeux. Le déboucheur est une base forte, et l’acide de batterie est un acide fort. Les acides faibles, comme ceux des fruits, se mangent sans danger."
]},
{"title":"L’échelle de pH","body":[
"L’<b>échelle de pH</b> mesure à quel point une solution est acide ou basique. Elle va en général de 0 à 14.",
["pH inférieur à 7 : <b>acide</b>. Plus le nombre est petit, plus l’acide est fort.","pH égal à 7 : <b>neutre</b>, comme l’eau pure.","pH supérieur à 7 : <b>basique</b>. Plus le nombre est grand, plus la base est forte."],
"Chaque unité de l’échelle compte pour un facteur 10. Une solution à pH 3 est 10 fois plus acide qu’une solution à pH 4, et 100 fois plus acide qu’une solution à pH 5.",
["Acide gastrique : environ 1,5","Jus de citron : environ 2","Vinaigre : environ 3","Café : environ 5","Eau pure : 7","Sang : environ 7,4","Eau de mer : environ 8","Bicarbonate dans l’eau : environ 8,5","Ammoniaque ménagère : environ 11","Déboucheur : environ 14"]
]},
{"title":"Les indicateurs colorés","body":[
"Un <b>indicateur coloré</b> est une substance qui change de couleur selon le pH. Il montre si quelque chose est un acide ou une base, sans goûter ni toucher.",
["Le <b>papier de tournesol</b> devient rouge dans les acides et bleu dans les bases.","La <b>phénolphtaléine</b> reste incolore dans les acides et les solutions neutres, et devient rose dans les bases.","L’<b>indicateur universel</b> prend toute une gamme de couleurs, du rouge (acide fort) au vert (neutre) puis au violet (base forte) : on peut estimer le pH.","Le <b>jus de chou rouge</b> est un indicateur naturel : rose ou rouge dans les acides, violet vers le neutre, et bleu, vert ou jaune dans les bases."],
"Un <b>pH-mètre</b> mesure le pH électroniquement et donne un nombre précis."
]},
{"title":"La neutralisation","body":[
"Quand un acide et une base réagissent, ils s’annulent. C’est la <b>neutralisation</b> : acide + base → sel + eau. Le H<sup>+</sup> de l’acide et le OH<sup>−</sup> de la base s’unissent pour former H<sub>2</sub>O.",
"Exemple : HCl + NaOH → NaCl + H<sub>2</sub>O. L’acide chlorhydrique et la soude, tous deux dangereux, donnent de l’eau salée.",
"La neutralisation est partout :",
["Les comprimés <b>antiacides</b> sont des bases douces qui neutralisent l’excès d’acide gastrique et soulagent les brûlures d’estomac.","Les agriculteurs et les jardiniers ajoutent de la <b>chaux</b> (une base) aux sols trop acides.","Le dentifrice est légèrement basique, ce qui aide à neutraliser les acides produits par les bactéries sur les dents."],
"Un acide et une base n’atteignent pH 7 que si leurs quantités se correspondent. Si on ajoute trop de base, le mélange devient basique."
]}
],
"keys":[
{"front":"Les propriétés des acides","back":"Aigres, réagissent avec les métaux et les carbonates, font rougir le tournesol bleu, pH inférieur à 7, libèrent des ions H<sup>+</sup> dans l’eau."},
{"front":"Les propriétés des bases","back":"Amères, glissantes, font bleuir le tournesol rouge, pH supérieur à 7, libèrent des ions OH<sup>−</sup> dans l’eau."},
{"front":"Que veut dire pH 7 ?","back":"Neutre : ni acide ni basique, comme l’eau pure."},
{"front":"Que change une unité sur l’échelle de pH ?","back":"Un facteur 10. pH 3 est 10 fois plus acide que pH 4 et 100 fois plus acide que pH 5."},
{"front":"Qu’est-ce qu’un indicateur coloré ?","back":"Une substance qui change de couleur selon le pH, comme le tournesol, la phénolphtaléine ou le jus de chou rouge."},
{"front":"Qu’est-ce que la neutralisation ?","back":"Acide + base → sel + eau. Exemple : HCl + NaOH → NaCl + H<sub>2</sub>O."},
{"front":"Les couleurs du jus de chou rouge","back":"Rose ou rouge dans les acides, violet vers le neutre, bleu, vert ou jaune dans les bases."},
{"front":"Comment marchent les antiacides ?","back":"Ce sont des bases douces qui neutralisent une partie de l’excès d’acide dans l’estomac."}
],
"equations":[
{"words":"acide chlorhydrique + hydroxyde de sodium → chlorure de sodium + eau","note":"Neutralisation : un acide et une base donnent un sel et de l’eau."},
{"words":"bicarbonate de soude + vinaigre → acétate de sodium + eau + dioxyde de carbone","note":"Un acide qui réagit avec un carbonate. La mousse, c’est du dioxyde de carbone gazeux."},
{"words":"carbonate de calcium (antiacide) + acide chlorhydrique (acide gastrique) → chlorure de calcium + eau + dioxyde de carbone","note":"C’est ainsi que les comprimés antiacides à la craie calment les brûlures d’estomac."}
],
"labs":[
{"title":"L’indicateur au chou rouge",
"safety":"Un adulte coupe le chou et verse l’eau chaude. Utilise seulement des liquides de cuisine : jamais d’eau de Javel, de déboucheur ou de nettoyant pour four.",
"materials":["¼ de chou rouge","De l’eau chaude du robinet","Une passoire et un pichet","5 verres transparents","Du jus de citron, du vinaigre, de l’eau du robinet, du bicarbonate dissous dans l’eau et de l’eau savonneuse"],
"steps":["Hache le chou, couvre-le d’eau chaude et laisse tremper 10 minutes.","Filtre le jus violet dans le pichet.","Verse un peu de jus dans chaque verre.","Ajoute une cuillerée d’un liquide différent dans chaque verre, et note la couleur.","Range les verres du plus acide au plus basique."],
"result":"Le jus de citron et le vinaigre rendent le jus rose ou rouge. L’eau le laisse violet. L’eau au bicarbonate le rend bleu-vert, et l’eau savonneuse vert.",
"why":"Le chou rouge contient un pigment qui change de forme, donc de couleur, quand le pH change. Il sert d’indicateur naturel."},
{"title":"Neutralise-le",
"safety":"Utilise seulement des ingrédients de cuisine. Travaille au-dessus d’un évier ou d’un plateau ; le verre peut déborder en moussant.",
"materials":["L’indicateur au chou rouge de l’expérience précédente","Du vinaigre","Du bicarbonate dissous dans l’eau","Un verre transparent et une cuillère"],
"steps":["Verse de l’indicateur dans le verre et ajoute une cuillerée de vinaigre. Note la couleur.","Ajoute l’eau au bicarbonate une cuillerée à la fois, en remuant après chacune.","Arrête quand la couleur devient violette, et compte les cuillerées.","Ajoute encore une ou deux cuillerées et observe la couleur."],
"result":"Le mélange rose mousse et devient peu à peu violet quand on ajoute le bicarbonate. Trop de bicarbonate le rend bleu-vert.",
"why":"La base neutralise l’acide. Au violet, les quantités se correspondent et le mélange est presque neutre. Ajouter plus de base le rend basique."}
],
"mistakes":[
{"wrong":"Tous les acides sont dangereux et brûlent.","right":"Des acides faibles se trouvent dans beaucoup d’aliments, comme les oranges, le vinaigre et le yaourt. Seuls les acides forts sont corrosifs."},
{"wrong":"Un pH de 4 est juste un peu plus acide qu’un pH de 5.","right":"Chaque unité compte pour un facteur 10. pH 4 est 10 fois plus acide que pH 5, et pH 3 l’est 100 fois plus."},
{"wrong":"Mélanger n’importe quel acide avec n’importe quelle base donne toujours exactement pH 7.","right":"On n’atteint pH 7 que si les quantités se correspondent. Trop de base laisse le mélange basique ; trop d’acide le laisse acide."},
{"wrong":"On peut reconnaître un acide en le goûtant.","right":"Ne goûte jamais un produit de labo. Utilise un indicateur ou un pH-mètre."},
{"wrong":"Les bases sont inoffensives puisque ce sont les opposées des acides.","right":"Les bases fortes, comme le déboucheur, sont aussi corrosives que les acides forts."}
],
"questions":[
{"q":"Une solution a un pH de 3. Qu’est-ce que c’est ?","options":["Un acide","Une base","Une solution neutre","De l’eau pure"],"explain":"En dessous de 7, c’est acide."},
{"q":"Le liquide inconnu X rend le jus de chou rouge vert. Qu’est-ce que X, le plus probablement ?","table":[["Liquide","Couleur du jus de chou rouge"],["Jus de citron","Rose"],["Eau du robinet","Violet"],["Eau au bicarbonate","Vert"],["Inconnu X","Vert"]],"options":["Une base, comme de l’eau savonneuse","Un acide, comme du vinaigre","Une solution neutre, comme de l’eau pure","Du jus de citron"],"explain":"X donne la même couleur que l’eau au bicarbonate, qui est une base."},
{"q":"Combien de fois une solution à pH 3 est-elle plus acide qu’une solution à pH 5 ?","options":["100 fois","2 fois","10 fois","1 000 fois"],"explain":"Chaque unité compte ×10, et il y a deux unités : 10 × 10 = 100."},
{"q":"Que produit une réaction de neutralisation ?","options":["Un sel et de l’eau","Un acide et une base","Du dihydrogène et du dioxygène","Seulement du dioxyde de carbone"],"explain":"Acide + base → sel + eau."},
{"q":"Quel produit de la maison est une base ?","options":["Le bicarbonate de soude","Le jus de citron","Le vinaigre","Le jus d’orange"],"explain":"Le bicarbonate dissous dans l’eau a un pH d’environ 8,5. Les autres sont acides."},
{"q":"Les brûlures d’estomac viennent d’un excès d’acide gastrique. Pourquoi un comprimé antiacide aide-t-il ?","options":["C’est une base qui neutralise une partie de l’acide","C’est un acide qui s’ajoute à l’acide gastrique","Il réchauffe l’estomac","Il transforme l’acide en sucre"],"explain":"Les antiacides sont des bases douces : ils neutralisent l’acide."},
{"q":"Quel ion les acides libèrent-ils dans l’eau ?","options":["H<sup>+</sup>","OH<sup>−</sup>","Na<sup>+</sup>","Cl<sup>−</sup>"],"explain":"Les acides libèrent des ions hydrogène ; les bases libèrent des ions hydroxyde."},
{"q":"Une jardinière mesure un pH de 5 dans son sol. Ses plantes poussent mieux vers pH 7. Que doit-elle ajouter ?","options":["Une base, comme de la chaux de jardin","Un acide, comme du vinaigre","Seulement plus d’eau","Du sucre"],"explain":"Une base fait monter le pH vers le neutre en neutralisant une partie de l’acide."},
{"q":"La phénolphtaléine devient rose dans une solution. Qu’est-ce que cela t’apprend ?","options":["La solution est basique","La solution est acide","La solution est exactement neutre","La solution contient du sucre"],"explain":"La phénolphtaléine est incolore dans les acides et ne devient rose que dans les bases."},
{"q":"Le bicarbonate et le vinaigre moussent quand on les mélange. Quel est ce gaz ?","options":["Le dioxyde de carbone","Le dioxygène","Le dihydrogène","La vapeur d’eau"],"explain":"Un acide qui réagit avec un carbonate libère du CO<sub>2</sub>."}
],
"map":{"label":"Acides, bases et pH","children":[
{"label":"Acides","children":[{"label":"Aigres, pH inférieur à 7"},{"label":"Libèrent des ions H<sup>+</sup>"},{"label":"Rougissent le tournesol bleu"}]},
{"label":"Bases","children":[{"label":"Amères, glissantes, pH > 7"},{"label":"Libèrent des ions OH<sup>−</sup>"},{"label":"Bleuissent le tournesol rouge"}]},
{"label":"Échelle de pH","children":[{"label":"De 0 à 14, 7 est neutre"},{"label":"Chaque unité vaut 10 fois"}]},
{"label":"Réactions","children":[{"label":"Les indicateurs changent de couleur"},{"label":"Acide + base → sel + eau"}]}
]}
};

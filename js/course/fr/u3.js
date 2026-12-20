/* Unité 3 : états de la matière et modèle particulaire. Strict JSON inside the wrapper. */
(window.COURSE_DATA = window.COURSE_DATA || {})["fr.u3"] = {
"lessons":[
{"title":"Des particules en mouvement","body":[
"Toute la matière est faite de minuscules particules (atomes ou molécules) qui ne s’arrêtent jamais de bouger. C’est le <b>modèle particulaire</b> de la matière.",
"La <b>température</b> mesure la vitesse moyenne des particules : leur <b>énergie cinétique</b> moyenne, l’énergie du mouvement. Quand un objet se réchauffe, ses particules accélèrent. Quand il se refroidit, elles ralentissent.",
"L’<b>énergie thermique</b> est l’énergie cinétique totale de toutes les particules d’un objet. Elle dépend de la quantité autant que de la température. Une baignoire d’eau tiède contient plus d’énergie thermique qu’une tasse de thé chaud, parce qu’elle a bien plus de particules.",
"L’énergie thermique passe toujours des objets plus chauds aux objets plus froids. Ce transfert s’appelle la <b>chaleur</b>. Ta main a froid sur une rampe en métal parce que la chaleur passe de ta main au métal.",
"Le mouvement des particules explique la <b>diffusion</b>, la façon dont elles se répandent. Une goutte de colorant se répand bien plus vite dans l’eau chaude que dans l’eau froide."
]},
{"title":"Solides, liquides et gaz","body":[
"L’état d’une substance dépend de la vitesse de ses particules et de la force avec laquelle elles s’attirent.",
["<b>Solide</b> : les particules sont serrées et vibrent sur place. Un solide a une forme propre et un volume propre.","<b>Liquide</b> : les particules sont proches mais glissent les unes sur les autres. Un liquide a un volume propre mais prend la forme de son récipient.","<b>Gaz</b> : les particules sont éloignées et bougent vite dans tous les sens. Un gaz n’a ni forme ni volume propres : il occupe tout son récipient et on peut le comprimer."],
"Il existe un quatrième état, le <b>plasma</b> : un gaz si chaud que les électrons sont arrachés aux atomes. Les étoiles, les éclairs et les enseignes au néon contiennent du plasma."
]},
{"title":"Changements d’état et courbe de chauffage","body":[
"Ajouter ou retirer de l’énergie thermique change l’état d’une substance. Ces <b>changements d’état</b> sont des transformations physiques : glace, liquide ou vapeur, l’eau reste de l’eau.",
["<b>Fusion</b> : solide → liquide. <b>Solidification</b> : liquide → solide.","<b>Évaporation</b> et <b>ébullition</b> (vaporisation) : liquide → gaz. <b>Liquéfaction</b> : gaz → liquide.","<b>Sublimation</b> : solide → gaz directement, comme la glace carbonique. <b>Condensation solide</b> : gaz → solide directement, comme le givre."],
"Une <b>courbe de chauffage</b> montre la température d’une substance chauffée régulièrement. La glace se réchauffe jusqu’à 0 °C, puis la température reste stable pendant qu’elle fond. L’eau liquide se réchauffe jusqu’à 100 °C, puis la température reste stable pendant l’ébullition.",
"Pourquoi ces paliers ? Pendant un changement d’état, l’énergie ajoutée sert à éloigner les particules les unes des autres au lieu de les accélérer. La masse ne change jamais pendant un changement d’état."
]},
{"title":"Pression, température et volume d’un gaz","body":[
"Les particules d’un gaz frappent sans cesse les parois de leur récipient. Tous ces chocs poussent sur les parois : c’est la <b>pression</b> du gaz.",
["<b>On chauffe un gaz dans un récipient fermé et rigide</b> : ses particules vont plus vite et frappent les parois plus fort et plus souvent. La pression augmente. C’est pour cela que la pression des pneus monte par une journée chaude.","<b>On chauffe un gaz qui peut se dilater</b>, comme l’air d’un ballon : il prend plus de place. Si on le refroidit, il se contracte.","<b>On comprime un gaz dans un espace plus petit</b> à température constante : ses particules frappent les parois plus souvent. La pression augmente."],
"Dans les trois cas, les particules de gaz elles-mêmes ne changent pas de taille. Seules leur vitesse et la distance entre elles changent."
]}
],
"keys":[
{"front":"Que mesure la température ?","back":"L’énergie cinétique moyenne des particules : leur vitesse moyenne."},
{"front":"Les particules dans un solide","back":"Serrées, elles vibrent sur place. Forme propre et volume propre."},
{"front":"Les particules dans un liquide","back":"Proches, mais elles glissent les unes sur les autres. Volume propre, mais il prend la forme de son récipient."},
{"front":"Les particules dans un gaz","back":"Éloignées et rapides. Ni forme ni volume propres ; il occupe son récipient et peut être comprimé."},
{"front":"Pourquoi la température reste-t-elle stable pendant que la glace fond ?","back":"L’énergie ajoutée sert à éloigner les particules, pas à les accélérer."},
{"front":"Qu’est-ce que la sublimation ?","back":"Un solide qui devient directement un gaz, comme la glace carbonique (dioxyde de carbone solide)."},
{"front":"D’où viennent les gouttes sur un verre froid ?","back":"La vapeur d’eau de l’air se refroidit sur le verre et se liquéfie. Elles ne traversent pas le verre."},
{"front":"Pourquoi chauffer un gaz dans un récipient fermé augmente-t-il sa pression ?","back":"Ses particules vont plus vite, donc elles frappent les parois plus fort et plus souvent."}
],
"equations":[],
"labs":[
{"title":"Le ballon qui se gonfle tout seul",
"safety":"Utilise l’eau chaude du robinet, jamais de l’eau bouillante. Un adulte doit manipuler l’eau chaude.",
"materials":["Une bouteille en plastique vide","Un ballon de baudruche","Un saladier d’eau chaude du robinet","Un saladier d’eau glacée"],
"steps":["Enfile le ballon sur le goulot de la bouteille vide.","Pose la bouteille dans l’eau chaude pendant 2 minutes. Observe le ballon.","Mets la bouteille dans l’eau glacée pendant 2 minutes. Observe à nouveau."],
"result":"Dans l’eau chaude, le ballon se redresse et se gonfle un peu. Dans l’eau glacée, il se dégonfle et peut même être aspiré dans la bouteille.",
"why":"Les particules d’air chauffées bougent plus vite et poussent plus fort vers l’extérieur : l’air se dilate dans le ballon. Refroidies, elles ralentissent et poussent moins : l’air prend moins de place. Aucun air n’a été ajouté ni retiré."},
{"title":"Du colorant dans l’eau chaude et l’eau froide",
"safety":"Utilise seulement l’eau chaude du robinet. Le colorant tache : travaille sur un plateau.",
"materials":["Deux verres transparents identiques","De l’eau chaude du robinet et de l’eau froide","Du colorant alimentaire"],
"steps":["Remplis un verre d’eau chaude et l’autre d’eau froide. Laisse-les reposer une minute.","Mets une goutte de colorant dans chaque verre au même moment. Ne mélange pas.","Observe pendant 3 minutes et dessine ce que tu vois chaque minute."],
"result":"Dans l’eau chaude, la couleur se répand en une ou deux minutes. Dans l’eau froide, elle se répand lentement et reste en traînées bien plus longtemps.",
"why":"Les particules de l’eau chaude bougent plus vite : elles bousculent le colorant et le répandent plus tôt. Cette dispersion, c’est la diffusion."}
],
"mistakes":[
{"wrong":"Les particules d’un solide ne bougent pas du tout.","right":"Elles vibrent sur place en permanence. Elles ne peuvent simplement pas glisser les unes sur les autres."},
{"wrong":"Les bulles de l’eau qui bout sont de l’air, ou de l’oxygène et de l’hydrogène.","right":"Ce sont des bulles de vapeur d’eau : de l’eau à l’état gazeux. L’ébullition ne décompose pas l’eau."},
{"wrong":"L’eau sur l’extérieur d’un verre froid a traversé le verre.","right":"C’est la vapeur d’eau de l’air qui s’est liquéfiée sur la surface froide."},
{"wrong":"La glace perd de la masse en fondant.","right":"La masse reste la même. Seul l’état change, de solide à liquide."},
{"wrong":"Les particules grossissent quand on chauffe une substance.","right":"Les particules gardent la même taille. Elles bougent plus vite et s’éloignent les unes des autres."}
],
"questions":[
{"q":"Une élève chauffe de la glace régulièrement et note la température. Entre la 2<sup>e</sup> et la 4<sup>e</sup> minute, elle reste à 0 °C. Pourquoi ?","table":[["Temps (min)","Température (°C)"],["0","−20"],["2","0"],["4","0"],["6","50"],["8","100"],["10","100"]],"options":["L’énergie sert à faire fondre la glace","Le thermomètre a cessé de fonctionner","La glace perd de la chaleur dans l’air","Les particules s’arrêtent de bouger à 0 °C"],"explain":"Pendant la fusion, l’énergie ajoutée éloigne les particules au lieu de faire monter la température."},
{"q":"Quel état de la matière a un volume propre mais prend la forme de son récipient ?","options":["Le liquide","Le solide","Le gaz","Le plasma"],"explain":"Les particules d’un liquide restent proches (volume fixe) mais glissent les unes sur les autres (pas de forme fixe)."},
{"q":"Dans quel état les particules sont-elles le plus éloignées et le plus rapides ?","options":["Le gaz","Le liquide","Le solide","C’est pareil dans tous les états"],"explain":"Les particules d’un gaz sont éloignées et bougent vite dans tous les sens."},
{"q":"Un ballon gonflé passe une heure au congélateur et en ressort plus petit. Pourquoi ?","options":["Les particules d’air ont ralenti et poussent moins sur le ballon","Les particules d’air ont rétréci au froid","Des particules d’air se sont échappées à travers le caoutchouc","Le froid a transformé l’air en solide"],"explain":"Des particules plus froides bougent plus lentement, frappent le ballon moins fort et prennent moins de place. Elles ne changent pas de taille."},
{"q":"Du givre se forme sur une vitre par une nuit froide. Que se passe-t-il ?","options":["La vapeur d’eau devient directement de la glace","La pluie gèle sur la vitre","La glace devient directement de la vapeur","Le verre se transforme en glace"],"explain":"Un gaz qui devient directement un solide : c’est la condensation solide."},
{"q":"Qu’est-ce qui contient le plus d’énergie thermique : une baignoire d’eau à 40 °C ou une tasse de thé à 80 °C ?","options":["La baignoire, parce qu’elle a bien plus de particules","Le thé, parce qu’il est plus chaud","Ils ont la même énergie thermique","Aucun des deux : l’eau n’a pas d’énergie thermique"],"explain":"L’énergie thermique est l’énergie totale de toutes les particules. Celles du thé sont plus rapides, mais la baignoire en a énormément plus."},
{"q":"Par une journée chaude, la pression des pneus d’une voiture augmente. Pourquoi ?","options":["Les particules d’air, plus rapides, frappent l’intérieur des pneus plus fort et plus souvent","La chaleur ajoute de l’air dans les pneus","Le caoutchouc s’épaissit à la chaleur","Les particules d’air grossissent"],"explain":"Une température plus haute veut dire des particules plus rapides, qui poussent plus fort sur les parois."},
{"q":"Quel changement est une sublimation ?","options":["La glace carbonique qui devient du dioxyde de carbone gazeux","Un glaçon qui fond dans une boisson","L’eau qui bout dans une casserole","La vapeur qui forme des gouttes sur un miroir"],"explain":"La glace carbonique passe directement de l’état solide à l’état gazeux, sans devenir liquide."},
{"q":"Ana met une goutte de colorant dans un verre d’eau chaude et un verre d’eau froide. Où se répand-il plus vite, et pourquoi ?","options":["Dans l’eau chaude, parce que ses particules bougent plus vite","Dans l’eau froide, parce que ses particules sont plus serrées","Dans l’eau chaude, parce que l’eau chaude a une plus grande masse volumique","Pareil dans les deux, parce que c’est de l’eau"],"explain":"Des particules plus rapides mélangent le colorant plus tôt. C’est la diffusion."},
{"q":"On enfonce le piston d’une seringue fermée pleine d’air, à température constante. Que devient l’air ?","options":["Sa pression augmente","Il perd des particules","Il devient liquide instantanément","Sa pression diminue"],"explain":"Les mêmes particules, dans un espace plus petit, frappent les parois plus souvent : la pression monte."}
],
"map":{"label":"États de la matière","children":[
{"label":"Modèle particulaire","children":[{"label":"Les particules bougent toujours"},{"label":"Plus chaud, plus rapide"},{"label":"La chaleur va du chaud au froid"}]},
{"label":"États","children":[{"label":"Solide : vibre sur place"},{"label":"Liquide : glisse"},{"label":"Gaz : rapide et éloigné"}]},
{"label":"Changements d’état","children":[{"label":"Fusion et solidification"},{"label":"Ébullition et liquéfaction"},{"label":"Sublimation et condensation solide"}]},
{"label":"Gaz","children":[{"label":"Chauffer augmente la pression"},{"label":"Chauffer augmente le volume"},{"label":"Comprimer augmente la pression"}]}
]}
};

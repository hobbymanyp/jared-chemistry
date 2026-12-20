/* Unidad 3: estados de la materia y modelo de partículas. Strict JSON inside the wrapper. */
(window.COURSE_DATA = window.COURSE_DATA || {})["es.u3"] = {
"lessons":[
{"title":"Partículas en movimiento","body":[
"Toda la materia está formada por partículas diminutas (átomos o moléculas) que nunca dejan de moverse. Esta idea se llama <b>modelo de partículas</b> de la materia.",
"La <b>temperatura</b> mide lo rápido que se mueven las partículas en promedio: su <b>energía cinética</b> media, la energía del movimiento. Cuando algo se calienta, sus partículas se aceleran. Cuando se enfría, se frenan.",
"La <b>energía térmica</b> es la energía cinética total de todas las partículas de un objeto. Depende de la cantidad además de la temperatura. Una bañera de agua tibia tiene más energía térmica que una taza de té caliente, porque tiene muchísimas más partículas.",
"La energía térmica siempre pasa de los objetos más calientes a los más fríos. Ese paso se llama <b>calor</b>. Sientes fría una barandilla de metal porque el calor pasa de tu mano al metal.",
"El movimiento de las partículas explica la <b>difusión</b>, la forma en que se esparcen. Una gota de colorante se esparce mucho más rápido en agua caliente que en agua fría."
]},
{"title":"Sólidos, líquidos y gases","body":[
"El estado de una sustancia depende de lo rápido que se mueven sus partículas y de la fuerza con que se atraen.",
["<b>Sólido</b>: las partículas están muy juntas y vibran en su sitio. Un sólido tiene forma y volumen propios.","<b>Líquido</b>: las partículas están juntas pero se deslizan unas sobre otras. Un líquido tiene volumen propio pero toma la forma de su recipiente.","<b>Gas</b>: las partículas están muy separadas y se mueven rápido en todas direcciones. Un gas no tiene forma ni volumen propios: se expande hasta llenar su recipiente y se puede comprimir."],
"Hay un cuarto estado, el <b>plasma</b>: un gas tan caliente que a sus átomos se les arrancan los electrones. Las estrellas, los rayos y los letreros de neón contienen plasma."
]},
{"title":"Cambios de estado y curva de calentamiento","body":[
"Añadir o quitar energía térmica cambia el estado de una sustancia. Estos <b>cambios de estado</b> son cambios físicos: hielo, líquido o vapor, el agua sigue siendo agua.",
["<b>Fusión</b>: de sólido a líquido. <b>Solidificación</b>: de líquido a sólido.","<b>Evaporación</b> y <b>ebullición</b>: de líquido a gas. <b>Condensación</b>: de gas a líquido.","<b>Sublimación</b>: de sólido a gas directamente, como el hielo seco. <b>Deposición</b>: de gas a sólido directamente, como la escarcha."],
"Una <b>curva de calentamiento</b> muestra la temperatura de una sustancia que se calienta de forma constante. El hielo se calienta hasta 0 °C, y luego la temperatura se queda igual mientras se derrite. El agua líquida se calienta hasta 100 °C, y luego la temperatura vuelve a quedarse igual mientras hierve.",
"¿Por qué hay partes planas? Durante un cambio de estado, la energía añadida separa las partículas en lugar de acelerarlas. La masa nunca cambia durante un cambio de estado."
]},
{"title":"Presión, temperatura y volumen de un gas","body":[
"Las partículas de un gas chocan sin parar contra las paredes de su recipiente. Todos esos choques empujan las paredes: ese empuje es la <b>presión</b> del gas.",
["<b>Si calientas un gas en un recipiente cerrado y rígido</b>, sus partículas se mueven más rápido y chocan contra las paredes más fuerte y más a menudo. La presión sube. Por eso la presión de los neumáticos aumenta en un día caluroso.","<b>Si calientas un gas que puede expandirse</b>, como el aire de un globo, ocupa más espacio. Si lo enfrías, se encoge.","<b>Si comprimes un gas en un espacio más pequeño</b> a la misma temperatura, sus partículas chocan contra las paredes más a menudo. La presión sube."],
"En los tres casos, las partículas del gas no cambian de tamaño. Solo cambian su velocidad y la distancia entre ellas."
]}
],
"keys":[
{"front":"¿Qué mide la temperatura?","back":"La energía cinética media de las partículas: lo rápido que se mueven en promedio."},
{"front":"Las partículas en un sólido","back":"Muy juntas, vibran en su sitio. Forma propia y volumen propio."},
{"front":"Las partículas en un líquido","back":"Juntas, pero se deslizan unas sobre otras. Volumen propio, pero toma la forma de su recipiente."},
{"front":"Las partículas en un gas","back":"Muy separadas y rápidas. Sin forma ni volumen propios; llena su recipiente y se puede comprimir."},
{"front":"¿Por qué la temperatura no cambia mientras el hielo se derrite?","back":"La energía añadida se usa para separar las partículas, no para acelerarlas."},
{"front":"¿Qué es la sublimación?","back":"Un sólido que pasa directamente a gas, como el hielo seco (dióxido de carbono sólido)."},
{"front":"¿De dónde salen las gotas de agua de un vaso frío?","back":"El vapor de agua del aire se enfría al tocar el vaso y se condensa en líquido. No atraviesan el vaso."},
{"front":"¿Por qué al calentar un gas en un recipiente cerrado sube su presión?","back":"Sus partículas se mueven más rápido, así que chocan contra las paredes más fuerte y más a menudo."}
],
"equations":[],
"labs":[
{"title":"El globo que se infla solo",
"safety":"Usa agua caliente del grifo, nunca agua hirviendo. Un adulto debe manejar el agua caliente.",
"materials":["Una botella de plástico vacía","Un globo","Un recipiente con agua caliente del grifo","Un recipiente con agua con hielo"],
"steps":["Pon el globo en la boca de la botella vacía.","Mete la botella en el agua caliente durante 2 minutos. Observa el globo.","Pasa la botella al agua con hielo durante 2 minutos. Vuelve a observar."],
"result":"En el agua caliente, el globo se levanta y se infla un poco. En el agua con hielo se desinfla, y hasta puede meterse dentro de la botella.",
"why":"Las partículas de aire calientes se mueven más rápido y empujan más hacia fuera, así que el aire se expande hacia el globo. Al enfriarse se frenan y empujan menos, y el aire ocupa menos espacio. No se añadió ni se quitó aire."},
{"title":"Colorante en agua caliente y en agua fría",
"safety":"Usa solo agua caliente del grifo. El colorante mancha: trabaja sobre una bandeja.",
"materials":["Dos vasos transparentes iguales","Agua caliente del grifo y agua fría","Colorante alimentario"],
"steps":["Llena un vaso con agua caliente y otro con agua fría. Déjalos quietos un minuto.","Echa una gota de colorante en cada vaso al mismo tiempo. No remuevas.","Observa durante 3 minutos y dibuja lo que ves cada minuto."],
"result":"En el agua caliente, el color se esparce en uno o dos minutos. En el agua fría se esparce despacio y forma hilos durante mucho más tiempo.",
"why":"Las partículas del agua caliente se mueven más rápido, así que empujan el colorante y lo esparcen antes. Ese esparcimiento es la difusión."}
],
"mistakes":[
{"wrong":"Las partículas de un sólido no se mueven nada.","right":"Vibran en su sitio todo el tiempo. Lo que no pueden es deslizarse unas sobre otras."},
{"wrong":"Las burbujas del agua que hierve son aire, u oxígeno e hidrógeno.","right":"Son vapor de agua: agua en estado gaseoso. Hervir no descompone el agua."},
{"wrong":"El agua de fuera de un vaso frío se filtró a través del vaso.","right":"Es vapor de agua del aire que se condensó sobre la superficie fría."},
{"wrong":"El hielo pierde masa al derretirse.","right":"La masa sigue igual. Solo cambia el estado, de sólido a líquido."},
{"wrong":"Las partículas se hacen más grandes al calentar una sustancia.","right":"Las partículas siguen del mismo tamaño. Se mueven más rápido y se separan más."}
],
"questions":[
{"q":"Una alumna calienta hielo de forma constante y anota la temperatura. Entre el minuto 2 y el 4, se queda en 0 °C. ¿Por qué?","table":[["Tiempo (min)","Temperatura (°C)"],["0","−20"],["2","0"],["4","0"],["6","50"],["8","100"],["10","100"]],"options":["La energía se usa para derretir el hielo","El termómetro dejó de funcionar","El hielo pierde calor hacia el aire","Las partículas dejan de moverse a 0 °C"],"explain":"Durante la fusión, la energía añadida separa las partículas en lugar de subir la temperatura."},
{"q":"¿Qué estado de la materia tiene volumen propio pero toma la forma de su recipiente?","options":["Líquido","Sólido","Gas","Plasma"],"explain":"Las partículas de un líquido están juntas (volumen fijo) pero se deslizan (forma no fija)."},
{"q":"¿En qué estado están las partículas más separadas y se mueven más rápido?","options":["Gas","Líquido","Sólido","Es igual en todos los estados"],"explain":"Las partículas de un gas están muy separadas y se mueven rápido en todas direcciones."},
{"q":"Un globo inflado pasa una hora en el congelador y sale más pequeño. ¿Por qué?","options":["Las partículas de aire se frenaron y empujan menos el globo","Las partículas de aire se encogieron con el frío","Se escaparon partículas de aire a través del látex","El frío convirtió el aire en un sólido"],"explain":"Las partículas más frías se mueven más despacio, golpean el globo con menos fuerza y ocupan menos espacio. No cambian de tamaño."},
{"q":"En una noche fría se forma escarcha en una ventana. ¿Qué está pasando?","options":["El vapor de agua se convierte directamente en hielo","La lluvia se congela en el vidrio","El hielo se convierte directamente en vapor","El vidrio se convierte en hielo"],"explain":"Un gas que pasa directamente a sólido: eso es la deposición."},
{"q":"¿Qué tiene más energía térmica: una bañera de agua a 40 °C o una taza de té a 80 °C?","options":["La bañera, porque tiene muchísimas más partículas","El té, porque está más caliente","Tienen la misma energía térmica","Ninguno, porque el agua no tiene energía térmica"],"explain":"La energía térmica es la energía total de todas las partículas. Las del té son más rápidas, pero la bañera tiene muchísimas más."},
{"q":"En un día caluroso, la presión de los neumáticos de un auto sube. ¿Por qué?","options":["Las partículas de aire, más rápidas, chocan contra el interior más fuerte y más a menudo","El calor mete más aire en los neumáticos","La goma se hace más gruesa con el calor","Las partículas de aire se hacen más grandes"],"explain":"Más temperatura significa partículas más rápidas, que empujan más fuerte las paredes."},
{"q":"¿Qué cambio es una sublimación?","options":["El hielo seco convirtiéndose en dióxido de carbono gaseoso","Un cubito de hielo derritiéndose en una bebida","El agua hirviendo en una olla","El vapor formando gotas en un espejo"],"explain":"El hielo seco pasa directamente de sólido a gas, sin volverse líquido."},
{"q":"Ana echa una gota de colorante en un vaso de agua caliente y en uno de agua fría. ¿Dónde se esparce más rápido y por qué?","options":["En el agua caliente, porque sus partículas se mueven más rápido","En el agua fría, porque sus partículas están más juntas","En el agua caliente, porque el agua caliente es más densa","Igual en los dos, porque los dos son agua"],"explain":"Las partículas más rápidas mezclan el colorante antes. Eso es la difusión."},
{"q":"Se empuja el émbolo de una jeringa cerrada llena de aire, sin cambiar la temperatura. ¿Qué le pasa al aire?","options":["Su presión aumenta","Pierde partículas","Se vuelve líquido al instante","Su presión disminuye"],"explain":"Las mismas partículas en un espacio más pequeño chocan más a menudo contra las paredes, así que la presión sube."}
],
"map":{"label":"Estados de la materia","children":[
{"label":"Modelo de partículas","children":[{"label":"Las partículas nunca paran"},{"label":"Más caliente, más rápido"},{"label":"El calor va de caliente a frío"}]},
{"label":"Estados","children":[{"label":"Sólido: vibra en su sitio"},{"label":"Líquido: se desliza"},{"label":"Gas: rápido y separado"}]},
{"label":"Cambios de estado","children":[{"label":"Fusión y solidificación"},{"label":"Ebullición y condensación"},{"label":"Sublimación y deposición"}]},
{"label":"Gases","children":[{"label":"Calentar sube la presión"},{"label":"Calentar sube el volumen"},{"label":"Comprimir sube la presión"}]}
]}
};

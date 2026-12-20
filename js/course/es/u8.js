/* Unidad 8: balancear ecuaciones y tipos de reacciones. Strict JSON inside the wrapper. */
(window.COURSE_DATA = window.COURSE_DATA || {})["es.u8"] = {
"lessons":[
{"title":"Coeficientes y subíndices","body":[
"Como la masa se conserva, una ecuación química debe tener el mismo número de cada tipo de átomo en los dos lados. Entonces está <b>balanceada</b>.",
"Mira H<sub>2</sub> + O<sub>2</sub> → H<sub>2</sub>O. El lado izquierdo tiene 2 átomos de oxígeno, pero el derecho solo tiene 1. Esta ecuación no está balanceada.",
"Se arregla con <b>coeficientes</b>: números enteros delante de las fórmulas. Un coeficiente multiplica todos los átomos de su fórmula, así que 2H<sub>2</sub>O significa 4 átomos de hidrógeno y 2 de oxígeno.",
"Nunca cambies un <b>subíndice</b>. Los subíndices son parte de la identidad de la sustancia. Cambiar H<sub>2</sub>O por H<sub>2</sub>O<sub>2</sub> convertiría el agua en peróxido de hidrógeno, otra sustancia química."
]},
{"title":"Balancear paso a paso","body":[
["Escribe las fórmulas correctas de todos los reactivos y productos.","Cuenta los átomos de cada elemento en cada lado. Una tablita ayuda.","Añade coeficientes para balancear un elemento cada vez. Empieza por los elementos que aparecen en una sola sustancia de cada lado; deja el hidrógeno y el oxígeno para el final.","Vuelve a contar todos los elementos después de cada cambio.","Comprueba que los coeficientes sean los números enteros más pequeños posibles."],
"Ejemplo: la combustión del metano, CH<sub>4</sub> + O<sub>2</sub> → CO<sub>2</sub> + H<sub>2</sub>O.",
["Carbono: 1 en cada lado. Balanceado.","Hidrógeno: 4 a la izquierda, 2 a la derecha. Pon un 2 delante de H<sub>2</sub>O: ahora 4 y 4.","Oxígeno: la derecha tiene ahora 2 (en CO<sub>2</sub>) + 2 (en 2H<sub>2</sub>O) = 4. Pon un 2 delante de O<sub>2</sub>: ahora 4 y 4."],
"Balanceada: CH<sub>4</sub> + 2O<sub>2</sub> → CO<sub>2</sub> + 2H<sub>2</sub>O."
]},
{"title":"Síntesis y descomposición","body":[
"Muchas reacciones siguen unos pocos patrones. Reconocer el patrón ayuda a predecir los productos.",
["<b>Síntesis</b>: dos o más sustancias se unen para formar una. A + B → AB. Ejemplo: el hidrógeno y el oxígeno forman agua, 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O.","<b>Descomposición</b>: una sustancia se rompe en dos o más sustancias más simples. AB → A + B. Ejemplo: la electricidad separa el agua en hidrógeno y oxígeno, 2H<sub>2</sub>O → 2H<sub>2</sub> + O<sub>2</sub>."],
"La descomposición suele necesitar energía, como calor, luz o electricidad. Al calentar piedra caliza (CaCO<sub>3</sub>) se descompone en cal (CaO) y dióxido de carbono; es el primer paso para fabricar cemento."
]},
{"title":"Sustitución y combustión","body":[
["<b>Sustitución simple</b>: un elemento ocupa el lugar de otro en un compuesto. A + BC → AC + B. Mete un alambre de cobre en una disolución de nitrato de plata y crecen cristales de plata sobre el alambre: Cu + 2AgNO<sub>3</sub> → Cu(NO<sub>3</sub>)<sub>2</sub> + 2Ag. Solo un elemento más reactivo puede desplazar a uno menos reactivo.","<b>Doble sustitución</b>: dos compuestos intercambian sus parejas. AB + CD → AD + CB. A menudo uno de los productos es un precipitado. Al mezclar nitrato de plata y agua con sal se forma cloruro de plata blanco.","<b>Combustión</b>: un combustible reacciona rápido con el oxígeno y libera calor y luz. Cuando el combustible tiene carbono e hidrógeno, los productos son dióxido de carbono y agua: CH<sub>4</sub> + 2O<sub>2</sub> → CO<sub>2</sub> + 2H<sub>2</sub>O."],
"Los dos productos de la combustión son gases invisibles; por eso parece que una vela encendida desaparece."
]}
],
"keys":[
{"front":"¿Qué es una ecuación balanceada?","back":"Una con el mismo número de cada tipo de átomo en los dos lados, porque la masa se conserva."},
{"front":"Al balancear, ¿qué se puede cambiar?","back":"Solo los coeficientes (los números de delante). Nunca los subíndices: cambiarían la sustancia."},
{"front":"El patrón de la síntesis","back":"A + B → AB: dos o más sustancias se unen para formar una."},
{"front":"El patrón de la descomposición","back":"AB → A + B: una sustancia se rompe, normalmente con calor, luz o electricidad."},
{"front":"El patrón de la sustitución simple","back":"A + BC → AC + B. Un elemento más reactivo reemplaza a uno menos reactivo."},
{"front":"El patrón de la doble sustitución","back":"AB + CD → AD + CB. Dos compuestos intercambian parejas, a menudo con un precipitado."},
{"front":"La combustión de un hidrocarburo","back":"Combustible + oxígeno → dióxido de carbono + agua, liberando calor y luz."},
{"front":"Truco para balancear","back":"Balancea primero los elementos que están en una sola sustancia de cada lado. Deja el hidrógeno y el oxígeno para el final. Vuelve a contar después de cada cambio."}
],
"equations":[
{"words":"hidrógeno + oxígeno → agua","note":"Síntesis. Cada lado tiene 4 átomos de hidrógeno y 2 de oxígeno."},
{"words":"agua → hidrógeno + oxígeno","note":"Descomposición con electricidad. Se obtiene el doble de hidrógeno gaseoso que de oxígeno gaseoso."},
{"words":"cobre + nitrato de plata → nitrato de cobre(II) + plata","note":"Sustitución simple. El cobre es más reactivo que la plata, así que ocupa su lugar."},
{"words":"metano + oxígeno → dióxido de carbono + agua","note":"Combustión del gas natural, como en una estufa de gas."}
],
"labs":[
{"title":"Balancear con clips",
"safety":"No hay normas de seguridad especiales.",
"materials":["Clips o bloques de construcción de dos colores (uno para el hidrógeno y otro para el oxígeno)","Dos hojas marcadas «Reactivos» y «Productos»"],
"steps":["En la hoja de reactivos, construye 2 moléculas de H<sub>2</sub> (parejas de hidrógeno) y 1 molécula de O<sub>2</sub> (una pareja de oxígeno).","Desármalas y vuelve a armarlas en la hoja de productos como moléculas de agua, H<sub>2</sub>O.","¿Cuántas moléculas de agua puedes hacer? ¿Sobra alguna pieza?","Ahora intenta hacer agua solo con 1 H<sub>2</sub> y 1 O<sub>2</sub>. ¿Qué falla?"],
"result":"2 H<sub>2</sub> y 1 O<sub>2</sub> dan exactamente 2 H<sub>2</sub>O, sin piezas de sobra. Con 1 H<sub>2</sub> y 1 O<sub>2</sub>, siempre sobra un oxígeno.",
"why":"Una ecuación balanceada usa todos los átomos: 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O. Las piezas solo se reordenan; nunca se añaden ni se pierden."},
{"title":"Cristales de plata sobre un alambre de cobre",
"safety":"Solo en el laboratorio de la escuela con un profesor. El nitrato de plata mancha la piel de negro y daña los ojos: usa gafas y guantes.",
"materials":["Un alambre de cobre pelado y enrollado","Disolución de nitrato de plata en un tubo de ensayo o un vaso de precipitados","Gafas y guantes"],
"steps":["Cuelga el alambre de cobre dentro de la disolución de nitrato de plata.","Observa durante 10 minutos y vuelve a mirar al cabo de una hora.","Anota los cambios del alambre y del líquido."],
"result":"En pocos minutos crecen sobre el alambre cristales brillantes de color gris plateado. En una hora, la disolución incolora se vuelve azul.",
"why":"El cobre es más reactivo que la plata, así que la reemplaza en el compuesto: Cu + 2AgNO<sub>3</sub> → Cu(NO<sub>3</sub>)<sub>2</sub> + 2Ag. El color azul viene de los iones de cobre que pasan a la disolución."}
],
"mistakes":[
{"wrong":"Para balancear H<sub>2</sub> + O<sub>2</sub> → H<sub>2</sub>O, cambia el producto a H<sub>2</sub>O<sub>2</sub>.","right":"Eso convierte el agua en peróxido de hidrógeno. Usa coeficientes: 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O."},
{"wrong":"Una ecuación balanceada tiene el mismo número de moléculas en cada lado.","right":"Tiene el mismo número de cada tipo de átomo. En 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O, 3 moléculas se convierten en 2."},
{"wrong":"Un coeficiente solo multiplica el primer elemento de una fórmula.","right":"Multiplica toda la fórmula: 2H<sub>2</sub>O tiene 4 átomos de hidrógeno y 2 de oxígeno."},
{"wrong":"Los productos de una combustión desaparecen.","right":"Son dióxido de carbono y vapor de agua, gases invisibles que se mezclan con el aire."},
{"wrong":"Cualquier metal puede reemplazar a cualquier otro metal en un compuesto.","right":"Solo un metal más reactivo reemplaza a uno menos reactivo. La plata no puede reemplazar al cobre."}
],
"questions":[
{"q":"¿Qué ecuación está balanceada?","options":["2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O","H<sub>2</sub> + O<sub>2</sub> → H<sub>2</sub>O","H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O","2H<sub>2</sub> + 2O<sub>2</sub> → 2H<sub>2</sub>O"],"explain":"Los dos lados tienen 4 átomos de hidrógeno y 2 de oxígeno. En las demás, el hidrógeno o el oxígeno no coinciden."},
{"q":"¿Qué coeficiente va delante de O<sub>2</sub> para balancear CH<sub>4</sub> + __O<sub>2</sub> → CO<sub>2</sub> + 2H<sub>2</sub>O?","options":["2","1","3","4"],"explain":"El lado derecho tiene 2 + 2 = 4 átomos de oxígeno, así que la izquierda necesita 2O<sub>2</sub>."},
{"q":"¿Qué tipo de reacción es 2H<sub>2</sub>O → 2H<sub>2</sub> + O<sub>2</sub>?","options":["Descomposición","Síntesis","Sustitución simple","Combustión"],"explain":"Una sustancia se rompe en dos sustancias más simples."},
{"q":"¿Qué tipo de reacción es Cu + 2AgNO<sub>3</sub> → Cu(NO<sub>3</sub>)<sub>2</sub> + 2Ag?","options":["Sustitución simple","Doble sustitución","Síntesis","Descomposición"],"explain":"Un elemento (el cobre) ocupa el lugar de otro (la plata) en un compuesto."},
{"q":"Una alumna balancea N<sub>2</sub> + H<sub>2</sub> → NH<sub>3</sub> escribiendo N<sub>2</sub> + H<sub>2</sub> → N<sub>2</sub>H<sub>2</sub>. ¿Qué hizo mal?","options":["Cambió la fórmula del producto, y eso da otra sustancia","Tenía que añadir más nitrógeno a la derecha","Nada: la ecuación está balanceada","Tenía que quitar hidrógeno de la izquierda"],"explain":"El amoníaco es NH<sub>3</sub>. Lo correcto es usar coeficientes: N<sub>2</sub> + 3H<sub>2</sub> → 2NH<sub>3</sub>."},
{"q":"Un alumno cuenta los átomos de 2C<sub>2</sub>H<sub>6</sub> + 7O<sub>2</sub> → 4CO<sub>2</sub> + 6H<sub>2</sub>O. ¿Cuántos átomos de oxígeno hay en el lado derecho?","table":[["Elemento","Lado izquierdo","Lado derecho"],["Carbono","4","4"],["Hidrógeno","12","12"],["Oxígeno","14","?"]],"options":["14","7","10","12"],"explain":"4CO<sub>2</sub> tiene 8 átomos de oxígeno y 6H<sub>2</sub>O tiene 6: 8 + 6 = 14. La ecuación está balanceada."},
{"q":"¿Cuáles son los productos de la combustión completa del metano?","options":["Dióxido de carbono y agua","Carbono e hidrógeno","Oxígeno e hidrógeno","Metano y oxígeno"],"explain":"La combustión completa de un hidrocarburo da CO<sub>2</sub> y H<sub>2</sub>O."},
{"q":"Se mezclan una disolución de nitrato de plata y agua con sal, y aparece un sólido blanco. ¿Qué tipo de reacción es probablemente?","options":["Doble sustitución","Síntesis","Descomposición","Combustión"],"explain":"Dos compuestos intercambian parejas, y uno de los productos, el cloruro de plata, es un precipitado."},
{"q":"¿Cuántos átomos de hidrógeno hay en 3H<sub>2</sub>O?","options":["6","2","3","5"],"explain":"El coeficiente 3 multiplica los 2 átomos de hidrógeno de cada molécula: 3 × 2 = 6."},
{"q":"Se mete una tira de plata en una disolución de nitrato de cobre(II). No pasa nada. ¿Por qué?","options":["La plata es menos reactiva que el cobre, así que no puede reemplazarlo","La plata es más reactiva que el cobre","La disolución estaba demasiado fría","La plata y el cobre son el mismo elemento"],"explain":"En la sustitución simple, solo un metal más reactivo desplaza a uno menos reactivo."}
],
"map":{"label":"Balancear y tipos de reacciones","children":[
{"label":"Balancear","children":[{"label":"Mismos átomos en los dos lados"},{"label":"Cambiar solo coeficientes"},{"label":"Contar, ajustar, volver a contar"}]},
{"label":"Tipos de reacción","children":[{"label":"Síntesis: A + B → AB"},{"label":"Descomposición: AB → A + B"},{"label":"Sustitución: A + BC → AC + B"},{"label":"Doble sustitución: AB + CD → AD + CB"},{"label":"Combustión: combustible + O2 → CO2 + H2O"}]}
]}
};

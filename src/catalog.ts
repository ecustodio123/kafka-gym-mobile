import type { ExerciseInput } from './model.ts';

const entries = [
  ['Press de banca', 'Pecho', 'Barra y banco', 'Apoya los pies y retrae las escápulas. Baja la barra al pecho con control y empuja hacia arriba.'],
  ['Press inclinado', 'Pecho', 'Mancuernas y banco', 'En un banco inclinado, baja las mancuernas a los lados del pecho y empuja sin levantar la espalda.'],
  ['Flexiones', 'Pecho', 'Peso corporal', 'Mantén el cuerpo alineado. Acerca el pecho al suelo y empuja hasta extender los brazos.'],
  ['Aperturas en polea', 'Pecho', 'Poleas', 'Con los codos ligeramente flexionados, aproxima las manos frente al pecho y vuelve despacio.'],
  ['Jalón al pecho', 'Espalda', 'Polea alta', 'Lleva la barra hacia la parte alta del pecho con los codos hacia abajo y controla la subida.'],
  ['Remo con mancuerna', 'Espalda', 'Mancuerna y banco', 'Con el torso estable, lleva el codo hacia la cadera y baja la mancuerna con control.'],
  ['Dominadas', 'Espalda', 'Barra fija', 'Desde la suspensión, lleva los codos hacia abajo hasta superar la barra con el mentón. Desciende con control.'],
  ['Remo sentado', 'Espalda', 'Polea baja', 'Acerca el agarre al abdomen con el torso estable y extiende los brazos lentamente.'],
  ['Sentadilla', 'Piernas', 'Barra', 'Flexiona caderas y rodillas con los pies firmes. Empuja el suelo para volver a subir.'],
  ['Prensa de piernas', 'Piernas', 'Máquina', 'Con la espalda apoyada, flexiona las rodillas y empuja la plataforma controlando el recorrido.'],
  ['Peso muerto rumano', 'Piernas', 'Barra', 'Lleva la cadera hacia atrás con las rodillas ligeramente flexionadas. Mantén la barra cerca de las piernas.'],
  ['Zancadas', 'Piernas', 'Mancuernas', 'Da un paso al frente, baja ambas rodillas y vuelve empujando con el pie delantero.'],
  ['Curl femoral', 'Piernas', 'Máquina', 'Ajusta el rodillo sobre la parte baja de la pierna. Flexiona las rodillas y regresa con control.'],
  ['Elevación de talones', 'Piernas', 'Máquina', 'Sube los talones apoyándote en la punta de los pies. Pausa y baja despacio.'],
  ['Press militar', 'Hombros', 'Mancuernas', 'Empuja las mancuernas desde los hombros por encima de la cabeza con el abdomen firme.'],
  ['Elevaciones laterales', 'Hombros', 'Mancuernas', 'Eleva los brazos hacia los lados hasta la altura de los hombros y baja sin balancearte.'],
  ['Curl de bíceps', 'Bíceps', 'Mancuernas', 'Mantén los codos junto al cuerpo. Flexiónalos y baja las mancuernas lentamente.'],
  ['Curl martillo', 'Bíceps', 'Mancuernas', 'Con las palmas enfrentadas, flexiona los codos y vuelve de forma controlada.'],
  ['Extensión de tríceps', 'Tríceps', 'Polea alta', 'Mantén los codos al costado y extiéndelos para llevar el agarre hacia abajo.'],
  ['Extensión sobre la cabeza', 'Tríceps', 'Mancuerna', 'Sujeta la mancuerna sobre la cabeza, flexiona los codos para bajarla y vuelve a extenderlos.'],
  ['Crunch abdominal', 'Abdomen', 'Colchoneta', 'Con rodillas flexionadas, acerca las costillas a la pelvis y baja los hombros lentamente.'],
  ['Elevaciones de rodillas', 'Abdomen', 'Barra fija', 'Desde la suspensión, lleva las rodillas hacia el pecho sin balancearte y vuelve lentamente.'],
  ['Peso muerto', 'Cuerpo completo', 'Barra', 'Con la barra cerca del cuerpo, extiende caderas y rodillas. Baja invirtiendo el movimiento.'],
  ['Sentadilla con press', 'Cuerpo completo', 'Mancuernas', 'Haz una sentadilla con las mancuernas a los hombros. Al subir, empújalas por encima de la cabeza.'],
] as const satisfies readonly (readonly [string, ExerciseInput['muscle'], string, string])[];

export const seed: ExerciseInput[] = entries.map(([name, muscle, equipment, instructions]) => ({ name, muscle, equipment, instructions }));

const additionalEntries = [
  ['Press de pecho en máquina', 'Pecho', 'Máquina', 'Ajusta el asiento para que los agarres queden a la altura del pecho. Empuja al frente y regresa despacio.'],
  ['Press plano con mancuernas', 'Pecho', 'Mancuernas y banco', 'Baja una mancuerna a cada lado del pecho y empuja hacia arriba con los pies apoyados.'],
  ['Press declinado con barra', 'Pecho', 'Barra y banco declinado', 'Con los pies sujetos, baja la barra hacia la parte inferior del pecho y empuja con control.'],
  ['Aperturas con mancuernas', 'Pecho', 'Mancuernas y banco', 'Abre los brazos con los codos ligeramente flexionados y junta las mancuernas sobre el pecho.'],
  ['Aperturas en máquina', 'Pecho', 'Máquina de aperturas', 'Apoya la espalda, junta los agarres al frente y ábrelos lentamente.'],
  ['Flexiones inclinadas', 'Pecho', 'Peso corporal y banco', 'Apoya las manos en una superficie firme y acerca el pecho al borde con el cuerpo alineado.'],
  ['Flexiones declinadas', 'Pecho', 'Peso corporal y banco', 'Eleva los pies en un banco estable, baja el pecho hacia el suelo y empuja con control.'],
  ['Press de pecho con banda', 'Pecho', 'Banda elástica', 'Sujeta la banda detrás de ti a la altura del pecho y empuja ambas manos hacia el frente.'],

  ['Remo inclinado con barra', 'Espalda', 'Barra', 'Inclina el torso desde la cadera, lleva la barra hacia el abdomen y bájala de forma controlada.'],
  ['Remo en máquina con apoyo', 'Espalda', 'Máquina de remo', 'Apoya el pecho en la almohadilla y lleva los agarres hacia el torso sin despegarte.'],
  ['Remo en barra T', 'Espalda', 'Barra T', 'Lleva el agarre hacia el abdomen manteniendo el torso estable y baja los brazos lentamente.'],
  ['Remo invertido', 'Espalda', 'Peso corporal y barra baja', 'Colócate bajo una barra fija y acerca el pecho a ella manteniendo el cuerpo alineado.'],
  ['Dominadas asistidas', 'Espalda', 'Máquina asistida', 'Apoya las rodillas en la plataforma y tira hacia arriba llevando los codos hacia abajo.'],
  ['Jalón con agarre neutro', 'Espalda', 'Polea alta y agarre neutro', 'Tira del agarre hacia la parte alta del pecho con las palmas enfrentadas y controla la subida.'],
  ['Jalón con brazos rectos', 'Espalda', 'Polea alta', 'Con los codos apenas flexionados, lleva la barra hacia los muslos y vuelve despacio.'],
  ['Remo con banda sentado', 'Espalda', 'Banda elástica', 'Sujeta la banda a un punto fijo frente a ti y tira de los extremos hacia el abdomen.'],

  ['Sentadilla goblet', 'Piernas', 'Mancuerna o pesa rusa', 'Sostén la carga junto al pecho, baja flexionando caderas y rodillas y sube con los pies firmes.'],
  ['Sentadilla frontal', 'Piernas', 'Barra', 'Apoya la barra sobre la parte delantera de los hombros y mantén los codos elevados al bajar y subir.'],
  ['Sentadilla hack', 'Piernas', 'Máquina hack', 'Mantén la espalda apoyada, baja la plataforma con control y empuja con ambos pies.'],
  ['Sentadilla búlgara', 'Piernas', 'Mancuernas y banco', 'Apoya un pie detrás en el banco y baja doblando la rodilla de la pierna delantera.'],
  ['Extensión de cuádriceps', 'Piernas', 'Máquina', 'Ajusta el rodillo sobre los tobillos, extiende las rodillas y baja despacio.'],
  ['Curl femoral sentado', 'Piernas', 'Máquina', 'Con los muslos sujetos, flexiona las rodillas para bajar el rodillo y vuelve con control.'],
  ['Peso muerto rumano a una pierna', 'Piernas', 'Mancuerna', 'Lleva una pierna hacia atrás e inclina el torso desde la cadera de la pierna de apoyo.'],
  ['Zancadas hacia atrás', 'Piernas', 'Peso corporal o mancuernas', 'Da un paso atrás, flexiona ambas rodillas y vuelve empujando con el pie delantero.'],

  ['Press Arnold', 'Hombros', 'Mancuernas', 'Empieza con las palmas hacia ti y gira las manos hacia adelante mientras empujas por encima de la cabeza.'],
  ['Press de hombros en máquina', 'Hombros', 'Máquina', 'Ajusta los agarres a la altura de los hombros y empuja hacia arriba con la espalda apoyada.'],
  ['Press unilateral con barra anclada', 'Hombros', 'Barra anclada', 'Sujeta el extremo de la barra a la altura del hombro y empújalo hacia arriba y adelante.'],
  ['Elevación lateral en polea', 'Hombros', 'Polea baja', 'De lado a la polea, eleva el brazo hasta la altura del hombro y bájalo lentamente.'],
  ['Elevaciones frontales', 'Hombros', 'Mancuernas', 'Levanta las mancuernas al frente hasta la altura de los hombros y baja sin balancearte.'],
  ['Aperturas inversas en máquina', 'Hombros', 'Máquina de aperturas', 'Con el pecho apoyado, abre los brazos hacia atrás sin subir los hombros.'],
  ['Pájaros con mancuernas', 'Hombros', 'Mancuernas', 'Inclina el torso y abre los brazos hacia los lados con los codos ligeramente flexionados.'],

  ['Curl con barra Z', 'Bíceps', 'Barra Z', 'Flexiona los codos con los brazos pegados al torso y baja la barra despacio.'],
  ['Curl predicador', 'Bíceps', 'Barra Z y banco predicador', 'Apoya los brazos en el banco y flexiona los codos sin despegar los brazos de la almohadilla.'],
  ['Curl inclinado', 'Bíceps', 'Mancuernas y banco inclinado', 'Apoya la espalda y flexiona los codos dejando los brazos a los lados del banco.'],
  ['Curl de concentración', 'Bíceps', 'Mancuerna y banco', 'Apoya el codo contra el interior del muslo y eleva la mancuerna con ese brazo.'],
  ['Curl en polea baja', 'Bíceps', 'Polea baja', 'Sujeta la barra con las palmas hacia arriba y flexiona los codos sin mover el torso.'],

  ['Fondos asistidos', 'Tríceps', 'Máquina asistida', 'Apoya las rodillas en la plataforma, baja flexionando los codos y empuja hacia arriba.'],
  ['Press de banca con agarre cerrado', 'Tríceps', 'Barra y banco', 'Usa un agarre al ancho de los hombros y empuja la barra manteniendo los codos cerca del torso.'],
  ['Press francés con barra Z', 'Tríceps', 'Barra Z y banco', 'Acostado, flexiona los codos para bajar la barra cerca de la frente y vuelve a extenderlos.'],
  ['Patada de tríceps', 'Tríceps', 'Mancuerna', 'Con el brazo junto al torso inclinado, extiende el codo hacia atrás y vuelve lentamente.'],
  ['Flexiones diamante', 'Tríceps', 'Peso corporal', 'Coloca las manos juntas debajo del pecho, flexiona los codos y empuja manteniendo el torso alineado.'],

  ['Crunch inverso', 'Abdomen', 'Colchoneta', 'Con las rodillas flexionadas, eleva la pelvis hacia las costillas y bájala despacio.'],
  ['Crunch en polea', 'Abdomen', 'Polea alta y cuerda', 'Arrodíllate y acerca las costillas a la pelvis manteniendo las manos junto a la cabeza.'],
  ['Elevaciones de piernas en el suelo', 'Abdomen', 'Colchoneta', 'Eleva las piernas con el abdomen firme y bájalas hasta donde puedas mantener la zona lumbar estable.'],
  ['Bicicleta abdominal', 'Abdomen', 'Colchoneta', 'Alterna llevando cada hombro hacia la rodilla contraria mientras extiendes la otra pierna.'],
  ['Bicho muerto', 'Abdomen', 'Colchoneta', 'Boca arriba, extiende un brazo y la pierna contraria sin arquear la espalda. Alterna lados.'],
  ['Press Pallof', 'Abdomen', 'Polea o banda elástica', 'De lado al punto de anclaje, empuja el agarre al frente sin que el torso gire.'],
  ['Leñador en polea', 'Abdomen', 'Polea alta', 'Lleva el agarre en diagonal hacia la cadera contraria y vuelve despacio.'],
  ['Plancha con toque de hombros', 'Abdomen', 'Peso corporal', 'Desde una plancha alta, toca el hombro contrario con una mano y alterna con la cadera estable.'],

  ['Balanceo con pesa rusa', 'Cuerpo completo', 'Pesa rusa', 'Impulsa la pesa hacia adelante al extender la cadera y acompaña su regreso llevando la cadera atrás.'],
  ['Peso muerto sumo', 'Cuerpo completo', 'Barra', 'Separa los pies, toma la barra entre las piernas y levántala extendiendo caderas y rodillas.'],
  ['Remo renegado', 'Cuerpo completo', 'Mancuernas', 'Desde una plancha con los pies separados, rema con una mancuerna y alterna sin girar la cadera.'],
  ['Burpees', 'Cuerpo completo', 'Peso corporal', 'Apoya las manos en el suelo, lleva los pies atrás a una plancha y vuelve de pie.'],
  ['Zancada con press', 'Cuerpo completo', 'Mancuernas', 'Haz una zancada hacia atrás y empuja las mancuernas por encima de la cabeza al ponerte de pie.'],

  ['Elevación de cadera con barra (hip thrust)', 'Glúteos', 'Barra y banco', 'Apoya la parte alta de la espalda en el banco y eleva la cadera hasta alinear hombros, cadera y rodillas.'],
  ['Puente de glúteos', 'Glúteos', 'Colchoneta', 'Con los pies apoyados y las rodillas flexionadas, eleva la cadera desde el suelo y baja despacio.'],
  ['Puente de glúteos a una pierna', 'Glúteos', 'Colchoneta', 'Sostén una pierna en el aire y eleva la cadera empujando el suelo con el otro pie.'],
  ['Patada de glúteo en polea', 'Glúteos', 'Polea baja y tobillera', 'Lleva una pierna hacia atrás con el torso estable y regresa con control.'],
  ['Abducción de cadera en máquina', 'Glúteos', 'Máquina de abductores', 'Separa las rodillas contra las almohadillas con la espalda apoyada y vuelve lentamente.'],
  ['Caminata lateral con banda', 'Glúteos', 'Minibanda', 'Con rodillas algo flexionadas, da pasos laterales manteniendo la tensión de la banda.'],
  ['Subida al cajón', 'Glúteos', 'Cajón estable y mancuernas', 'Apoya todo el pie sobre el cajón, sube empujando con esa pierna y baja con control.'],

  ['Elevación de talones sentada', 'Pantorrillas', 'Máquina sentada', 'Con las rodillas flexionadas bajo la almohadilla, eleva y baja los talones con control.'],
  ['Elevación de talón a una pierna', 'Pantorrillas', 'Peso corporal y escalón', 'Apoya el antepié en el escalón y sube y baja el talón manteniendo el equilibrio.'],
  ['Elevación de talones en prensa', 'Pantorrillas', 'Prensa de piernas', 'Con los antepiés en la plataforma y las rodillas estables, empuja con los tobillos y regresa despacio.'],
  ['Elevación de talones con mancuernas', 'Pantorrillas', 'Mancuernas', 'De pie con una mancuerna a cada lado, sube sobre la punta de ambos pies y baja despacio.'],
  ['Elevación de talones con rodillas flexionadas', 'Pantorrillas', 'Peso corporal y pared', 'Apóyate en la pared, flexiona un poco las rodillas y mantén esa posición al elevar los talones.'],

  ['Curl de muñeca con mancuernas', 'Antebrazos', 'Mancuernas y banco', 'Apoya los antebrazos con las palmas hacia arriba y mueve las mancuernas desde las muñecas.'],
  ['Extensión de muñeca', 'Antebrazos', 'Mancuernas y banco', 'Apoya los antebrazos con las palmas hacia abajo y eleva el dorso de las manos.'],
  ['Curl inverso con barra Z', 'Antebrazos', 'Barra Z', 'Sujeta la barra con las palmas hacia abajo y flexiona los codos con las muñecas rectas.'],
  ['Pronación con mancuerna', 'Antebrazos', 'Mancuerna', 'Con el codo apoyado, gira el antebrazo hasta orientar la palma hacia abajo y vuelve.'],
  ['Flexión de dedos con barra', 'Antebrazos', 'Barra', 'Deja que la barra ruede hacia los dedos y cierra la mano para devolverla a la palma.'],

  ['Encogimientos con mancuernas', 'Trapecios', 'Mancuernas', 'Eleva los hombros hacia las orejas con los brazos relajados y baja lentamente.'],
  ['Encogimientos con barra', 'Trapecios', 'Barra', 'Sujeta la barra frente a los muslos y eleva ambos hombros sin doblar los codos.'],
  ['Tirón a la cara en polea (face pull)', 'Trapecios', 'Polea y cuerda', 'Tira de la cuerda hacia el rostro abriendo los codos y vuelve con control.'],
  ['Elevaciones en Y con banco', 'Trapecios', 'Mancuernas y banco inclinado', 'Con el pecho apoyado, eleva los brazos en diagonal para formar una Y y bájalos despacio.'],
  ['Retracciones escapulares en barra', 'Trapecios', 'Barra fija', 'Desde la suspensión, baja las escápulas para elevar un poco el cuerpo con los brazos rectos.'],
] as const satisfies readonly (readonly [string, ExerciseInput['muscle'], string, string])[];

export const expandedSeed: ExerciseInput[] = additionalEntries.map(([name, muscle, equipment, instructions]) => (
  { name, muscle, equipment, instructions }
));

const fs = require('fs');
const path = require('path');

// Output file
const outputFile = path.join(__dirname, '..', 'data', 'preguntas_licenciatura.json');

// --- Helper Functions ---
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(array) {
    return array.sort(() => 0.5 - Math.random());
}

// --- Question Generators by Subject ---

const subjects = [
    { name: "HABILIDAD VERBAL", count: 16 },
    { name: "HABILIDAD MATEMÁTICA", count: 16 },
    { name: "ESPAÑOL", count: 12 },
    { name: "MATEMÁTICAS", count: 12 },
    { name: "BIOLOGÍA", count: 12 },
    { name: "QUÍMICA", count: 12 },
    { name: "FÍSICA", count: 12 },
    { name: "HISTORIA", count: 12 },
    { name: "GEOGRAFÍA", count: 12 },
    { name: "FORMACIÓN CÍVICA Y ÉTICA", count: 12 }
];

// --- Data Banks (Simplified for script length, but capable of generating variety) ---

// --- Expanded Data Banks ---

const vocabWords = [
    { word: "Oprobio", syn: "Deshonra", ant: "Alabanza", dist: ["Alivio", "Engaño", "Silencio"] },
    { word: "Mendaz", syn: "Mentiroso", ant: "Veraz", dist: ["Mendigo", "Pobre", "Asesino"] },
    { word: "Inicuo", syn: "Injusto", ant: "Equitativo", dist: ["Inocente", "Pecador", "Débil"] },
    { word: "Sempiterno", syn: "Perpetuo", ant: "Efímero", dist: ["Peligroso", "Sagrado", "Triste"] },
    { word: "Hermenéutica", syn: "Interpretación", ant: "Confusión", dist: ["Filosofía", "Escritura", "Ciencia"] },
    { word: "Sintaxis", syn: "Estructura", ant: "Desorden", dist: ["Ortografía", "Verbo", "Dialecto"] }
];

const analogies = [
    { q: "EPISTEMOLOGÍA es a CONOCIMIENTO como:", a: "ONTOLOGÍA es a EL SER", d: ["ÉTICA es a RELIGIÓN", "LÓGICA es a NÚMERO", "ESTÉTICA es a ARTE"] },
    { q: "ISQUEMIA es a FLUJO SANGUÍNEO como:", a: "AMNESIA es a MEMORIA", d: ["GLAUCOMA es a VISTA", "ARRITMIA es a CORAZÓN", "NEUMONÍA es a PULMÓN"] },
    { q: "CÓDICE es a PERGAMINO como:", a: "LIBRO es a PAPEL", d: ["ESTELA es a PIEDRA", "COMPUTADORA es a SILICIO", "PINTURA es a LIENZO"] },
    { q: "RUTEFORD es a NÚCLEO ATÓMICO como:", a: "BOHR es a ÓRBITAS CUANTIZADAS", d: ["NEWTON es a GRAVEDAD", "EINSTEIN es a FOTONES", "THOMSON es a ELECTRONES"] }
];

const historyFacts = [
    { q: "¿Cuál fue el objetivo principal de la Doctrina Truman durante la Guerra Fría?", a: "Contener la expansión global del comunismo soviético", d: ["Fomentar el comercio mundial tras la Segunda Guerra", "Crear la Organización de Naciones Unidas (ONU)", "Establecer bases militares en América Latina"] },
    { q: "Conflicto bélico de 1904 que evidenció el declive del Imperio Zarista y fortaleció el expansionismo asiático:", a: "Guerra Ruso-Japonesa", d: ["Guerra de los Bóers", "Rebelión de los Bóxers", "Guerra de Crimea"] },
    { q: "Durante el gobierno de Lázaro Cárdenas, ¿qué institución se creó para concentrar a las masas obreras bajo la tutela del Estado?", a: "CTM (Confederación de Trabajadores de México)", d: ["CROM (Confederación Regional Obrera Mexicana)", "CGT (Confederación General de Trabajadores)", "SME (Sindicato Mexicano de Electricistas)"] },
    { q: "El Tratado de Tlatelolco, impulsado por Alfonso García Robles en 1967, proscribió en América Latina y el Caribe:", a: "La proliferación de armas nucleares", d: ["La intervención militar de EE. UU.", "El tráfico de estupefacientes", "Los regímenes dictatoriales de derecha"] },
    { q: "En la Historia Universal, ¿qué evento detonó formalmente el estallido de la Primera Guerra Mundial en 1914?", a: "El asesinato del archiduque Francisco Fernando en Sarajevo", d: ["El hundimiento del RMS Lusitania", "La invasión de Alemania a Polonia", "La firma de la Triple Entente"] },
    { q: "¿Qué ley de Reforma eliminó el fuero eclesiástico y militar en México, permitiendo la igualdad civil ante la ley?", a: "Ley Juárez", d: ["Ley Lerdo", "Ley Iglesias", "Ley Lafragua"] }
];

const biologyFacts = [
    { q: "En el proceso de transcripción eucariota, la enzima encargada de sintetizar el ARN mensajero a partir de la hebra de ADN es la:", a: "ARN polimerasa II", d: ["ADN polimerasa III", "Helicasa", "Transcriptasa inversa"] },
    { q: "¿Qué tipo de enlace químico intermolecular es responsable de mantener unidas las dos cadenas de la doble hélice de ADN?", a: "Puentes de hidrógeno", d: ["Enlaces fosfodiéster", "Fuerzas de Van der Waals", "Enlaces peptídicos"] },
    { q: "Teoría evolutiva propuesta por Gould y Eldredge que postula que los cambios evolutivos ocurren en periodos cortos de tiempo seguidos por largas eras de estasis:", a: "Equilibrio puntuado", d: ["Gradualismo filogenético", "Selección direccional", "Deriva génica neutra"] },
    { q: "En el metabolismo celular aeróbico, ¿cuántos ATP netos produce aproximadamente la glucólisis por molécula de glucosa?", a: "2 ATP", d: ["36 ATP", "4 ATP", "38 ATP"] },
    { q: "Las células T citotóxicas (CD8+) del sistema inmunológico destruyen células infectadas principalmente mediante la liberación de:", a: "Perforinas y granzimas", d: ["Inmunoglobulinas", "Histamina", "Citoquinas pro-inflamatorias"] },
    { q: "En un cruce dihíbrido Mendeliano entre heterocigotos (AaBb x AaBb), ¿cuál es la proporción fenotípica esperada?", a: "9:3:3:1", d: ["3:1", "1:2:1", "1:1:1:1"] }
];

const chemistryFacts = [
    { q: "De acuerdo con la teoría de Brønsted-Lowry, una base se define estrictamente como una especie química que:", a: "Acepta un protón (H⁺)", d: ["Dona un protón (H⁺)", "Dona un par de electrones", "Libera iones OH⁻ en solución acuosa"] },
    { q: "¿Cuál es la hibridación teórica del átomo de carbono central en una molécula de eteno (C₂H₄)?", a: "sp²", d: ["sp³", "sp", "sp³d"] },
    { q: "Un proceso termodinámico que cumple con ΔH < 0 y ΔS > 0 será a temperatura y presión constantes:", a: "Siempre espontáneo (ΔG negativo)", d: ["Nunca espontáneo", "Espontáneo solo a bajas temperaturas", "Espontáneo solo a altas temperaturas"] },
    { q: "Estado de oxidación del Manganeso en el anión permanganato (MnO₄⁻):", a: "+7", d: ["+5", "+6", "+4"] },
    { q: "En cinética química, la adición de un catalizador aumenta la velocidad de reacción debido a que:", a: "Proporciona una ruta alternativa de menor energía de activación", d: ["Desplaza el equilibrio hacia los productos", "Aumenta la energía cinética promedio de las moléculas", "Eleva el calor de formación de la reacción"] },
    { q: "Según el principio de Le Châtelier, en una reacción gaseosa exotérmica, para favorecer la producción de reactivos se debe:", a: "Aumentar la temperatura", d: ["Reducir el volumen", "Extraer productos del sistema", "Aumentar la presión total"] }
];

const physicsFacts = [
    { q: "De acuerdo con la Ley de Faraday-Lenz, la magnitud de la f.e.m. inducida en una espira cerrada es directamente proporcional a:", a: "La tasa de cambio del flujo magnético temporal", d: ["La intensidad del campo magnético espacial", "La constante dieléctrica del vacío", "La resistencia eléctrica de la espira"] },
    { q: "Si un satélite orbita a una distancia 'R' del centro de la Tierra, y es reubicado a una órbita '2R', su fuerza de atracción gravitacional será:", a: "Una cuarta parte de la original", d: ["La mitad de la original", "Doble de la original", "Idéntica, por conservación"] },
    { q: "Fenómeno ondulatorio responsable de que una onda sonora o luminosa pueda rodear los bordes de un obstáculo en su trayectoria plana:", a: "Difracción", d: ["Refracción", "Reflexión total interna", "Interferencia destructiva"] },
    { q: "En un proceso adiabático ideal realizado sobre un gas, si el gas realiza un trabajo positivo hacia el exterior, su energía interna:", a: "Disminuye", d: ["Permanece constante", "Aumenta", "Es completamente nula"] },
    { q: "Dos resistores de 4Ω y 6Ω conectados en paralelo. ¿Cuál es su resistencia equivalente?", a: "2.4 Ω", d: ["10 Ω", "2 Ω", "1.5 Ω"] },
    { q: "Basado en la Relatividad Especial, un objeto masivo que viaja a velocidades cercanas a 'c' experimenta respecto a un observador en reposo:", a: "Dilatación de su tiempo propio y contracción de longitud", d: ["Aumento de longitud y aceleración espacial", "Reducción de su masa inercial", "Flujo inverso de su línea temporal"] }
];

const geographyFacts = [
    { q: "¿Qué fuerza geofísica es la responsable principal de la desviación hacia la derecha (en el Hemisferio Norte) de las corrientes marinas y los vientos alisios?", a: "Efecto de Coriolis", d: ["Atracción gravitacional de la Luna", "Calentamiento asimétrico del Ecuador", "Deriva continental"] },
    { q: "País asiático que tras la desintegración de la URSS, controla la vasta región de Siberia y sus enormes recursos gasíferos:", a: "Rusia", d: ["China", "Kazajistán", "Mongolia"] },
    { q: "Es el estado de la República Mexicana históricamente líder indiscutible en la producción volumétrica de Plata a nivel mundial:", a: "Zacatecas", d: ["Guerrero", "Durango", "Sonora"] },
    { q: "La meseta del Tíbet, la más alta y extensa del mundo, es producto de la colisión tectónica a nivel convergente entre las placas:", a: "Indoaustraliana y Euroasiática", d: ["Pacífica y Norteamericana", "Nazca y Sudamericana", "Africana y Euroasiática"] },
    { q: "Índice socioeconómico multidimensional formulado por el PNUD que mide: Esperanza de vida, Educación y PIB per cápita:", a: "Índice de Desarrollo Humano (IDH)", d: ["Producto Nacional Bruto (PNB)", "Índice de Gini", "Índice de Marginación Social"] }
];

const civicsFacts = [
    { q: "Corriente filosófica y jurídica fundamental del constitucionalismo que argumenta que el humano posee derechos inherentes desde su nacimiento por el mero hecho de serlo:", a: "Iusnaturalismo", d: ["Iuspositivismo", "Contrato social rousseauniano", "Utilitarismo de Bentham"] },
    { q: "¿Qué mecanismo de defensa constitucional mexicano sirve para proteger los derechos humanos contra actos de autoridad violatorios?", a: "Juicio de Amparo", d: ["Controversia Constitucional", "Acción de Inconstitucionalidad", "Hábeas Corpus preventivo"] },
    { q: "El Tribunal Electoral del Poder Judicial de la Federación (TEPJF) es la máxima autoridad jurisdiccional en materia electoral, excepto en cuestiones de:", a: "Acciones de inconstitucionalidad de leyes electorales", d: ["Impugnaciones en elecciones federales", "Derechos político-electorales del ciudadano", "Calificación final de elección presidencial"] },
    { q: "Doctrina económica aplicada desde finales del siglo XX caracterizada por desregulación financiera, privatizaciones y apertura al libre mercado:", a: "Neoliberalismo", d: ["Keynesianismo", "Estado de Bienestar", "Mercantilismo"] }
];

const spanishFacts = [
    { q: "Movimiento literario latinoamericano de la segunda mitad del siglo XX, que entrelazó innovaciones narrativas complejas con realidades mágicas y míticas hispanoamericanas:", a: "El 'Boom' Latinoamericano", d: ["Modernismo rubendariano", "Vanguardismo (Creacionismo/Ultraísmo)", "Realismo costumbrista"] },
    { q: "Identifica la figura retórica macrorreferencial predominante en 'Érase un hombre a una nariz pegado':", a: "Hipérbole estricta", d: ["Metonimia", "Sinécdoque", "Alegoría moral"] },
    { q: "Tipo penal de oración subordinada que funciona estructuralmente como modificador directo de un sustantivo dentro del sujeto o predicado:", a: "Oración subordinada adjetiva", d: ["Oración coordinada disyuntiva", "Subordinada sustantiva de CD", "Subordinada adverbial concesiva"] },
    { q: "Autor considerado el máximo exponente del Siglo de Oro español en el teatro (creador de 'La vida es sueño'):", a: "Pedro Calderón de la Barca", d: ["Lope de Vega", "Tirso de Molina", "Miguel de Cervantes Saavedra"] },
    { q: "En los paradigmas de la investigación científica, ¿qué tipo de texto se utiliza estrictamente para informar sobre hechos verificables, datos duros y evitar ambigüedades interpretativas?", a: "Texto Científico Expositivo", d: ["Ensayo Argumentativo Filosófico", "Monografía Histórica", "Crónica Literaria"] }
];

// --- Generators ---

function generateVerbalAbilityQ(index) {
    const type = index % 3;
    if (type === 0 && vocabWords.length > 0) {
        const item = vocabWords[index % vocabWords.length];
        return {
            pregunta: `Seleccione el sinónimo de la palabra: ${item.word.toUpperCase()}`,
            correcta: item.syn,
            distractores: item.dist
        };
    } else if (type === 1 && vocabWords.length > 0) {
        const item = vocabWords[index % vocabWords.length];
        return {
            pregunta: `Seleccione el antónimo de la palabra: ${item.word.toUpperCase()}`,
            correcta: item.ant,
            distractores: item.dist
        };
    } else {
        const item = analogies[index % analogies.length];
        return {
            pregunta: `Complete la analogía: ${item.q}`,
            correcta: item.a,
            distractores: item.d
        };
    }
}

function generateMathAbilityQ(index) {
    const type = index % 3;
    if (type === 0) {
        // Sucesiones complejas
        const ratio = randomInt(2, 5);
        const add = randomInt(1, 4);
        const start = randomInt(1, 5);
        const s1 = start;
        const s2 = s1 * ratio + add;
        const s3 = s2 * ratio + add;
        const s4 = s3 * ratio + add;
        const next = s4 * ratio + add;
        return {
            pregunta: `¿Qué número sigue en la serie compleja: ${s1}, ${s2}, ${s3}, ${s4}, ...?`,
            correcta: next.toString(),
            distractores: [(next + ratio).toString(), (next - add).toString(), (next * 2).toString()]
        };
    } else if (type === 1) {
        // Spatial reasoning (Poliedros)
        return {
            pregunta: "Si se despliega un icosaedro regular, ¿cuántas caras triangulares en total lo conforman?",
            correcta: "20",
            distractores: ["12", "8", "6"]
        };
    } else {
        // Probabilidad
        const total = randomInt(20, 40);
        const mujeres = randomInt(10, total - 5);
        const mujeresAprobadas = randomInt(5, mujeres - 2);
        return {
            pregunta: `En una clase de ${total} alumnos, ${mujeres} son mujeres. Si ${mujeresAprobadas} mujeres aprobaron el examen, ¿cuál es la probabilidad de que al elegir un alumno al azar, sea mujer y haya aprobado?`,
            correcta: `${mujeresAprobadas}/${total}`,
            distractores: [`${mujeresAprobadas}/${mujeres}`, `${mujeres}/${total}`, "1/2"]
        };
    }
}

function generateMathQ() {
    const type = randomInt(0, 4);
    if (type === 0) { // Algebra avanzada
        const a = randomInt(2, 5);
        const b = randomInt(1, 10);
        const c = randomInt(-10, 10);
        return {
            pregunta: `Resuelve la ecuación cuadrática: ${a}x² + ${b}x + ${c} = 0. ¿Cuál es la naturaleza de las raíces?`,
            correcta: (b * b - 4 * a * c) > 0 ? "Dos raíces reales distintas" : (b * b - 4 * a * c) === 0 ? "Una raíz real doble" : "Dos raíces complejas",
            distractores: ["No tiene solución", "Infinitas soluciones", "Raíz única imaginaria"]
        };
    } else if (type === 1) { // Funciones
        return {
            pregunta: "Si f(x) = 2x + 3 y g(x) = x², ¿cuál es (f ∘ g)(2)?",
            correcta: "11",
            distractores: ["7", "9", "13"]
        };
    } else if (type === 2) { // Derivadas básicas
        return {
            pregunta: "¿Cuál es la derivada de f(x) = 3x² + 2x - 5?",
            correcta: "6x + 2",
            distractores: ["3x + 2", "6x - 5", "3x² + 2"]
        };
    } else if (type === 3) { // Logaritmos
        return {
            pregunta: "¿Cuánto vale log₁₀(1000)?",
            correcta: "3",
            distractores: ["10", "100", "1000"]
        };
    } else { // Trigonometría
        return {
            pregunta: "¿Valor de sen(90°)?",
            correcta: "1",
            distractores: ["0", "√2/2", "√3/2"]
        };
    }
}

function generateSubjectQ(subject, index) {
    let pool = [];
    if (subject === "HISTORIA") pool = historyFacts;
    if (subject === "BIOLOGÍA") pool = biologyFacts;
    if (subject === "QUÍMICA") pool = chemistryFacts;
    if (subject === "FÍSICA") pool = physicsFacts;
    if (subject === "GEOGRAFÍA") pool = geographyFacts;
    if (subject === "FORMACIÓN CÍVICA Y ÉTICA") pool = civicsFacts;
    if (subject === "ESPAÑOL") pool = spanishFacts;

    if (pool.length === 0) {
        // Fallback for unconfigured subjects
        return {
            pregunta: `Pregunta de ${subject} (Tema ${index + 1})`,
            correcta: "Opción Correcta",
            distractores: ["Opción Incorrecta A", "Opción Incorrecta B", "Opción Incorrecta C"]
        };
    }

    // Pick random from pool or cycle
    const item = pool[index % pool.length];
    return {
        pregunta: item.q,
        correcta: item.a,
        distractores: item.d
    };

}


// --- Main Generation Loop ---

const configurations = [
    // Bachillerato (Standard COMIPEMS - 128) - Generado por generate_exams.js, pero si se llama aquí, lo dejamos.
    // Licenciatura UNAM (120 preguntas)
    { 
      filename: 'preguntas_licenciatura_UNAM_1.json', university: 'UNAM', area: '1', 
      subjects: [ {name: "MATEMÁTICAS", count: 26}, {name: "FÍSICA", count: 16}, {name: "QUÍMICA", count: 10}, {name: "BIOLOGÍA", count: 10}, {name: "ESPAÑOL", count: 18}, {name: "LITERATURA", count: 10}, {name: "HISTORIA", count: 20}, {name: "GEOGRAFÍA", count: 10} ] 
    },
    { 
      filename: 'preguntas_licenciatura_UNAM_2.json', university: 'UNAM', area: '2', 
      subjects: [ {name: "MATEMÁTICAS", count: 24}, {name: "FÍSICA", count: 12}, {name: "QUÍMICA", count: 13}, {name: "BIOLOGÍA", count: 13}, {name: "ESPAÑOL", count: 18}, {name: "LITERATURA", count: 10}, {name: "HISTORIA", count: 20}, {name: "GEOGRAFÍA", count: 10} ] 
    },
    { 
      filename: 'preguntas_licenciatura_UNAM_3.json', university: 'UNAM', area: '3', 
      subjects: [ {name: "MATEMÁTICAS", count: 24}, {name: "FÍSICA", count: 10}, {name: "QUÍMICA", count: 10}, {name: "BIOLOGÍA", count: 10}, {name: "ESPAÑOL", count: 18}, {name: "LITERATURA", count: 10}, {name: "HISTORIA", count: 28}, {name: "GEOGRAFÍA", count: 10} ] 
    },
    { 
      filename: 'preguntas_licenciatura_UNAM_4.json', university: 'UNAM', area: '4', 
      subjects: [ {name: "MATEMÁTICAS", count: 22}, {name: "FÍSICA", count: 10}, {name: "QUÍMICA", count: 10}, {name: "BIOLOGÍA", count: 10}, {name: "ESPAÑOL", count: 18}, {name: "LITERATURA", count: 10}, {name: "HISTORIA", count: 20}, {name: "GEOGRAFÍA", count: 10}, {name: "FILOSOFÍA", count: 10} ] 
    },
    // Licenciatura IPN (Ajustado a 120 preguntas según la solicitud)
    { 
      filename: 'preguntas_licenciatura_IPN_IyCFM.json', university: 'IPN', area: 'IyCFM', 
      subjects: [ {name: "MATEMÁTICAS", count: 40}, {name: "FÍSICA", count: 30}, {name: "QUÍMICA", count: 20}, {name: "ESPAÑOL", count: 15}, {name: "HISTORIA", count: 15} ] 
    },
    { 
      filename: 'preguntas_licenciatura_IPN_CMB.json', university: 'IPN', area: 'CMB', 
      subjects: [ {name: "MATEMÁTICAS", count: 20}, {name: "FÍSICA", count: 20}, {name: "QUÍMICA", count: 25}, {name: "BIOLOGÍA", count: 35}, {name: "ESPAÑOL", count: 10}, {name: "HISTORIA", count: 10} ] 
    },
    { 
      filename: 'preguntas_licenciatura_IPN_CSyA.json', university: 'IPN', area: 'CSyA', 
      subjects: [ {name: "MATEMÁTICAS", count: 20}, {name: "ESPAÑOL", count: 25}, {name: "HISTORIA", count: 25}, {name: "GEOGRAFÍA", count: 25}, {name: "LITERATURA", count: 25} ] 
    }
];

const versions = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

configurations.forEach(config => {
    console.log(`Generating files for ${config.university || 'General'} - ${config.area}...`);
    const finalData = {};
    const outputFile = path.join(__dirname, '..', 'data', config.filename);

    versions.forEach(ver => {
        const examQuestions = [];
        let idCounter = 1;

        // Determine counts. Use config.subjects
        let localSubjects = config.subjects ? [...config.subjects] : [...subjects];


        // Randomize order for versions other than A
        if (ver !== 'A') {
            localSubjects = shuffle(localSubjects);
        }

        localSubjects.forEach(subj => {
            for (let i = 0; i < subj.count; i++) {
                let qData;
                if (subj.name === "HABILIDAD VERBAL") {
                    qData = generateVerbalAbilityQ(i + (ver.charCodeAt(0)));
                } else if (subj.name === "HABILIDAD MATEMÁTICA") {
                    qData = generateMathAbilityQ(i + (ver.charCodeAt(0)));
                } else if (subj.name === "MATEMÁTICAS") {
                    qData = generateMathQ();
                } else {
                    qData = generateSubjectQ(subj.name, i + (ver.charCodeAt(0)));
                }

                const options = shuffle([qData.correcta, ...qData.distractores]);
                const correctIndex = options.indexOf(qData.correcta);
                const correctLetter = ['A', 'B', 'C', 'D'][correctIndex];

                examQuestions.push({
                    id: idCounter++,
                    materia: subj.name,
                    pregunta: qData.pregunta,
                    opciones: options,
                    respuestaCorrecta: correctLetter
                });
            }
        });

        finalData[ver] = examQuestions;
    });

    fs.writeFileSync(outputFile, JSON.stringify(finalData, null, 2));
    console.log(`Saved ${config.filename}`);
});

console.log("All generation complete.");

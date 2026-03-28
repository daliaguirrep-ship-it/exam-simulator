const fs = require('fs');
const path = require('path');

// Output file
const outputFile = path.join(__dirname, '..', 'data', 'preguntas_bachillerato.json');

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
    { word: "Basto", syn: "Tosco", ant: "Delicado", dist: ["Amplio", "Extenso", "Limpio"] },
    { word: "Inexorable", syn: "Implacable", ant: "Flexible", dist: ["Inevitable", "Suave", "Posible"] },
    { word: "Paliativo", syn: "Calmante", ant: "Agravante", dist: ["Doloroso", "Definitivo", "Cierto"] },
    { word: "Paradigma", syn: "Modelo", ant: "Desorden", dist: ["Ejemplo", "Caos", "Mentira"] },
    { word: "Subrepticio", syn: "Oculto", ant: "Evidente", dist: ["Claro", "Rápido", "Falso"] },
    { word: "Vernáculo", syn: "Nativo", ant: "Extranjero", dist: ["Malo", "Antiguo", "Nuevo"] },
    { word: "Pusilánime", syn: "Cobarde", ant: "Valiente", dist: ["Pequeño", "Débil", "Ciego"] },
    { word: "Efímero", syn: "Fugaz", ant: "Perenne", dist: ["Eterno", "Largo", "Pesado"] }
];

const analogies = [
    { q: "ANARQUÍA es a ORDEN como:", a: "TENTATIVA es a ÉXITO", d: ["LUZ es a OSCURIDAD", "LEY es a JUSTICIA", "SISTEMA es a CAOS"] },
    { q: "ORTO es a OCASO como:", a: "PRÓLOGO es a EPÍLOGO", d: ["DÍA es a LUZ", "NACIMIENTO es a MUERTE", "PRINCIPIO es a MITAD"] },
    { q: "PATÓGENO es a ENFERMEDAD como:", a: "MOTIVACIÓN es a LOGRO", d: ["MÉDICO es a SALUD", "VIRUS es a BACTERIA", "SÍNTOMA es a CURA"] },
    { q: "MADERA es a CARPINTERO como:", a: "MÁRMOL es a ESCULTOR", d: ["PINTURA es a PINTOR", "MÚSICA es a COMPOSITOR", "HERRAMIENTA es a MECÁNICO"] },
    { q: "ESTRELLA es a CONSTELACIÓN como:", a: "ISLA es a ARCHIPIÉLAGO", d: ["ÁRBOL es a BOSQUE", "SOLDADO es a EJÉRCITO", "NUBE es a CIELO"] }
];

const historyFacts = [
    { q: "Periodo histórico caracterizado por tensiones geopolíticas entre EE. UU. y la URSS sin enfrentamiento armado directo:", a: "Guerra Fría", d: ["Paz Armada", "Segunda Guerra Mundial", "Globalización"] },
    { q: "¿Qué documento firmado en 1917 introdujo garantías sociales como el artículo 27 y 123 en México?", a: "Constitución de 1917", d: ["Plan de Ayala", "Tratados de Teoloyucan", "Plan de San Luis"] },
    { q: "Evento que marca convencionalmente el inicio de la Edad Moderna:", a: "Caída de Constantinopla", d: ["Descubrimiento de América", "Revolución Francesa", "Caída del Imperio Romano de Occidente"] },
    { q: "¿En qué consistió la etapa de organización de la Independencia de México?", a: "Definición de lineamientos políticos y creación de congresos (Sentimientos de la Nación)", d: ["Inicio de la lucha armada por Hidalgo", "Alianza de Iturbide y Guerrero", "Muerte de Morelos y guerra de guerrillas"] },
    { q: "Característica de los regímenes totalitarios del periodo de entreguerras:", a: "Control absoluto del Estado y represión a la oposición", d: ["Fomento a la democracia y libre comercio", "Descentralización del poder político", "Respeto a los derechos humanos universales"] },
    { q: "Durante el Porfiriato, ¿qué sector económico recibió mayor inversión extranjera?", a: "Ferrocarriles y Minería", d: ["Agricultura de subsistencia", "Industria textil", "Comercio marítimo"] }
];

const biologyFacts = [
    { q: "Tipo de enlace que une a los aminoácidos en la formación de proteínas:", a: "Peptídico", d: ["Fosfodiéster", "Glucosídico", "Iónico"] },
    { q: "Fase de la mitosis donde los cromosomas se alinean en el ecuador de la célula:", a: "Metafase", d: ["Profase", "Anafase", "Telofase"] },
    { q: "Organismo que obtiene energía oxidando compuestos inorgánicos sin usar luz solar:", a: "Quimioautótrofo", d: ["Fotoautótrofo", "Heterótrofo", "Parásito"] },
    { q: "En la cadena trófica, ¿qué nivel ocupan los organismos herbívoros?", a: "Consumidores primarios", d: ["Productores", "Consumidores secundarios", "Descomponedores"] },
    { q: "Proceso metabólico que ocurre en ausencia de oxígeno formando ácido láctico o etanol:", a: "Fermentación", d: ["Ciclo de Krebs", "Fosforilación oxidativa", "Glucólisis aerobia"] },
    { q: "La teoría de la selección natural postula que:", a: "Los organismos mejor adaptados sobreviven y se reproducen", d: ["Los caracteres adquiridos se heredan", "Las mutaciones siempre son benéficas", "La vida surge por generación espontánea"] }
];

const chemistryFacts = [
    { q: "Si un elemento 'X' pertenece al grupo VIIA (halógenos), ¿cuántos electrones de valencia tiene?", a: "7", d: ["1", "5", "8"] },
    { q: "Tipo de mezcla donde sus componentes no se distinguen a simple vista y no pueden separarse por filtración simple:", a: "Homogénea (Disolución)", d: ["Heterogénea", "Suspensión", "Coloide"] },
    { q: "En la reacción CH₄ + 2O₂ → CO₂ + 2H₂O, ¿qué tipo de reacción ocurre?", a: "Combustión", d: ["Síntesis", "Sustitución simple", "Doble sustitución"] },
    { q: "Al disociarse el HCl en agua, libera iones H⁺. Según Arrhenius, esto se clasifica como:", a: "Ácido", d: ["Base", "Sal", "Óxido"] },
    { q: "El modelo atómico que postula que los electrones giran en órbitas estacionarias cuantizadas fue propuesto por:", a: "Bohr", d: ["Rutherford", "Thomson", "Dalton"] },
    { q: "Método de separación de mezclas basado en las diferentes temperaturas de ebullición:", a: "Destilación", d: ["Decantación", "Cromatografía", "Filtración"] }
];

const physicsFacts = [
    { q: "Un cuerpo de 5 kg es acelerado a 2 m/s². ¿Cuál es la magnitud de la fuerza neta aplicada?", a: "10 N", d: ["7 N", "2.5 N", "20 N"] },
    { q: "Principio que establece que un fluido en movimiento disminuye su presión al aumentar su velocidad:", a: "Principio de Bernoulli", d: ["Principio de Arquímedes", "Principio de Pascal", "Efecto Doppler"] },
    { q: "Si la distancia entre dos cargas puntuales se duplica, ¿qué pasa con la fuerza electrostática entre ellas?", a: "Disminuye a la cuarta parte", d: ["Se reduce a la mitad", "Se duplica", "Se cuadruplica"] },
    { q: "Conversión de energía que ocurre al encender un foco incandescente:", a: "Eléctrica a luminosa y calorífica", d: ["Mecánica a eléctrica", "Química a luminosa", "Eólica a radiante"] },
    { q: "En una onda transversal, la vibración de las partículas del medio es ___ a la dirección de propagación.", a: "Perpendicular", d: ["Paralela", "Diagonal", "Opuesta"] },
    { q: "Cantidad escalar definida como la rapidez de transferencia de energía (Trabajo por unidad de tiempo):", a: "Potencia", d: ["Fuerza", "Momentum", "Aceleración"] }
];

const geographyFacts = [
    { q: "Placa tectónica responsable de la alta sismicidad en la costa sur y suroeste de México:", a: "Placa de Cocos", d: ["Placa del Pacífico", "Placa de Nazca", "Placa Norteamericana"] },
    { q: "Factor geográfico que causa las estaciones del año:", a: "Inclinación del eje terrestre y traslación", d: ["Rotación de la Tierra", "Fases lunares", "Distancia variable al Sol"] },
    { q: "Región natural de México caracterizada por clima seco, vegetación de matorrales y cactáceas (Norte):", a: "Desierto / Estepa", d: ["Selva", "Bosque de coníferas", "Sabana"] },
    { q: "Organismo internacional creado post-WWII para mantener la paz y seguridad:", a: "ONU", d: ["OTAN", "Unión Europea", "FMI"] },
    { q: "Consecuencia económica principal de la globalización:", a: "Apertura de mercados y formación de bloques económicos", d: ["Aumento del proteccionismo", "Sustitución de importaciones", "Aislamiento comercial"] },
    { q: "Concepto demográfico que mide la cantidad de habitantes por kilómetro cuadrado:", a: "Densidad de población", d: ["Tasa de natalidad", "Tasa de mortalidad", "Crecimiento natural"] }
];

const civicsFacts = [
    { q: "Artículo de la Constitución que establece el derecho a la educación laica y gratuita:", a: "Artículo 3°", d: ["Artículo 27°", "Artículo 123°", "Artículo 1°"] },
    { q: "Derecho humano fundamental que protege a toda persona de ser sometida a tortura:", a: "Integridad personal", d: ["Libertad de asociación", "Derecho a la educación", "Igualdad ante la ley"] },
    { q: "Características que definen a la democracia representativa mexicana:", a: "Elección de gobernantes y división de poderes", d: ["Poder hereditario", "Concentración del poder en una figura", "Imposición militar"] },
    { q: "¿En qué radica la soberanía del Estado Mexicano según el artículo 39?", a: "En el pueblo", d: ["En el Presidente", "En la Constitución", "En el Ejército"] },
    { q: "Valor democrático que permite la convivencia pacífica de diferentes culturas e ideologías:", a: "Pluralidad y tolerancia", d: ["Uniformidad ideológica", "Autoritarismo", "Censura"] },
    { q: "Documento que consagra las garantías individuales en el país:", a: "Constitución Política", d: ["Declaración Universal", "Código Civil", "Tratados de Paz"] }
];

const spanishFacts = [
    { q: "Identifica la figura retórica: 'Sus cabellos son oro fino'.", a: "Metáfora", d: ["Símil", "Hipérbole", "Anáfora"] },
    { q: "Acento que sirve para distinguir significados entre palabras que se escriben igual (ej. el / él):", a: "Diacrítico", d: ["Prosódico", "Ortográfico", "Tónico"] },
    { q: "Elemento de la comunicación que descodifica el mensaje:", a: "Receptor", d: ["Emisor", "Canal", "Código"] },
    { q: "En la oración 'Juan compró un libro para su hermano', ¿cuál es el objeto indirecto?", a: "para su hermano", d: ["un libro", "Juan", "compró"] },
    { q: "Tipo de texto cuyo propósito principal es convencer o persuadir al lector:", a: "Argumentativo", d: ["Expositivo", "Descriptivo", "Narrativo"] },
    { q: "Palabra con error ortográfico común corregida:", a: "Estructura", d: ["Extructura", "Hestructura", "Eztructura"] }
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
        // Sucesiones
        const ratio = randomInt(2, 4);
        const start = randomInt(1, 4);
        const series = [start, start * ratio, start * ratio * ratio, start * Math.pow(ratio, 3)];
        const next = start * Math.pow(ratio, 4);
        return {
            pregunta: `¿Qué número sigue en la sucesión geométrica: ${series.join(', ')}, ...?`,
            correcta: next.toString(),
            distractores: [(next + ratio).toString(), (next * 2).toString(), (next - 1).toString()]
        };
    } else if (type === 1) {
        // Spatial reasoning
        return {
            pregunta: "Si se despliega un cubo, ¿cuántas caras cuadradas en total lo conforman?",
            correcta: "6",
            distractores: ["4", "8", "5"]
        };
    } else {
        // Probabilidad
        const a = randomInt(3, 7);
        const b = randomInt(2, 6);
        const total = a + b;
        return {
            pregunta: `En una urna hay ${a} canicas rojas y ${b} azules. ¿Cuál es la probabilidad de sacar una roja al azar?`,
            correcta: `${a}/${total}`,
            distractores: [`${b}/${total}`, `${a}/100`, "1/2"]
        };
    }
}

function generateMathQ() {
    const type = randomInt(0, 3);
    if (type === 0) { // Sistema de ecuaciones 2x2
        const x = randomInt(1, 5);
        const y = randomInt(1, 5);
        const eq1 = x + y;
        const eq2 = x - y;
        return {
            pregunta: `Resuelve el sistema: x + y = ${eq1} ; x - y = ${eq2}. ¿Cuál es el valor de x?`,
            correcta: x.toString(),
            distractores: [y.toString(), (x + 1).toString(), (x * 2).toString()]
        };
    } else if (type === 1) { // Teorema de Pitágoras
        const scale = randomInt(1, 3);
        const c1 = 3 * scale;
        const c2 = 4 * scale;
        const h = 5 * scale;
        return {
            pregunta: `En un triángulo rectángulo, los catetos miden ${c1} m y ${c2} m. ¿Cuánto mide su hipotenusa?`,
            correcta: `${h} m`,
            distractores: [`${h + 2} m`, `${h - 1} m`, `${c1 + c2} m`]
        };
    } else if (type === 2) { // Porcentajes
        const price = randomInt(20, 80) * 10;
        const discount = randomInt(1, 4) * 10;
        const finalP = price * (1 - discount/100);
        return {
            pregunta: `Un artículo cuesta $${price}. Con un ${discount}% de descuento, ¿cuál es su precio final?`,
            correcta: `$${finalP}`,
            distractores: [`$${price - discount}`, `$${finalP + 50}`, `$${price * (discount/100)}`]
        };
    } else { // Ángulos de polígonos
        return {
            pregunta: "¿Cuánto es la suma de los ángulos internos de un triángulo?",
            correcta: "180°",
            distractores: ["360°", "90°", "100°"]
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

const versions = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
const finalData = {};

versions.forEach(ver => {
    console.log(`Generating Version ${ver}...`);
    const examQuestions = [];
    let idCounter = 1;

    // Randomize subject order for this version
    // If ver is 'A', keep default order. Otherwise, shuffle specifically for this version string.
    let currentSubjects = [...subjects];
    if (ver !== 'A') {
        currentSubjects = shuffle(currentSubjects);
    }

    currentSubjects.forEach(subj => {
        for (let i = 0; i < subj.count; i++) {
            let qData;

            if (subj.name === "HABILIDAD VERBAL") {
                qData = generateVerbalAbilityQ(i + (ver.charCodeAt(0))); // Offset by version to vary start
            } else if (subj.name === "HABILIDAD MATEMÁTICA") {
                qData = generateMathAbilityQ(i + (ver.charCodeAt(0)));
            } else if (subj.name === "MATEMÁTICAS") {
                qData = generateMathQ();
            } else {
                qData = generateSubjectQ(subj.name, i + (ver.charCodeAt(0)));
            }

            // Shuffle options
            const options = shuffle([qData.correcta, ...qData.distractores]);

            // Map correct answer to A, B, C, D
            const correctIndex = options.indexOf(qData.correcta);
            const correctLetter = ['A', 'B', 'C', 'D'][correctIndex];

            examQuestions.push({
                id: idCounter++,
                materia: subj.name,
                pregunta: qData.pregunta,
                opciones: options,
                respuestaCorrecta: correctLetter,
                // Add image if available (Logic placeholder)
                imagen: qData.imagen || undefined
            });
        }
    });

    finalData[ver] = examQuestions;
});

// Save
fs.writeFileSync(outputFile, JSON.stringify(finalData, null, 2));
console.log("Database populated with authentic content for Versions A-J.");

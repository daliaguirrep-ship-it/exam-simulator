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

const psychoBanks = require('./banco_psicometrico');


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

function generateVerbalAbilityQ(index, localState) {
    const isVocab = index % 2 === 0;
    if (isVocab) {
        const item = localState.verbal[index % localState.verbal.length];
        return {
            pregunta: `Reactivo de Habilidad Verbal: ${item.q}`,
            correcta: item.a,
            distractores: item.d
        };
    } else {
        const item = localState.verbal[(index + 1) % localState.verbal.length];
        return {
            pregunta: `Analogía de Pensamiento Analítico: ${item.q}`,
            correcta: item.a,
            distractores: item.d
        };
    }
}

function generateSubjectQ(subject, index, localState) {
    let pool = localState.generic;
    if (subject === "HISTORIA") pool = localState.history;
    else if (subject === "BIOLOGÍA") pool = localState.biology;
    else if (subject === "QUÍMICA") pool = localState.chemistry;
    else if (subject === "FÍSICA") pool = localState.physics;
    else if (subject === "GEOGRAFÍA") pool = localState.geography;
    else if (subject === "FORMACIÓN CÍVICA Y ÉTICA") pool = localState.civics;
    else if (subject === "ESPAÑOL") pool = localState.spanish;

    if (pool.length === 0) pool = localState.generic;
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

    // Clone and dynamically shuffle banks for THIS specific version to ensure psychometric independence
    const localState = {
        biology: shuffle([...psychoBanks.biology]),
        history: shuffle([...psychoBanks.history]),
        physics: shuffle([...psychoBanks.physics]),
        chemistry: shuffle([...psychoBanks.chemistry]),
        geography: shuffle([...psychoBanks.geography]),
        spanish: shuffle([...psychoBanks.spanish]),
        civics: shuffle([...psychoBanks.civics]),
        verbal: shuffle([...psychoBanks.verbal]),
        generic: shuffle([...psychoBanks.geography]) // fallback
    };

    // If version is not 'A', totally shuffle the order of specific MATERIAS to deter cheating
    let localSubjects = [...subjects];
    if (ver !== 'A') {
        localSubjects = shuffle(localSubjects);
    }

    localSubjects.forEach(subj => {
        for (let i = 0; i < subj.count; i++) {
            let qData;
            if (subj.name === "HABILIDAD VERBAL") {
                qData = generateVerbalAbilityQ(i, localState);
            } else if (subj.name === "HABILIDAD MATEMÁTICA") {
                qData = generateMathAbilityQ(i + (ver.charCodeAt(0)));
            } else if (subj.name === "MATEMÁTICAS") {
                qData = generateMathQ();
            } else {
                qData = generateSubjectQ(subj.name, i, localState);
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

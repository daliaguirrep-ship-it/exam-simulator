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

const psychoBanks = require('./banco_psicometrico');

// --- Generators ---

function generateVerbalAbilityQ(index) {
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

function generateSubjectQ(subjectName, index, localState) {
    let pool = localState.generic;
    if (subjectName === "BIOLOGÍA") pool = localState.biology;
    else if (subjectName === "FÍSICA") pool = localState.physics;
    else if (subjectName === "QUÍMICA") pool = localState.chemistry;
    else if (subjectName === "HISTORIA") pool = localState.history;
    else if (subjectName === "GEOGRAFÍA") pool = localState.geography;
    else if (subjectName === "FORMACIÓN CÍVICA Y ÉTICA") pool = localState.civics;
    else if (subjectName === "ESPAÑOL") pool = localState.spanish;
    else if (subjectName === "LITERATURA") pool = localState.literature;
    else if (subjectName === "FILOSOFÍA") pool = localState.philosophy;
    else if (subjectName === "ADMINISTRACIÓN" || subjectName === "ECONOMÍA") pool = localState.civics; // Fallback

    if (pool.length === 0) pool = localState.generic;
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

        // Clone and dynamically shuffle banks for THIS specific version to ensure psychometric independence
        const localState = {
            biology: shuffle([...psychoBanks.biology]),
            history: shuffle([...psychoBanks.history]),
            physics: shuffle([...psychoBanks.physics]),
            chemistry: shuffle([...psychoBanks.chemistry]),
            geography: shuffle([...psychoBanks.geography]),
            spanish: shuffle([...psychoBanks.spanish]),
            literature: shuffle([...psychoBanks.literature]),
            civics: shuffle([...psychoBanks.civics]),
            philosophy: shuffle([...psychoBanks.philosophy]),
            verbal: shuffle([...psychoBanks.verbal]),
            generic: shuffle([...psychoBanks.geography]) // fallback
        };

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
                    qData = generateVerbalAbilityQ(i, localState);
                } else if (subj.name === "HABILIDAD MATEMÁTICA") {
                    qData = generateMathAbilityQ(i + (ver.charCodeAt(0)));
                } else if (subj.name === "MATEMÁTICAS") {
                    qData = generateMathQ();
                } else {
                    qData = generateSubjectQ(subj.name, i, localState);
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

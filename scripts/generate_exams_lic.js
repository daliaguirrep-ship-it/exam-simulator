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

// No more procedural random functions. All data is pulled via `.pop()` from thoroughly pre-shuffled banks.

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

    const versions = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

    // Clone and dynamically shuffle banks ONCE for ALL versions to ensure psychometric independence ACROSS versions
    const globalState = {
        biology: shuffle([...psychoBanks.biology]),
        history: shuffle([...psychoBanks.history]),
        physics: shuffle([...psychoBanks.physics]),
        chemistry: shuffle([...psychoBanks.chemistry]),
        geography: shuffle([...psychoBanks.geography]),
        spanish: shuffle([...psychoBanks.spanish]),
        civics: shuffle([...psychoBanks.civics]),
        verbal: shuffle([...psychoBanks.verbal]),
        literature: shuffle([...psychoBanks.literature]),
        philosophy: shuffle([...psychoBanks.philosophy]),
        math: shuffle([...psychoBanks.math]),
        math_ability: shuffle([...psychoBanks.math_ability]),
        generic: shuffle([...psychoBanks.geography]) // fallback
    };

    versions.forEach(ver => {
        const examQuestions = [];
        let idCounter = 1;

        // If version is not 'A', totally shuffle the order of specific MATERIAS to deter cheating
        let localSubjects = config.subjects ? [...config.subjects] : [...subjects];
        if (ver !== 'A') {
            localSubjects = shuffle(localSubjects);
        }

        localSubjects.forEach(subj => {
            // Map abstract subject names to valid localState keys
            let poolKey = 'generic';
            if (subj.name === "HISTORIA") poolKey = 'history';
            else if (subj.name === "BIOLOGÍA") poolKey = 'biology';
            else if (subj.name === "QUÍMICA") poolKey = 'chemistry';
            else if (subj.name === "FÍSICA") poolKey = 'physics';
            else if (subj.name === "GEOGRAFÍA") poolKey = 'geography';
            else if (subj.name === "ESPAÑOL") poolKey = 'spanish';
            else if (subj.name.includes("LITERATURA")) poolKey = 'literature';
            else if (subj.name.includes("FILOSOFÍA")) poolKey = 'philosophy';
            else if (subj.name.includes("MATEMÁTICA") && !subj.name.includes("HABILIDAD")) poolKey = 'math';
            else if (subj.name.includes("HABILIDAD MATEMÁTICA")) poolKey = 'math_ability';
            else if (subj.name.includes("HABILIDAD VERBAL")) poolKey = 'verbal';
            else if (subj.name.includes("CÍVICA")) poolKey = 'civics';

            for (let i = 0; i < subj.count; i++) {
                // Guarantee NO duplicates across the entire mock exam run by shrinking the global array using .pop()
                let rawQData = globalState[poolKey].pop();
                if (!rawQData) {
                     rawQData = globalState.generic.pop() || { q: "Fallback Error", a: "OK", d: ["NO"] };
                }

                const qData = {
                     pregunta: rawQData.q,
                     correcta: rawQData.a,
                     distractores: rawQData.d
                };

                // Shuffle options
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

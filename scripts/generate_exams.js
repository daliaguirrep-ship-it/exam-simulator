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

// No more procedural random functions. All data is pulled via `.pop()` from thoroughly pre-shuffled banks.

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
        math: shuffle([...psychoBanks.math]),
        math_ability: shuffle([...psychoBanks.math_ability]),
        generic: shuffle([...psychoBanks.geography]) // fallback
    };

    // If version is not 'A', totally shuffle the order of specific MATERIAS to deter cheating
    let localSubjects = [...subjects];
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
        else if (subj.name.includes("MATEMÁTICA") && !subj.name.includes("HABILIDAD")) poolKey = 'math';
        else if (subj.name.includes("HABILIDAD MATEMÁTICA")) poolKey = 'math_ability';
        else if (subj.name.includes("HABILIDAD VERBAL")) poolKey = 'verbal';
        else if (subj.name.includes("CÍVICA") || subj.name.includes("ÉTICA")) poolKey = 'civics';

        for (let i = 0; i < subj.count; i++) {
            // Guarantee NO duplicates within the same mock exam run by shrinking the array using .pop()
            let rawQData = localState[poolKey].pop();
            if (!rawQData) {
                 rawQData = localState.generic.pop() || { q: "Fallback Error", a: "OK", d: ["NO"] };
            }

            const qData = {
                 pregunta: rawQData.q,
                 correcta: rawQData.a,
                 distractores: rawQData.d
            };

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

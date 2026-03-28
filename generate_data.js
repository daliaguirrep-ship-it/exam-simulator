const fs = require('fs');
const path = require('path');

const VERSIONS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
const MATERIAS = [
    { name: 'Habilidad Verbal', count: 16 },
    { name: 'Habilidad Matemática', count: 16 },
    { name: 'Español', count: 12 },
    { name: 'Matemáticas', count: 12 },
    { name: 'Física', count: 12 },
    { name: 'Química', count: 12 },
    { name: 'Biología', count: 12 },
    { name: 'Historia', count: 12 },
    { name: 'Geografía', count: 12 },
    { name: 'Formación Cívica y Ética', count: 12 }
];

const allData = {};

VERSIONS.forEach(ver => {
    let questions = [];
    let idCounter = 1;

    MATERIAS.forEach(materia => {
        for (let i = 0; i < materia.count; i++) {
            questions.push({
                id: idCounter,
                materia: materia.name,
                pregunta: `[Versión ${ver}] Pregunta simulada de ${materia.name} número ${idCounter}. Editame en data/preguntas.json`,
                opciones: [
                    `Opción A (${ver}-${idCounter})`,
                    `Opción B (${ver}-${idCounter})`,
                    `Opción C (${ver}-${idCounter})`,
                    `Opción D (${ver}-${idCounter})`
                ],
                respuestaCorrecta: ["A", "B", "C", "D"][Math.floor(Math.random() * 4)]
            });
            idCounter++;
        }
    });

    allData[ver] = questions;
});

const outputPath = path.join(__dirname, 'data', 'preguntas.json');
fs.writeFileSync(outputPath, JSON.stringify(allData, null, 2));
console.log(`Generated ${VERSIONS.length} versions with 128 questions each in ${outputPath}`);

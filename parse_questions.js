const fs = require('fs');
const path = require('path');

const rawFile = path.join(__dirname, 'raw_questions.txt');
const jsonFile = path.join(__dirname, 'data', 'preguntas_bachillerato.json');

const rawContent = fs.readFileSync(rawFile, 'utf8');

const lines = rawContent.split('\n').map(l => l.trim()).filter(l => l);
const questions = [];
let currentSubject = '';
let currentQuestion = null;

// Regex patterns
const subjectRegex = /^[A-ZÁÉÍÓÚÑ\s]+\(\d+\)$/;
const questionStartRegex = /^(\d+)\.\s+(.*)/;
const optionRegex = /^([A-D])\)\s+(.*)/;
const answerRegex = /^Respuesta correcta:\s+([A-D])/;

for (const line of lines) {
    if (line.includes('EXAMEN TIPO')) continue;

    // Check for Subject Header
    if (subjectRegex.test(line)) {
        currentSubject = line.replace(/\(\d+\)/, '').trim();
        continue;
    }

    // Check for Question Start
    const qMatch = line.match(questionStartRegex);
    if (qMatch) {
        if (currentQuestion) {
            questions.push(currentQuestion);
        }
        currentQuestion = {
            id: parseInt(qMatch[1]),
            materia: currentSubject,
            pregunta: qMatch[2],
            opciones: [],
            respuestaCorrecta: ''
        };
        continue;
    }

    // Check for Options
    const optMatch = line.match(optionRegex);
    if (optMatch && currentQuestion) {
        currentQuestion.opciones.push(optMatch[2]); // Store just the text
        continue;
    }

    // Check for Answer
    const ansMatch = line.match(answerRegex);
    if (ansMatch && currentQuestion) {
        currentQuestion.respuestaCorrecta = ansMatch[1];
        continue;
    }
}
// Push last question
if (currentQuestion) questions.push(currentQuestion);

// Read existing JSON
const jsonData = JSON.parse(fs.readFileSync(jsonFile, 'utf8'));

// Update Version A
jsonData['A'] = questions;

// Write back
fs.writeFileSync(jsonFile, JSON.stringify(jsonData, null, 2));

console.log(`Successfully imported ${questions.length} questions into Version A.`);

const fs = require('fs');
const path = require('path');

const jsonFile = path.join(__dirname, 'data', 'preguntas_bachillerato.json');

// 1. Read existing data
const jsonData = JSON.parse(fs.readFileSync(jsonFile, 'utf8'));

// 2. Create Source Pool from A and B
const sourceVersions = ['A', 'B'];
const poolBySubject = {};
const subjectCounts = {};

sourceVersions.forEach(ver => {
    if (!jsonData[ver]) return;
    jsonData[ver].forEach(q => {
        const subject = q.materia;
        if (!poolBySubject[subject]) {
            poolBySubject[subject] = [];
        }
        // Avoid duplicate objects if reference matches (though JSON parse creates new objects)
        // We push a copy to avoid mutating original A/B
        poolBySubject[subject].push({ ...q });
    });
});

// Calculate required counts per subject from Version A (assuming A is correct standard)
if (jsonData['A']) {
    jsonData['A'].forEach(q => {
        subjectCounts[q.materia] = (subjectCounts[q.materia] || 0) + 1;
    });
}

// 3. Generate Versions C - J
const targetVersions = ['C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

targetVersions.forEach(ver => {
    let newExamQuestions = [];

    // Select questions for each subject
    for (const [subject, count] of Object.entries(subjectCounts)) {
        const subjectPool = poolBySubject[subject];

        if (!subjectPool || subjectPool.length === 0) {
            console.warn(`Warning: No questions found for subject ${subject}`);
            continue;
        }

        // Shuffle pool
        const shuffledPool = [...subjectPool].sort(() => 0.5 - Math.random());

        // Pick 'count' questions (or max available)
        // Since we have A and B, we likely have 2x 'count' available.
        // We pick 'count' unique questions for this version.
        const selected = shuffledPool.slice(0, count);
        newExamQuestions = newExamQuestions.concat(selected);
    }

    // Shuffle the final exam selection (Mix subjects together as requested)
    newExamQuestions.sort(() => 0.5 - Math.random());

    // Renumber IDs 1-128
    newExamQuestions = newExamQuestions.map((q, index) => ({
        ...q,
        id: index + 1
        // Removed debug tag
    }));

    // Clean tag if I added it above (actually let's NOT add the tag to the text, user wants real sim)
    newExamQuestions = newExamQuestions.map((q, index) => ({
        ...q,
        id: index + 1
        // We keep original question text
    }));

    jsonData[ver] = newExamQuestions;
    console.log(`Generated Version ${ver} with ${newExamQuestions.length} questions.`);
});

// 4. Save
fs.writeFileSync(jsonFile, JSON.stringify(jsonData, null, 2));
console.log('All versions C-J generated successfully.');

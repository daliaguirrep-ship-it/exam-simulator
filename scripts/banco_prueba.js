module.exports = {
    biology: Array.from({ length: 45 }, (_, i) => ({
        q: `Pregunta de Biología concepto único #${i + 1}`,
        a: `Respuesta correcta B-${i}`,
        d: [`Distractor 1`, `Distractor 2`, `Distractor 3`]
    })),
    physics: Array.from({ length: 40 }, (_, i) => ({
        q: `Concepto exclusivo de Física teórica #${i + 1}`,
        a: `Respuesta correcta P-${i}`,
        d: [`Distractor 1`, `Distractor 2`, `Distractor 3`]
    })),
    chemistry: Array.from({ length: 40 }, (_, i) => ({
        q: `Reacción o principio químico #${i + 1}`,
        a: `Respuesta C-${i}`,
        d: [`Distractor 1`, `Distractor 2`, `Distractor 3`]
    })),
    history: Array.from({ length: 40 }, (_, i) => ({
        q: `Hecho histórico mundial o de México #${i + 1}`,
        a: `Respuesta H-${i}`,
        d: [`Distractor 1`, `Distractor 2`, `Distractor 3`]
    })),
    geography: Array.from({ length: 30 }, (_, i) => ({
        q: `Fenómeno geográfico o cartográfico #${i + 1}`,
        a: `Respuesta G-${i}`,
        d: [`Distractor 1`, `Distractor 2`, `Distractor 3`]
    })),
    spanish: Array.from({ length: 35 }, (_, i) => ({
        q: `Regla ortográfica o gramatical #${i + 1}`,
        a: `Respuesta E-${i}`,
        d: [`Distractor 1`, `Distractor 2`, `Distractor 3`]
    })),
    literature: Array.from({ length: 30 }, (_, i) => ({
        q: `Corriente literaria o autor clave #${i + 1}`,
        a: `Respuesta L-${i}`,
        d: [`Distractor 1`, `Distractor 2`, `Distractor 3`]
    })),
    philosophy: Array.from({ length: 15 }, (_, i) => ({
        q: `Doctrina o filósofo #${i + 1}`,
        a: `Respuesta F-${i}`,
        d: [`Distractor 1`, `Distractor 2`, `Distractor 3`]
    }))
};

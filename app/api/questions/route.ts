import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

type QuestionFileData = Record<string, unknown[]>;

const dataDir = path.join(process.cwd(), 'data');

function ensureFileExists(filePath: string) {
    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, JSON.stringify({ A: [] }));
    }
}

function readQuestionFile(filePath: string): QuestionFileData {
    ensureFileExists(filePath);
    const fileContents = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(fileContents) as QuestionFileData;
}

function resolveFilename(type: string, university: string | null, area: string | null) {
    if (type === 'licenciatura') {
        if (university && area) {
            return `preguntas_licenciatura_${university}_${area}.json`;
        }
        return 'preguntas_licenciatura.json';
    }
    return 'preguntas_bachillerato.json';
}

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const version = searchParams.get('version') || 'A';
    const type = searchParams.get('type') || 'bachillerato';
    const university = searchParams.get('university');
    const area = searchParams.get('area');
    const mode = searchParams.get('mode');

    try {
        if (mode === 'versions') {
            const bachilleratoPath = path.join(dataDir, 'preguntas_bachillerato.json');
            const bachilleratoData = readQuestionFile(bachilleratoPath);
            const bachilleratoVersions = Object.keys(bachilleratoData);

            const licenciaturaFiles = fs
                .readdirSync(dataDir)
                .filter((file) => /^preguntas_licenciatura.*\.json$/.test(file));

            const licenciaturaByFile = licenciaturaFiles.map((file) => {
                const licData = readQuestionFile(path.join(dataDir, file));
                const versions = Object.keys(licData);
                return {
                    file,
                    versions,
                    count: versions.length,
                };
            });

            const uniqueLicVersions = Array.from(
                new Set(licenciaturaByFile.flatMap((entry) => entry.versions))
            );

            return NextResponse.json({
                bachillerato: {
                    file: 'preguntas_bachillerato.json',
                    versions: bachilleratoVersions,
                    count: bachilleratoVersions.length,
                },
                licenciatura: {
                    files: licenciaturaByFile,
                    totalFiles: licenciaturaByFile.length,
                    uniqueVersions: uniqueLicVersions,
                    uniqueCount: uniqueLicVersions.length,
                },
            });
        }

        const filename = resolveFilename(type, university, area);
        const filePath = path.join(dataDir, filename);
        const data = readQuestionFile(filePath);
        const questions = data[version] || [];

        return NextResponse.json(questions);
    } catch (error) {
        console.error('Error reading questions:', error);
        return NextResponse.json({ error: 'Failed to load questions' }, { status: 500 });
    }
}

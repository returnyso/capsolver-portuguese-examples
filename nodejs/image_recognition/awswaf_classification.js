import 'dotenv/config';
import axios from 'axios';
import { readFileSync } from 'fs';

// Configuracao da API do CapSolver
const CAPSOLVER_API_KEY = process.env.CAPSOLVER_API_KEY;
const CREATE_TASK_URL = 'https://api.capsolver.com/createTask';

// Tipos de perguntas para classificacao AWS WAF
// Perguntas tipo grelha (suporta ate 9 imagens)
const GRID_QUESTIONS = [
    'aws:grid:bed',        // cama
    'aws:grid:bag',        // saco
    'aws:grid:hat',        // chapeu
    'aws:grid:chair',      // cadeira
    'aws:grid:bucket',     // balde
    'aws:grid:curtain',    // cortina
    'aws:grid:mop',        // esfregona
    'aws:grid:clock',      // relogio
    'aws:grid:suitcase',   // mala
    'aws:grid:binocular',  // binóculos
    'aws:grid:cooking pot' // panela
];

// Tipo cidade de carro de brinquedo (suporta 1 imagem, marca o ponto final do caminho do carro)
const TOYCARCITY_QUESTIONS = [
    'aws:toycarcity:carcity'
];

/**
 * Classificar desafios de imagens de AWS WAF.
 * @param {Object} options - Objeto de opcoes
 * @param {string[]} options.images - Lista de imagens codificadas em base64 (ate 9 para grelha, 1 para toycarcity)
 * @param {string} options.question - Tipo de pergunta (ver GRID_QUESTIONS ou TOYCARCITY_QUESTIONS)
 * @returns {Promise<Object>} Solucao contendo objetos (grelha) ou coordenadas de caixa (toycarcity)
 */
async function solveAwsWafClassification({ images, question }) {
    if (!images || images.length === 0) {
        throw new Error('Deve fornecer pelo menos uma imagem');
    }

    const payload = {
        clientKey: CAPSOLVER_API_KEY,
        task: {
            type: 'AwsWafClassification',
            images: Array.isArray(images) ? images : [images],
            question: question
        }
    };

    // AwsWafClassification devolve resultado diretamente (nao necessita de polling)
    const response = await axios.post(CREATE_TASK_URL, payload);
    const result = response.data;

    if (result.errorId !== 0) {
        throw new Error(`Erro ao resolver: ${result.errorDescription}`);
    }

    return result.solution || {};
}

/**
 * Funcao auxiliar para carregar multiplas imagens como base64.
 * @param {string[]} imagePaths - Array de caminhos de ficheiros
 * @returns {string[]} Array de imagens codificadas em base64
 */
function loadImagesAsBase64(imagePaths) {
    return imagePaths.map(path => {
        const imageBuffer = readFileSync(path);
        return imageBuffer.toString('base64');
    });
}

async function main() {
    if (!CAPSOLVER_API_KEY) {
        console.log('Erro: CAPSOLVER_API_KEY nao encontrada no ficheiro .env');
        console.log('Por favor, crie um ficheiro .env com a sua chave API:');
        console.log('CAPSOLVER_API_KEY=a_sua_chave_api_aqui');
        return;
    }

    console.log('Classificacao de Imagens AWS WAF');

    console.log('\nPerguntas de Grelha (suporta ate 9 imagens):');
    GRID_QUESTIONS.forEach(q => console.log(`  ${q}`));

    console.log('\nPerguntas de Cidade de Carro de Brinquedo (1 imagem):');
    TOYCARCITY_QUESTIONS.forEach(q => console.log(`  ${q}`));

    console.log('\nExemplo de uso:');
    console.log('  // Para desafios de grelha:');
    console.log('  const images = loadImagesAsBase64(["img1.png", "img2.png", ...]);');
    console.log('  const solution = await solveAwsWafClassification({ images, question: "aws:grid:chair" });');
    console.log('  // Devolve: { objects: [0, 2, 5] }  // indices de imagens correspondentes');

    console.log('\n  // Para cidade de carro de brinquedo:');
    console.log('  const solution = await solveAwsWafClassification({ images: [imagemBase64], question: "aws:toycarcity:carcity" });');
    console.log('  // Devolve: { box: [x, y] }  // coordenadas do ponto final');
}

main();

export { solveAwsWafClassification, loadImagesAsBase64, GRID_QUESTIONS, TOYCARCITY_QUESTIONS };

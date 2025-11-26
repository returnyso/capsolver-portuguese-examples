import 'dotenv/config';
import axios from 'axios';
import { readFileSync } from 'fs';

// Configuracao da API do CapSolver
const CAPSOLVER_API_KEY = process.env.CAPSOLVER_API_KEY;
const CREATE_TASK_URL = 'https://api.capsolver.com/createTask';

// Modulos do Vision Engine
const MODULES = {
    slider_1: 'Captcha slider - requer imagem e imagemFundo',
    rotate_1: 'Detecao de rotacao - requer imagem e imagemFundo',
    rotate_2: 'Rotacao independente - requer apenas imagem',
    shein: 'Selecao multi-objeto com coordenadas - requer imagem e pergunta'
};

/**
 * Resolver captcha de slider.
 * @param {string} imageBase64 - Imagem da peca do slider codificada em Base64
 * @param {string} backgroundBase64 - Imagem do fundo codificada em Base64
 * @returns {Promise<Object>} Solucao contendo a distancia a deslizar
 */
async function solveSlider(imageBase64, backgroundBase64) {
    const payload = {
        clientKey: CAPSOLVER_API_KEY,
        task: {
            type: 'VisionEngine',
            module: 'slider_1',
            image: imageBase64,
            imageBackground: backgroundBase64
        }
    };

    const response = await axios.post(CREATE_TASK_URL, payload);
    const result = response.data;

    if (result.errorId !== 0) {
        throw new Error(`Erro ao resolver: ${result.errorDescription}`);
    }

    return result.solution || {};
}

/**
 * Resolver captcha de rotacao.
 * @param {string} imageBase64 - Imagem a rodar codificada em Base64
 * @param {string} backgroundBase64 - Fundo codificado em Base64 (requerido para rotate_1)
 * @param {string} module - "rotate_1" (com fundo) ou "rotate_2" (independente)
 * @returns {Promise<Object>} Solucao contendo o angulo a rodar
 */
async function solveRotate(imageBase64, backgroundBase64 = null, module = 'rotate_1') {
    const payload = {
        clientKey: CAPSOLVER_API_KEY,
        task: {
            type: 'VisionEngine',
            module: module,
            image: imageBase64
        }
    };

    if (backgroundBase64 && module === 'rotate_1') {
        payload.task.imageBackground = backgroundBase64;
    }

    const response = await axios.post(CREATE_TASK_URL, payload);
    const result = response.data;

    if (result.errorId !== 0) {
        throw new Error(`Erro ao resolver: ${result.errorDescription}`);
    }

    return result.solution || {};
}

/**
 * Resolver captcha de selecao multi-objeto estilo Shein.
 * @param {string} imageBase64 - Imagem codificada em Base64
 * @param {string} question - O tipo de objeto a identificar
 * @returns {Promise<Object>} Solucao contendo rects (arrays de coordenadas)
 */
async function solveShein(imageBase64, question) {
    const payload = {
        clientKey: CAPSOLVER_API_KEY,
        task: {
            type: 'VisionEngine',
            module: 'shein',
            image: imageBase64,
            question: question
        }
    };

    const response = await axios.post(CREATE_TASK_URL, payload);
    const result = response.data;

    if (result.errorId !== 0) {
        throw new Error(`Erro ao resolver: ${result.errorDescription}`);
    }

    return result.solution || {};
}

/**
 * Funcao auxiliar para carregar imagem como base64.
 * @param {string} imagePath - Caminho do ficheiro
 * @returns {string} Imagem codificada em Base64
 */
function loadImageAsBase64(imagePath) {
    const imageBuffer = readFileSync(imagePath);
    return imageBuffer.toString('base64');
}

async function main() {
    if (!CAPSOLVER_API_KEY) {
        console.log('Erro: CAPSOLVER_API_KEY nao encontrada no ficheiro .env');
        console.log('Por favor, crie um ficheiro .env com a sua chave API:');
        console.log('CAPSOLVER_API_KEY=a_sua_chave_api_aqui');
        return;
    }

    console.log('Vision Engine - Resolvedor de Captcha Slider/Rotacao');

    console.log('\nModulos disponiveis:');
    for (const [module, desc] of Object.entries(MODULES)) {
        console.log(`  ${module}: ${desc}`);
    }

    console.log('\nExemplo de uso:');
    console.log('\n  // Captcha slider:');
    console.log('  const sliderImg = loadImageAsBase64("slider.png");');
    console.log('  const bgImg = loadImageAsBase64("fundo.png");');
    console.log('  const solution = await solveSlider(sliderImg, bgImg);');
    console.log('  // Devolve: { distance: 150 }  // pixeis a deslizar');

    console.log('\n  // Captcha de rotacao (com fundo):');
    console.log("  const solution = await solveRotate(imageBase64, backgroundBase64, 'rotate_1');");
    console.log('  // Devolve: { angle: 45 }  // graus a rodar');

    console.log('\n  // Captcha de rotacao (independente):');
    console.log("  const solution = await solveRotate(imageBase64, null, 'rotate_2');");
    console.log('  // Devolve: { angle: 90 }');

    console.log('\n  // Selecao multi-objeto Shein:');
    console.log('  const solution = await solveShein(imageBase64, "Selecione todos os sapatos");');
    console.log('  // Devolve: { rects: [[x1,y1,x2,y2], [x1,y1,x2,y2]] }  // coordenadas de objetos');
}

main();

export { solveSlider, solveRotate, solveShein, loadImageAsBase64, MODULES };

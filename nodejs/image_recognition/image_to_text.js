import 'dotenv/config';
import axios from 'axios';
import { readFileSync } from 'fs';

// Configuracao da API do CapSolver
const CAPSOLVER_API_KEY = process.env.CAPSOLVER_API_KEY;
const CREATE_TASK_URL = 'https://api.capsolver.com/createTask';

/**
 * Resolver um captcha de imagem usando OCR.
 * @param {Object} options - Objeto de opcoes
 * @param {string} options.imagePath - Caminho para o ficheiro de imagem
 * @param {string} options.imageBase64 - Imagem codificada em Base64 (alternativa a imagePath)
 * @param {string} options.module - Modulo de reconhecimento - "common" para OCR geral, "number" apenas para numeros
 * @returns {Promise<string|string[]>} O texto reconhecido ou array de respostas
 */
async function solveImageToText({ imagePath, imageBase64, module = 'common' }) {
    // Obter imagem em base64
    if (imagePath) {
        const imageBuffer = readFileSync(imagePath);
        imageBase64 = imageBuffer.toString('base64');
    }

    if (!imageBase64) {
        throw new Error('Deve fornecer imagePath ou imageBase64');
    }

    const payload = {
        clientKey: CAPSOLVER_API_KEY,
        task: {
            type: 'ImageToTextTask',
            body: imageBase64,
            module: module
        }
    };

    // ImageToTextTask devolve o resultado diretamente (nao necessita de polling)
    const response = await axios.post(CREATE_TASK_URL, payload);
    const result = response.data;

    if (result.errorId !== 0) {
        throw new Error(`Erro ao resolver: ${result.errorDescription}`);
    }

    const solution = result.solution || {};

    // O modulo "number" devolve um array de respostas, "common" devolve texto
    if (module === 'number') {
        return solution.answers || [];
    }
    return solution.text || '';
}

async function main() {
    if (!CAPSOLVER_API_KEY) {
        console.log('Erro: CAPSOLVER_API_KEY nao encontrada no ficheiro .env');
        console.log('Por favor, crie um ficheiro .env com a sua chave API:');
        console.log('CAPSOLVER_API_KEY=a_sua_chave_api_aqui');
        return;
    }

    // Exemplo com string base64 (substitua pela sua imagem real)
    const exampleBase64 = 'A_SUA_IMAGEM_BASE64_AQUI';

    console.log('A resolver captcha de imagem...');
    console.log('Modulo: common (OCR geral)');

    try {
        // Exemplo 1: Usando string base64
        // const text = await solveImageToText({ imageBase64: exampleBase64 });

        // Exemplo 2: Usando caminho de ficheiro
        // const text = await solveImageToText({ imagePath: 'captcha.png' });

        // Exemplo 3: Usando modulo number para captchas numericos
        // const answers = await solveImageToText({ imageBase64: exampleBase64, module: 'number' });

        console.log('\nPara usar este script:');
        console.log('1. Substitua exampleBase64 pela sua imagem base64 real');
        console.log('2. Ou use o parametro imagePath com um caminho de ficheiro');
        console.log('3. Descomente uma das chamadas a solveImageToText() acima');

    } catch (error) {
        console.error(`Erro: ${error.message}`);
    }
}

main();

export { solveImageToText };

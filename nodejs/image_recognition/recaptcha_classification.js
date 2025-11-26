import 'dotenv/config';
import axios from 'axios';
import { readFileSync } from 'fs';

// Configuracao da API do CapSolver
const CAPSOLVER_API_KEY = process.env.CAPSOLVER_API_KEY;
const CREATE_TASK_URL = 'https://api.capsolver.com/createTask';

// Tipos de perguntas para classificacao de ReCaptcha
const QUESTION_TYPES = {
    cars: '/m/0k4j',           // carros
    motorcycles: '/m/04_sv',   // motocicletas
    taxis: '/m/0pg52',         // taxis
    buses: '/m/01bjv',         // autocarros
    traffic_lights: '/m/015qff',  // semaforos
    bicycles: '/m/0199g',      // bicicletas
    boats: '/m/019jd',         // barcos
    crosswalks: '/m/014xcs',   // passadeiras
    fire_hydrants: '/m/01pns0',  // hidrantes
    parking_meters: '/m/015qbp',  // parquimetros
    stairs: '/m/01lynh',       // escadas
    chimneys: '/m/01jk_4',     // chamines
    bridges: '/m/015kr',       // pontes
    tractors: '/m/07j7r',      // tratores
    palm_trees: '/m/0cdl1',    // palmeiras
    mountains: '/m/09d_r',     // montanhas
    hills: '/m/0cnMx'          // colinas
};

/**
 * Classificar desafios de imagens de ReCaptcha v2.
 * @param {Object} options - Objeto de opcoes
 * @param {string} options.imagePath - Caminho para o ficheiro de imagem do captcha
 * @param {string} options.imageBase64 - Imagem codificada em Base64 (alternativa a imagePath)
 * @param {string} options.question - Tipo de objeto a identificar (ver QUESTION_TYPES)
 * @returns {Promise<Object>} Solucao contendo indices de objetos ou flag hasObject
 */
async function solveRecaptchaClassification({ imagePath, imageBase64, question = 'cars' }) {
    // Obter imagem em base64
    if (imagePath) {
        const imageBuffer = readFileSync(imagePath);
        imageBase64 = imageBuffer.toString('base64');
    }

    if (!imageBase64) {
        throw new Error('Deve fornecer imagePath ou imageBase64');
    }

    // Converter nome de pergunta para codigo se necessario
    const questionCode = QUESTION_TYPES[question] || question;

    const payload = {
        clientKey: CAPSOLVER_API_KEY,
        task: {
            type: 'ReCaptchaV2Classification',
            image: imageBase64,
            question: questionCode
        }
    };

    // ReCaptchaV2Classification devolve resultado diretamente (nao necessita de polling)
    const response = await axios.post(CREATE_TASK_URL, payload);
    const result = response.data;

    if (result.errorId !== 0) {
        throw new Error(`Erro ao resolver: ${result.errorDescription}`);
    }

    return result.solution || {};
}

async function main() {
    if (!CAPSOLVER_API_KEY) {
        console.log('Erro: CAPSOLVER_API_KEY nao encontrada no ficheiro .env');
        console.log('Por favor, crie um ficheiro .env com a sua chave API:');
        console.log('CAPSOLVER_API_KEY=a_sua_chave_api_aqui');
        return;
    }

    console.log('Classificacao de Imagens ReCaptcha v2');
    console.log('\nTipos de perguntas disponiveis:');
    for (const [name, code] of Object.entries(QUESTION_TYPES)) {
        console.log(`  ${name}: ${code}`);
    }

    console.log('\nExemplo de uso:');
    console.log('  const solution = await solveRecaptchaClassification({ imagePath: "captcha.png", question: "cars" });');
    console.log('  // ou');
    console.log('  const solution = await solveRecaptchaClassification({ imageBase64: "...", question: "/m/0k4j" });');

    console.log('\nFormato de resposta:');
    console.log("  Multi-objeto: { type: 'multi', objects: [0, 1, 2], size: 3 }");
    console.log("  Objeto-unico: { type: 'single', hasObject: true, size: 1 }");
}

main();

export { solveRecaptchaClassification, QUESTION_TYPES };

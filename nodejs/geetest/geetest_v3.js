import 'dotenv/config';
import axios from 'axios';

// Configuracao da API do CapSolver
const CAPSOLVER_API_KEY = process.env.CAPSOLVER_API_KEY;
const CREATE_TASK_URL = 'https://api.capsolver.com/createTask';
const GET_RESULT_URL = 'https://api.capsolver.com/getTaskResult';

// Configuracao do website alvo para Geetest V3
// Substitua pelos valores do seu website alvo
const SITE_URL = 'https://example.com';
const GT = 'your_gt_value_here'; // Identificador do Geetest
const CHALLENGE = 'your_challenge_value_here'; // Parametro de desafio

async function createTask() {
    const payload = {
        clientKey: CAPSOLVER_API_KEY,
        task: {
            type: 'GeeTestTaskProxyLess',
            websiteURL: SITE_URL,
            gt: GT,
            challenge: CHALLENGE
            // Opcional: Subdominio da API
            // geetestApiServerSubdomain: 'api.geetest.com'
        }
    };

    const response = await axios.post(CREATE_TASK_URL, payload);
    const result = response.data;

    if (result.errorId !== 0) {
        throw new Error(`Erro ao criar a tarefa: ${result.errorDescription}`);
    }

    return result.taskId;
}

async function getTaskResult(taskId) {
    const payload = {
        clientKey: CAPSOLVER_API_KEY,
        taskId: taskId
    };

    while (true) {
        const response = await axios.post(GET_RESULT_URL, payload);
        const result = response.data;

        if (result.errorId !== 0) {
            throw new Error(`Erro ao obter o resultado: ${result.errorDescription}`);
        }

        if (result.status === 'ready') {
            return result.solution;
        } else if (result.status === 'processing') {
            console.log('A tarefa ainda esta a ser processada, a aguardar...');
            await new Promise(resolve => setTimeout(resolve, 2000));
        } else {
            throw new Error(`Estado desconhecido: ${result.status}`);
        }
    }
}

async function main() {
    if (!CAPSOLVER_API_KEY) {
        console.log('Erro: CAPSOLVER_API_KEY nao encontrada no ficheiro .env');
        console.log('Por favor, crie um ficheiro .env com a sua chave API:');
        console.log('CAPSOLVER_API_KEY=a_sua_chave_api_aqui');
        return;
    }

    console.log('A criar tarefa de resolucao de Geetest V3...');
    console.log(`GT: ${GT}`);
    console.log(`Challenge: ${CHALLENGE}`);

    const taskId = await createTask();
    console.log(`Tarefa criada com sucesso! ID da tarefa: ${taskId}`);

    console.log('A aguardar a solucao...');
    const solution = await getTaskResult(taskId);

    console.log('\nSolucao recebida!');
    console.log(`Challenge: ${solution.challenge}`);
    console.log(`Validate: ${solution.validate}`);

    // Use estes valores no envio do formulario do seu website alvo
}

main().catch(console.error);

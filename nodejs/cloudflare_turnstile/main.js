import 'dotenv/config';
import axios from 'axios';

// Configuracao da API do CapSolver
const CAPSOLVER_API_KEY = process.env.CAPSOLVER_API_KEY;
const CREATE_TASK_URL = 'https://api.capsolver.com/createTask';
const GET_RESULT_URL = 'https://api.capsolver.com/getTaskResult';

// Configuracao do website alvo
// Substitua pelos valores do seu website alvo
const SITE_URL = 'https://example.com';
const SITE_KEY = '0x4XXXXXXXXXXXXXXXXX'; // Chave do website Turnstile

async function createTask() {
    const payload = {
        clientKey: CAPSOLVER_API_KEY,
        task: {
            type: 'AntiTurnstileTaskProxyLess',
            websiteURL: SITE_URL,
            websiteKey: SITE_KEY
            // Metadados opcionais (descomente se necessario):
            // metadata: {
            //     action: 'managed', // atributo data-action
            //     cdata: 'o_seu_cdata' // atributo data-cdata
            // }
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

    console.log('A criar tarefa de resolucao de Cloudflare Turnstile...');
    console.log(`Site Key: ${SITE_KEY}`);

    const taskId = await createTask();
    console.log(`Tarefa criada com sucesso! ID da tarefa: ${taskId}`);

    console.log('A aguardar a solucao (1-20 segundos)...');
    const solution = await getTaskResult(taskId);

    console.log('\nSolucao recebida!');
    console.log(`Token: ${solution.token}`);
    console.log(`User Agent: ${solution.userAgent}`);

    // Use este token no envio do seu formulario (campo cf-turnstile-response)
}

main().catch(console.error);

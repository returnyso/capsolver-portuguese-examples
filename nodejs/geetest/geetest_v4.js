import 'dotenv/config';
import axios from 'axios';

// Configuracao da API do CapSolver
const CAPSOLVER_API_KEY = process.env.CAPSOLVER_API_KEY;
const CREATE_TASK_URL = 'https://api.capsolver.com/createTask';
const GET_RESULT_URL = 'https://api.capsolver.com/getTaskResult';

// Configuracao do website alvo para Geetest V4
// Substitua pelos valores do seu website alvo
const SITE_URL = 'https://example.com';
const CAPTCHA_ID = 'your_captcha_id_here'; // Requerido para V4

async function createTask() {
    const payload = {
        clientKey: CAPSOLVER_API_KEY,
        task: {
            type: 'GeeTestTaskProxyLess',
            websiteURL: SITE_URL,
            captchaId: CAPTCHA_ID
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

    console.log('A criar tarefa de resolucao de Geetest V4...');
    console.log(`Captcha ID: ${CAPTCHA_ID}`);

    const taskId = await createTask();
    console.log(`Tarefa criada com sucesso! ID da tarefa: ${taskId}`);

    console.log('A aguardar a solucao...');
    const solution = await getTaskResult(taskId);

    console.log('\nSolucao recebida!');
    console.log(`captcha_id: ${solution.captcha_id}`);
    console.log(`captcha_output: ${solution.captcha_output}`);
    console.log(`gen_time: ${solution.gen_time}`);
    console.log(`lot_number: ${solution.lot_number}`);
    console.log(`pass_token: ${solution.pass_token}`);
    console.log(`risk_type: ${solution.risk_type}`);

    // Use estes valores no envio do formulario do seu website alvo
}

main().catch(console.error);

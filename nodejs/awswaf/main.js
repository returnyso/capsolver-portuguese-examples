import 'dotenv/config';
import axios from 'axios';

// Configuracao da API do CapSolver
const CAPSOLVER_API_KEY = process.env.CAPSOLVER_API_KEY;
const CREATE_TASK_URL = 'https://api.capsolver.com/createTask';
const GET_RESULT_URL = 'https://api.capsolver.com/getTaskResult';

// Configuracao do website alvo
// Substitua pelo URL do seu website alvo
const SITE_URL = 'https://example.com';

async function createTask() {
    const payload = {
        clientKey: CAPSOLVER_API_KEY,
        task: {
            type: 'AntiAwsWafTaskProxyLess',
            websiteURL: SITE_URL
            // Parametros opcionais (descomente se necessario):
            // awsKey: 'a_sua_aws_key',
            // awsIv: 'o_seu_aws_iv',
            // awsContext: 'o_seu_aws_context',
            // awsChallengeJS: 'url_do_challenge_js'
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

    console.log('A criar tarefa de resolucao de AWS WAF...');
    console.log(`URL do website: ${SITE_URL}`);

    const taskId = await createTask();
    console.log(`Tarefa criada com sucesso! ID da tarefa: ${taskId}`);

    console.log('A aguardar a solucao (5-30 segundos)...');
    const solution = await getTaskResult(taskId);

    console.log('\nSolucao recebida!');
    console.log(`Cookie: ${solution.cookie}`);

    // Use este cookie nos seus pedidos para contornar o AWS WAF
    // Exemplo:
    // const cookies = { 'aws-waf-token': solution.cookie };
}

main().catch(console.error);

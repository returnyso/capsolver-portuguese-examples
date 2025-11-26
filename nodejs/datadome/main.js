import 'dotenv/config';
import axios from 'axios';

// Configuracao da API do CapSolver
const CAPSOLVER_API_KEY = process.env.CAPSOLVER_API_KEY;
const CREATE_TASK_URL = 'https://api.capsolver.com/createTask';
const GET_RESULT_URL = 'https://api.capsolver.com/getTaskResult';

// Configuracao do website alvo
// Substitua pelo URL real do captcha do DataDome (deve conter o parametro t=fe)
const CAPTCHA_URL = 'https://geo.captcha-delivery.com/captcha/?initialCid=yourCid&t=fe&...';

// O seu proxy (obrigatorio para DataDome)
// Formato: host:porta:utilizador:palavra-passe
const PROXY = process.env.PROXY || 'host:porta:utilizador:palavra-passe';

// O user agent deve corresponder entre o pedido da API e o seu navegador/pedido real
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36';

async function createTask() {
    const payload = {
        clientKey: CAPSOLVER_API_KEY,
        task: {
            type: 'DatadomeSliderTask',
            captchaUrl: CAPTCHA_URL,
            proxy: PROXY,
            userAgent: USER_AGENT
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
        } else if (result.status === 'failed') {
            throw new Error('A tarefa falhou');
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

    console.log('A criar tarefa de resolucao de DataDome Slider...');
    console.log(`A usar proxy: ${PROXY}`);
    console.log(`A usar user agent: ${USER_AGENT}`);

    const taskId = await createTask();
    console.log(`Tarefa criada com sucesso! ID da tarefa: ${taskId}`);

    console.log('A aguardar a solucao (pode demorar 1-20 segundos)...');
    const solution = await getTaskResult(taskId);

    console.log('\nSolucao recebida!');
    console.log(`Cookie do DataDome: ${solution.cookie}`);

    // Agora pode usar este cookie nos seus pedidos para contornar o DataDome
    // Exemplo:
    // const cookies = { datadome: solution.cookie };
    // const headers = { 'User-Agent': USER_AGENT };
}

main().catch(console.error);

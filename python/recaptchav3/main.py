import os
import time
import requests
from dotenv import load_dotenv

# Carregar variaveis de ambiente do ficheiro .env
load_dotenv()

# Configuracao da API do CapSolver
CAPSOLVER_API_KEY = os.getenv("CAPSOLVER_API_KEY")
CREATE_TASK_URL = "https://api.capsolver.com/createTask"
GET_RESULT_URL = "https://api.capsolver.com/getTaskResult"

# Configuracao do website alvo
# Substitua com o seu website alvo
SITE_URL = "https://www.google.com"
SITE_KEY = "6Le-wvkSAAAAAPBMRTvw0Q4Muexq9bi0DJwx_kl-"
PAGE_ACTION = "login"  # Parametro de acao do grecaptcha.execute


def create_task():
    """Criar uma tarefa de resolucao de ReCaptcha V3."""
    payload = {
        "clientKey": CAPSOLVER_API_KEY,
        "task": {
            "type": "ReCaptchaV3TaskProxyLess",
            "websiteURL": SITE_URL,
            "websiteKey": SITE_KEY,
            "pageAction": PAGE_ACTION
        }
    }

    response = requests.post(CREATE_TASK_URL, json=payload)
    result = response.json()

    if result.get("errorId") != 0:
        raise Exception(f"Erro ao criar a tarefa: {result.get('errorDescription')}")

    return result.get("taskId")


def get_task_result(task_id):
    """Consultar o resultado da tarefa ate que esteja pronto."""
    payload = {
        "clientKey": CAPSOLVER_API_KEY,
        "taskId": task_id
    }

    while True:
        response = requests.post(GET_RESULT_URL, json=payload)
        result = response.json()

        if result.get("errorId") != 0:
            raise Exception(f"Erro ao obter o resultado: {result.get('errorDescription')}")

        status = result.get("status")

        if status == "ready":
            return result.get("solution")
        elif status == "processing":
            print("A tarefa ainda esta a ser processada, a aguardar...")
            time.sleep(2)
        else:
            raise Exception(f"Estado desconhecido: {status}")


def main():
    if not CAPSOLVER_API_KEY:
        print("Erro: CAPSOLVER_API_KEY nao encontrada no ficheiro .env")
        print("Por favor, crie um ficheiro .env com a sua chave API:")
        print("CAPSOLVER_API_KEY=a_sua_chave_api_aqui")
        return

    print("A criar tarefa de resolucao de ReCaptcha V3...")
    print(f"Acao de pagina: {PAGE_ACTION}")

    task_id = create_task()
    print(f"Tarefa criada com sucesso! ID da tarefa: {task_id}")

    print("A aguardar a solucao...")
    solution = get_task_result(task_id)

    print("\nSolucao recebida!")
    print(f"gRecaptchaResponse: {solution.get('gRecaptchaResponse')[:100]}...")


if __name__ == "__main__":
    main()

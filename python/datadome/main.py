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
# Substitua com o seu URL real do captcha do DataDome (deve conter o parametro t=fe)
CAPTCHA_URL = "https://geo.captcha-delivery.com/captcha/?initialCid=yourCid&t=fe&..."

# O seu proxy (obrigatorio para DataDome)
# Formato: host:porto:utilizador:palavra-passe
PROXY = os.getenv("PROXY", "host:porto:utilizador:palavra-passe")

# O user agent deve corresponder entre o pedido da API e o seu navegador/pedido real
USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36"


def create_task():
    """Criar uma tarefa de resolucao de DataDome Slider."""
    payload = {
        "clientKey": CAPSOLVER_API_KEY,
        "task": {
            "type": "DatadomeSliderTask",
            "captchaUrl": CAPTCHA_URL,
            "proxy": PROXY,
            "userAgent": USER_AGENT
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
        elif status == "failed":
            raise Exception("A tarefa falhou")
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

    print("A criar tarefa de resolucao de DataDome Slider...")
    print(f"A usar proxy: {PROXY}")
    print(f"A usar user agent: {USER_AGENT}")

    task_id = create_task()
    print(f"Tarefa criada com sucesso! ID da tarefa: {task_id}")

    print("A aguardar a solucao (pode demorar 1-20 segundos)...")
    solution = get_task_result(task_id)

    print("\nSolucao recebida!")
    print(f"Cookie do DataDome: {solution.get('cookie')}")

    # Agora pode usar este cookie nos seus pedidos para contornar o DataDome
    # Exemplo:
    # cookies = {"datadome": solution.get("cookie")}
    # response = requests.get("https://website-alvo.com", cookies=cookies, headers={"User-Agent": USER_AGENT})


if __name__ == "__main__":
    main()

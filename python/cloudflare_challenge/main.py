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
# Substitua com o URL do seu website alvo
SITE_URL = "https://example.com"

# IMPORTANTE: O proxy e OBRIGATORIO para Cloudflare Challenge
# Use apenas proxy Estatico ou Sticky (proxies rotativos nao sao compativeis)
# Formato: ip:porto:utilizador:palavra-passe
PROXY = os.getenv("PROXY", "ip:porto:utilizador:palavra-passe")

# O user agent deve corresponder ao que usa nos seus pedidos
USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36"


def create_task():
    """Criar uma tarefa de resolucao de Cloudflare Challenge."""
    payload = {
        "clientKey": CAPSOLVER_API_KEY,
        "task": {
            "type": "AntiCloudflareTask",
            "websiteURL": SITE_URL,
            "proxy": PROXY,
            # Parametros opcionais:
            # "userAgent": USER_AGENT,
            # "html": "<!DOCTYPE html>..."  # O HTML da pagina "Just a moment..."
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

    print("A criar tarefa de resolucao de Cloudflare Challenge...")
    print(f"URL do website: {SITE_URL}")
    print(f"Proxy: {PROXY}")

    task_id = create_task()
    print(f"Tarefa criada com sucesso! ID da tarefa: {task_id}")

    print("A aguardar a solucao...")
    solution = get_task_result(task_id)

    print("\nSolucao recebida!")
    print(f"cf_clearance: {solution.get('cookies', {}).get('cf_clearance')}")
    print(f"Token: {solution.get('token')}")
    print(f"User Agent: {solution.get('userAgent')}")

    # Use estes valores nos seus pedidos:
    # cookies = {"cf_clearance": solution["cookies"]["cf_clearance"]}
    # headers = {"User-Agent": solution["userAgent"]}
    # response = requests.get(SITE_URL, cookies=cookies, headers=headers)


if __name__ == "__main__":
    main()

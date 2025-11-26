import os
import base64
import requests
from dotenv import load_dotenv

# Carregar variaveis de ambiente do ficheiro .env
load_dotenv()

# Configuracao da API do CapSolver
CAPSOLVER_API_KEY = os.getenv("CAPSOLVER_API_KEY")
CREATE_TASK_URL = "https://api.capsolver.com/createTask"

# Tipos de perguntas para classificacao de ReCaptcha
QUESTION_TYPES = {
    "cars": "/m/0k4j",           # carros
    "motorcycles": "/m/04_sv",   # motociclos
    "taxis": "/m/0pg52",         # taxis
    "buses": "/m/01bjv",         # autocarros
    "traffic_lights": "/m/015qff",  # semaforos
    "bicycles": "/m/0199g",      # bicicletas
    "boats": "/m/019jd",         # barcos
    "crosswalks": "/m/014xcs",   # passadeiras
    "fire_hydrants": "/m/01pns0",  # bocas de incendio
    "parking_meters": "/m/015qbp",  # parquimetros
    "stairs": "/m/01lynh",       # escadas
    "chimneys": "/m/01jk_4",     # chamines
    "bridges": "/m/015kr",       # pontes
    "tractors": "/m/07j7r",      # tratores
    "palm_trees": "/m/0cdl1",    # palmeiras
    "mountains": "/m/09d_r",     # montanhas
    "hills": "/m/0cnMx"          # colinas
}


def solve_recaptcha_classification(image_path=None, image_base64=None, question="cars"):
    """
    Classificar desafios de imagens do ReCaptcha v2.

    Args:
        image_path: Caminho para o ficheiro de imagem do captcha
        image_base64: Imagem codificada em Base64 (alternativa a image_path)
        question: Tipo de objeto a identificar (ver QUESTION_TYPES)

    Returns:
        Solucao contendo indices de objetos ou flag hasObject
    """
    # Obter imagem em base64
    if image_path:
        with open(image_path, "rb") as f:
            image_base64 = base64.b64encode(f.read()).decode("utf-8")

    if not image_base64:
        raise ValueError("Deve fornecer image_path ou image_base64")

    # Converter nome de pergunta para codigo se necessario
    question_code = QUESTION_TYPES.get(question, question)

    payload = {
        "clientKey": CAPSOLVER_API_KEY,
        "task": {
            "type": "ReCaptchaV2Classification",
            "image": image_base64,
            "question": question_code
        }
    }

    # ReCaptchaV2Classification devolve resultado diretamente (nao necessita de polling)
    response = requests.post(CREATE_TASK_URL, json=payload)
    result = response.json()

    if result.get("errorId") != 0:
        raise Exception(f"Erro ao resolver: {result.get('errorDescription')}")

    return result.get("solution", {})


def main():
    if not CAPSOLVER_API_KEY:
        print("Erro: CAPSOLVER_API_KEY nao encontrada no ficheiro .env")
        print("Por favor, crie um ficheiro .env com a sua chave API:")
        print("CAPSOLVER_API_KEY=a_sua_chave_api_aqui")
        return

    print("Classificacao de Imagens ReCaptcha v2")
    print("\nTipos de perguntas disponiveis:")
    for name, code in QUESTION_TYPES.items():
        print(f"  {name}: {code}")

    print("\nExemplo de uso:")
    print('  solution = solve_recaptcha_classification(image_path="captcha.png", question="cars")')
    print('  # ou')
    print('  solution = solve_recaptcha_classification(image_base64="...", question="/m/0k4j")')

    print("\nFormato de resposta:")
    print("  Multi-objeto: {'type': 'multi', 'objects': [0, 1, 2], 'size': 3}")
    print("  Objeto-unico: {'type': 'single', 'hasObject': True, 'size': 1}")


if __name__ == "__main__":
    main()

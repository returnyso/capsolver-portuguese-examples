import os
import base64
import requests
from dotenv import load_dotenv

# Carregar variaveis de ambiente do ficheiro .env
load_dotenv()

# Configuracao da API do CapSolver
CAPSOLVER_API_KEY = os.getenv("CAPSOLVER_API_KEY")
CREATE_TASK_URL = "https://api.capsolver.com/createTask"

# Modulos do Vision Engine
MODULES = {
    "slider_1": "Captcha slider - requer imagem e imagemFundo",
    "rotate_1": "Detecao de rotacao - requer imagem e imagemFundo",
    "rotate_2": "Rotacao independente - requer apenas imagem",
    "shein": "Selecao multi-objeto com coordenadas - requer imagem e pergunta"
}


def solve_slider(image_base64, background_base64):
    """
    Resolver captcha de slider.

    Args:
        image_base64: Imagem da peca do slider codificada em Base64
        background_base64: Imagem do fundo codificada em Base64

    Returns:
        Solucao contendo a distancia a deslizar
    """
    payload = {
        "clientKey": CAPSOLVER_API_KEY,
        "task": {
            "type": "VisionEngine",
            "module": "slider_1",
            "image": image_base64,
            "imageBackground": background_base64
        }
    }

    response = requests.post(CREATE_TASK_URL, json=payload)
    result = response.json()

    if result.get("errorId") != 0:
        raise Exception(f"Erro ao resolver: {result.get('errorDescription')}")

    return result.get("solution", {})


def solve_rotate(image_base64, background_base64=None, module="rotate_1"):
    """
    Resolver captcha de rotacao.

    Args:
        image_base64: Imagem a rodar codificada em Base64
        background_base64: Fundo codificado em Base64 (obrigatorio para rotate_1)
        module: "rotate_1" (com fundo) ou "rotate_2" (independente)

    Returns:
        Solucao contendo o angulo a rodar
    """
    payload = {
        "clientKey": CAPSOLVER_API_KEY,
        "task": {
            "type": "VisionEngine",
            "module": module,
            "image": image_base64
        }
    }

    if background_base64 and module == "rotate_1":
        payload["task"]["imageBackground"] = background_base64

    response = requests.post(CREATE_TASK_URL, json=payload)
    result = response.json()

    if result.get("errorId") != 0:
        raise Exception(f"Erro ao resolver: {result.get('errorDescription')}")

    return result.get("solution", {})


def solve_shein(image_base64, question):
    """
    Resolver captcha de selecao multi-objeto estilo Shein.

    Args:
        image_base64: Imagem codificada em Base64
        question: O tipo de objeto a identificar

    Returns:
        Solucao contendo rects (arrays de coordenadas)
    """
    payload = {
        "clientKey": CAPSOLVER_API_KEY,
        "task": {
            "type": "VisionEngine",
            "module": "shein",
            "image": image_base64,
            "question": question
        }
    }

    response = requests.post(CREATE_TASK_URL, json=payload)
    result = response.json()

    if result.get("errorId") != 0:
        raise Exception(f"Erro ao resolver: {result.get('errorDescription')}")

    return result.get("solution", {})


def load_image_as_base64(image_path):
    """Funcao auxiliar para carregar imagem como base64."""
    with open(image_path, "rb") as f:
        return base64.b64encode(f.read()).decode("utf-8")


def main():
    if not CAPSOLVER_API_KEY:
        print("Erro: CAPSOLVER_API_KEY nao encontrada no ficheiro .env")
        print("Por favor, crie um ficheiro .env com a sua chave API:")
        print("CAPSOLVER_API_KEY=a_sua_chave_api_aqui")
        return

    print("Vision Engine - Resolvedor de Captcha Slider/Rotacao")

    print("\nModulos disponiveis:")
    for module, desc in MODULES.items():
        print(f"  {module}: {desc}")

    print("\nExemplo de uso:")
    print("\n  # Captcha slider:")
    print('  slider_img = load_image_as_base64("slider.png")')
    print('  bg_img = load_image_as_base64("fundo.png")')
    print("  solution = solve_slider(slider_img, bg_img)")
    print("  # Devolve: {'distance': 150}  # pixeis a deslizar")

    print("\n  # Captcha de rotacao (com fundo):")
    print("  solution = solve_rotate(image_base64, background_base64, module='rotate_1')")
    print("  # Devolve: {'angle': 45}  # graus a rodar")

    print("\n  # Captcha de rotacao (independente):")
    print("  solution = solve_rotate(image_base64, module='rotate_2')")
    print("  # Devolve: {'angle': 90}")

    print("\n  # Selecao multi-objeto Shein:")
    print('  solution = solve_shein(image_base64, "Selecione todos os sapatos")')
    print("  # Devolve: {'rects': [[x1,y1,x2,y2], [x1,y1,x2,y2]]}  # coordenadas de objetos")


if __name__ == "__main__":
    main()

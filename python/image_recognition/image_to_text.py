import os
import base64
import requests
from dotenv import load_dotenv

# Carregar variaveis de ambiente do ficheiro .env
load_dotenv()

# Configuracao da API do CapSolver
CAPSOLVER_API_KEY = os.getenv("CAPSOLVER_API_KEY")
CREATE_TASK_URL = "https://api.capsolver.com/createTask"


def solve_image_to_text(image_path=None, image_base64=None, module="common"):
    """
    Resolver um captcha de imagem usando OCR.

    Args:
        image_path: Caminho para o ficheiro de imagem
        image_base64: Imagem codificada em Base64 (alternativa a image_path)
        module: Modulo de reconhecimento - "common" para OCR geral, "number" apenas para numeros

    Returns:
        O texto reconhecido
    """
    # Obter imagem em base64
    if image_path:
        with open(image_path, "rb") as f:
            image_base64 = base64.b64encode(f.read()).decode("utf-8")

    if not image_base64:
        raise ValueError("Deve fornecer image_path ou image_base64")

    payload = {
        "clientKey": CAPSOLVER_API_KEY,
        "task": {
            "type": "ImageToTextTask",
            "body": image_base64,
            "module": module
        }
    }

    # ImageToTextTask devolve o resultado diretamente (nao necessita de polling)
    response = requests.post(CREATE_TASK_URL, json=payload)
    result = response.json()

    if result.get("errorId") != 0:
        raise Exception(f"Erro ao resolver: {result.get('errorDescription')}")

    solution = result.get("solution", {})

    # O modulo "number" devolve um array de respostas, "common" devolve texto
    if module == "number":
        return solution.get("answers", [])
    return solution.get("text", "")


def main():
    if not CAPSOLVER_API_KEY:
        print("Erro: CAPSOLVER_API_KEY nao encontrada no ficheiro .env")
        print("Por favor, crie um ficheiro .env com a sua chave API:")
        print("CAPSOLVER_API_KEY=a_sua_chave_api_aqui")
        return

    # Exemplo com string base64 (substitua com a sua imagem real)
    # Para testar, pode usar uma imagem de captcha real
    example_base64 = "A_SUA_IMAGEM_BASE64_AQUI"

    print("A resolver captcha de imagem...")
    print("Modulo: common (OCR geral)")

    try:
        # Exemplo 1: Usando string base64
        # text = solve_image_to_text(image_base64=example_base64)

        # Exemplo 2: Usando caminho de ficheiro
        # text = solve_image_to_text(image_path="captcha.png")

        # Exemplo 3: Usando modulo number para captchas numericos
        # answers = solve_image_to_text(image_base64=example_base64, module="number")

        print("\nPara usar este script:")
        print("1. Substitua example_base64 com a sua imagem base64 real")
        print("2. Ou use o parametro image_path com um caminho de ficheiro")
        print("3. Descomente uma das chamadas a solve_image_to_text() acima")

    except Exception as e:
        print(f"Erro: {e}")


if __name__ == "__main__":
    main()

import os
import base64
import requests
from dotenv import load_dotenv

# Carregar variaveis de ambiente do ficheiro .env
load_dotenv()

# Configuracao da API do CapSolver
CAPSOLVER_API_KEY = os.getenv("CAPSOLVER_API_KEY")
CREATE_TASK_URL = "https://api.capsolver.com/createTask"

# Tipos de perguntas para classificacao AWS WAF
# Perguntas tipo grelha (suporta ate 9 imagens)
GRID_QUESTIONS = [
    "aws:grid:bed",        # cama
    "aws:grid:bag",        # saco
    "aws:grid:hat",        # chapeu
    "aws:grid:chair",      # cadeira
    "aws:grid:bucket",     # balde
    "aws:grid:curtain",    # cortina
    "aws:grid:mop",        # esfregona
    "aws:grid:clock",      # relogio
    "aws:grid:suitcase",   # mala
    "aws:grid:binocular",  # binoculos
    "aws:grid:cooking pot" # panela
]

# Tipo cidade de carro de brinquedo (suporta 1 imagem, marca o ponto final do caminho do carro)
TOYCARCITY_QUESTIONS = [
    "aws:toycarcity:carcity"
]


def solve_awswaf_classification(images, question):
    """
    Classificar desafios de imagens do AWS WAF.

    Args:
        images: Lista de imagens codificadas em base64 (ate 9 para grelha, 1 para toycarcity)
        question: Tipo de pergunta (ver GRID_QUESTIONS ou TOYCARCITY_QUESTIONS)

    Returns:
        Solucao contendo objetos (grelha) ou coordenadas de caixa (toycarcity)
    """
    if not images:
        raise ValueError("Deve fornecer pelo menos uma imagem")

    payload = {
        "clientKey": CAPSOLVER_API_KEY,
        "task": {
            "type": "AwsWafClassification",
            "images": images if isinstance(images, list) else [images],
            "question": question
        }
    }

    # AwsWafClassification devolve resultado diretamente (nao necessita de polling)
    response = requests.post(CREATE_TASK_URL, json=payload)
    result = response.json()

    if result.get("errorId") != 0:
        raise Exception(f"Erro ao resolver: {result.get('errorDescription')}")

    return result.get("solution", {})


def load_images_as_base64(image_paths):
    """Funcao auxiliar para carregar multiplas imagens como base64."""
    images = []
    for path in image_paths:
        with open(path, "rb") as f:
            images.append(base64.b64encode(f.read()).decode("utf-8"))
    return images


def main():
    if not CAPSOLVER_API_KEY:
        print("Erro: CAPSOLVER_API_KEY nao encontrada no ficheiro .env")
        print("Por favor, crie um ficheiro .env com a sua chave API:")
        print("CAPSOLVER_API_KEY=a_sua_chave_api_aqui")
        return

    print("Classificacao de Imagens AWS WAF")

    print("\nPerguntas de Grelha (suporta ate 9 imagens):")
    for q in GRID_QUESTIONS:
        print(f"  {q}")

    print("\nPerguntas de Cidade de Carro de Brinquedo (1 imagem):")
    for q in TOYCARCITY_QUESTIONS:
        print(f"  {q}")

    print("\nExemplo de uso:")
    print("  # Para desafios de grelha:")
    print('  images = load_images_as_base64(["img1.png", "img2.png", ...])')
    print('  solution = solve_awswaf_classification(images, "aws:grid:chair")')
    print("  # Devolve: {'objects': [0, 2, 5]}  # indices de imagens correspondentes")

    print("\n  # Para cidade de carro de brinquedo:")
    print('  solution = solve_awswaf_classification([imagem_base64], "aws:toycarcity:carcity")')
    print("  # Devolve: {'box': [x, y]}  # coordenadas do ponto final")


if __name__ == "__main__":
    main()

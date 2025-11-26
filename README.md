# CapSolver Demos

[![Python](https://img.shields.io/badge/Python-3.7+-blue.svg)](https://www.python.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![Rust](https://img.shields.io/badge/Rust-1.70+-orange.svg)](https://www.rust-lang.org/)
[![Go](https://img.shields.io/badge/Go-1.21+-00ADD8.svg)](https://go.dev/)
[![CapSolver](https://img.shields.io/badge/CapSolver-API-orange.svg)](https://www.capsolver.com/?utm_source=github_demos_capsolver&utm_medium=repo&utm_campaign=scraping)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Uma colecao de projectos de demonstracao que mostram como utilizar a API do [CapSolver](https://www.capsolver.com/?utm_source=github_demos_capsolver&utm_medium=repo&utm_campaign=scraping) para resolver varios tipos de captchas. Estes exemplos ajudam-no a integrar rapidamente a resolucao de captchas nos seus projectos de automatizacao.

## O Que Esta Incluido

Exemplos de codigo prontos a utilizar em **Python**, **Node.js**, **Rust** e **Go** para:

- ReCaptcha V2, V3 (incluindo variantes Invisible e Enterprise)
- Cloudflare Turnstile e Challenge
- AWS WAF Captcha
- Geetest V3 e V4
- DataDome
- MtCaptcha
- Reconhecimento de Imagens (OCR, Classificacao, Slider/Rotate)

## Inicio Rapido

### 1. Obter a sua Chave API

Registe-se no [Painel do CapSolver](https://dashboard.capsolver.com/?utm_source=github_demos_capsolver&utm_medium=repo&utm_campaign=scraping) e obtenha a sua chave API.

### 2. Escolha a sua linguagem

**Python:**
```bash
cd python/recaptchav2
pip install -r requirements.txt
```

**Node.js:**
```bash
cd nodejs/recaptchav2
npm install
```

**Rust:**
```bash
cd rust/recaptchav2
# As dependencias sao geridas pelo Cargo
```

**Go:**
```bash
cd go/recaptchav2
# Nao sao necessarias dependencias externas
```

### 3. Adicione a sua chave API

Edite o ficheiro `.env` em qualquer pasta de demonstracao:
```
CAPSOLVER_API_KEY=a_sua_chave_api_aqui
```

### 4. Executar

```bash
# Python
python main.py

# Node.js
node main.js

# Rust
cargo run --bin main

# Go
go run main.go
```

## Demonstracoes Disponiveis

### ReCaptcha
| Tipo de Captcha | Python | Node.js | Rust | Go |
|-----------------|--------|---------|------|-----|
| ReCaptcha V2 | [main.py](python/recaptchav2/main.py) | [main.js](nodejs/recaptchav2/main.js) | [main.rs](rust/recaptchav2/src/main.rs) | [main.go](go/recaptchav2/main.go) |
| ReCaptcha V2 Invisible | [recaptchav2_invisible.py](python/recaptchav2/recaptchav2_invisible.py) | [recaptchav2_invisible.js](nodejs/recaptchav2/recaptchav2_invisible.js) | [recaptchav2_invisible.rs](rust/recaptchav2/src/recaptchav2_invisible.rs) | [recaptchav2_invisible.go](go/recaptchav2/recaptchav2_invisible.go) |
| ReCaptcha V2 Enterprise | [recaptchav2_enterprise.py](python/recaptchav2/recaptchav2_enterprise.py) | [recaptchav2_enterprise.js](nodejs/recaptchav2/recaptchav2_enterprise.js) | [recaptchav2_enterprise.rs](rust/recaptchav2/src/recaptchav2_enterprise.rs) | [recaptchav2_enterprise.go](go/recaptchav2/recaptchav2_enterprise.go) |
| ReCaptcha V3 | [main.py](python/recaptchav3/main.py) | [main.js](nodejs/recaptchav3/main.js) | [main.rs](rust/recaptchav3/src/main.rs) | [main.go](go/recaptchav3/main.go) |
| ReCaptcha V3 Enterprise | [recaptchav3_enterprise.py](python/recaptchav3/recaptchav3_enterprise.py) | [recaptchav3_enterprise.js](nodejs/recaptchav3/recaptchav3_enterprise.js) | [recaptchav3_enterprise.rs](rust/recaptchav3/src/recaptchav3_enterprise.rs) | [recaptchav3_enterprise.go](go/recaptchav3/recaptchav3_enterprise.go) |

### Outros Captchas
| Tipo de Captcha | Python | Node.js | Rust | Go | Proxy Necessario |
|-----------------|--------|---------|------|-----|------------------|
| Geetest V3 | [geetest_v3.py](python/geetest/geetest_v3.py) | [geetest_v3.js](nodejs/geetest/geetest_v3.js) | [geetest_v3.rs](rust/geetest/src/geetest_v3.rs) | [geetest_v3.go](go/geetest/geetest_v3.go) | Nao |
| Geetest V4 | [geetest_v4.py](python/geetest/geetest_v4.py) | [geetest_v4.js](nodejs/geetest/geetest_v4.js) | [geetest_v4.rs](rust/geetest/src/geetest_v4.rs) | [geetest_v4.go](go/geetest/geetest_v4.go) | Nao |
| MtCaptcha | [main.py](python/mtcaptcha/main.py) | [main.js](nodejs/mtcaptcha/main.js) | [main.rs](rust/mtcaptcha/src/main.rs) | [main.go](go/mtcaptcha/main.go) | Nao |
| AWS WAF | [main.py](python/awswaf/main.py) | [main.js](nodejs/awswaf/main.js) | [main.rs](rust/awswaf/src/main.rs) | [main.go](go/awswaf/main.go) | Nao |
| DataDome | [main.py](python/datadome/main.py) | [main.js](nodejs/datadome/main.js) | [main.rs](rust/datadome/src/main.rs) | [main.go](go/datadome/main.go) | **Sim** |
| Cloudflare Turnstile | [main.py](python/cloudflare_turnstile/main.py) | [main.js](nodejs/cloudflare_turnstile/main.js) | [main.rs](rust/cloudflare_turnstile/src/main.rs) | [main.go](go/cloudflare_turnstile/main.go) | Nao |
| Cloudflare Challenge | [main.py](python/cloudflare_challenge/main.py) | [main.js](nodejs/cloudflare_challenge/main.js) | [main.rs](rust/cloudflare_challenge/src/main.rs) | [main.go](go/cloudflare_challenge/main.go) | **Sim** |

### Reconhecimento de Imagens (Resposta Sincrona)
| Tipo de Tarefa | Python | Node.js | Rust | Go |
|----------------|--------|---------|------|-----|
| ImageToText (OCR) | [image_to_text.py](python/image_recognition/image_to_text.py) | [image_to_text.js](nodejs/image_recognition/image_to_text.js) | [image_to_text.rs](rust/image_recognition/src/image_to_text.rs) | [image_to_text.go](go/image_recognition/image_to_text.go) |
| Classificacao ReCaptcha | [recaptcha_classification.py](python/image_recognition/recaptcha_classification.py) | [recaptcha_classification.js](nodejs/image_recognition/recaptcha_classification.js) | [recaptcha_classification.rs](rust/image_recognition/src/recaptcha_classification.rs) | [recaptcha_classification.go](go/image_recognition/recaptcha_classification.go) |
| Classificacao AWS WAF | [awswaf_classification.py](python/image_recognition/awswaf_classification.py) | [awswaf_classification.js](nodejs/image_recognition/awswaf_classification.js) | [awswaf_classification.rs](rust/image_recognition/src/awswaf_classification.rs) | [awswaf_classification.go](go/image_recognition/awswaf_classification.go) |
| Vision Engine (Slider/Rotate) | [vision_engine.py](python/image_recognition/vision_engine.py) | [vision_engine.js](nodejs/image_recognition/vision_engine.js) | [vision_engine.rs](rust/image_recognition/src/vision_engine.rs) | [vision_engine.go](go/image_recognition/vision_engine.go) |

## Notas

- **Proxy necessario**: DataDome e Cloudflare Challenge necessitam do seu proprio proxy. Adicione-o ao `.env`:
  ```
  PROXY=ip:porta:utilizador:palavra-passe
  ```
- **As tarefas de Reconhecimento de Imagens** devolvem resultados imediatamente (nao e necessario polling)
- Consulte a [Documentacao do CapSolver](https://docs.capsolver.com/?utm_source=github_demos_capsolver&utm_medium=repo&utm_campaign=scraping) para a referencia completa da API

## Contribuir

Encontrou um erro ou quer adicionar um novo exemplo? PRs sao bem-vindos!

## Licenca

MIT

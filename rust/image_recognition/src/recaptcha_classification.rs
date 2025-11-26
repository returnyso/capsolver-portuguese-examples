use reqwest::blocking::Client;
use serde::{Deserialize, Serialize};
use std::env;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct CreateTaskRequest {
    client_key: String,
    task: Task,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct Task {
    #[serde(rename = "type")]
    task_type: String,
    image: String,
    question: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct CreateTaskResponse {
    error_id: i32,
    error_code: Option<String>,
    error_description: Option<String>,
    solution: Option<Solution>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Solution {
    has_object: bool,
}

fn main() {
    // Carregar variáveis de ambiente
    dotenvy::dotenv().ok();
    let api_key = env::var("CAPSOLVER_API_KEY").expect("CAPSOLVER_API_KEY deve estar definida");

    let client = Client::new();
    let base_url = "https://api.capsolver.com";

    // Exemplo de imagem base64 (este é um marcador pequeno - substitua por uma imagem real)
    let base64_image = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

    println!("A criar ReCaptchaV2Classification (síncrono - sem consulta)...");

    let create_request = CreateTaskRequest {
        client_key: api_key.clone(),
        task: Task {
            task_type: "ReCaptchaV2Classification".to_string(),
            image: base64_image.to_string(),
            question: "Please select all images containing traffic lights".to_string(),
        },
    };

    let create_response = client
        .post(format!("{}/createTask", base_url))
        .json(&create_request)
        .send()
        .expect("Erro ao enviar pedido")
        .json::<CreateTaskResponse>()
        .expect("Erro ao analisar resposta");

    if create_response.error_id != 0 {
        eprintln!(
            "Erro ao criar tarefa: {} - {}",
            create_response.error_code.unwrap_or_default(),
            create_response.error_description.unwrap_or_default()
        );
        return;
    }

    // Para ReCaptchaV2Classification, a solução retorna imediatamente
    let solution = create_response.solution.expect("Nenhuma solução retornada");
    println!("Tarefa concluída com sucesso!");
    println!("Has Object: {}", solution.has_object);
}

use reqwest::blocking::Client;
use serde::{Deserialize, Serialize};
use std::env;
use std::thread;
use std::time::Duration;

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
    website_url: String,
    captcha_id: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct CreateTaskResponse {
    error_id: i32,
    error_code: Option<String>,
    error_description: Option<String>,
    task_id: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct GetTaskResultRequest {
    client_key: String,
    task_id: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct GetTaskResultResponse {
    error_id: i32,
    error_code: Option<String>,
    error_description: Option<String>,
    status: Option<String>,
    solution: Option<Solution>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Solution {
    captcha_id: String,
    lot_number: String,
    pass_token: String,
    gen_time: String,
    captcha_output: String,
}

fn main() {
    // Carregar variáveis de ambiente
    dotenvy::dotenv().ok();
    let api_key = env::var("CAPSOLVER_API_KEY").expect("CAPSOLVER_API_KEY deve estar definida");

    let client = Client::new();
    let base_url = "https://api.capsolver.com";

    // Passo 1: Criar tarefa
    println!("A criar tarefa GeeTestTaskProxyLess V4...");

    let create_request = CreateTaskRequest {
        client_key: api_key.clone(),
        task: Task {
            task_type: "GeeTestTaskProxyLess".to_string(),
            website_url: "https://example.com".to_string(),
            captcha_id: "e392e1d7fd421dc63325744d5a2b9c73".to_string(),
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

    let task_id = create_response.task_id.expect("Nenhum ID de tarefa retornado");
    println!("Tarefa criada com sucesso. ID da Tarefa: {}", task_id);

    // Passo 2: Consultar resultado
    println!("A aguardar conclusão da tarefa...");

    loop {
        thread::sleep(Duration::from_secs(2));

        let result_request = GetTaskResultRequest {
            client_key: api_key.clone(),
            task_id: task_id.clone(),
        };

        let result_response = client
            .post(format!("{}/getTaskResult", base_url))
            .json(&result_request)
            .send()
            .expect("Erro ao enviar pedido")
            .json::<GetTaskResultResponse>()
            .expect("Erro ao analisar resposta");

        if result_response.error_id != 0 {
            eprintln!(
                "Erro ao obter resultado da tarefa: {} - {}",
                result_response.error_code.unwrap_or_default(),
                result_response.error_description.unwrap_or_default()
            );
            return;
        }

        match result_response.status.as_deref() {
            Some("ready") => {
                let solution = result_response.solution.expect("Nenhuma solução retornada");
                println!("\nTarefa concluída com sucesso!");
                println!("Captcha ID: {}", solution.captcha_id);
                println!("Lot Number: {}", solution.lot_number);
                println!("Pass Token: {}", solution.pass_token);
                println!("Gen Time: {}", solution.gen_time);
                println!("Captcha Output: {}", solution.captcha_output);
                break;
            }
            Some("processing") => {
                print!(".");
                std::io::Write::flush(&mut std::io::stdout()).ok();
            }
            Some("failed") => {
                eprintln!("\nTarefa falhou!");
                return;
            }
            _ => {
                eprintln!("\nEstado desconhecido");
                return;
            }
        }
    }
}

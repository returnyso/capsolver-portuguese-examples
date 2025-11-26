package main

import (
	"bufio"
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"strings"
)

// CreateTaskRequest representa o payload do pedido para criar uma tarefa
type CreateTaskRequest struct {
	ClientKey string      `json:"clientKey"`
	Task      interface{} `json:"task"`
}

// ImageToTextTask representa uma tarefa ImageToTextTask (resposta síncrona)
type ImageToTextTask struct {
	Type   string `json:"type"`
	Body   string `json:"body"`
	Module string `json:"module,omitempty"`
	Score  string `json:"score,omitempty"`
}

// ImageToTextResponse representa a resposta síncrona da tarefa ImageToTextTask
type ImageToTextResponse struct {
	ErrorID          int    `json:"errorId"`
	ErrorCode        string `json:"errorCode"`
	ErrorDescription string `json:"errorDescription"`
	Solution         struct {
		Text string `json:"text"`
	} `json:"solution"`
	TaskID string `json:"taskId"`
}

// loadEnv carrega as variáveis de ambiente do ficheiro .env
func loadEnv() error {
	file, err := os.Open(".env")
	if err != nil {
		return err
	}
	defer file.Close()

	scanner := bufio.NewScanner(file)
	for scanner.Scan() {
		line := scanner.Text()
		if len(line) == 0 || strings.HasPrefix(line, "#") {
			continue
		}
		parts := strings.SplitN(line, "=", 2)
		if len(parts) == 2 {
			os.Setenv(parts[0], parts[1])
		}
	}
	return scanner.Err()
}

// createImageToTextTask cria e obtém o resultado imediatamente para ImageToTextTask
func createImageToTextTask(apiKey string, task interface{}) (*ImageToTextResponse, error) {
	url := "https://api.capsolver.com/createTask"

	payload := CreateTaskRequest{
		ClientKey: apiKey,
		Task:      task,
	}

	jsonData, err := json.Marshal(payload)
	if err != nil {
		return nil, err
	}

	resp, err := http.Post(url, "application/json", bytes.NewBuffer(jsonData))
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, err
	}

	var result ImageToTextResponse
	if err := json.Unmarshal(body, &result); err != nil {
		return nil, err
	}

	if result.ErrorID != 0 {
		return nil, fmt.Errorf("erro ao criar a tarefa: %s - %s", result.ErrorCode, result.ErrorDescription)
	}

	return &result, nil
}

func main() {
	// Carregar variáveis de ambiente
	if err := loadEnv(); err != nil {
		fmt.Printf("Aviso: Não foi possível carregar o ficheiro .env: %v\n", err)
	}

	apiKey := os.Getenv("CAPSOLVER_API_KEY")
	if apiKey == "" {
		fmt.Println("Erro: CAPSOLVER_API_KEY não definida")
		return
	}

	// Criar tarefa ImageToTextTask (síncrona - não requer consulta)
	// Exemplo de imagem codificada em Base64
	task := ImageToTextTask{
		Type:   "ImageToTextTask",
		Body:   "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAAfADsDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlbaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD+/iiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigD/2Q==",
		Module: "common",
		Score:  "0.8",
	}

	fmt.Println("A criar tarefa ImageToText (síncrona - sem consulta)...")
	result, err := createImageToTextTask(apiKey, task)
	if err != nil {
		fmt.Printf("Erro: %v\n", err)
		return
	}

	fmt.Println("Solução recebida imediatamente!")
	fmt.Printf("ID da Tarefa: %s\n", result.TaskID)
	fmt.Printf("Texto Reconhecido: %s\n", result.Solution.Text)
}

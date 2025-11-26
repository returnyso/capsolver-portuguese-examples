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
	"time"
)

// CreateTaskRequest representa o payload do pedido para criar uma tarefa
type CreateTaskRequest struct {
	ClientKey string      `json:"clientKey"`
	Task      interface{} `json:"task"`
}

// AntiCloudflareTask representa uma tarefa AntiCloudflareTask (requer proxy)
type AntiCloudflareTask struct {
	Type       string `json:"type"`
	WebsiteURL string `json:"websiteURL"`
	Proxy      string `json:"proxy"`
}

// CreateTaskResponse representa a resposta da criação de uma tarefa
type CreateTaskResponse struct {
	ErrorID          int    `json:"errorId"`
	ErrorCode        string `json:"errorCode"`
	ErrorDescription string `json:"errorDescription"`
	TaskID           string `json:"taskId"`
}

// GetTaskResultRequest representa o payload do pedido para obter o resultado da tarefa
type GetTaskResultRequest struct {
	ClientKey string `json:"clientKey"`
	TaskID    string `json:"taskId"`
}

// GetTaskResultResponse representa a resposta ao obter o resultado da tarefa
type GetTaskResultResponse struct {
	ErrorID          int    `json:"errorId"`
	ErrorCode        string `json:"errorCode"`
	ErrorDescription string `json:"errorDescription"`
	Status           string `json:"status"`
	Solution         struct {
		Token   string            `json:"token"`
		Cookies map[string]string `json:"cookies"`
		UserAgent string          `json:"userAgent"`
	} `json:"solution"`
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

// createTask cria uma nova tarefa de resolução de captcha
func createTask(apiKey string, task interface{}) (string, error) {
	url := "https://api.capsolver.com/createTask"

	payload := CreateTaskRequest{
		ClientKey: apiKey,
		Task:      task,
	}

	jsonData, err := json.Marshal(payload)
	if err != nil {
		return "", err
	}

	resp, err := http.Post(url, "application/json", bytes.NewBuffer(jsonData))
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return "", err
	}

	var result CreateTaskResponse
	if err := json.Unmarshal(body, &result); err != nil {
		return "", err
	}

	if result.ErrorID != 0 {
		return "", fmt.Errorf("erro ao criar a tarefa: %s - %s", result.ErrorCode, result.ErrorDescription)
	}

	return result.TaskID, nil
}

// getTaskResult obtém o resultado de uma tarefa de resolução de captcha
func getTaskResult(apiKey, taskID string) (*GetTaskResultResponse, error) {
	url := "https://api.capsolver.com/getTaskResult"

	payload := GetTaskResultRequest{
		ClientKey: apiKey,
		TaskID:    taskID,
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

	var result GetTaskResultResponse
	if err := json.Unmarshal(body, &result); err != nil {
		return nil, err
	}

	if result.ErrorID != 0 {
		return nil, fmt.Errorf("erro ao obter o resultado da tarefa: %s - %s", result.ErrorCode, result.ErrorDescription)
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

	proxy := os.Getenv("PROXY")
	if proxy == "" {
		fmt.Println("Erro: PROXY não definido (formato: ip:port:user:pass)")
		return
	}

	// Criar tarefa AntiCloudflareTask (requer proxy)
	task := AntiCloudflareTask{
		Type:       "AntiCloudflareTask",
		WebsiteURL: "https://example.com",
		Proxy:      proxy,
	}

	fmt.Println("A criar tarefa Cloudflare Challenge...")
	taskID, err := createTask(apiKey, task)
	if err != nil {
		fmt.Printf("Erro: %v\n", err)
		return
	}

	fmt.Printf("Tarefa criada com sucesso. ID da Tarefa: %s\n", taskID)
	fmt.Println("A aguardar a solução...")

	// Consultar o resultado
	maxAttempts := 60
	for i := 0; i < maxAttempts; i++ {
		time.Sleep(2 * time.Second)

		result, err := getTaskResult(apiKey, taskID)
		if err != nil {
			fmt.Printf("Erro: %v\n", err)
			return
		}

		if result.Status == "ready" {
			fmt.Println("\nSolução recebida!")
			fmt.Printf("Token: %s\n", result.Solution.Token)
			fmt.Printf("User Agent: %s\n", result.Solution.UserAgent)
			fmt.Println("Cookies:")
			for key, value := range result.Solution.Cookies {
				fmt.Printf("  %s: %s\n", key, value)
			}
			return
		} else if result.Status == "processing" {
			fmt.Print(".")
		} else {
			fmt.Printf("\nEstado inesperado: %s\n", result.Status)
			return
		}
	}

	fmt.Println("\nTempo esgotado: A tarefa demorou demasiado tempo a concluir")
}

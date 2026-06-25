package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"time"
)
//model
type Heartbeat struct {
	ID int `json:"id"`
}
//model
type MachineStatus struct {
	ID     int  `json:"id"`
	Active bool `json:"active"`
}

func enableCORS(w http.ResponseWriter) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
}
var machines = make(map[int]time.Time)
// request que vai receber do servidor 
func heartbeatHandler(w http.ResponseWriter, r *http.Request) {
	enableCORS(w)
	if r.Method != http.MethodPost {
		http.Error(w, "Método não permitido", http.StatusMethodNotAllowed)
		return
	}

	//instanciado modelo de heartbeat
	var hb Heartbeat
	//creio que seja igual ao stringify do nodejs
	err := json.NewDecoder(r.Body).Decode(&hb)
	if err != nil {
		http.Error(w, "JSON inválido", http.StatusBadRequest)
		return
	}

	machines[hb.ID] = time.Now()

	fmt.Printf("Heartbeat recebido da máquina %d\n", hb.ID)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{
		"status": "ok",
	})
}

func statusHandler(w http.ResponseWriter, r *http.Request) {
	var response []MachineStatus
	enableCORS(w)
	for id, lastPing := range machines {
		active := time.Since(lastPing) < time.Hour
		//active := time.Since(lastPing) < 30*time.Second
		response = append(response, MachineStatus{
			ID:     id,
			Active: active,
		})
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

func main() {
	//basicamente o app.get(/status) do nodejs
	http.HandleFunc("/heartbeat", heartbeatHandler)
	http.HandleFunc("/status", statusHandler)

	fmt.Println("Servidor rodando na porta 8080")
	//nao entendo esse err := é de erro ?
	err := http.ListenAndServe(":8080", nil)
	if err != nil {
		fmt.Println(err)
	}
}
package main

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"strconv"
	"strings"
	"time"
)

var webhookSecret = os.Getenv("TS_WEBHOOK_SECRET")

type WebhookEvent struct {
	Event     string          `json:"event"`
	Timestamp string          `json:"timestamp"`
	Data      json.RawMessage `json:"data"`
}

func verifySignature(rawBody []byte, timestamp, signature string) bool {
	payload := fmt.Sprintf("%s.%s", timestamp, string(rawBody))
	mac := hmac.New(sha256.New, []byte(webhookSecret))
	mac.Write([]byte(payload))
	expected := "sha256=" + hex.EncodeToString(mac.Sum(nil))
	return hmac.Equal([]byte(signature), []byte(expected))
}

func isReplayAttack(timestamp string) bool {
	ts, err := strconv.ParseInt(timestamp, 10, 64)
	if err != nil {
		return true
	}
	age := time.Now().Unix() - ts
	return age > 300 || age < -30
}

func webhookHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	timestamp := r.Header.Get("X-TS-Timestamp")
	signature := r.Header.Get("X-TS-Signature")

	if timestamp == "" || signature == "" {
		http.Error(w, "Missing headers", http.StatusBadRequest)
		return
	}

	if isReplayAttack(timestamp) {
		http.Error(w, "Timestamp out of range", http.StatusBadRequest)
		return
	}

	rawBody, err := io.ReadAll(r.Body)
	if err != nil {
		http.Error(w, "Failed to read body", http.StatusInternalServerError)
		return
	}

	if !verifySignature(rawBody, timestamp, signature) {
		http.Error(w, "Invalid signature", http.StatusUnauthorized)
		return
	}

	var event WebhookEvent
	if err := json.Unmarshal(rawBody, &event); err != nil {
		http.Error(w, "Invalid JSON", http.StatusBadRequest)
		return
	}

	switch event.Event {
	case "tournament.completed":
		log.Printf("Tournament completed: %s", string(event.Data))
	case "match.started":
		log.Printf("Match started: %s", string(event.Data))
	case "match.completed":
		log.Printf("Match completed: %s", string(event.Data))
	case "participant.registered":
		log.Printf("Participant registered: %s", string(event.Data))
	default:
		log.Printf("Unhandled event: %s", event.Event)
	}

	w.WriteHeader(http.StatusOK)
	_ = strings.NewReader("") // suppress unused import
}

func main() {
	if webhookSecret == "" {
		log.Fatal("TS_WEBHOOK_SECRET environment variable is required")
	}

	http.HandleFunc("/webhooks/ts", webhookHandler)
	log.Println("Webhook handler listening on :3000")
	log.Fatal(http.ListenAndServe(":3000", nil))
}
# Ollama Powered AI Chatbot

A simple full‑stack AI chatbot application built using **React** on the frontend and **Django (REST API)** on the backend, with **Ollama running locally** as the LLM provider.

This project demonstrates how a modern frontend can communicate with a local AI model through a secure backend instead of calling the model directly from the browser.

---

## Features

* Clean chat UI built with **React + Tailwind CSS**
* Backend API built using **Django REST Framework**
* Local AI inference using **Ollama** (no cloud dependency)
* Displays **AI response time** per message
* Loading / thinking indicator while AI generates response
* Simple and extendable architecture

---

##  Architecture Overview

```
React Frontend
      ↓ (HTTP POST / JSON)
Django REST API
      ↓ (Python requests)
Ollama (Local LLM Server)
      ↑
Django
      ↑
React UI
```

The frontend never talks to Ollama directly. Django acts as a secure middle layer.

---

## 🛠 Tech Stack

### Frontend

* React (Vite)
* Tailwind CSS
* Fetch API

### Backend

* Django
* Django REST Framework
* django-cors-headers
* Python `requests`

### AI

* Ollama (local installation)
* Any supported model (e.g. `llama3`, `mistral`)

---

##  Prerequisites

Before running the project, make sure you have:

* Node.js (v18+ recommended)
* Python (3.9+)
* Ollama installed and running locally
* A pulled Ollama model (e.g. `ollama pull llama3`)

---

##  Getting Started

### 1️⃣ Start Ollama

Make sure Ollama is running:

```bash
ollama run llama3
```

Ollama API will be available at:

```
http://localhost:11434
```

---

### 2️⃣ Backend Setup (Django)

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py runserver
```

Backend will run at:

```
http://127.0.0.1:8000
```

---

### 3️⃣ Frontend Setup (React)

```bash
cd frontend
npm install
npm run dev
```

Frontend will run at:

```
http://localhost:5173
```

---

## 🔌 API Contract

### Endpoint

```
POST /api/chat/
```

### Request Body

```json
{
  "message": "Explain recursion"
}
```

### Response Body

```json
{
  "reply": "Recursion is a function calling itself...",
  "time_taken": 5.12
}
```

* `time_taken` is returned in **seconds**

---

## 🧪 Example Flow

1. User types a message in the React UI
2. Frontend sends a POST request to Django
3. Django forwards the prompt to Ollama
4. Ollama generates a response
5. Django converts timing (ns → seconds)
6. React displays reply + time taken

---

## ⚠️ Important Notes

* Ollama **must be running** before using the chatbot
* CORS is enabled for local development
* Chat history is stored only in frontend state (no DB yet)

---

## 📌 Future Improvements

* Streaming responses (token‑by‑token)
* Persist chat history in database
* User authentication
* WebSocket based real‑time chat
* Model selector in UI

---

## 🧑‍💻 Author

Built by **Paras Joshi**

---

## 📄 License

This project is for educational and personal use.

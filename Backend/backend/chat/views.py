from rest_framework.decorators import api_view
from rest_framework.response import Response
import requests
import math

@api_view(['POST'])
def chat_with_ollama(request):
    user_message = request.data.get('message')
    
    # 1. Prepare data for Ollama
    ollama_url = "http://localhost:11434/api/generate"
    payload = {
        "model": "llama3",  # <--- MAKE SURE THIS MATCHES YOUR INSTALLED MODEL
        "prompt": user_message,
        "stream": False 
    }

    try:
        # 2. Send to Ollama
        response = requests.post(ollama_url, json=payload)
        response_data = response.json()
        
        # 3. Get the actual text from Ollama
        # print(response_data)
        bot_reply = response_data.get('response', "No response from Ollama")
        print("reply......")
        # print(bot_reply)
        bot_time_taken = response_data.get('total_duration' ,0)
        # print("time")
        # print(bot_time_taken)
        return Response({"reply": bot_reply , "time_taken": math.floor(bot_time_taken/1000000000)})

    except Exception as e:
        return Response({"reply": f"Error connecting to Ollama: {str(e)}"}, status=500)
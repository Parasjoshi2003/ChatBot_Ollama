from rest_framework.decorators import api_view
from rest_framework.response import Response
import requests
import math
from .models import Message
from .serializers import MessageSerializer
from django.utils import timezone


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

        user_msg = Message.objects.create(
            text  =user_message,
            sender="user",
            created_at= timezone.now()
        )
        bot_msg = Message.objects.create(
            text=bot_reply,
            sender="bot",
            created_at= timezone.now()
        )
        # print("reply......")
        # print(bot_reply)
        bot_time_taken = response_data.get('total_duration' ,0)
        # print("time")
        # print(bot_time_taken)
        return Response({"reply": bot_reply , "created_at" : timezone.now() ,"time_taken": math.floor(bot_time_taken/1000000000)})

    except Exception as e:
        return Response({"reply": f"Error connecting to Ollama: {str(e)}"}, status=500)
    
@api_view(['GET'])
def get_chats(request):
    messages = Message.objects.all().order_by('created_at')
    serializer = MessageSerializer(messages, many=True)
    return Response(serializer.data)

@api_view(['DELETE'])
def clear_chat_history(request):
    Message.objects.all().delete()
    return Response({"message": "Chat history cleared"})
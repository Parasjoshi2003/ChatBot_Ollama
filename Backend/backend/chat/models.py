from django.db import models

# Create your models here.

class Message(models.Model):
    text = models.TextField()
    sender = models.TextField()
    created_at = models.DateTimeField()
    def __str__(self):
        return self.sender

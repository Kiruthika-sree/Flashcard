from django.db import models
from django.contrib.auth.models import User

class UserHistory(models.Model):
    HISTORY_TYPES = (
        ('flashcard', 'Flashcard Generation'),
        ('quiz', 'Quiz Generation'),
        ('notes', 'Notes Generation'),
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="history")
    activity_type = models.CharField(max_length=20, choices=HISTORY_TYPES)
    title = models.CharField(max_length=255, help_text="Title or summary of the activity")
    details = models.TextField(blank=True, null=True, help_text="Any additional details or the content generated")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.get_activity_type_display()} at {self.created_at.strftime('%Y-%m-%d %H:%M')}"

class Flashcard(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True, related_name="flashcards")
    title = models.CharField(max_length=255, null=True, blank=True)
    question = models.TextField()
    answer = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True, null=True)

    def __str__(self):
        return self.question[:50]

class Quiz(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True, related_name="quizzes")
    title = models.CharField(max_length=255, null=True, blank=True)
    question = models.TextField()
    options = models.TextField()
    answer = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True, null=True)

    def __str__(self):
        return self.question[:50]

class Notes(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True, related_name="notes")
    topic = models.CharField(max_length=255)
    summary = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True, null=True)

    def __str__(self):
        return self.topic

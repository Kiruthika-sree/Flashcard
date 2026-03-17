from django.contrib import admin
from .models import Flashcard, Quiz, Notes, UserHistory

admin.site.register(Flashcard)
admin.site.register(Quiz)
admin.site.register(Notes)
admin.site.register(UserHistory)

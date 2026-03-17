from django import forms

class FlashcardForm(forms.Form):
    text = forms.CharField(widget=forms.Textarea, label="Enter your study material")

class QuizForm(forms.Form):
    text = forms.CharField(widget=forms.Textarea, label="Enter your notes")

class NotesForm(forms.Form):
    text = forms.CharField(widget=forms.Textarea, label="Enter text to summarize")

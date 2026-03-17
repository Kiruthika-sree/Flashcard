from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login
from django.contrib import messages
from django.conf import settings
from django.contrib.auth.models import User
from django.core.mail import send_mail
from .forms import FlashcardForm, QuizForm, NotesForm
from django.contrib.auth.decorators import login_required
from django.contrib.auth import logout
from django.http import JsonResponse
import json
from django.views.decorators.csrf import csrf_exempt
from openai import OpenAI
from PyPDF2 import PdfReader
from .models import Flashcard, Quiz, Notes, UserHistory
from docx import Document
try:
    from pptx import Presentation
except ImportError:
    Presentation = None




# ------------------- LOGIN --------------------


client=OpenAI()
def login_view(request):
    if request.method == "POST":
        email = request.POST.get("email")
        password = request.POST.get("password")

        try:
            user_obj = User.objects.get(email=email)
        except User.DoesNotExist:
            return render(request, "login.html", {
                "error": "Email does not exist"
            })

        user = authenticate(
            request,
            username=user_obj.username,
            password=password
        )

        if user is None:
            return render(request, "login.html", {
                "error": "Invalid password"
            })

        login(request, user)
        return redirect("home")

    return render(request, "login.html")




# ------------------- REGISTER --------------------
def register_view(request):
    if request.method == "POST":
        email = request.POST.get("email")
        password = request.POST.get("password")

        User.objects.create_user(username=email, email=email, password=password)
        messages.success(request, "Account created successfully")
        return redirect("login")

    return render(request, "register.html")


# ------------------- FORGOT PASSWORD --------------------
def forgot_password_view(request):
    if request.method == "POST":
        email = request.POST.get("email")

        if not User.objects.filter(email=email).exists():
            messages.error(request, "Email not found")
            return redirect("forgot_password")

        # send email (simple version)
        send_mail(
            "Reset Your Password",
            "Here is your reset password link (placeholder).",
            "noreply@example.com",
            [email],
        )

        messages.success(request, "Reset link sent to your email")
        return redirect("login")

    return render(request, "forgot_password.html")









def home(request):
    return render(request, 'home.html')


# 📌 1. FLASHCARD BACKEND
def flashcards(request):
    output = None
    form = FlashcardForm()

    if request.method == "POST":
        form = FlashcardForm(request.POST)
        if form.is_valid():
            text = form.cleaned_data['text']

            response = client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "Create flashcards with Q and A format."},
                    {"role": "user", "content": text}
                ]
            )

            output = response.choices[0].message["content"]

    return render(request, "index.html", {"form": form, "output": output})


# 📌 2. QUIZ BACKEND
def quizzes(request):
    output = None
    form = QuizForm()

    if request.method == "POST":
        form = QuizForm(request.POST)
        if form.is_valid():
            text = form.cleaned_data['text']

            response = client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "Generate MCQ quiz questions with four options."},
                    {"role": "user", "content": text}
                ]
            )

            output = response.choices[0].message["content"]

    return render(request, "quizzes.html", {"form": form, "output": output})



def signup(request):
    if request.method == "POST":
        name = request.POST.get("name")
        email = request.POST.get("email")
        password = request.POST.get("password")

        if User.objects.filter(username=email).exists():
            messages.error(request, "Email already exists")
            return redirect("signup")
            

        user = User.objects.create_user(
            username=email,
            email=email,
            password=password,
            first_name=name
        )
        user.save()

        messages.success(request, "Signup successful")
        return redirect("login")

    return render(request, "signup.html")



@login_required
def user_profile(request):
    return render(request, "profile.html", {
        "user": request.user
    })


def logout_view(request):
    logout(request)
    return redirect("home")


@csrf_exempt
def generate_page(request):
    return render(request, 'quiz_page.html')


def quiz_page(request):
    return render(request, 'quiz.html')

def extract_text_from_file(file):
    text = ""

    # PDF
    if file.name.endswith(".pdf"):
        reader = PdfReader(file)
        for page in reader.pages:
            text += page.extract_text() or ""

    # Word
    elif file.name.endswith(".docx"):
        doc = Document(file)
        for para in doc.paragraphs:
            text += para.text + "\n"

    # PowerPoint
    elif file.name.endswith(".pptx") and Presentation is not None:
        prs = Presentation(file)
        for slide in prs.slides:
            for shape in slide.shapes:
                if hasattr(shape, "text"):
                    text += shape.text + "\n"

    return text.strip()


@csrf_exempt
def generate_quiz(request):
    text = request.POST.get("text", "").strip()

    document = request.FILES.get("document") or request.FILES.get("file")
    image = request.FILES.get("image")
    video = request.FILES.get("video")

    extracted_text = ""

    if text:
        extracted_text += text + "\n"

    if document:
        extracted_text += extract_text_from_file(document) + "\n"


    # ❌ If nothing provided
    if not extracted_text.strip():
        return JsonResponse(
            {"questions": []},
            status=400
        )

    # ✅ DUMMY QUIZ DATA (NO OPENAI)
    data = {
        "questions": [
            {
                "question": "What is Python?",
                "options": [
                    "A snake",
                    "A programming language",
                    "A car",
                    "A movie"
                ],
                "correct": 1
            },
            {
                "question": "What is Django?",
                "options": [
                    "A framework",
                    "A database",
                    "A browser",
                    "An operating system"
                ],
                "correct": 0
            },
            {
                "question": "Which file handles URLs in Django?",
                "options": [
                    "views.py",
                    "models.py",
                    "urls.py",
                    "settings.py"
                ],
                "correct": 2
            }
        ]
    }

    if request.user.is_authenticated:
        # Save to database
        UserHistory.objects.create(
            user=request.user,
            activity_type='quiz',
            title='Generated Quiz',
            details=text[:200] if text else "Generated from document"
        )
        for q in data["questions"]:
            Quiz.objects.create(
                user=request.user,
                title='Generated Quiz Question',
                question=q["question"],
                options=json.dumps(q["options"]),
                answer=str(q["correct"])
            )

    return JsonResponse(data)

def flashcards_page(request):
    return render(request, "flashcard.html")


@csrf_exempt
def generate_flashcards(request):
    # ✅ Get text from textarea
    text = request.POST.get("text", "").strip()

    # ✅ Get document from upload
    document = request.FILES.get("file")  # 👈 JS-la name="file"

    extracted_text = ""

    if text:
        extracted_text += text + "\n"

    if document:
        extracted_text += extract_text_from_file(document) + "\n"

    # ❌ Nothing provided
    if not extracted_text.strip():
        return JsonResponse(
            {"flashcards": []},
            status=400
        )

    # ✅ DUMMY FLASHCARDS (DOCUMENT / TEXT irundhaal podhum)
    data = {
        "flashcards": [
            {
                "front": "What is Python? Explain it in simple terms. Mention its main use.",
                "back": "Python is a high-level programming language. It is easy to read and write. Used in web development, data science, and AI."
            },
            {
                "front": "What is Django? Why is it popular?",
                "back": "Django is a Python web framework.It helps build secure and scalable web apps.It follows the MVC architecture."
            },
            {
                "front": "Document Upload",
                "back": "Uploaded documents are processed and used to generate flashcards."
            }
        ]
    }

    if request.user.is_authenticated:
        # Save to database
        UserHistory.objects.create(
            user=request.user,
            activity_type='flashcard',
            title='Generated Flashcards',
            details=text[:200] if text else "Generated from document"
        )
        for fc in data["flashcards"]:
            Flashcard.objects.create(
                user=request.user,
                title='Generated Flashcard',
                question=fc["front"],
                answer=fc["back"]
            )

    return JsonResponse(data)
from django.urls import path
from . import views
from . views import register_view, login_view, forgot_password_view

urlpatterns = [
    path('', views.home, name='home'),
    path('flashcards/', views.flashcards, name='flashcards'),
    path('quizzes/', views.quizzes, name='quizzes'),
    path('login/',views.login_view,name='login'),
    path('register/',views.register_view,name='register'),
    path('forgot_password/',views.forgot_password_view,name='forgot_password'), 
    path('signup/',views.signup,name='signup'),
    path("profile/", views.user_profile, name="profile"),
    path("logout/", views.logout_view, name="logout"),
    path('generate/', views.generate_page, name='generate'),
    path('quiz/', views.quiz_page, name='quiz'),
    path('generate-quiz/', views.generate_quiz, name='generate_quiz'),
    path("generate-flashcards/", views.generate_flashcards, name="generate_flashcards"),
path("flashcard/", views.flashcards_page, name="flashcard"),
]





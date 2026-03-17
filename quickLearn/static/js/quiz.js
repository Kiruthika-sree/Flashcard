console.log("quiz.js loaded ✨");

let currentQuestion = 0;
let selectedOption = null;
let score = 0;

const quizBox = document.getElementById("quizBox");
const rawData = localStorage.getItem("quizData");

if (!rawData) {
  quizBox.innerHTML = `
    <div style="text-align:center; padding:40px;">
      <i class="fas fa-question-circle" style="font-size:48px; color:rgba(0,212,255,0.3); margin-bottom:16px; display:block;"></i>
      <h3 style="color:rgba(255,255,255,0.8);">No quiz data found</h3>
      <p style="color:rgba(255,255,255,0.4); margin-top:8px;">Go back and generate a quiz first.</p>
    </div>`;
  throw new Error("quizData missing");
}

const quizData = JSON.parse(rawData);

function showQuestion() {
  const q = quizData[currentQuestion];

  quizBox.innerHTML = `
    <div class="progress-wrapper">
      <div class="progress-text">
        Question ${currentQuestion + 1} of ${quizData.length}
      </div>
      <div class="progress-bar">
        <div class="progress-fill"
          style="width:${((currentQuestion + 1) / quizData.length) * 100}%">
        </div>
      </div>
    </div>

    <h2 class="question" style="animation: fadeInUp 0.5s ease;">${q.question}</h2>

    <div id="options" class="options">
      ${q.options.map((opt, index) => `
        <div class="option-card" onclick="selectOption(${index}, this)"
             style="animation: fadeInUp 0.5s ease ${0.1 + index * 0.08}s forwards; opacity:0;">
          <div class="option-letter">${String.fromCharCode(65 + index)}</div>
          <div class="option-text">${opt}</div>
        </div>
      `).join("")}
    </div>

    <div class="nav-buttons">
      <button class="nextBtn" onclick="nextQuestion()">
        ${currentQuestion === quizData.length - 1 ? 'Finish Quiz' : 'Next'}
        <i class="fas fa-arrow-right" style="margin-left:8px;"></i>
      </button>
    </div>
  `;
}

window.selectOption = function (index, btn) {
  const q = quizData[currentQuestion];

  document.querySelectorAll(".option-card").forEach(b => {
    b.classList.remove("correct", "wrong");
  });

  const correctBtn = document.querySelectorAll(".option-card")[q.correct];

  if (index === q.correct) {
    score++;
    btn.classList.add("correct");
  } else {
    btn.classList.add("wrong");
    correctBtn.classList.add("correct");
  }

  selectedOption = index;

  document.querySelectorAll(".option-card").forEach(b => {
    b.style.pointerEvents = "none";
  });
};

function nextQuestion() {
  if (selectedOption === null) {
    // Highlight the quiz box border briefly
    quizBox.style.borderColor = 'rgba(255, 0, 110, 0.4)';
    quizBox.style.boxShadow = '0 0 30px rgba(255, 0, 110, 0.15)';
    setTimeout(() => {
      quizBox.style.borderColor = '';
      quizBox.style.boxShadow = '';
    }, 1000);
    return;
  }
  selectedOption = null;
  currentQuestion++;

  if (currentQuestion >= quizData.length) {
    showFinalScore();
    return;
  }
  showQuestion();
}

function showFinalScore() {
  const percentage = Math.round((score / quizData.length) * 100);
  let emoji = '🎉';
  let message = 'Excellent work!';
  if (percentage < 40) { emoji = '📚'; message = 'Keep studying!'; }
  else if (percentage < 70) { emoji = '💪'; message = 'Good effort!'; }
  else if (percentage < 90) { emoji = '🌟'; message = 'Great job!'; }

  quizBox.innerHTML = `
    <div class="score-box" style="animation: fadeInUp 0.6s ease;">
      <div style="font-size:64px; margin-bottom:16px;">${emoji}</div>
      <h2>Quiz Completed!</h2>
      <p style="color:rgba(255,255,255,0.5); margin-bottom:20px;">${message}</p>

      <div class="progress-wrapper">
        <div class="progress-text">Final Score</div>
        <div class="progress-bar">
          <div class="progress-fill"
               style="width:${percentage}%">
          </div>
        </div>
      </div>

      <div class="score">
        ${score} / ${quizData.length}
      </div>
      <p style="color:rgba(255,255,255,0.4); margin-bottom:24px; font-size:14px;">${percentage}% correct</p>

      <button class="nextBtn" onclick="restartQuiz()">
        <i class="fas fa-redo" style="margin-right:8px;"></i>Restart Quiz
      </button>
      <button class="exitBtn" onclick="exitQuiz()">
        <i class="fas fa-door-open" style="margin-right:8px;"></i>Exit
      </button>
    </div>
  `;

  // Launch confetti celebration!
  if (percentage >= 50) {
    launchConfetti();
  }
}

function restartQuiz() {
  currentQuestion = 0;
  selectedOption = null;
  score = 0;
  showQuestion();
}

function prevQuestion() {
  if (currentQuestion === 0) return;
  currentQuestion--;
  selectedOption = null;
  showQuestion();
}

function exitQuiz() {
  localStorage.removeItem("quizData");
  window.location.href = "/quizzes/";
}

// ===== CONFETTI EFFECT =====
function launchConfetti() {
  const canvas = document.getElementById('confettiCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const confetti = [];
  const colors = ['#00d4ff', '#7c3aed', '#ff006e', '#39ff14', '#facc15', '#fb923c'];

  for (let i = 0; i < 120; i++) {
    confetti.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      w: Math.random() * 10 + 5,
      h: Math.random() * 6 + 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      speedY: Math.random() * 3 + 2,
      speedX: (Math.random() - 0.5) * 4,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
      opacity: 1
    });
  }

  let frame = 0;
  const maxFrames = 180;

  function animateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    frame++;

    confetti.forEach(c => {
      c.y += c.speedY;
      c.x += c.speedX;
      c.rotation += c.rotationSpeed;
      c.opacity = Math.max(0, 1 - frame / maxFrames);

      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate((c.rotation * Math.PI) / 180);
      ctx.globalAlpha = c.opacity;
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    });

    if (frame < maxFrames) {
      requestAnimationFrame(animateConfetti);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  animateConfetti();
}

/* MUST BE LAST */
showQuestion();
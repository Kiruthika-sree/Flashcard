const container = document.getElementById("flashcardsContainer");
let flashcards = JSON.parse(localStorage.getItem("flashcards")) || [];

function renderFlashcards() {
  container.innerHTML = "";

  flashcards.forEach((card, index) => {
    const div = document.createElement("div");
    div.className = "flashcard";

    div.innerHTML = `
      <h4>${index + 1}</h4>

      <label>Front</label>
      <textarea onchange="updateFront(${card.id}, this.value)">
        ${card.front}
      </textarea>

      <label>Back</label>
      <textarea onchange="updateBack(${card.id}, this.value)">
        ${card.back}
      </textarea>

      <button onclick="deleteCard(${card.id})">Delete</button>
    `;

    container.appendChild(div);
  });
}

function updateFront(id, value) {
  const card = flashcards.find(c => c.id === id);
  card.front = value;
  save();
}

function updateBack(id, value) {
  const card = flashcards.find(c => c.id === id);
  card.back = value;
  save();
}

function deleteCard(id) {
  flashcards = flashcards.filter(c => c.id !== id);
  save();
  renderFlashcards();
}

function save() {
  localStorage.setItem("flashcards", JSON.stringify(flashcards));
}

function goBack() {
  window.location.href = "index.html";
}

renderFlashcards();

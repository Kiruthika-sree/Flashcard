document.addEventListener("DOMContentLoaded", () => {

  const openBtn = document.getElementById("openOptionsBtn");
  const overlay = document.getElementById("optionsOverlay");
  const closeBtn = document.getElementById("closeOptions");
  const generateFlashcards = document.getElementById("generateFlashcards");
  const tabs = document.querySelectorAll(".revisely-tabs .tab");
  const indicator = document.querySelector(".tab-indicator");
  const panels = document.querySelectorAll(".tab-panel");

  // ===== TAB SWITCHER =====
  function moveIndicator(tab) {
    if (!indicator) return;
    indicator.style.width = `${tab.offsetWidth}px`;
    indicator.style.transform = `translateX(${tab.offsetLeft - tab.parentElement.offsetLeft - 5}px)`;
  }

  const activeTab = document.querySelector(".revisely-tabs .tab.active");
  if (activeTab) {
    // Small delay to ensure layout is computed
    setTimeout(() => moveIndicator(activeTab), 50);
  }

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      moveIndicator(tab);

      const target = tab.dataset.tab;
      panels.forEach(panel => {
        panel.classList.toggle("active", panel.dataset.panel === target);
      });
    });
  });

  // ===== OPEN OPTIONS =====
  if (openBtn) {
    openBtn.addEventListener("click", () => {
      const text = document.getElementById("inputText")?.value.trim();

      if (!text) {
        // Shake the textarea for nice UX
        const textarea = document.getElementById("inputText");
        if (textarea) {
          textarea.style.borderColor = '#ff006e';
          textarea.style.boxShadow = '0 0 20px rgba(255, 0, 110, 0.15)';
          textarea.style.animation = 'shake 0.5s ease';
          setTimeout(() => {
            textarea.style.borderColor = '';
            textarea.style.boxShadow = '';
            textarea.style.animation = '';
          }, 1000);
        }
        return;
      }

      localStorage.setItem("flashcardText", text);
      if (overlay) overlay.style.display = "flex";
    });
  }

  // ===== CLOSE OPTIONS =====
  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      if (overlay) overlay.style.display = "none";
    });
  }

  // ===== GENERATE FLASHCARDS =====
  if (generateFlashcards) {
    generateFlashcards.addEventListener("click", async () => {
      console.log("✅ Generate clicked");

      const formData = new FormData();

      const textArea = document.getElementById("inputText");
      if (textArea && textArea.value.trim() !== "") {
        formData.append("text", textArea.value.trim());
      }

      const fileInput = document.getElementById("documentFile");
      if (fileInput && fileInput.files.length > 0) {
        formData.append("file", fileInput.files[0]);
      }

      if (![...formData.keys()].length) {
        alert("Please enter text or upload a document");
        return;
      }

      // Show generating overlay
      const genOverlay = document.getElementById("generatingOverlay");
      if (genOverlay) genOverlay.style.display = "flex";

      function getCSRFToken() {
        const name = "csrftoken";
        const cookies = document.cookie.split(";");
        for (let cookie of cookies) {
          cookie = cookie.trim();
          if (cookie.startsWith(name + "=")) {
            return cookie.substring(name.length + 1);
          }
        }
        return "";
      }

      try {
        const res = await fetch("/generate-flashcards/", {
          method: "POST",
          headers: {
            "X-CSRFToken": getCSRFToken(),
          },
          body: formData,
        });

        const data = await res.json();
        console.log("🔥 BACKEND RESPONSE:", data);

        localStorage.setItem(
          "flashcardsData",
          JSON.stringify(data.flashcards)
        );

        window.location.href = "/flashcard/";

      } catch (err) {
        console.error("❌ Error:", err);
        if (genOverlay) genOverlay.style.display = "none";
        alert("Failed to generate flashcards");
      }
    });
  }

  // ===== SMOOTH SCROLL FOR ANCHOR LINKS =====
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", (e) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });
});

// Shake animation (injected via JS)
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    20% { transform: translateX(-8px); }
    40% { transform: translateX(8px); }
    60% { transform: translateX(-4px); }
    80% { transform: translateX(4px); }
  }
`;
document.head.appendChild(shakeStyle);
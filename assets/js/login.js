// ==================== LOGIN PAGE LOGIC ====================

document.addEventListener("DOMContentLoaded", () => {
  // Get DOM elements
  const loginForm = document.getElementById("loginForm");
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const showPasswordCheckbox = document.getElementById("showPassword");
  const btnTogglePassword = document.getElementById("btnTogglePassword");
  const messageBox = document.getElementById("messageBox");
  const messageText = document.getElementById("messageText");
  const btnClose = document.querySelector(".btn-close");

  // Toggle password visibility (checkbox)
  showPasswordCheckbox.addEventListener("change", () => {
    passwordInput.type = showPasswordCheckbox.checked ? "text" : "password";
    updateToggleIcon();
  });

  // Toggle password visibility (eye button)
  btnTogglePassword.addEventListener("click", () => {
    const isPassword = passwordInput.type === "password";
    passwordInput.type = isPassword ? "text" : "password";
    showPasswordCheckbox.checked = !isPassword;
    updateToggleIcon();
  });

  function updateToggleIcon() {
    const icon = btnTogglePassword.querySelector("i");
    if (passwordInput.type === "password") {
      icon.className = "fa-solid fa-eye";
    } else {
      icon.className = "fa-solid fa-eye-slash";
    }
  }

  // Close button
  btnClose.addEventListener("click", () => {
    if (confirm("Apakah Anda yakin ingin keluar?")) {
      window.close();
    }
  });

  // Form submit
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    // Reset message
    hideMessage();

    // Validation
    if (!username) {
      showMessage("Username tidak boleh kosong!", "error");
      usernameInput.focus();
      shakeElement(usernameInput);
      return;
    }

    if (!password) {
      showMessage("Password tidak boleh kosong!", "error");
      passwordInput.focus();
      shakeElement(passwordInput);
      return;
    }

    // Show loading
    const submitBtn = loginForm.querySelector(".btn-login");
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML =
      '<i class="fa-solid fa-spinner fa-spin"></i> Loading...';
    submitBtn.disabled = true;

    // Simulate API call (ganti dengan koneksi database sesungguhnya)
    setTimeout(() => {
      // Demo credentials (nanti ganti dengan koneksi database)
      if (username === "admin" && password === "admin123") {
        showMessage("Login berhasil! Mengalihkan...", "success");

        // Redirect ke dashboard
        setTimeout(() => {
          window.location.href = "dashboard.html";
        }, 1000);
      } else {
        showMessage("Username atau password salah!", "error");
        passwordInput.value = "";
        passwordInput.focus();
        shakeElement(loginForm.querySelector(".input-wrapper:last-of-type"));

        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
      }
    }, 1500);
  });

  // Enter key to submit
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      loginForm.dispatchEvent(new Event("submit"));
    }
  });
});

// ==================== HELPER FUNCTIONS ====================

function showMessage(text, type) {
  const messageBox = document.getElementById("messageBox");
  const messageText = document.getElementById("messageText");
  messageText.textContent = text;
  messageText.className = type;
  messageBox.style.display = "flex";
}

function hideMessage() {
  const messageBox = document.getElementById("messageBox");
  const messageText = document.getElementById("messageText");
  messageText.textContent = "";
  messageText.className = "";
  messageBox.style.display = "flex";
}

function shakeElement(element) {
  element.style.animation = "none";
  element.offsetHeight; // Trigger reflow
  element.style.animation = "shake 0.5s ease";
}

// Add shake animation
const shakeStyle = document.createElement("style");
shakeStyle.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        20% { transform: translateX(-8px); }
        40% { transform: translateX(8px); }
        60% { transform: translateX(-6px); }
        80% { transform: translateX(6px); }
    }
`;
document.head.appendChild(shakeStyle);


import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCNOWuWbQMM6rCbvkPAtzYCJBvxyIa_agk",
  authDomain: "puzon-3f343.firebaseapp.com",
  projectId: "puzon-3f343",
  storageBucket: "puzon-3f343.firebasestorage.app",
  messagingSenderId: "1028630332086",
  appId: "1:1028630332086:web:fb9b9ac65ee49c5d7e1c17",
  measurementId: "G-LBE9G0V853"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account"
});

const signupForm = document.getElementById("signupForm");
const nameField = document.getElementById("nameField");
const confirmField = document.getElementById("confirmField");
const passwordInput = document.getElementById("password");
const confirmInput = document.getElementById("confirmPassword");
const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");
const message = document.getElementById("message");
const switchMode = document.getElementById("switchMode");

let isSignup = true;
let isLoading = false;

const HOME_URL = new URL("./index.html", window.location.href).href;

function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = `message ${type}`;
}

function redirectHome() {
  window.location.replace(HOME_URL);
}

// Password visibility
document.querySelectorAll(".show-password").forEach(button => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.target);
    const visible = input.type === "text";

    input.type = visible ? "password" : "text";
    button.textContent = visible ? "SHOW" : "HIDE";
  });
});

// Switch signup/signin
function updateMode() {
  if (isLoading) return;

  isSignup = !isSignup;

  nameField.hidden = !isSignup;
  confirmField.hidden = !isSignup;

  document.getElementById("formLabel").textContent =
    isSignup ? "JOIN THE LEGACY" : "WELCOME BACK";

  document.getElementById("formTitle").innerHTML =
    isSignup
      ? 'CREATE YOUR<br><span>ACCOUNT.</span>'
      : 'WELCOME<br><span>BACK.</span>';

  document.getElementById("formIntro").textContent =
    isSignup
      ? "Become part of the culture. Your journey starts here."
      : "Sign in and continue your Street Legacy journey.";

  submitBtn.textContent =
    isSignup ? "CREATE ACCOUNT ↗" : "SIGN IN ↗";

  document.getElementById("switchText").textContent =
    isSignup ? "Already have an account?" : "New to Street Legacy?";

  switchMode.textContent =
    isSignup ? "SIGN IN" : "CREATE ACCOUNT";

  document.getElementById("fullName").required = isSignup;
  confirmInput.required = isSignup;

  passwordInput.autocomplete =
    isSignup ? "new-password" : "current-password";

  confirmInput.value = "";
  showMessage("");
}

switchMode.addEventListener("click", updateMode);

// Friendly Firebase errors
function getErrorMessage(error) {
  const errors = {
    "auth/email-already-in-use":
      "This email already has an account. Please sign in instead.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Your password must be at least 6 characters.",

    "auth/invalid-credential":
      "Incorrect email or password. Please try again.",

    "auth/user-not-found":
      "No account was found with this email.",

    "auth/wrong-password":
      "Incorrect password. Please try again.",

    "auth/network-request-failed":
      "Network error. Please check your internet connection.",

    "auth/popup-closed-by-user":
      "Google sign-in was cancelled.",

    "auth/popup-blocked":
      "Your browser blocked the Google sign-in popup.",

    "auth/unauthorized-domain":
      "This website domain is not authorized in Firebase.",

    "auth/operation-not-allowed":
      "This sign-in method is not enabled in Firebase."
  };

  return errors[error.code] || "Something went wrong. Please try again.";
}

// Email signup and signin
signupForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (isLoading) return;

  const name = document.getElementById("fullName").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmInput.value;

  if (isSignup && !name) {
    showMessage("Please enter your full name.");
    return;
  }

  if (password.length < 6) {
    showMessage("Password must be at least 6 characters.");
    return;
  }

  if (isSignup && password !== confirmPassword) {
    showMessage("Your passwords do not match.");
    return;
  }

  isLoading = true;
  submitBtn.disabled = true;
  switchMode.disabled = true;
  googleBtn.disabled = true;
  submitBtn.textContent = "PLEASE WAIT...";

  try {
    if (isSignup) {
      const credential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await updateProfile(credential.user, {
        displayName: name
      });

      showMessage(
        "Account created successfully! Welcome to Street Legacy.",
        "success"
      );

    } else {
      await signInWithEmailAndPassword(auth, email, password);

      showMessage(
        "Welcome back! Redirecting...",
        "success"
      );
    }

    setTimeout(redirectHome, 900);

  } catch (error) {
    showMessage(getErrorMessage(error));

    isLoading = false;
    submitBtn.disabled = false;
    switchMode.disabled = false;
    googleBtn.disabled = false;

    submitBtn.textContent =
      isSignup ? "CREATE ACCOUNT ↗" : "SIGN IN ↗";
  }
});

// Google authentication
googleBtn.addEventListener("click", async () => {
  if (isLoading) return;

  isLoading = true;
  googleBtn.disabled = true;
  submitBtn.disabled = true;
  switchMode.disabled = true;

  googleBtn.textContent = "CONNECTING...";

  try {
    await signInWithPopup(auth, googleProvider);

    showMessage(
      "Google sign-in successful! Welcome to Street Legacy.",
      "success"
    );

    setTimeout(redirectHome, 900);

  } catch (error) {
    showMessage(getErrorMessage(error));

    isLoading = false;
    googleBtn.disabled = false;
    submitBtn.disabled = false;
    switchMode.disabled = false;

    googleBtn.innerHTML = `
      <svg class="google-icon" viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.74 7.18l7.73 6C44.43 37.98 46.98 31.9 46.98 24.55z"/>
        <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19z"/>
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.44-4.89 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
      </svg>
      CONTINUE WITH GOOGLE
    `;
  }
});

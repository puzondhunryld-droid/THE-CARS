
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

const HOME_URL = "https://sites.google.com/view/dhunryld-puzon/home";

const $ = id => document.getElementById(id);

const form = $("signupForm");
const fullName = $("fullName");
const email = $("email");
const password = $("password");
const confirmPassword = $("confirmPassword");
const nameField = $("nameField");
const confirmField = $("confirmField");
const submitBtn = $("submitBtn");
const googleBtn = $("googleBtn");
const switchMode = $("switchMode");
const message = $("message");

let isSignup = true;
let isLoading = false;

function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = `message ${type}`;
}

function clearMessage() {
  message.textContent = "";
  message.className = "message";
}

function setLoading(loading) {
  isLoading = loading;

  submitBtn.disabled = loading;
  googleBtn.disabled = loading;
  switchMode.disabled = loading;

  submitBtn.textContent = loading
    ? "PLEASE WAIT..."
    : isSignup ? "CREATE ACCOUNT ↗" : "SIGN IN ↗";

  googleBtn.textContent = loading
    ? "CONNECTING..."
    : "CONTINUE WITH GOOGLE";
}

function redirectHome() {
  window.location.replace(HOME_URL);
}

// Password visibility
document.querySelectorAll(".show-password").forEach(button => {
  button.addEventListener("click", () => {
    const input = $(button.dataset.target);
    const visible = input.type === "text";

    input.type = visible ? "password" : "text";
    button.textContent = visible ? "SHOW" : "HIDE";
  });
});

// Switch between signup and signin
switchMode.addEventListener("click", () => {
  if (isLoading) return;

  isSignup = !isSignup;

  nameField.hidden = !isSignup;
  confirmField.hidden = !isSignup;

  $("formLabel").textContent = isSignup
    ? "JOIN THE LEGACY"
    : "WELCOME BACK";

  $("formTitle").innerHTML = isSignup
    ? 'CREATE YOUR<br><span>ACCOUNT.</span>'
    : 'WELCOME<br><span>BACK.</span>';

  $("formIntro").textContent = isSignup
    ? "Become part of the culture. Your journey starts here."
    : "Sign in and continue your Street Legacy journey.";

  $("switchText").textContent = isSignup
    ? "Already have an account?"
    : "New to Street Legacy?";

  switchMode.textContent = isSignup
    ? "SIGN IN"
    : "CREATE ACCOUNT";

  fullName.required = isSignup;
  confirmPassword.required = isSignup;

  password.autocomplete = isSignup
    ? "new-password"
    : "current-password";

  confirmPassword.value = "";
  clearMessage();

  submitBtn.textContent = isSignup
    ? "CREATE ACCOUNT ↗"
    : "SIGN IN ↗";
});

// Friendly Firebase error messages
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
      "Network error. Please check your connection.",
    "auth/popup-closed-by-user":
      "Google sign-in was cancelled.",
    "auth/popup-blocked":
      "Your browser blocked the Google sign-in popup.",
    "auth/unauthorized-domain":
      "This website domain is not authorized in Firebase.",
    "auth/operation-not-allowed":
      "This sign-in method is not enabled in Firebase.",
    "auth/account-exists-with-different-credential":
      "This email already uses another sign-in method. Please use that method."
  };

  return errors[error.code] || "Something went wrong. Please try again.";
}

// Email signup and signin
form.addEventListener("submit", async event => {
  event.preventDefault();

  if (isLoading) return;

  const name = fullName.value.trim();
  const userEmail = email.value.trim();
  const userPassword = password.value;

  clearMessage();

  if (isSignup && !name) {
    showMessage("Please enter your full name.");
    return;
  }

  if (userPassword.length < 6) {
    showMessage("Password must be at least 6 characters.");
    return;
  }

  if (isSignup && userPassword !== confirmPassword.value) {
    showMessage("Your passwords do not match.");
    return;
  }

  setLoading(true);

  try {
    if (isSignup) {
      const credential = await createUserWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      await updateProfile(credential.user, {
        displayName: name
      });

      showMessage("Account created successfully! Redirecting...", "success");
    } else {
      await signInWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      showMessage("Welcome back! Redirecting...", "success");
    }

    setTimeout(redirectHome, 900);

  } catch (error) {
    console.error("Email authentication error:", error);
    showMessage(getErrorMessage(error));
    setLoading(false);
  }
});

// Google sign up and sign in
googleBtn.addEventListener("click", async () => {
  if (isLoading) return;

  clearMessage();
  setLoading(true);

  try {
    const result = await signInWithPopup(auth, googleProvider);

    const isNewUser = result._tokenResponse?.isNewUser;

    showMessage(
      isNewUser
        ? "Your Google account has been created! Redirecting..."
        : "Google sign-in successful! Redirecting...",
      "success"
    );

    setTimeout(redirectHome, 900);

  } catch (error) {
    console.error("Google authentication error:", error);
    showMessage(getErrorMessage(error));
    setLoading(false);
  }
});

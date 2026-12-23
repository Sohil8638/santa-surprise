
const statusEl = document.getElementById("status");
const form = document.getElementById("detailsForm");
const sendBtn = document.getElementById("sendOtpBtn");

let db = null;
let auth = null;
let visitorDetails = null;
let firebaseInitialized = false;

const STORAGE_KEY = "santaVisitorDetails";
const EMAIL_KEY = "santaVerificationEmail";

const actionCodeSettings = {
  url: "https://sohil8638.github.io/santa-surprise/",
  handleCodeInApp: true
};

document.getElementById("startBtn").addEventListener("click", () => {
  document.getElementById("welcome").classList.add("hidden");
  document.getElementById("formPanel").classList.remove("hidden");
});

function setStatus(message) {
  statusEl.textContent = message;
}

function initializeFirebase() {
  if (firebaseInitialized) return true;

  if (!window.FIREBASE_CONFIG ||
      window.FIREBASE_CONFIG.apiKey === "PASTE_API_KEY") {
    setStatus("Firebase configuration is missing.");
    return false;
  }

  if (!firebase.apps.length) {
    firebase.initializeApp(window.FIREBASE_CONFIG);
  }

  auth = firebase.auth();
  db = firebase.firestore();

  firebaseInitialized = true;
  return true;
}

async function saveVisitorDetails(user) {
  const savedDetails = localStorage.getItem(STORAGE_KEY);

  if (!savedDetails) {
    setStatus("Your form details were not found. Please submit them again.");
    return;
  }

  visitorDetails = JSON.parse(savedDetails);

  await db.collection("visitors").add({
    ...visitorDetails,
    email: user.email,
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  });

  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(EMAIL_KEY);

  document.getElementById("formPanel").classList.add("hidden");
  document.getElementById("surprisePanel").classList.remove("hidden");
}

async function completeEmailVerification() {
  if (!initializeFirebase()) return;

  if (!auth.isSignInWithEmailLink(window.location.href)) return;

  let email = localStorage.getItem(EMAIL_KEY);

  if (!email) {
    email = window.prompt("Enter the email address where you received the verification link:");
  }

  if (!email) {
    setStatus("Email address is required to complete verification.");
    return;
  }

  try {
    setStatus("Verifying your email...");

    const result = await auth.signInWithEmailLink(
      email,
      window.location.href
    );

    await saveVisitorDetails(result.user);

    window.history.replaceState({}, document.title, actionCodeSettings.url);

    setStatus("Email verified successfully! Merry Christmas!");
  } catch (error) {
    console.error(error);
    setStatus(error.message || "Email verification failed. Please try again.");
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!initializeFirebase()) return;

  visitorDetails = {
    name: document.getElementById("name").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    email: document.getElementById("email").value.trim(),
    wish: document.getElementById("wish").value.trim()
  };

  if (Object.values(visitorDetails).some(value => !value)) {
    setStatus("Please complete every field.");
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(visitorDetails.email)) {
    setStatus("Please enter a valid email address.");
    return;
  }

  sendBtn.disabled = true;
  setStatus("Sending your email verification link...");

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(visitorDetails));
    localStorage.setItem(EMAIL_KEY, visitorDetails.email);

    await auth.sendSignInLinkToEmail(
      visitorDetails.email,
      actionCodeSettings
    );

    setStatus(
      "Verification link sent! Check your email and open the link on this same browser."
    );

    sendBtn.textContent = "Verification link sent";

  } catch (error) {
    console.error(error);
    setStatus(error.message || "Could not send verification email.");

    sendBtn.disabled = false;
  }
});

initializeFirebase();
completeEmailVerification();

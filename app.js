const statusEl = document.getElementById("status");
const form = document.getElementById("detailsForm");
const sendBtn = document.getElementById("sendOtpBtn");
const verifyBtn = document.getElementById("verifyBtn");
let confirmationResult = null;
let recaptchaVerifier = null;
let db = null;
let auth = null;
let visitorDetails = null;
let retryLocked = false;

document.getElementById("startBtn").addEventListener("click", () => {
  document.getElementById("welcome").classList.add("hidden");
  document.getElementById("formPanel").classList.remove("hidden");
});

function setStatus(message) { statusEl.textContent = message; }
function firebaseReady() {
  return window.FIREBASE_CONFIG &&
    window.FIREBASE_CONFIG.apiKey !== "PASTE_API_KEY" &&
    window.FIREBASE_CONFIG.projectId !== "PASTE_PROJECT_ID";
}
function initializeFirebase() {
  if (!firebaseReady()) {
    setStatus("Setup needed: add your Firebase web config in firebase-config.js first.");
    sendBtn.disabled = true;
    return false;
  }
  if (!firebase.apps.length) firebase.initializeApp(window.FIREBASE_CONFIG);
  auth = firebase.auth();
  db = firebase.firestore();
  recaptchaVerifier = new firebase.auth.RecaptchaVerifier("recaptcha-container", {
    size: "normal"
  });
  recaptchaVerifier.render();
  return true;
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
  sendBtn.disabled = true;
  setStatus("Sending your OTP...");
  try {
    confirmationResult = await auth.signInWithPhoneNumber(visitorDetails.phone, recaptchaVerifier);
    document.getElementById("otpArea").classList.remove("hidden");
    setStatus("OTP sent. Check your phone and enter the 6-digit code.");
  } catch (error) {
    setStatus(error.message || "Could not send OTP. Check the phone number and try again.");
    sendBtn.disabled = false;
    if (recaptchaVerifier) {
      recaptchaVerifier.clear();
      recaptchaVerifier = new firebase.auth.RecaptchaVerifier("recaptcha-container", { size: "normal" });
      await recaptchaVerifier.render();
    }
  }
});

verifyBtn.addEventListener("click", async () => {
  if (retryLocked) return;
  const code = document.getElementById("otp").value.trim();
  if (!/^\d{6}$/.test(code)) {
    setStatus("Enter the complete 6-digit OTP.");
    return;
  }
  verifyBtn.disabled = true;
  setStatus("Verifying...");
  try {
    const result = await confirmationResult.confirm(code);
    const verifiedPhone = result.user.phoneNumber;
    await db.collection("visitors").add({
      ...visitorDetails,
      phone: verifiedPhone,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    document.getElementById("formPanel").classList.add("hidden");
    document.getElementById("surprisePanel").classList.remove("hidden");
  } catch (error) {
    if (error.code === "auth/invalid-verification-code") {
      retryLocked = true;
      setStatus("Incorrect OTP. Please wait 3 seconds before trying again.");
      window.setTimeout(() => {
        retryLocked = false;
        verifyBtn.disabled = false;
        setStatus("You can try entering the OTP again.");
      }, 3000);
    } else {
      setStatus(error.message || "Verification failed. Please try again.");
      verifyBtn.disabled = false;
    }
  }
});

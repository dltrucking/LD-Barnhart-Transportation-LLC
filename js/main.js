// ==========================================================
// L & D Barnhart Transportation - small bits of interactivity
// ==========================================================

// 1) Mobile menu: open/close when the hamburger is clicked
const toggle = document.querySelector(".nav-toggle");
const navLinks = document.getElementById("nav-links");

toggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(isOpen));
  toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

// Close the menu after tapping a link
navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  });
});

// 2) Give the header a shadow once you scroll down a little
const header = document.querySelector(".site-header");
const updateHeader = () => header.classList.toggle("scrolled", window.scrollY > 10);
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

// 3) Footer year updates itself
document.getElementById("year").textContent = new Date().getFullYear();

// 4) Fade things in as you scroll to them.
//    The "reveal" class is only added here, so if JavaScript is off
//    everything still shows up normally.
const revealTargets = document.querySelectorAll(
  ".card, .checks li, .about > *, .driver > *, .contact > *, .cta-inner"
);

if ("IntersectionObserver" in window) {
  revealTargets.forEach((el) => el.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  revealTargets.forEach((el) => observer.observe(el));
}

// 5) Quote form: sends the request to Web3Forms, which emails it to Lorie
//    (loriebarnhart1969@gmail.com). The visitor stays on the page.
//    This access key is meant to be public. It only tells Web3Forms
//    which inbox to send to.
const WEB3FORMS_KEY = "2038c41c-9bd6-4e87-a979-3f7fd1275892";

const form = document.getElementById("quote-form");
const note = document.getElementById("form-note");
const submitBtn = document.getElementById("quote-submit");
const captchaBox = document.getElementById("captcha-box");

// ---- Spam protection settings ----
const COOLDOWN_MS = 60 * 1000;                // wait 1 minute between requests
const REMEMBER_MS = 7 * 24 * 60 * 60 * 1000;  // this browser remembers sent requests for 7 days
const PHONE = "(360) 470-9210";
// hCaptcha site key that Web3Forms provides for its free plan
const CAPTCHA_SITEKEY = "50b2fe65-b00b-4b9e-ad62-3ba471098be2";

function showMessage(text, type) {
  note.className = "form-note " + type;
  note.textContent = text;
}

// This browser remembers what it has already sent: [{ id, t }, ...]
// "id" is a short code made from the request's contents, and "t" is the time.
function recentSent() {
  try {
    const all = JSON.parse(localStorage.getItem("quoteSent") || "[]");
    return all.filter((entry) => Date.now() - entry.t < REMEMBER_MS);
  } catch (e) {
    return [];
  }
}
function rememberSent(id) {
  try {
    localStorage.setItem("quoteSent", JSON.stringify([...recentSent(), { id, t: Date.now() }]));
  } catch (e) { /* storage blocked: skip it */ }
}

// Turns the request's contents into a short code. Capital letters and extra
// spaces are ignored, so "Elma,  WA" and "elma, wa" count as the same thing.
function fingerprint(data) {
  const text = ["Name", "Phone or Email", "Pickup Location", "Delivery Location", "Load Details"]
    .map((field) => (data.get(field) || "").toLowerCase().replace(/\s+/g, " ").trim())
    .join("|");
  let hash = 5381;
  for (const ch of text) hash = ((hash << 5) + hash + ch.charCodeAt(0)) | 0;
  return String(hash);
}

// ---- "I am human" box: only shown once a request has already been sent ----
let captchaWidget = null;
let captchaRequested = false;

function showCaptcha() {
  captchaBox.hidden = false;
  if (captchaWidget !== null || captchaRequested) return;   // already on the page or loading
  captchaRequested = true;
  window.ldCaptchaReady = () => {
    captchaWidget = window.hcaptcha.render(captchaBox, { sitekey: CAPTCHA_SITEKEY });
  };
  const script = document.createElement("script");
  script.src = "https://js.hcaptcha.com/1/api.js?render=explicit&onload=ldCaptchaReady";
  script.async = true;
  script.defer = true;
  document.head.appendChild(script);
}

// Un-ticks the box (done after each request is sent)
function resetCaptcha() {
  if (captchaWidget !== null) {
    try { window.hcaptcha.reset(captchaWidget); } catch (e) {}
  }
}

// If this browser already sent a request, the box is there from the start
if (recentSent().length) showCaptcha();

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(form);

  // Hidden trap box ticked = a bot. Pretend it worked and send nothing.
  if (data.get("botcheck")) {
    showMessage("Thanks! Your request was sent. We'll get back to you soon.", "success");
    return;
  }

  // 1) Same request as one already sent? Don't send it again.
  const id = fingerprint(data);
  const sent = recentSent();
  if (sent.some((entry) => entry.id === id)) {
    showMessage("You already sent this request. We'll be in touch soon, or call us at " + PHONE + ".", "error");
    return;
  }

  // 2) Sent something else less than a minute ago? Ask them to wait.
  if (sent.length && Date.now() - sent[sent.length - 1].t < COOLDOWN_MS) {
    const secondsLeft = Math.ceil((COOLDOWN_MS - (Date.now() - sent[sent.length - 1].t)) / 1000);
    showMessage("Please wait " + secondsLeft + " seconds before sending another request.", "error");
    return;
  }

  // 3) Already sent one before? Then the "I am human" box has to be ticked.
  if (sent.length) {
    showCaptcha();
    const token = captchaWidget !== null && window.hcaptcha ? window.hcaptcha.getResponse(captchaWidget) : "";
    if (!token) {
      showMessage(
        captchaWidget === null
          ? "The \"I am human\" box is still loading. Please try again in a moment, or call us at " + PHONE + "."
          : "Please tick the \"I am human\" box to send another request.",
        "error"
      );
      return;
    }
    data.append("h-captcha-response", token);
  }

  // ---- All good: send it to Web3Forms, which emails Lorie ----
  data.delete("botcheck");
  data.append("access_key", WEB3FORMS_KEY);
  data.append("subject", `New quote request from ${data.get("Name")}`);
  data.append("from_name", "L & D Barnhart website");

  submitBtn.disabled = true;
  submitBtn.textContent = "Sending...";
  showMessage("", "");

  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { Accept: "application/json" },
      body: data,
    });
    const result = await response.json();

    if (result.success) {
      rememberSent(id);
      showMessage("Thanks! Your request was sent. We'll get back to you soon.", "success");
      form.reset();
      showCaptcha();   // the next request will need the box ticked
      resetCaptcha();
    } else {
      throw new Error(result.message);
    }
  } catch (error) {
    showMessage("Sorry, that didn't go through. Please call us at " + PHONE + ".", "error");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Send Request";
  }
});

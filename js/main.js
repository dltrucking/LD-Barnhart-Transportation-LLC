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

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  // FormData grabs every field by its name="" (Name, Phone or Email, ...).
  // Those names become the labels in Lorie's email.
  const data = new FormData(form);
  data.append("access_key", WEB3FORMS_KEY);
  data.append("subject", `New quote request from ${data.get("Name")}`);
  data.append("from_name", "L & D Barnhart website");

  submitBtn.disabled = true;
  submitBtn.textContent = "Sending...";
  note.className = "form-note";
  note.textContent = "";

  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { Accept: "application/json" },
      body: data,
    });
    const result = await response.json();

    if (result.success) {
      note.className = "form-note success";
      note.textContent = "Thanks! Your request was sent. We'll get back to you soon.";
      form.reset();
    } else {
      throw new Error(result.message);
    }
  } catch (error) {
    note.className = "form-note error";
    note.textContent = "Sorry, that didn't go through. Please call us at (360) 470-9210.";
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Send Request";
  }
});

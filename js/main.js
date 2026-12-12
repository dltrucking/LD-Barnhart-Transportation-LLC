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

// 5) Quote form: for now this opens the visitor's email app with the
//    details filled in, addressed to Lorie. Later we can switch to a form
//    service like Formspree so it sends without an email app.
const EMAIL = "loriebarnhart1969@gmail.com";

document.getElementById("quote-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.target);

  const subject = `Quote request from ${data.get("name")}`;
  const body =
    `Name: ${data.get("name")}\n` +
    `Phone/Email: ${data.get("contact")}\n` +
    `Pickup: ${data.get("pickup")}\n` +
    `Delivery: ${data.get("delivery")}\n\n` +
    `${data.get("details")}`;

  window.location.href =
    `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  document.getElementById("form-note").textContent =
    "Opening your email app. Just press send!";
});

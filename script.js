// Current year in footer
document.getElementById("year").textContent = new Date().getFullYear();

// Theme toggle (initial theme is set by the inline script in <head>)
const themeToggle = document.getElementById("themeToggle");
if (themeToggle) {
  const setLabel = () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode"
    );
  };
  setLabel();
  themeToggle.addEventListener("click", () => {
    const next =
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "light"
        : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch (e) {}
    setLabel();
  });
}

// Scroll to top for any #top link (works every time, even if hash is already #top)
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll('a[href="#top"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    // Clear the hash without adding a jump/history entry
    history.replaceState(null, "", window.location.pathname + window.location.search);
  });
});

// Sticky nav shadow on scroll
const nav = document.querySelector(".nav");
const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 10);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// Mobile menu toggle
const toggle = document.querySelector(".nav__toggle");
const links = document.querySelector(".nav__links");
toggle.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
});
// Close menu when a link is clicked
links.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    links.classList.remove("open");
    toggle.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  })
);

// Contact form modal
const modal = document.getElementById("contactModal");
const openBtn = document.getElementById("sayHello");
const form = document.getElementById("contactForm");
const statusEl = document.getElementById("formStatus");
const submitBtn = document.getElementById("formSubmit");

if (modal && openBtn) {
  const closeModal = () => {
    if (modal.open) modal.close();
  };

  openBtn.addEventListener("click", () => {
    statusEl.textContent = "";
    statusEl.className = "cform__status";
    if (typeof modal.showModal === "function") modal.showModal();
    else modal.setAttribute("open", ""); // fallback
  });

  // Close via the × button
  modal.querySelector("[data-close]").addEventListener("click", closeModal);

  // Close when clicking the backdrop (outside the form)
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  // Submit through FormSubmit's AJAX endpoint so the visitor stays on the page
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    statusEl.textContent = "Sending…";
    statusEl.className = "cform__status";
    submitBtn.disabled = true;

    try {
      const payload = Object.fromEntries(new FormData(form).entries());
      const res = await fetch(
        "https://formsubmit.co/ajax/sruthi.moukthika@gmail.com",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) throw new Error("Request failed");
      await res.json();

      statusEl.textContent = "Thanks! Your message is on its way. 🎉";
      statusEl.className = "cform__status is-success";
      form.reset();
      setTimeout(closeModal, 2200);
    } catch (err) {
      statusEl.textContent =
        "Something went wrong — please email me directly at sruthi.moukthika@gmail.com.";
      statusEl.className = "cform__status is-error";
    } finally {
      submitBtn.disabled = false;
    }
  });
}

// Reveal-on-scroll with staggered timing
const revealEls = document.querySelectorAll(".reveal");
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        entry.target.style.transitionDelay = `${Math.min(i * 60, 240)}ms`;
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);
revealEls.forEach((el) => io.observe(el));

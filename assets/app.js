// Shared UI interactions for svensenga.no
document.addEventListener("DOMContentLoaded", () => {
  // Mobile navigation toggle
  const toggleBtn = document.getElementById("nav-toggle");
  const mainNav = document.getElementById("main-nav");

  if (toggleBtn && mainNav) {
    toggleBtn.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      toggleBtn.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("click", (e) => {
      if (!mainNav.contains(e.target) && !toggleBtn.contains(e.target)) {
        mainNav.classList.remove("open");
        toggleBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Interactive trail filter on turguider.html
  const filterBtns = document.querySelectorAll("[data-trail-filter]");
  const trailCards = document.querySelectorAll("[data-trail-tags]");
  const countEl = document.getElementById("trail-count");

  if (filterBtns.length && trailCards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-trail-filter");
        filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        let visible = 0;
        trailCards.forEach((card) => {
          const tags = (card.getAttribute("data-trail-tags") || "").split(",");
          const show = filter === "alle" || tags.includes(filter);
          card.classList.toggle("hidden", !show);
          if (show) visible++;
        });

        if (countEl) {
          countEl.textContent = `Viser ${visible} av ${trailCards.length} turguider`;
        }
      });
    });
  }

  // Interactive contact mailto builder on kontakt.html
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const topic = document.getElementById("contact-topic")?.value || "Henvendelse";
      const name = document.getElementById("contact-name")?.value?.trim() || "";
      const message = document.getElementById("contact-message")?.value?.trim() || "";
      const subject = encodeURIComponent(`[svensenga.no] ${topic}${name ? " – " + name : ""}`);
      const body = encodeURIComponent(
        `${message}\n\n---\nSendt via svensenga.no/kontakt.html${name ? "\nAvsender: " + name : ""}`
      );
      window.location.href = `mailto:kontakt@svensenga.no?subject=${subject}&body=${body}`;
      const feedback = document.getElementById("contact-feedback");
      if (feedback) {
        feedback.textContent =
          "E-postprogrammet ditt åpnes nå med ferdig utfylt melding til kontakt@svensenga.no. Dersom det ikke åpnes automatisk, kan du sende e-post direkte til kontakt@svensenga.no.";
        feedback.classList.remove("hidden");
      }
    });
  }
});

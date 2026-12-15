const blocks = document.querySelectorAll(".story-block");
const navLinks = document.querySelectorAll("nav.section-nav a");

function smoothScrollTo(targetY, duration = 680) {
  const startY = window.scrollY;
  const diff = targetY - startY;
  if (Math.abs(diff) < 2) return;

  let startTime = null;
  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  function step(currentTime) {
    if (!startTime) startTime = currentTime;
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    window.scrollTo(0, startY + diff * easeInOutCubic(progress));

    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}

navLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    const href = link.getAttribute("href");
    if (!href || !href.startsWith("#")) return;

    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();
    const headerOffset = 80;
    const targetY = target.getBoundingClientRect().top + window.scrollY - headerOffset;
    smoothScrollTo(targetY, 700);
  });
});

const brandLink = document.querySelector("a.brand");
if (brandLink) {
  brandLink.addEventListener("click", (e) => {
    e.preventDefault();
    smoothScrollTo(0, 700);
  });
}

// Active nav highlight
const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute("id");
        navLinks.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === "#" + id);
        });
      }
    });
  },
  { rootMargin: "-25% 0px -60% 0px" }
);

blocks.forEach((block) => navObserver.observe(block));

// Scroll progress bar
const progressBar = document.getElementById("scrollProgress");
window.addEventListener(
  "scroll",
  () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
    if (progressBar) progressBar.style.width = pct + "%";
  },
  { passive: true }
);

// Smooth scroll-reveal
const revealTargets = document.querySelectorAll(".story-block, .shot-card, .callout-strip");
if ("IntersectionObserver" in window) {
  const revealObs = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -36px 0px" }
  );
  revealTargets.forEach((el) => {
    el.classList.add("reveal");
    revealObs.observe(el);
  });
} else {
  revealTargets.forEach((el) => el.classList.add("is-visible"));
}
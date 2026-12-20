const opening = document.querySelector("#opening");
const world = document.querySelector("#birthday-world");
const gift = document.querySelector("#gift-trigger");
const birthdayTitle = document.querySelector("#birthday-title");
const replay = document.querySelector("#replay-button");
const envelope = document.querySelector("#envelope-trigger");
const letter = document.querySelector("#love-letter");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// A repeatable night sky so the artwork doesn't shift on each visit.
let seed = 2412;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}

for (const sky of document.querySelectorAll(".stars")) {
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < 100; i++) {
    const star = document.createElement("i");
    const cross = i % 9 === 0;
    let x = random() * 97 + 1.5;
    const y = random() * 91 + 3;
    if (cross && x > 29 && x < 71) x += x < 50 ? -23 : 23;
    star.className = cross ? "star cross" : "star";
    star.style.setProperty("--x", `${x}%`);
    star.style.setProperty("--y", `${y}%`);
    star.style.setProperty("--size", `${cross ? 7 + random() * 10 : 1 + random() * 2}px`);
    star.style.setProperty("--alpha", `${.24 + random() * .57}`);
    star.style.setProperty("--duration", `${3 + random() * 5}s`);
    star.style.setProperty("--delay", `${-random() * 5}s`);
    fragment.append(star);
  }
  sky.append(fragment);
}

for (let i = 0; i < 19; i++) {
  const star = document.createElement("span");
  const angle = i / 19 * Math.PI * 2;
  const distance = 62 + random() * 101;
  star.className = "burst-star";
  star.textContent = i % 4 === 0 ? "♡" : "✦";
  star.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
  star.style.setProperty("--dy", `${Math.sin(angle) * distance}px`);
  star.style.setProperty("--s", `${12 + random() * 13}px`);
  gift.querySelector(".gift-particles").append(star);
}

async function openGift() {
  if (opening.classList.contains("unwrapping")) return;
  opening.classList.add("unwrapping");
  opening.setAttribute("aria-busy", "true");
  if (!reducedMotion.matches) {
    await sleep(1020);
    opening.classList.add("leaving");
    await sleep(320);
  }
  opening.hidden = true;
  opening.removeAttribute("aria-busy");
  world.hidden = false;
  world.classList.add("revealed");
  window.scrollTo({ top: 0, behavior: "instant" });
  birthdayTitle.focus({ preventScroll: true });
}

gift.addEventListener("click", openGift);

replay.addEventListener("click", () => {
  world.hidden = true;
  world.classList.remove("revealed");
  opening.classList.remove("unwrapping", "leaving");
  opening.hidden = false;
  history.replaceState(null, "", location.pathname + location.search);
  window.scrollTo({ top: 0, behavior: "instant" });
  gift.focus({ preventScroll: true });
});

envelope.addEventListener("click", async () => {
  if (envelope.classList.contains("is-opening") || letter.open) return;
  envelope.classList.add("is-opening");
  if (!reducedMotion.matches) await sleep(620);
  letter.showModal();
});

letter.addEventListener("close", () => {
  envelope.classList.remove("is-opening");
  envelope.focus({ preventScroll: true });
});

letter.addEventListener("click", (event) => {
  if (event.target !== letter) return;
  const bounds = letter.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) letter.close();
});

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("arrived");
      observer.unobserve(entry.target);
    }
  }, { threshold: .16 });
  document.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));
}

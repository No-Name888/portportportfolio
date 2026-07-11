const meter = document.querySelector(".scroll-meter");
const tiltCards = document.querySelectorAll("[data-tilt]");
const root = document.documentElement;
const subtleMotion = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");

let targetX = 0;
let targetY = 0;
let currentX = 0;
let currentY = 0;
let backgroundFrame = null;

function updateScrollMeter() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
    meter?.style.setProperty("--scroll-width", `${Math.min(progress, 100)}%`);
}

function updateBackgroundDrift() {
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;

    root.style.setProperty("--bg-shift-x", `${currentX.toFixed(2)}px`);
    root.style.setProperty("--bg-shift-y", `${currentY.toFixed(2)}px`);
    root.style.setProperty("--bg-shift-x-soft", `${(currentX * 0.55).toFixed(2)}px`);
    root.style.setProperty("--bg-shift-y-soft", `${(currentY * 0.55).toFixed(2)}px`);

    if (Math.abs(targetX - currentX) > 0.02 || Math.abs(targetY - currentY) > 0.02) {
        backgroundFrame = requestAnimationFrame(updateBackgroundDrift);
        return;
    }

    backgroundFrame = null;
}

function handleBackgroundPointer(event) {
    targetX = ((event.clientX / window.innerWidth) - 0.5) * 10;
    targetY = ((event.clientY / window.innerHeight) - 0.5) * 8;

    if (backgroundFrame === null) {
        backgroundFrame = requestAnimationFrame(updateBackgroundDrift);
    }
}

if (subtleMotion.matches) {
    window.addEventListener("pointermove", handleBackgroundPointer, { passive: true });
}

tiltCards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
        const bounds = card.getBoundingClientRect();
        const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 8;
        const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * -8;
        card.style.transform = `perspective(900px) rotateX(${y}deg) rotateY(${x}deg) translateY(-4px)`;
    });

    card.addEventListener("pointerleave", () => {
        card.style.transform = "";
    });
});

window.addEventListener("scroll", updateScrollMeter, { passive: true });
window.addEventListener("resize", updateScrollMeter);
updateScrollMeter();

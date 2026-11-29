(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  // Egg 2: a random critter peeks out from behind the join button.
  const critters = ["👋", "🐣", "🐱", "🐶", "🐸", "🐼", "🦊", "🐹", "👾"];
  document.querySelectorAll('.button[href*="facebook.com/groups"]').forEach((btn) => {
    btn.classList.add("peek");
    btn.dataset.peek = pick(critters);
    // New critter on every hover; never the same one twice in a row.
    const swap = () => { const others = critters.filter((c) => c !== btn.dataset.peek); btn.dataset.peek = pick(others); };
    btn.addEventListener("pointerenter", swap);
    btn.addEventListener("focus", swap);
  });

  // Value icons wiggle on hover via CSS; touch screens have no hover, so a tap replays it.
  document.querySelectorAll(".value").forEach((card) => {
    card.addEventListener("click", () => card.classList.add("egg-play"));
    card.addEventListener("animationend", () => card.classList.remove("egg-play"));
  });

  const toast = (text) => {
    document.querySelector(".egg-toast")?.remove();
    const el = Object.assign(document.createElement("div"), { className: "egg-toast", textContent: text });
    el.setAttribute("role", "status");
    document.body.append(el);
    setTimeout(() => el.remove(), 3000);
  };

  // Egg 7: emoji rain.
  const rain = () => {
    if (calm.matches) return;
    for (let i = 0; i < 40; i++) {
      const drop = Object.assign(document.createElement("span"), { className: "egg-drop", textContent: pick(["🎨", "✏️", "📐", "🖍️", "💡", "🧠", "🖱️", "📝"]) });
      drop.setAttribute("aria-hidden", "true");
      drop.style.cssText = `left:${Math.random() * 100}vw;font-size:${20 + Math.random() * 24}px;animation-duration:${2 + Math.random() * 2}s;animation-delay:${Math.random()}s`;
      drop.addEventListener("animationend", () => drop.remove());
      document.body.append(drop);
    }
  };

  // Egg 5: Konami code toggles wireframe mode. e.code so it works on a Thai keyboard layout too.
  const konami = "ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight KeyB KeyA";
  let keys = [];
  // Debug: open any page with ?eggdebug to see every keydown on screen (for screenshots).
  const debug = new URLSearchParams(location.search).has("eggdebug") && document.body.appendChild(Object.assign(document.createElement("pre"), { className: "egg-debug", textContent: "egg debug ready, press keys…" }));
  const lines = [];
  const log = (e, note) => {
    if (!debug) return;
    const target = e.target.tagName + (e.target.type ? `[${e.target.type}]` : "");
    lines.unshift(`${note} code=${e.code} key=${e.key} target=${target}${e.repeat ? " repeat" : ""}`);
    lines.length = Math.min(lines.length, 12);
    debug.textContent = `buffer: ${keys.join(" ")}\nwireframe: ${document.documentElement.classList.contains("wireframe")}\n\n${lines.join("\n")}`;
  };
  addEventListener("keydown", (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return log(e, "skipped");
    keys = [...keys, e.code].slice(-10);
    let note = "counted";
    const typed = keys.join(" ");
    // Also accept "A B": on the Thai Kedmanee layout that's typing "ฟิ" (ฟ=KeyA, ิ=KeyB).
    if (typed.endsWith(konami) || typed.endsWith(konami.replace("KeyB KeyA", "KeyA KeyB"))) {
      keys = [];
      note = "KONAMI!";
      const on = document.documentElement.classList.toggle("wireframe");
      toast(on ? "Wireframe mode 📐 กด Konami อีกครั้งเพื่อกลับ" : "กลับสู่ high-fidelity แล้ว ✨");
    } else if (typed.endsWith("KeyU KeyX") && !e.target.closest?.("input, textarea, select, [contenteditable]")) {
      keys = [];
      note = "UX!";
      rain();
    }
    log(e, note);
  });
})();

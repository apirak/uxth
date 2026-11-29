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

  // Egg 8: type "UX" 3 times within 10s and a fortune for next year spins in.
  const fortunes = [
    ["ดาว Research โคจรไกล", "ช่วงกลางปีจะมี user นัดแล้วเลื่อนจนคุณเกือบถอดใจ", "แต่คนที่มาแทนจะพูดประโยคเด็ดที่คุณเอาไปเล่าต่ออีกหลายเดือน", "เพราะคุณยอมฟัง user จนจบ โลกเลยน่าอยู่ขึ้นแน่นอน"],
    ["ดาว Stakeholder เข้าแทรก", "จะมีประชุมหนึ่งที่คุณเตรียมสไลด์มาครบ แต่ดันโดนถามเรื่องที่ไม่มีในสไลด์", "แล้วคุณจะตอบออกไปได้ดีกว่าที่ตัวเองคิด", "เพราะจริงๆ คุณรู้จัก user มากกว่าที่ให้เครดิตตัวเองเสมอ"],
    ["ดาว Figma ส่องสว่าง", "ช่วงงานล้นมือที่สุดของปี จะมีไฟล์หนึ่งเปิดช้าจนอยากร้องไห้", "แต่ไฟล์นั้นแหละจะเป็นที่อยู่ของงานที่คุณภูมิใจที่สุดของปี", "เพราะของดีมักเกิดตอนวุ่นที่สุด ขอบคุณตัวเองที่ไม่ยอมแพ้"],
    ["ดาว Deadline เร่งรัด", "จะมีอย่างน้อยหนึ่งสัปดาห์ที่ทุกงานถาโถมเข้ามาพร้อมกัน", "แต่พอผ่านไปได้ มันจะกลายเป็นเรื่องที่คุณเล่าทีไรก็ขำ", "เพราะคุณผ่านช่วงแบบนี้มาแล้ว และจะผ่านไปได้อีกแน่นอน"],
    ["ดาว Dev เป็นมิตร", "จะมีงานหนึ่งที่ขึ้น production แล้ว spacing ไม่ตรงกับที่ออกแบบไว้", "แต่ user กลับใช้งานได้ลื่นกว่าที่คุณกังวลไว้มาก", "เพราะ user ไม่ได้จำว่าระยะห่างกี่พิกเซล เขาจำว่ามันช่วยเขาได้"],
    ["ดาว AI โคจรใกล้", "จะมีบางวันที่คุณสงสัยว่างานที่ทำยังสำคัญอยู่ไหมในยุค AI", "แล้วจู่ๆ จะมีคนบอกว่างานของคุณช่วยเขาได้จริง", "เพราะสิ่งที่ AI ทำแทนไม่ได้ คือความใส่ใจที่คุณมีให้คน"],
    ["ดาว Usability Test นำทาง", "จะมีฟีเจอร์หนึ่งที่คุณมั่นใจสุดๆ แต่ user มองไม่เห็นมันเลย", "แล้วคุณจะหัวเราะ เพราะแก้แค่ย้ายนิดเดียวก็หายเกลี้ยง", "เพราะการยอมเปลี่ยนใจเพื่อ user คือความกล้าที่นักออกแบบเก่งๆ มี"],
    ["ดาวเปลี่ยนแปลงมาเยือน", "ปีนี้จะมีบางอย่างในงานที่เปลี่ยนไปแบบที่คุณไม่ได้เลือก", "แต่มันจะพาคุณไปเจอคนและโอกาสที่ไม่เคยคิดว่าจะได้เจอ", "เพราะคุณปรับตัวเก่งกว่าที่คิด และทำแบบนี้มาตลอดอยู่แล้ว"],
    ["ดาวพักผ่อนแวะทักทาย", "จะมีวันหยุดหนึ่งที่คุณเผลอเปิดดูงาน ทั้งที่สัญญากับตัวเองว่าจะไม่เปิด", "แต่ก็จะมีอีกวันที่คุณลืมเรื่องงานไปทั้งวัน แล้วรู้สึกดีสุดๆ", "เพราะ user คนแรกที่คุณต้องดูแลให้ดีที่สุด ก็คือตัวคุณเอง"],
    ["ดาวเพื่อนร่วมทางเคียงข้าง", "จะมีช่วงหนึ่งที่รู้สึกว่าใครๆ ก็เก่งกว่าเราไปหมด", "แต่ในช่วงเดียวกันนั้น จะมีคนหนึ่งมาขอคำแนะนำจากคุณ", "เพราะคุณเป็นแรงบันดาลใจให้ใครบางคนอยู่ โดยที่ไม่รู้ตัว 🫶"],
    ["ดาว Workshop รวมพล", "จะมี workshop หนึ่งที่ post-it ล้นกำแพงจนไม่รู้จะเริ่มจัดกลุ่มตรงไหน", "แต่พอเริ่มแปะรวมกัน ทุกคนในห้องจะเห็นภาพเดียวกันเป็นครั้งแรก", "เพราะคุณคือคนที่ทำให้คนคิดต่างกันหันมามองทางเดียวกันได้"],
    ["ดาว UX Writing เปล่งแสง", "จะมีข้อความบนปุ่มหนึ่งที่คุณแก้ไปมาหลายรอบจนทีมแซว", "แต่พอเปลี่ยนแค่ไม่กี่คำ ยอดคนกดจะขยับขึ้นจนทุกคนเงียบ", "เพราะคำที่เลือกอย่างใส่ใจ ช่วย user ได้มากกว่าที่ใครคาดไว้"],
    ["ดาว Accessibility เปิดทาง", "จะมีวันที่คุณต้องอธิบายว่าทำไม contrast สำคัญ ทั้งที่สีเดิมดูสวยกว่า", "แต่จะมี user คนหนึ่งบอกว่าเพิ่งใช้งานได้เองเป็นครั้งแรก", "เพราะงานออกแบบที่ทุกคนใช้ได้ คืองานออกแบบที่ดีที่สุด"],
    ["ดาว Portfolio ส่องประกาย", "จะมีช่วงหนึ่งที่เปิด portfolio ตัวเองแล้วอยากรื้อทำใหม่ทั้งหมด", "แต่พอเขียน case study ไปทีละชิ้น คุณจะเห็นว่าตัวเองโตขึ้นเยอะแค่ไหน", "เพราะงานทุกชิ้นที่ผ่านมา คือหลักฐานว่าคุณเก่งขึ้นจริง"],
    ["ดาว Data ชี้ทาง", "จะมี A/B test หนึ่งที่ผลออกมาไม่เป็นอย่างที่ทุกคนลุ้น", "แต่ตัวเลขนั้นจะพาคุณไปเจอปัญหาจริงที่ซ่อนอยู่มานาน", "เพราะการทดลองที่ไม่สำเร็จ ก็ยังสอนเราเรื่อง user ได้เสมอ"],
    ["ดาว Feedback ขัดเกลา", "จะมี critique หนึ่งที่ฟังแล้วจุกจนต้องลุกไปซื้อกาแฟ", "แต่พอกลับมาแก้ งานชิ้นนั้นจะดีขึ้นจนคุณเองยังชอบ", "เพราะคนที่รับ feedback ได้ คือคนที่เก่งขึ้นได้เร็วที่สุด"],
    ["ดาวเรียนรู้เปิดประตู", "จะมีเรื่องใหม่ที่คุณตั้งใจจะเรียน แล้วเปิดแท็บค้างไว้หลายสัปดาห์", "แต่วันหนึ่งคุณจะได้หยิบมันมาใช้กับงานจริง แล้วรู้สึกว่าคุ้มมาก", "เพราะเรียนช้าๆ ก็ยังดีกว่าไม่ได้เริ่ม และคุณเริ่มแล้ว"],
    ["ดาว Launch ทะยาน", "คืนก่อนปล่อยงานใหญ่ จะมีจุดเล็กๆ ที่ต้องนั่งแก้กันจนดึก", "แต่เช้าวันรุ่งขึ้น คุณจะได้เห็น user ใช้ของที่ทีมทำด้วยกันจริงๆ", "เพราะทุกคืนที่เหนื่อย มีคนอีกมากที่ใช้ชีวิตง่ายขึ้นจากงานของคุณ"],
    ["ดาว Prototype มีชีวิต", "จะมี prototype หนึ่งที่ลากเส้นเชื่อมจนรกเป็นใยแมงมุม", "แต่พอยื่นให้คนลองกด ทุกคนจะเข้าใจไอเดียคุณในไม่กี่วินาที", "เพราะบางครั้งการทำให้เห็น ก็ชนะการอธิบายเป็นชั่วโมง"],
    ["ดาวปีใหม่ส่องทาง", "จะมีเป้าหมายปีใหม่บางข้อที่ไม่ได้เป็นไปตามแผน", "แต่จะมีเรื่องดีๆ ที่ไม่ได้อยู่ในแผนเกิดขึ้นแทน", "เพราะชีวิตก็เหมือนงานออกแบบ ปรับไปทีละรอบ แล้วดีขึ้นเรื่อยๆ"],
  ];
  let uxTimes = [], lastFortune;
  const showFortune = () => {
    if (document.querySelector(".egg-fortune")) return;
    const [title, tired, fun, cheer] = lastFortune = pick(fortunes.filter((f) => f !== lastFortune));
    const box = Object.assign(document.createElement("dialog"), { className: "egg-fortune" });
    // Static strings only, so innerHTML is safe here.
    box.innerHTML = `<p class="egg-fortune-kicker">🔮 คำทำนายปี ${new Date().getFullYear() + 544}</p><h2>${title}</h2><p>😮‍💨 ${tired}</p><p>🎉 ${fun}</p><p>💛 ${cheer}</p><form method="dialog"><button aria-label="ปิด">×</button></form>`;
    box.addEventListener("close", () => box.remove());
    document.body.append(box);
    box.show(); // non-modal so it stays under the falling emoji (modal top layer would cover them)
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
    if (e.key === "Escape") document.querySelector(".egg-fortune")?.close();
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
      const now = Date.now();
      uxTimes = [...uxTimes.filter((t) => now - t < 10000), now];
      if (uxTimes.length >= 3) { uxTimes = []; showFortune(); }
      rain();
    }
    log(e, note);
  });
})();

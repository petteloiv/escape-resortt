// ============================================================
//  3D 방 (외부 라이브러리 없이 브라우저 CSS 3D로 만든 1인칭 방)
//  - 방향키 ↑↓ / W S : 앞뒤로 걷기,  ← → / A D : 고개 돌리기
//  - 마우스로 화면을 끌어도 고개가 돌아가요 (휴대폰은 손가락으로)
//  - 소품에 가까이 가서 누르면 확대창이 열려요
//  data.js의 room.world 설정을 읽어요:
//    world: { wall, floor, size: [가로, 세로], start: [x, z, 바라보는각도],
//             props: [{ item: "아이템 id"(없으면 장식), img, x, z, w, h, y(띄울 높이), face(고정 방향, 가구용) }] }
// ============================================================
(function () {
  const EYE = 165;          // 눈높이(px)
  const REACH = 300;        // 이 거리 안에서만 소품을 조사할 수 있어요
  const SPEED = 240;        // 걷는 속도 (px/초)
  const TURN = 95;          // 도는 속도 (도/초)

  // 흰 배경을 지워서 종이 인형처럼 오려 내기 (안 되면 하얀 테두리 카드로 보여요)
  function cutout(src, done) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const S = 512, r = Math.min(S / img.width, S / img.height);
        const w = Math.round(img.width * r), h = Math.round(img.height * r);
        const c = document.createElement("canvas"); c.width = w; c.height = h;
        const g = c.getContext("2d"); g.drawImage(img, 0, 0, w, h);
        const d = g.getImageData(0, 0, w, h), p = d.data;
        // 네 모서리 색을 배경색으로 보고, 그와 비슷한 색을 가장자리부터 지워요 (흰색·연회색·연분홍 배경 모두)
        const corner = (x, y) => { const i = (y * w + x) * 4; return [p[i], p[i + 1], p[i + 2]]; };
        const cs = [corner(2, 2), corner(w - 3, 2), corner(2, h - 3), corner(w - 3, h - 3)];
        const bg = [0, 1, 2].map(c => cs.reduce((a, v) => a + v[c], 0) / 4);
        const white = i => Math.abs(p[i] - bg[0]) + Math.abs(p[i + 1] - bg[1]) + Math.abs(p[i + 2] - bg[2]) < 54 && p[i] + p[i + 1] + p[i + 2] > 560;
        const seen = new Uint8Array(w * h), stack = [];
        for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
        for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
        while (stack.length) {
          const k = stack.pop();
          if (seen[k]) continue; seen[k] = 1;
          if (!white(k * 4)) continue;
          p[k * 4 + 3] = 0;
          const x = k % w, y = (k / w) | 0;
          if (x > 0) stack.push(k - 1); if (x < w - 1) stack.push(k + 1);
          if (y > 0) stack.push(k - w); if (y < h - 1) stack.push(k + w);
        }
        g.putImageData(d, 0, 0);
        done(c.toDataURL("image/png"), true);
      } catch (e) { done(src, false); }      // 외부 서버가 막으면 카드 모양으로
    };
    // 외부 허용(CORS)이 안 되는 서버면 여기로 옴 → 일반 방식으로 다시 불러와서 카드 모양으로 보여 줌
    img.onerror = () => {
      const plain = new Image();
      plain.onload = () => done(src, false);
      plain.onerror = () => done(null, false);
      plain.src = src;
    };
    img.src = src;
  }

  function build(container, room, onPick, opts) {
    opts = opts || {};
    const W = room.world, [RW, RD] = W.size || [1000, 1000], RH = W.height || 290;
    const view = document.createElement("div"); view.className = "view3d";
    const cam = document.createElement("div"); cam.className = "cam3d";
    view.append(cam);

    const plane = (cls, w, h, tf, bg) => {
      const el = document.createElement("div");
      el.className = "plane3d " + cls;
      el.style.width = w + "px"; el.style.height = h + "px";
      el.style.marginLeft = -w / 2 + "px"; el.style.marginTop = -h / 2 + "px";
      el.style.transform = tf;
      if (bg) el.style.backgroundImage = `url("${bg}")`;
      cam.append(el); return el;
    };
    const wallY = EYE - RH / 2;
    plane("floor", RW, RD, `translate3d(0px, ${EYE}px, 0px) rotateX(90deg)`, W.floor);
    plane("ceil", RW, RD, `translate3d(0px, ${EYE - RH}px, 0px) rotateX(-90deg)`);
    plane("wall back", RW, RH, `translate3d(0px, ${wallY}px, ${-RD / 2}px)`, W.wall);
    plane("wall front", RW, RH, `translate3d(0px, ${wallY}px, ${RD / 2}px) rotateY(180deg)`, W.wall);
    plane("wall left", RD, RH, `translate3d(${-RW / 2}px, ${wallY}px, 0px) rotateY(90deg)`, W.wall2 || W.wall);
    plane("wall right", RD, RH, `translate3d(${RW / 2}px, ${wallY}px, 0px) rotateY(-90deg)`, W.wall2 || W.wall);

    // 소품: 늘 나를 바라보는 종이 인형
    const props = (W.props || []).map(pr => {
      const el = document.createElement("button");
      el.className = "prop3d" + (pr.item ? " clue" : " decor");
      el.style.width = pr.w + "px"; el.style.height = pr.h + "px";
      el.style.marginLeft = -pr.w / 2 + "px"; el.style.marginTop = -pr.h + "px";
      el.setAttribute("aria-label", pr.label || pr.item || "장식");
      const shadow = document.createElement("i"); shadow.className = "shadow3d";
      shadow.style.width = pr.w * .8 + "px"; shadow.style.height = pr.w * .3 + "px";
      shadow.style.marginLeft = -pr.w * .4 + "px"; shadow.style.marginTop = -pr.w * .15 + "px";
      shadow.style.transform = `translate3d(${pr.x}px, ${EYE - .5}px, ${pr.z}px) rotateX(90deg)`;
      if (!pr.y) cam.append(shadow);
      cam.append(el);
      if (pr.note) { el.classList.add("note3d"); el.textContent = pr.note; }
      else if (pr.img) cutout(pr.img, (url, ok) => {
        if (!url) { el.classList.add("noimg"); el.textContent = pr.label || ""; return; }
        el.style.backgroundImage = `url("${url}")`;
        el.classList.add(ok ? "cut" : "card");
      }); else { el.classList.add("noimg"); el.textContent = pr.label || ""; }
      if (pr.item) el.addEventListener("click", e => { e.stopPropagation(); tryPick(pr, el); });
      return { pr, el };
    });

    // 카메라 상태
    const st = { x: (W.start || [])[0] || 0, z: (W.start || [])[1] != null ? W.start[1] : RD / 2 - 220, yaw: (W.start || [])[2] || 0 };
    const keys = {};
    const toast = document.createElement("div"); toast.className = "toast3d"; view.append(toast);
    const help = document.createElement("div"); help.className = "help3d";
    help.innerHTML = "<b>↑↓</b>·휠 걷기 · <b>←→</b> 돌기 · 화면 끌어서 둘러보기 · 반짝이는 물건 가까이 가서 클릭";
    view.append(help);
    setTimeout(() => help.classList.add("fade"), 6000);

    // 휴대폰·태블릿용 방향 버튼
    const pad = document.createElement("div"); pad.className = "pad3d";
    [["up", "▲"], ["left", "◀"], ["down", "▼"], ["right", "▶"]].forEach(([k, t]) => {
      const b = document.createElement("button"); b.className = "pk " + k; b.textContent = t; b.setAttribute("aria-label", k);
      const on = e => { e.preventDefault(); keys[k] = true; }, off = () => { keys[k] = false; };
      b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off); b.addEventListener("pointerleave", off); b.addEventListener("pointercancel", off);
      pad.append(b);
    });
    view.append(pad);

    let toastT;
    function say(msg) { toast.textContent = msg; toast.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("on"), 1600); }
    // 부딪힘: 가구(face 고정)는 앞면 기준 상자, 나머지는 원
    function blocks(pr, x, z) {
      if (pr.face != null) {
        const a = pr.face * Math.PI / 180, dx = x - pr.x, dz = z - pr.z;
        const along = dx * Math.cos(a) - dz * Math.sin(a), depth = dx * Math.sin(a) + dz * Math.cos(a);
        return Math.abs(along) < pr.w / 2 + 50 && depth < 120 && depth > -160;
      }
      return Math.hypot(pr.x - x, pr.z - z) < pr.w * .4 + 60;
    }
    function dist(pr) { return Math.hypot(pr.x - st.x, pr.z - st.z); }
    function tryPick(pr, el) {
      if (!opts.anyDistance && dist(pr) > REACH) return say("조금 더 가까이 가 보세요");
      onPick(pr.item, el);
    }

    // 키보드
    const map = { ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right" };
    const kd = e => { if (map[e.code] && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { keys[map[e.code]] = true; e.preventDefault(); } };
    const ku = e => { if (map[e.code]) keys[map[e.code]] = false; };
    addEventListener("keydown", kd); addEventListener("keyup", ku);

    // 끌어서 둘러보기
    let drag = null;
    view.addEventListener("pointerdown", e => { if (e.target.closest(".pad3d, .prop3d")) return; drag = { x: e.clientX, yaw: st.yaw }; view.setPointerCapture(e.pointerId); });
    view.addEventListener("pointermove", e => { if (drag) st.yaw = drag.yaw + (e.clientX - drag.x) * .25; });
    const endDrag = () => { drag = null; };
    view.addEventListener("pointerup", endDrag); view.addEventListener("pointercancel", endDrag);

    // 마우스 휠: 위로 굴리면 앞으로, 아래로 굴리면 뒤로 (트랙패드 좌우 밀기는 돌기)
    let wheelPend = 0;
    view.addEventListener("wheel", e => {
      e.preventDefault();
      const k = e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? 600 : 1;   // 줄·페이지 단위 휠 보정
      wheelPend = Math.max(-320, Math.min(320, wheelPend - e.deltaY * k * .7));
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) st.yaw += e.deltaX * k * .15;
    }, { passive: false });

    let P = 600, last = performance.now(), alive = true, bob = 0;
    function fit() { P = Math.max(260, view.clientWidth * .42); view.style.perspective = P + "px"; }
    fit(); const ro = new ResizeObserver(fit); ro.observe(view);

    function frame(t) {
      if (!alive) return;
      if (!view.isConnected) { stop(); return; }
      const dt = Math.min(.05, (t - last) / 1000); last = t;
      if (keys.left) st.yaw -= TURN * dt;
      if (keys.right) st.yaw += TURN * dt;
      const mv = (keys.up ? 1 : 0) - (keys.down ? 1 : 0);
      let step = SPEED * dt * mv;
      if (!mv && Math.abs(wheelPend) > .5) {
        step = Math.sign(wheelPend) * Math.min(Math.abs(wheelPend), SPEED * 1.6 * dt);
        wheelPend -= step;
      }
      if (step) {
        const a = st.yaw * Math.PI / 180;
        let nx = st.x + Math.sin(a) * step, nz = st.z - Math.cos(a) * step;
        const m = 90;
        nx = Math.max(-RW / 2 + m, Math.min(RW / 2 - m, nx));
        nz = Math.max(-RD / 2 + m, Math.min(RD / 2 - m, nz));
        // 소품에 부딪히면 멈춤
        if (!props.some(({ pr }) => !pr.y && blocks(pr, nx, nz))) { st.x = nx; st.z = nz; } else wheelPend = 0;
        bob += dt * 9;
      }
      const by = Math.sin(bob) * 3;
      cam.style.transform = `translateZ(${P}px) rotateY(${st.yaw}deg) translate3d(${-st.x}px, ${by}px, ${-st.z}px)`;
      props.forEach(({ pr, el }) => {
        const face = pr.face != null ? pr.face : Math.atan2(st.x - pr.x, st.z - pr.z) * 180 / Math.PI;  // face: 고정 방향(가구)
        el.style.transform = `translate3d(${pr.x}px, ${EYE - (pr.y || 0)}px, ${pr.z}px) rotateY(${face}deg)`;
        if (pr.item) el.classList.toggle("near", dist(pr) <= REACH);
      });
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    function stop() { alive = false; removeEventListener("keydown", kd); removeEventListener("keyup", ku); ro.disconnect(); }

    container.append(view);
    const byItem = {}; props.forEach(({ pr, el }) => { if (pr.item) byItem[pr.item] = el; });
    return { el: view, props: byItem, stop, state: st };
  }

  window.Room3D = { build };
})();

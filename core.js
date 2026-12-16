// ============================================================
//  공용 로직: 동기화, 상태, 화면 효과
//  firebase-config.js에 설정값이 있으면 Firebase(휴대폰 ↔ 진행자 실시간 연결),
//  없으면 "로컬 모드"(같은 브라우저의 탭끼리만 연동)로 동작합니다.
// ============================================================
(function () {
  const G = window.GAME;
  const CH = "escape-room-v1";
  const bc = "BroadcastChannel" in window ? new BroadcastChannel(CH) : null;

  // Firebase는 빈 객체를 저장하지 않아서, 받은 상태의 빈 칸을 채워 줌
  function normalize(st) {
    if (!st) return st;
    st.teams = st.teams || {};
    Object.values(st.teams).forEach(t => { t.found = t.found || {}; t.done = t.done || {}; });
    return st;
  }

  const cfg = window.FIREBASE_CONFIG || {};
  const useFB = !!(cfg.databaseURL && window.firebase);
  let offset = 0;   // 서버 시계와의 차이 (기기마다 시계가 달라도 타이머가 같게)
  let Sync;

  if (useFB) {
    // ---------- 동기화 (Firebase 모드) ----------
    firebase.initializeApp(cfg);
    const db = firebase.database();
    const root = db.ref(cfg.gamePath || "escape-room");
    db.ref(".info/serverTimeOffset").on("value", s => { offset = s.val() || 0; });
    Sync = {
      mode: "firebase",
      // 참가자 → 진행자 (편지함에 넣고, 진행자가 읽으면 지움)
      send(msg) { root.child("inbox").push(msg); },
      onMessage(fn) { root.child("inbox").on("child_added", snap => { const m = snap.val(); snap.ref.remove(); if (m) fn(m); }); },
      // 진행자 → 모두 (전체 상태)
      publish(state) { root.child("state").set(JSON.parse(JSON.stringify(state))); },
      onState(fn) { root.child("state").on("value", snap => { const v = snap.val(); if (v) fn(normalize(v)); }); },
    };
  } else {
    // ---------- 동기화 (로컬 모드) ----------
    Sync = {
      mode: "local",
      send(msg) { bc && bc.postMessage({ kind: "msg", msg }); },
      onMessage(fn) { bc && bc.addEventListener("message", e => e.data.kind === "msg" && fn(e.data.msg)); },
      publish(state) {
        try { localStorage.setItem(CH + ":state", JSON.stringify(state)); } catch (e) {}
        bc && bc.postMessage({ kind: "state", state });
      },
      onState(fn) {
        bc && bc.addEventListener("message", e => e.data.kind === "state" && fn(e.data.state));
        try { const s = localStorage.getItem(CH + ":state"); if (s) fn(JSON.parse(s)); } catch (e) {}
        bc && bc.postMessage({ kind: "msg", msg: { type: "hello" } });
      },
    };
  }
  const now = () => Date.now() + offset;

  // ---------- 데이터 도우미 ----------
  const rooms = G.rooms;
  const badEntries = room => {
    if (room.type !== "find") return [];
    const out = [];
    room.items.forEach(it => it.entries.forEach((en, i) => { if (en.bad) out.push({ key: it.id + ":" + i, item: it, entry: en }); }));
    return out;
  };
  const totalBad = room => badEntries(room).length;

  // ---------- 효과 ----------
  function snow(container, count) {
    const layer = document.createElement("div");
    layer.className = "snow";
    for (let i = 0; i < count; i++) {
      const s = document.createElement("i");
      s.style.left = Math.random() * 100 + "%";
      s.style.animationDelay = -Math.random() * 12 + "s";
      s.style.animationDuration = 8 + Math.random() * 8 + "s";
      s.style.opacity = 0.35 + Math.random() * 0.5;
      s.style.transform = `scale(${0.5 + Math.random()})`;
      layer.appendChild(s);
    }
    container.appendChild(layer);
  }

  // 플립 시계 (mm:ss)
  function flipClock(el) {
    el.classList.add("flip");
    el.innerHTML = '<span class="d"></span><span class="d"></span><b>:</b><span class="d"></span><span class="d"></span>';
    const ds = el.querySelectorAll(".d");
    let last = "";
    return function set(sec) {
      sec = Math.max(0, Math.ceil(sec));
      const str = String(Math.floor(sec / 60)).padStart(2, "0") + String(sec % 60).padStart(2, "0");
      if (str === last) return;
      [...str].forEach((c, i) => {
        if (last[i] !== c) { ds[i].textContent = c; ds[i].classList.remove("tick"); void ds[i].offsetWidth; ds[i].classList.add("tick"); }
      });
      last = str;
      el.classList.toggle("hurry", sec <= 60);
    };
  }

  // 페이지 넘김 전환
  function pageTurn(stage, build) {
    const old = stage.firstElementChild;
    const fresh = build();
    if (!old) { stage.appendChild(fresh); return; }
    old.classList.add("page-out");
    fresh.classList.add("page-under");
    stage.insertBefore(fresh, old);
    setTimeout(() => { old.remove(); fresh.classList.remove("page-under"); }, 900);
  }

  // 장면 이미지 (불러오기 실패 시 안내 표시)
  function sceneImg(src, alt) {
    const img = new Image();
    img.className = "scene-img";
    img.alt = alt || "";
    img.src = src;
    img.onerror = () => { img.replaceWith(Object.assign(document.createElement("div"), { className: "scene-img missing", textContent: "이미지를 불러오지 못했어요 · " + (alt || "") })); };
    return img;
  }

  // 분위기: 로비(살짝 어둡게) / 방(조명 낮춤) / 끝(다시 밝게), 마지막 30초엔 붉은 맥박
  function mood(m, hurry) {
    const b = document.body;
    if (b.dataset.mood !== m) b.dataset.mood = m;
    b.classList.toggle("hurry", !!hurry);
  }

  // 방 입장 연출: 어둠 속 방 이름 → 동그랗게 열리며 방이 보임 (약 2.6초)
  let lastIntro = "";
  function roomIntro(room) {
    const key = room.id;
    if (lastIntro === key) return;
    lastIntro = key;
    document.querySelectorAll(".intro").forEach(n => n.remove());
    const mins = Math.floor(G.roomSeconds / 60), secs = String(G.roomSeconds % 60).padStart(2, "0");
    const el = h("div", { class: "intro" },
      h("div", { class: "iris" }),
      h("div", { class: "intro-text" },
        h("small", null, room.no ? "ROOM " + room.no : "BONUS"),
        h("strong", null, room.name),
        room.theme ? h("span", null, room.theme) : null,
        h("em", null, room.type === "find" ? `제한 시간 ${mins}:${secs} · 위반 항목을 찾아라` : "기회는 한 번뿐")));
    document.body.append(el);
    setTimeout(() => el.remove(), 2800);
  }

  // 액자에 끼운 장면
  function photo(scene) { return h("div", { class: "scene-wrap" }, h("div", { class: "photo paper" }, scene)); }
  // 타이머 (법랑 키친타이머 모양) → [판, 시계 set 함수]
  function clockPlate() { const t = h("div", { class: "timer" }); return [h("div", { class: "clockplate" }, t), flipClock(t)]; }
  // 찾은 항목 칸 (종이 라벨)
  function slotEl(i, label, key) {
    return h("div", { class: "slot paper taped", "data-key": key }, h("span", { class: "n" }, "No." + (i + 1)), h("span", { class: "t" }, label));
  }

  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (k === "class") el.className = attrs[k];
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), attrs[k]);
      else if (k === "style") el.style.cssText = attrs[k];
      else el.setAttribute(k, attrs[k]);
    }
    kids.flat(Infinity).forEach(k => k != null && el.append(k.nodeType ? k : document.createTextNode(k)));
    return el;
  }

  window.ER = { G, Sync, now, rooms, badEntries, totalBad, snow, flipClock, pageTurn, sceneImg, h, mood, roomIntro, photo, clockPlate, slotEl };
})();

import * as T from "three";
const $ = (s) => document.getElementById(s),
  V = T.Vector3,
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(72, 1, 0.08, 750),
  ren = new T.WebGLRenderer({ canvas: $("view"), antialias: false }),
  P = cam.position;
const loader = new T.TextureLoader(),
  assets = [];
function tex(name, u = 1, v = 1) {
  let t = loader.load(
    name + ".webp",
    () => {},
    undefined,
    () => {
      $("info").textContent = "Doku yüklenemedi. Dosyaları kontrol et.";
    },
  );
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(u, v);
  t.anisotropy = 4;
  return t;
}
let seed = 84;
function rnd() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const cube = new T.BoxGeometry(),
  pipe = new T.CylinderGeometry(0.5, 0.5, 1, 16),
  dummy = new T.Object3D(),
  batches = {},
  walls = [];
function add(
  x,
  y,
  z,
  w,
  h,
  d,
  c,
  m = "plain",
  g = cube,
  rx = 0,
  ry = 0,
  rz = 0,
) {
  dummy.position.set(x, y, z);
  dummy.scale.set(w, h, d);
  dummy.rotation.set(rx, ry, rz);
  dummy.updateMatrix();
  (batches[m + g.id] ??= { m, g, a: [] }).a.push([
    dummy.matrix.clone(),
    new T.Color(c),
  ]);
}
function solid(x, y, z, w, h, d, c, m, g, rx) {
  add(x, y, z, w, h, d, c, m, g, rx);
  walls.push([
    x,
    y,
    z,
    w / 2,
    g && rx ? w / 2 : h / 2,
    g && rx ? h / 2 : d / 2,
  ]);
}
const metal = 0x554640,
  rust = 0x815446,
  dark = 0x393839,
  white = 0xffffff,
  half = Math.PI / 2;
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
const defaults = {
  preset: 0,
  sx: 100,
  sy: 100,
  turn: 100,
  dead: 9,
  invert: 0,
  shake: 45,
  blur: 52,
  fov: 70,
  level: 1,
  dynamic: 1,
  hand: 0,
  haptic: 1,
  size: 25,
  opacity: 65,
  bind: [
    "KeyW",
    "KeyS",
    "KeyA",
    "KeyD",
    "ArrowUp",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
  ],
  loc: [
    [15, 70],
    [85, 70],
  ],
};
const names = () =>
  L(
    "Görev|Serbest|Keşif|Kurtarma|Gece uçuşu|Yarış|Sinematik|Muhabir|Hikâye",
    "Mission|Free|Explore|Rescue|Night|Race|Cinema|Reporter|Story",
  ).split("|");
const desc = () =>
  L(
    "Üç işaretli aracı durdur. Hasar her uçuşta korunur.|Sınırsız uçuş. ◉ serbest kamera, ▣ fotoğraf.|Üç istasyonun ışık halkalarından geç.|Sarı işaretlerdeki kayıp ekiplere yaklaş.|Gece görüşüyle üç feneri bul.|Halkaları sırayla geç. En iyi sürenle yarış.|◉ ile kamera değiştir. REC ile kayda başla.|Üç işaretli konumda ▣ ile fotoğraf çek.|Üç bölümde ekibi bul ve koridora geri dön.",
    "Stop three marked vehicles. Damage persists.|Unlimited flight. ◉ free camera, ▣ photo.|Fly through the three station rings.|Approach the missing teams at the beacons.|Find three beacons with night vision.|Pass all gates. Beat your ghost.|◉ camera. REC starts recording.|Take a ▣ photo at each marked point.|Find the team and return in three chapters.",
  ).split("|");
let editing = "",
  listen = -1,
  mouseX = 0,
  mouseY = 0,
  gyro = [0, 0],
  zero = null,
  toastUntil = 0,
  gyReady = false;
const levelNow = () => Math.min(100, 1 + Math.floor(cfg.xp / 500)),
  el = (tag, parent, text, fn) => {
    let n = document.createElement(tag);
    parent.append(n);
    if (text != null) n.textContent = text;
    if (fn) n.onclick = fn;
    return n;
  };
function notice(v, n = 3200) {
  txt("hint", v);
  toastUntil = performance.now() + n;
}
function hub() {
  $("hub").replaceChildren();
  for (let [id, a, b] of [
    ["pad", "Kontrol", "Controls"],
    ["career", "Kariyer", "Career"],
    ["studio", "Stüdyo", "Studio"],
    ["online", "Çevrimiçi", "Online"],
  ])
    el("button", $("hub"), L(a, b), () => panel(id));
}
function panel(id) {
  editing = id;
  listen = -1;
  let root = $("grid");
  root.replaceChildren();
  txt(
    "panelName",
    L("ŞAHİN  /  ", "FALCON  /  ") +
      {
        pad: L("KONTROL", "CONTROLS"),
        career: L("KARİYER", "CAREER"),
        studio: L("STÜDYO", "STUDIO"),
        online: L("ÇEVRİMİÇİ", "ONLINE"),
        layout: L("DÜZEN", "LAYOUT"),
      }[id],
  );
  if (!$("panel").open) $("panel").showModal();
  let button = (t, f) => el("button", root, t, f),
    line = (t) => {
      let p = el("p", root, t);
      p.className = "wide";
      return p;
    };
  function opt(k, t, v) {
    let l = el("label", root, t),
      s = el(typeof v === "string" ? "select" : "input", l);
    s.id = "ctrl-" + k;
    let o;
    if (typeof v === "string") {
      v.split("|").forEach((a) => s.add(new Option(a)));
      s.selectedIndex = cfg[k];
    } else if (v === null) {
      s.type = "text";
      s.value = cfg[k];
      s.maxLength = k === "server" ? 150 : 24;
    } else {
      s.type = "range";
      [s.min, s.max] = v;
      s.value = cfg[k];
      o = el("output", l, cfg[k]);
    }
    s.oninput = () => {
      cfg[k] =
        s.tagName === "SELECT"
          ? s.selectedIndex
          : v === null
            ? s.value
            : +s.value;
      if (o) o.value = s.value;
      save();
      if (k === "skin") paint();
    };
    return s;
  }
  let yn = L("Kapalı|Açık", "Off|On");
  if (id === "pad") {
    opt(
      "preset",
      L("Uçuş profili", "Flight profile"),
      L(
        "Başlangıç|Standart|Sport|Jiroskop|Sinematik",
        "Beginner|Standard|Sport|Gyroscope|Cinema",
      ),
    );
    opt(
      "hand",
      L("Yerleşim", "Layout"),
      L("Normal|Solak|Tek el", "Normal|Left-handed|One hand"),
    );
    button(L("Çubukları taşı ve test et", "Place & test sticks"), () =>
      panel("layout"),
    );
    for (let [k, t, b, min, max] of [
      ["sx", "Yatay", "Horizontal", 25, 180],
      ["sy", "Dikey", "Vertical", 25, 180],
      ["turn", "Dönüş", "Turn", 25, 180],
      ["dead", "Ölü bölge", "Dead zone", 0, 35],
      ["shake", "Sarsıntı", "Shake", 0, 100],
      ["blur", "Hareket bulanıklığı", "Motion blur", 0, 100],
      ["fov", "Görüş açısı", "FOV", 52, 105],
      ["size", "Boyut", "Size", 18, 34],
      ["opacity", "Opaklık", "Opacity", 10, 100],
    ])
      opt(k, L(t, b), [min, max]);
    for (let [k, a, b] of [
      ["dynamic", "Dinamik çubuk", "Floating sticks"],
      ["invert", "Dikey ekseni ters çevir", "Invert Y"],
      ["level", "Otomatik dengeleme", "Auto-level"],
      ["haptic", "Titreşim", "Vibration"],
    ])
      opt(k, L(a, b), yn);
    line(
      L(
        "Tuşa dokun, sonra yeni tuşa bas. Tek elde sağ çubuk ileri ve dönüş, ▲ ▼ irtifa.",
        "Tap a binding then press a key. One hand uses the right stick to move and turn, ▲ ▼ for altitude.",
      ),
    );
    cfg.bind.forEach((k, i) =>
      button(
        L(
          [
            "Yüksel",
            "Alçal",
            "Sol",
            "Sağ",
            "İleri",
            "Geri",
            "Sola kay",
            "Sağa kay",
          ][i],
          [
            "Up",
            "Down",
            "Left",
            "Right",
            "Forward",
            "Back",
            "Strafe L",
            "Strafe R",
          ][i],
        ) +
          " · " +
          k,
        (ev) => {
          listen = i;
          ev.target.textContent = "…";
        },
      ),
    );
    button(L("Varsayılana dön", "Reset controls"), () => {
      Object.assign(cfg, structuredClone(defaults));
      save();
      panel(id);
    });
  } else if (id === "layout") {
    line(
      L(
        "Sürükleyip bırak. Yerleşim kaydedilir ve dinamik mod kapanır.",
        "Drag to position. Saves layout and turns off floating mode.",
      ),
    );
    let c = el("canvas", root);
    c.className = "wide";
    c.width = 800;
    c.height = 380;
    let g = c.getContext("2d"),
      sel = -1,
      test = false;
    function draw() {
      g.clearRect(0, 0, 800, 380);
      cfg.loc.forEach(([x, y], i) => {
        g.strokeStyle = "#c6f29a";
        g.lineWidth = 3;
        g.beginPath();
        g.arc(x * 8, y * 3.8, cfg.size * 1.9, 0, 7);
        g.stroke();
        g.fillStyle = "#fff";
        g.font = "20px Arial";
        g.fillText(i ? "R" : "L", x * 8 - 7, y * 3.8 + 6);
      });
    }
    draw();
    c.onpointerdown = (e) => {
      c.setPointerCapture(e.pointerId);
      sel = e.offsetX < c.clientWidth / 2 ? 0 : 1;
      c.onpointermove(e);
    };
    c.onpointermove = (e) => {
      if (sel < 0) return;
      let x = (e.offsetX / c.clientWidth) * 100,
        y = (e.offsetY / c.clientHeight) * 100;
      if (!test) {
        cfg.loc[sel] = [
          clamp(x, sel ? 56 : 9, sel ? 91 : 44),
          clamp(y, 25, 81),
        ];
        cfg.dynamic = 0;
        save();
      }
      draw();
      if (test) {
        let a = cfg.loc[sel];
        g.fillText(
          [curve((x - a[0]) / 7), curve((y - a[1]) / 13)]
            .map((t) => t.toFixed(2))
            .join(" / "),
          340,
          80,
        );
        g.beginPath();
        g.arc(x * 8, y * 3.8, 16, 0, 7);
        g.fill();
      }
    };
    c.onlostpointercapture = () => {
      sel = -1;
      draw();
    };
    button(L("Test / düzenle", "Test / edit"), (e) => {
      test = !test;
      e.target.classList.toggle("active", test);
    });
    button("←", () => panel("pad"));
  } else if (id === "career") career(root, opt, line, button, yn);
  else if (id === "studio") studio(root, opt, line, button, yn);
  else networkPanel(root, opt, line, button, yn);
  $("panel").scrollTop = 0;
}
$("close").onclick = () => $("panel").close();
$("panel").onclose = () => {
  listen = -1;
  ui();
};
addEventListener(
  "keydown",
  (e) => {
    if (listen < 0) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.code !== "Escape") {
      let j = cfg.bind.indexOf(e.code);
      if (j >= 0) cfg.bind[j] = cfg.bind[listen];
      cfg.bind[listen] = e.code;
      save();
    }
    panel("pad");
  },
  true,
);
function curve(x) {
  let z = cfg.dead * 0.01;
  return Math.sign(x) * clamp((Math.abs(x) - z) / (1 - z), 0, 1) ** 1.27;
}
function buzz(n) {
  if (cfg.haptic) navigator.vibrate?.(n);
}
function place(i, x, y) {
  let n = $(i ? "right" : "left");
  n.style.left = x + "%";
  n.style.top = y + "%";
}
function pads() {
  cfg.loc.forEach(([x, y], i) => place(i, x, y));
  let h = $("hud");
  h.style.pointerEvents = "auto";
  for (let id of ["left", "right"]) $(id).style.pointerEvents = "none";
  h.onpointerdown = (e) => {
    if (e.target.closest("button") || phase !== "flight" || replaying || paused)
      return;
    if (e.pointerType === "mouse") {
      h.setPointerCapture(e.pointerId);
      return;
    }
    if (
      e.clientX < 12 ||
      e.clientX > innerWidth - 12 ||
      e.clientY < innerHeight * 0.16
    )
      return;
    let i = cfg.hand === 2 ? 1 : +(e.clientX >= innerWidth / 2),
      s = sticks[i];
    if (s.id != null) return;
    let a = $(i ? "right" : "left"),
      r = a.clientWidth * 0.5;
    if (cfg.dynamic)
      place(
        i,
        (clamp(e.clientX, r, innerWidth - r) * 100) / innerWidth,
        (clamp(e.clientY, r, innerHeight - r) * 100) / innerHeight,
      );
    else {
      let b = a.getBoundingClientRect();
      if (Math.hypot(e.clientX - b.x - r, e.clientY - b.y - r) > r * 1.65)
        return;
    }
    s.id = e.pointerId;
    h.setPointerCapture(e.pointerId);
    a.classList.add("pressed");
    a.onpointermove(e);
    buzz(9);
  };
  h.onpointermove = (e) => {
    if (e.pointerType === "mouse" && e.buttons) {
      mouseX += e.movementX;
      mouseY += e.movementY;
      return;
    }
    sticks.forEach((s, i) => {
      if (e.pointerId === s.id) $(i ? "right" : "left").onpointermove(e);
    });
  };
  h.onlostpointercapture = (e) =>
    sticks.forEach((s, i) => {
      if (s.id === e.pointerId) {
        let a = $(i ? "right" : "left");
        a.onlostpointercapture(e);
        a.classList.remove("pressed");
        place(i, ...cfg.loc[i]);
      }
    });
  if (cfg.hand === 2) {
    for (let i of [0, 1]) {
      let b = el("button", h, i ? "▼" : "▲");
      b.style.cssText = "right:4%;top:" + (26 + i * 15) + "%;padding:12px 20px";
      b.onpointerdown = (e) => {
        b.setPointerCapture(e.pointerId);
        keys[cfg.bind[i]] = true;
      };
      b.onlostpointercapture = () => (keys[cfg.bind[i]] = false);
    }
  }
  if (cfg.preset === 3) initGyro();
}
async function initGyro() {
  try {
    if (
      window.DeviceOrientationEvent?.requestPermission &&
      (await DeviceOrientationEvent.requestPermission()) !== "granted"
    )
      throw Error();
    addEventListener("deviceorientation", (e) => {
      if (e.beta == null || e.gamma == null) return;
      gyReady = true;
      zero ??= [e.beta, e.gamma];
      let a =
          ((screen.orientation?.angle ?? window.orientation ?? 0) * Math.PI) /
          180,
        x = e.gamma - zero[1],
        y = e.beta - zero[0];
      gyro = [
        (x * Math.cos(a) + y * Math.sin(a)) / 24,
        (y * Math.cos(a) - x * Math.sin(a)) / 24,
      ];
    });
    setTimeout(() => {
      if (!gyReady)
        notice(
          L("Sensör bulunamadı. Çubuklar etkin.", "No sensor. Use sticks."),
        );
    }, 2700);
  } catch {
    notice(L("Sensör izni yok.", "Sensor unavailable."));
  }
}
function steering(dt) {
  let pad = navigator.getGamepads?.()[0],
    axes = pad?.axes || [],
    k = (i) => +!!keys[cfg.bind[i]],
    l = sticks[+(cfg.hand === 1)],
    r = sticks[+(cfg.hand !== 1)],
    g = cfg.preset === 3 ? gyro : [0, 0];
  let a = curve(
      l.x + (axes[0] || 0) + k(3) - k(2) + (cfg.hand === 2 ? r.x : 0),
    ),
    up = curve(-l.y - (axes[1] || 0) + k(0) - k(1)) * (cfg.invert ? -1 : 1),
    b = curve((cfg.hand === 2 ? 0 : r.x) + (axes[2] || 0) + k(7) - k(6) + g[0]),
    f = curve(-r.y - (axes[3] || 0) + k(4) - k(5) - g[1]);
  let [power, accel, rate, lean] = [
    [0.64, 6, 1.24, 0.21],
    [1, 4, 1.62, 0.34],
    [1.4, 5, 2.18, 0.49],
    [0.8, 4, 1.38, 0.3],
    [0.58, 2, 1, 0.15],
  ][cfg.preset];
  yaw -= ((a * dt * rate + mouseX * 0.004) * cfg.turn) / 100;
  pitch = clamp(pitch - mouseY * 0.003, -1.2, 0.8);
  mouseX = mouseY = 0;
  let windJitter = (Math.sin(clock * 1.3) * 0.015 * cfg.shake) / 100;
  bank += (-a * lean - b * lean * 0.7 + windJitter - bank) * dt * accel;
  if (cfg.level || f || up)
    pitch += (-0.135 - f * lean * 0.45 + up * 0.1 - pitch) * dt * accel;
  goal
    .set((b * 13 * cfg.sx) / 100, (up * 10 * cfg.sy) / 100, -f * 22)
    .multiplyScalar(power)
    .applyAxisAngle(T.Object3D.DEFAULT_UP, yaw);
  vel.lerp(goal, 1 - Math.exp(-dt * accel));
  P.addScaledVector(vel, dt);
  P.clamp(new V(-122, 0.19, -145), new V(122, 74, 140));
  cam.rotation.set(
    pitch + 0.00003 * cfg.shake * Math.cos(clock * 62),
    yaw,
    bank + 0.00004 * cfg.shake * Math.sin(clock * 77),
    "YXZ",
  );
  cam.fov = cfg.fov + (innerHeight > innerWidth ? 14 : 0) + vel.length() * 0.19;
  cam.updateProjectionMatrix();
}
function career(root, opt, line, button, yn) {
  button(L("Bölgeyi onar", "Restore sector"), () => {
    cfg.destroyed[cfg.map] = [];
    cfg.scars[cfg.map] = [];
    save();
    line(L("Seçili bölge onarıldı", "Selected sector restored"));
  });
  opt("nick", L("Çağrı adı", "Callsign"), null);
  line(
    "LV " +
      levelNow() +
      " / 100  •  " +
      cfg.xp +
      " XP  •  " +
      Math.floor(cfg.seconds / 60) +
      " min  •  " +
      (cfg.dist / 1000).toFixed(2) +
      " km",
  );
  let today = period(1),
    week = period(7);
  for (let [key, limit, name] of [
    [today, 500, L("Günlük uçuş", "Daily flight")],
    [week, 5000, L("Haftalık uçuş", "Weekly flight")],
  ])
    line(
      name +
        "  " +
        Math.min(limit, Math.floor(cfg.challenges[key] || 0)) +
        " / " +
        limit +
        " m   " +
        (cfg.challenges[key] >= limit ? "✓ +100 XP" : ""),
    );
  line(
    L("Koleksiyon  •  ", "Collection  •  ") +
      cfg.visited.length +
      "/6   " +
      cfg.visited.map((i) => "0" + (i + 1)).join("   "),
  );
  line(
    [
      [cfg.dist > 100, L("Pilot", "Pilot")],
      [cfg.visited.length === 6, L("Gezgin", "Explorer")],
      [cfg.wins > 0, L("Başarı", "Finisher")],
      [cfg.best, L("Yarışçı", "Racer")],
      [cfg.photos, L("Muhabir", "Reporter")],
    ]
      .map(([ok, n]) => (ok ? "◆ " : "◇ ") + n)
      .join("   "),
  );
  opt(
    "skin",
    L("Kaplama", "Finish"),
    L("Zeytin|Kum|Grafit", "Olive|Sand|Graphite") +
      (levelNow() > 1 ? L("|Bakır", "|Copper") : ""),
  );
  opt(
    "uniform",
    L("Üniforma", "Uniform"),
    L("Standart|Kış|Çöl", "Standard|Winter|Desert"),
  );
  opt(
    "avatar",
    L("Karakter", "Character"),
    levelNow() > 1 ? "Atlas|Rüzgâr" : "Atlas",
  );
  line(
    L(
      "2. seviyede Rüzgâr ve bakır kaplama açılır.",
      "Rüzgâr and copper unlock at level 2.",
    ),
  );
  button(L("Cihazı test et", "Benchmark"), () => {
    let p = line("…"),
      start = performance.now(),
      n = 0;
    function tick() {
      n++;
      let d = performance.now() - start;
      if (d < 1800) return requestAnimationFrame(tick);
      let f = (n * 1000) / d;
      cfg.quality = f > 53 ? 2 : f > 32 ? 1 : 0;
      cfg.fps = +(f > 45);
      save();
      p.textContent =
        Math.round(f) + " FPS · " + L("Öneri uygulandı", "Profile applied");
    }
    tick();
  });
}
function period(n) {
  return n + "-" + Math.floor(Date.now() / 86400000 / n);
}
function stats(dt) {
  let d = vel.length() * dt;
  cfg.dist += d;
  cfg.seconds += dt;
  for (let n of [1, 7]) {
    let k = period(n),
      v = cfg.challenges[k] || 0,
      limit = n === 1 ? 500 : 5000;
    cfg.challenges[k] = v + d;
    if (v < limit && v + d >= limit) {
      cfg.xp += 100;
      notice("+100 XP");
    }
  }
  if (Math.floor(elapsed) !== Math.floor(elapsed - dt)) save();
}
function paint() {
  let color = new T.Color([olive, 0xbba377, 0x3b4046, 0xb76537][cfg.skin]);
  drone.traverse((o) => {
    if (!o.isMesh) return;
    let a = o.geometry.attributes.color;
    if (!a) return;
    o.userData.paint ??= Array.from({ length: a.count }, (_, i) => i).filter(
      (i) => Math.abs(a.getX(i) - new T.Color(olive).r) < 0.001,
    );
    o.userData.paint.forEach((i) => a.setXYZ(i, color.r, color.g, color.b));
    a.needsUpdate = true;
  });
}
let points = [],
  rings = [],
  progress = 0,
  result = "",
  ghost,
  route = [],
  clip = [],
  played = 0,
  run = 0,
  freeCam = false,
  third = false,
  preview = null,
  customShot = false;
const hasRoute = () => [2, 3, 4, 5, 7, 8].includes(cfg.mode);
function course() {
  if (!hasRoute()) return;
  let list =
    cfg.mode === 5
      ? cfg.route.length > 1
        ? cfg.route
        : [
            [0, 5, 85],
            [2, 7, 51],
            [-3, 6, 13],
            [0, 5, -24],
            [3, 6, -61],
            [0, 6, -98],
          ]
      : cfg.mode === 8
        ? [
            [0, 5, 72],
            [cfg.choice ? -4 : 4, 4, 22],
            [0, 6, 100],
          ]
        : [
            [0, 5, 69],
            [4, 5, 12],
            [-2, 6, -68],
          ];
  points = list.map((p) => new V(...p));
  points.forEach((v, i) => {
    let g = group(scene);
    g.position.copy(v);
    let m = new T.Mesh(
      new T.TorusGeometry(3, 0.135, 8, 48),
      new T.MeshBasicMaterial({ color: 0xfadc7b }),
    );
    g.add(m);
    rings.push(g);
    if (cfg.mode === 3 || cfg.mode === 8) {
      let s = soldier(scene, cfg.nation);
      s.root.position.set(v.x, 0, v.z);
      s.pose(0, 0.78);
    }
  });
  if (cfg.mode === 5 && cfg.ghost?.length) {
    ghost = drone.clone();
    ghost.scale.setScalar(3);
    scene.add(ghost);
    ghost.traverse((o) => {
      if (o.isMesh)
        o.material = new T.MeshBasicMaterial({
          color: 0x73efe2,
          transparent: true,
          opacity: 0.46,
        });
    });
  }
}
function say(text) {
  notice(text, 4300);
  if (!muted && window.speechSynthesis) {
    let s = new SpeechSynthesisUtterance(text);
    s.lang = L("tr-TR", "en-US");
    speechSynthesis.cancel();
    speechSynthesis.speak(s);
  }
}
function briefing() {
  if (cfg.mode === 8)
    say(
      [
        L(
          "Merkezden Atlas’a. Kayıp ekibin son sinyalini bul.",
          "Atlas, locate the last signal.",
        ),
        cfg.choice
          ? L("Batı ekibi seni bekliyor.", "The west team awaits.")
          : L("Doğu ekibi seni bekliyor.", "The east team awaits."),
        L("Ekibi bulduk. Başlangıç noktasına dön.", "Found them. Return home."),
      ][progress],
    );
  else if (hasRoute()) notice(desc()[cfg.mode]);
}
function raceKey() {
  return cfg.map + "-" + JSON.stringify(cfg.route);
}
function checkpoint(dt, photo = false) {
  if (!hasRoute() || done || !points[progress]) return;
  if (cfg.mode === 5) {
    run += dt;
    if (!route.length || run - route.at(-1)[0] > 0.09)
      route.push([run, ...P.toArray()]);
    if (ghost) {
      let a = cfg.ghost.find((p) => p[0] >= run) || cfg.ghost.at(-1);
      ghost.visible = cfg.track === raceKey() && run < cfg.best;
      ghost.position.set(...a.slice(1));
    }
  }
  rings.forEach((r, i) => {
    r.visible = i >= progress;
    r.children[0].material.color.set(i === progress ? 0xffbb45 : 0x63838a);
  });
  if (
    P.distanceTo(points[progress]) > (cfg.mode === 7 ? 12 : 3.3) ||
    (cfg.mode === 7 && !photo)
  )
    return;
  rings[progress++].visible = false;
  buzz(30);
  score += 50;
  cfg.xp += 50;
  save();
  if (progress < points.length) {
    if (cfg.mode === 8) briefing();
    else notice(progress + " / " + points.length + "   +50 XP", 1100);
    return;
  }
  if (cfg.mode === 5) {
    result = run.toFixed(2) + " s";
    if (cfg.track !== raceKey() || !cfg.best || run < cfg.best) {
      cfg.best = run;
      cfg.ghost = route.slice(-4500);
      cfg.track = raceKey();
    }
    if (!cfg.route.length) send({ win: run });
  } else
    result =
      cfg.mode === 8
        ? cfg.choice
          ? L("Batı ekibi kurtarıldı", "West crew rescued")
          : L("Doğu ekibi kurtarıldı", "East crew rescued")
        : L("Tamamlandı", "Completed");
  cfg.wins++;
  save();
  finish();
}
function studio(root, opt, line, button, yn) {
  opt("portrait", L("Kayıt", "Video"), "16:9|9:16");
  opt(
    "director",
    L("Tekrar açısı", "Replay camera"),
    L("FPV|Takip|Yörünge", "FPV|Chase|Orbit"),
  );
  opt("choice", L("Hikâye rotası", "Story path"), L("Doğu|Batı", "East|West"));
  line(
    L(
      "Parkur editörü • Haritaya dokunarak 2–12 kapı yerleştir. Yükseklik 8 m. Yarışta uygulanır.",
      "Course editor • Tap to add 2–12 gates at 8 m. Used in race.",
    ),
  );
  let c = el("canvas", root);
  c.className = "wide";
  c.width = 640;
  c.height = 340;
  let g = c.getContext("2d");
  function draw() {
    g.clearRect(0, 0, 640, 340);
    g.strokeStyle = "#52706b";
    for (let i = 0; i < 640; i += 32) g.strokeRect(i, 0, 32, 340);
    g.fillStyle = "#f3dd9f";
    g.font = "17px monospace";
    g.beginPath();
    g.moveTo(320, 311);
    g.fillText("▲", 313, 320);
    cfg.route.forEach(([x, y, z], i) => {
      let a = 320 + x * 2.8,
        b = 170 + z * 1.28;
      g.lineTo(a, b);
      g.fillText(i + 1, a, b);
    });
    g.strokeStyle = "#bfec91";
    g.stroke();
  }
  c.onpointerdown = (e) => {
    if (cfg.route.length >= 12) return;
    cfg.route.push([
      Math.round((e.offsetX / c.clientWidth - 0.5) * 218),
      8,
      Math.round((e.offsetY / c.clientHeight - 0.5) * 248),
    ]);
    draw();
    save();
  };
  draw();
  button(L("Geri al", "Undo"), () => {
    cfg.route.pop();
    draw();
    save();
  });
  button(L("Sıfırla", "Reset"), () => {
    cfg.route = [];
    draw();
    save();
  });
  line(L("Kara kutu • Son uçuşlar", "Black box • Recent flights"));
  for (let a of cfg.box)
    button(names()[a.mode] + " / 0" + (a.map + 1) + " · " + a.s + " s", () => {
      if (!a.path.length) return;
      cfg.map = a.map;
      cfg.mode = a.mode;
      preview = a.path;
      $("panel").close();
      $("go").click();
    });
  line(L("Fotoğraf galerisi • İndirmek için seç", "Gallery • Tap to download"));
  for (let url of cfg.gallery) {
    let a = el("a", root);
    a.download = "Sahin.jpg";
    a.href = url;
    el("img", a).src = url;
  }
}
function archive() {
  if (record.length < 3 || preview) return;
  cfg.box.unshift({
    s: Math.round(elapsed),
    map: cfg.map,
    mode: cfg.mode,
    path: record
      .filter((_, i) => i % 3 === 0)
      .map(([t, p, q]) =>
        [t, ...p.toArray(), ...q.toArray()].map((x) => +x.toFixed(4)),
      ),
  });
  cfg.box.length = Math.min(cfg.box.length, 4);
  save();
}
function replayCamera() {
  if (!replaying || !cfg.director) return;
  let p = P.clone();
  drone.position.copy(p);
  drone.quaternion.copy(cam.quaternion);
  drone.rotateY(Math.PI);
  drone.visible = true;
  P.add(
    cfg.director === 1
      ? new V(0, 0.75, 2.2).applyQuaternion(cam.quaternion)
      : new V(2 * Math.cos(rtime), 0.9, 2 * Math.sin(rtime)),
  );
  cam.lookAt(p);
}
const cap = document.createElement("canvas"),
  cg = cap.getContext("2d");
function capture() {
  let c = $("view"),
    ar = cfg.portrait ? 9 / 16 : 16 / 9,
    w = Math.min(c.width, c.height * ar),
    h = w / ar;
  cg.drawImage(
    c,
    (c.width - w) / 2,
    (c.height - h) / 2,
    w,
    h,
    0,
    0,
    cap.width,
    cap.height,
  );
}
function capSize() {
  cap.width = cfg.portrait ? 720 : 1280;
  cap.height = cfg.portrait ? 1280 : 720;
}
$("snap").onclick = () => {
  if (rec?.state === "recording") return;
  capSize();
  ren.render(post, ortho);
  capture();
  cfg.gallery.unshift(cap.toDataURL("image/jpeg", 0.78));
  cfg.gallery.length = Math.min(6, cfg.gallery.length);
  cfg.photos++;
  save();
  checkpoint(0, true);
  if (!done) pause();
  notice(L("Galeriye eklendi", "Saved to gallery"));
};
let socket,
  peerModels = new Map(),
  board = [],
  netTick = 0;
function networkPanel(root, opt, line, button, yn) {
  line(
    L(
      "İsteğe bağlı oda sunucusu. Adres boşsa yerel oyun. Aynı oda, harita ve modu seçin.",
      "Optional room server. Leave blank for local play. Match room, map and mode.",
    ),
  );
  opt("server", L("WSS adresi", "WSS URL"), null);
  opt("room", L("Oda kodu", "Room"), null);
  opt("observer", L("Seyirci", "Spectator"), yn);
  button(L("Bağlan ve sıralamayı getir", "Connect & rankings"), () =>
    connect(line),
  );
  line(L("Canlı hava • Open-Meteo", "Live weather • Open-Meteo"));
  opt(
    "city",
    L("Şehir", "City"),
    "Anamur|İstanbul|Ankara|Erzurum|İzmir|Antalya",
  );
  button(L("Havayı uygula", "Apply weather"), async () => {
    let p = line("…");
    try {
      let [lat, lon] = [
          [36.08, 32.84],
          [41, 29],
          [39.93, 32.85],
          [39.9, 41.27],
          [38.42, 27.14],
          [36.89, 30.7],
        ][cfg.city],
        r = await fetch(
          "https://api.open-meteo.com/v1/forecast?latitude=" +
            lat +
            "&longitude=" +
            lon +
            "&current=weather_code,is_day,temperature_2m",
          { signal: AbortSignal.timeout(9000) },
        ),
        d = (await r.json()).current,
        k = d.weather_code;
      cfg.weather =
        k === 45 || k === 48
          ? 3
          : (k >= 71 && k <= 77) || k === 85 || k === 86
            ? 2
            : k > 50
              ? 1
              : 0;
      cfg.day = d.is_day ? 1 : 3;
      save();
      p.textContent = d.temperature_2m + " °C · Open-Meteo";
    } catch {
      p.textContent = L("Hava alınamadı", "Unavailable");
    }
  });
}
function send(a) {
  if (socket?.readyState === 1) socket.send(JSON.stringify(a));
}
function connect(line) {
  if (!cfg.server) return;
  let status = line ? line("…") : null,
    show = (t) => (status ? (status.textContent = t) : notice(t));
  try {
    let u = new URL(cfg.server);
    if (
      u.protocol !== "wss:" &&
      !(u.protocol === "ws:" && ["localhost", "127.0.0.1"].includes(u.hostname))
    )
      throw Error();
    socket?.close();
    let s = (socket = new WebSocket(u));
    s.onopen = () =>
      send({
        join: cfg.room || "01",
        map: cfg.map,
        mode: cfg.mode,
        name: cfg.nick,
        observer: !!cfg.observer,
      });
    s.onclose = () => {
      if (socket === s) {
        show(L("Oda kapalı", "Room offline"));
        for (let m of peerModels.values()) scene.remove(m);
        peerModels.clear();
      }
    };
    s.onmessage = (e) => {
      try {
        let d = JSON.parse(e.data);
        if (d.list) {
          board = d.list;
          show(
            L("Bağlandı • En iyi süreler ", "Connected • Best times ") +
              board.map((a) => a.name + " " + a.time + "s").join(" / "),
          );
        }
        if (d.left) {
          let m = peerModels.get(d.left);
          if (m) scene.remove(m);
          peerModels.delete(d.left);
        }
        if (
          d.pos &&
          started &&
          d.pos.length === 7 &&
          d.pos.every(Number.isFinite)
        ) {
          let m = peerModels.get(d.id);
          if (!m && peerModels.size < 12) {
            m = drone.clone();
            m.scale.setScalar(2);
            scene.add(m);
            peerModels.set(d.id, m);
          }
          if (m) {
            m.visible = true;
            m.position.fromArray(d.pos);
            m.quaternion.fromArray(d.pos, 3);
            m.rotateY(Math.PI);
          }
        }
      } catch {}
    };
  } catch {
    show(L("Geçersiz sunucu", "Invalid server"));
  }
}
function online(dt) {
  if (socket?.readyState !== 1 || phase !== "flight" || replaying) return;
  if (cfg.observer) {
    let m = peerModels.values().next().value;
    if (m) {
      P.copy(m.position).add(new V(0, 2, -4).applyQuaternion(m.quaternion));
      cam.lookAt(m.position);
    }
    return;
  }
  netTick += dt;
  if (netTick > 0.095) {
    netTick = 0;
    send({ pos: [...P.toArray(), ...cam.quaternion.toArray()] });
  }
}
let marks = [],
  embers = [],
  birds = [],
  lamps = [],
  clouds = [],
  plane,
  fallen = [],
  fireMat,
  signal = 0,
  windLine = [],
  lastFrame = 0;
function scar(x, z, r, store = true) {
  let o = group(scene, x, 0.078, z);
  let terrain = new T.RingGeometry(0.06, r, 32, 6),
    p = terrain.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let l = Math.hypot(p.getX(i), p.getY(i)) / r;
    p.setZ(i, 0.015 + Math.sin(l * l * 3.14) * l * l * (0.2 + rnd() * 0.28));
  }
  let m = new T.Mesh(
    terrain,
    new T.MeshStandardMaterial({
      color: cfg.map === 2 ? 0x706c62 : 0x35291f,
      roughness: 1,
      side: T.DoubleSide,
    }),
  );
  m.rotation.x = -half;
  o.add(m);
  for (let i = 0; i < 15; i++) {
    let a = i * 2.4,
      l = r * (0.76 + rnd() * 0.52);
    piece(
      o,
      l * Math.sin(a),
      0.1,
      l * Math.cos(a),
      0.18 + rnd() * 0.28,
      rnd() * 0.38,
      0.24,
      0x574834,
      cube,
      a,
      l,
      a,
    );
  }
  marks.push(o);
  if (marks.length > 12) scene.remove(marks.shift());
  if (store) {
    let a = (cfg.scars[cfg.map] ??= []);
    a.push([x, z, r]);
    if (a.length > 12) a.shift();
    save();
  }
}
function burn(e) {
  let o = group(scene, e.v.position.x, 0.1, e.v.position.z),
    shell = e.v.clone();
  shell.position.set(0, -0.4, 0);
  shell.rotation.z = 0.2;
  shell.traverse((a) => {
    if (a.isMesh)
      a.material = new T.MeshStandardMaterial({
        color: 0x2d2925,
        metalness: 0.5,
        roughness: 0.78,
      });
  });
  o.add(shell);
  let f = piece(o, 0, 1.7, 0, 2, 2, 2, 0xff7711, cone);
  f.material.emissive.set(0xff4c08);
  for (let i = 0; i < 5; i++)
    piece(
      o,
      rnd() * 7 - 3,
      0.24,
      rnd() * 7 - 3,
      0.85,
      0.42,
      0.76,
      black,
      cube,
      rnd(),
      rnd(),
      rnd(),
    );
  let smoke = [];
  for (let j = 0; j < 6; j++) {
    let m = mist[j].clone();
    m.material = m.material.clone();
    o.add(m);
    smoke.push(m);
  }
  embers.push({ o, f, smoke });
  e.wreck = o;
}
function impact(e) {
  buzz([35, 25, 75]);
  archive();
  if (P.y < 3) scar(P.x, P.z, e?.kind === "vehicle" ? 2.3 : 1.45);
  if (audio && !muted) {
    let x = audio.createOscillator(),
      g = audio.createGain();
    x.frequency.value = 2460;
    g.gain.value = 0.024;
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 1.4);
    x.connect(g).connect(audio.destination);
    x.start();
    x.stop(audio.currentTime + 1.5);
  }
  if (!e) return false;
  if (e.kind === "npc") {
    e.hurt = clock;
    eDown(e);
    if (!e.crawl) {
      let leg = e.v.children[2];
      leg.visible = false;
      let part = leg.clone();
      part.visible = true;
      part.position.copy(P);
      part.position.x += 1.06;
      part.position.y = 0.16;
      part.rotation.x = half;
      scene.add(part);
    }
    return true;
  }
  if (e.kind === "vehicle") {
    e.hp ??= e.i % 2 ? 1 : e.i === 0 ? 2 : 3;
    if (--e.hp > 0) {
      e.stopped = true;
      e.v.rotation.z = 0.055;
      piece(e.v, 0, 2.23, 0, 1.7, 0.44, 1.5, 0x201d19, ball);
      notice(L("Araç hasarlı", "Vehicle damaged"));
      return true;
    }
    burn(e);
    e.stopped = true;
  }
  if (cfg.mode === 1) {
    let f = (cfg.destroyed[cfg.map] ??= []);
    if (!f.includes(entities.indexOf(e))) f.push(entities.indexOf(e));
    save();
  }
  return false;
}
function eDown(e) {
  e.crawl = rnd() > 0.45;
  e.v.rotation.x = 0.2;
  e.rollSpeed = 1.74;
  e.v.position.y = 0.11;
  e.v.position.z += 0.3;
}
function details() {
  for (let a of cfg.scars[cfg.map] || []) scar(...a, false);
  for (let i = 0; i < 10; i++) {
    let b = group(scene);
    for (let s of [-1, 1])
      piece(b, s * 0.3, 0, 0, 0.64, 0.05, 0.24, black, ball, 0, 0, s * 0.2);
    birds.push(b);
  }
  plane = group(scene);
  piece(plane, 0, 0, 0, 2, 2, 15, 0x62696c, ball);
  piece(plane, 0, 0, 0, 17, 0.52, 3.55, 0x4c5556, ball);
  piece(plane, 0, 1, -5, 1, 3, 2, dark);
  for (let i = 0; i < 9; i++) {
    let m = piece(scene, -8, 7.65, 138 - i * 32, 0.57, 0.19, 0.45, 0xffcf7d);
    lamps.push(m);
  }
  for (let i = 0; i < 5; i++) {
    let v = group(scene, -32 + i * 16, 0, -107);
    piece(v, 0, 2, 0, 0.52, 4, 0.5, metal);
    for (let j = 0; j < 3; j++)
      piece(v, 0, 3 + j, 0, 3 - j * 0.6, 3.8, 3 - j * 0.6, olive, cone);
    fallen.push(v);
  }
  for (let i = 0; i < 8; i++) {
    let o = piece(
      scene,
      i % 2 ? -3 : 3,
      0.055,
      79 - 14 * i,
      0.55,
      0.015,
      12,
      0x484039,
    );
    o.material.transparent = true;
    o.material.opacity = 0.28;
  }
  for (let s of [-1, 1]) {
    let o = piece(scene, s * 1.57 + 1.8, 0.064, 85, 0.54, 0.01, 27, 0x242522);
    o.material.transparent = true;
    o.material.opacity = 0.31;
  }
  for (let i = 0; i < 3; i++) {
    let v = vehicle(true, 1 - cfg.nation);
    v.scale.setScalar(0.86);
    clouds.push(v);
  }
}
function environment(dt, t) {
  for (let [i, m] of birds.entries()) {
    m.position.set(
      62 * Math.sin(t * 0.14 + i * 0.08),
      33 + Math.sin(i * 3 + t),
      43 * Math.cos(0.1 * t) + i * 2,
    );
    m.rotation.y = t * 0.1 + half;
    m.children.forEach(
      (a, j) => (a.rotation.z = (j ? 1 : -1) * 0.6 * Math.sin(t * 7 + i)),
    );
  }
  plane.position.set(40, 56, ((t * 23) % 540) - 270);
  clouds.forEach((o, i) =>
    o.position.set(-55, 0, ((t * 5 + 12 * i) % 150) - 102),
  );
  if (cfg.cycle) {
    let d = t / 105 + cfg.day,
      i = Math.floor(d) % 4,
      k = d % 1;
    sky.material.color.set(colors[i]).lerp(new T.Color(colors[(i + 1) % 4]), k);
    scene.fog.color.copy(sky.material.color);
    sun.intensity = 1.1 - 0.94 * Math.cos((d + 1) * half);
    sun.position.x = 100 * Math.cos(d * half);
    if (Math.floor(t / 55) !== Math.floor((t - dt) / 55)) {
      cfg.weather = (cfg.weather + 1) % 5;
      scene.fog.density = [0.004, 0.009, 0.01, 0.019, 0.014][cfg.weather];
      if (dust) dust.visible = ![0, 3].includes(cfg.weather);
    }
  }
  lamps.forEach((m, i) =>
    m.material.emissive.set(
      Math.floor(t / 19) % 3 !== 1 && Math.sin(i + t * 3) > -0.96
        ? 0xffbd56
        : 0x161614,
    ),
  );
  fallen.forEach((m, i) => {
    if (cfg.weather === 4)
      m.rotation.z = Math.min(1.54, m.rotation.z + dt * 0.12 * (i + 1));
  });
  embers.forEach(({ o, f, smoke }) => {
    f.scale.y = 2 + Math.sin(t * 19);
    smoke.forEach((a, j) => {
      let q = (t * 0.28 + j / 6) % 1;
      a.position.set(q * 3, 2 + q * 9, 0);
      a.scale.setScalar(2 + q * 6);
      a.material.opacity = 0.82 - q * 0.75;
    });
  });
  if (performance.now() > toastUntil) txt("hint", "");
  if (cfg.showfps && dt > 0) {
    lastFrame = lastFrame * 0.9 + 0.1 / dt;
    txt("fpsLabel", Math.round(lastFrame) + " FPS");
  }
}
function animatePerson(e, t) {
  let distance = P.distanceTo(e.v.position);
  if (e.hurt != null) {
    e.rollSpeed += 0.18;
    e.v.rotation.x += 0.016 * e.rollSpeed;
    if (e.v.rotation.x > 1.43) {
      e.rollSpeed *= -0.21;
      e.v.rotation.x = 1.43;
    }
    e.s.pose(e.crawl ? t * 5 : 2, 0.85);
    if (e.crawl && clock - e.hurt < 12)
      e.v.position.x += Math.sin(t * 4) * 0.003 + 0.003;
    return true;
  }
  if (phase === "flight" && distance < 6 && !tour) {
    e.s.pose(t * 4, 0.87, 1, true);
    if (!e.warned && e.kind === "npc") {
      e.warned = true;
      say(L("Gelme, gelme!", "Stay back!"));
    }
    return true;
  }
  let hurt = entities.find(
    (v) =>
      v.hurt != null && v !== e && v.v.position.distanceTo(e.v.position) < 19,
  );
  if (hurt && clock - hurt.hurt < 16) {
    e.v.position.lerp(hurt.v.position.clone().add(new V(1, 0, 0)), 0.019);
    e.s.pose(t * 4, 0.96);
    return true;
  }
  e.v.position.x = e.base.x;
  return false;
}

let cfg = {
  destroyed: {},
  ...structuredClone(defaults),
  skin: 0,
  uniform: 0,
  avatar: 0,
  seconds: 0,
  dist: 0,
  challenges: {},
  visited: [],
  nick: "Atlas",
  wins: 0,
  photos: 0,
  route: [],
  box: [],
  gallery: [],
  scars: {},
  portrait: 0,
  director: 1,
  choice: 0,
  observer: 0,
  city: 0,
  room: "01",
  server: "",
  cycle: 0,
  showfps: 0,
  economy: 0,
  mode: 1,
  map: 1,
  nation: 0,
  day: 1,
  weather: 0,
  quality: 2,
  fps: 1,
  mono: 0,
  sound: 1,
  size: 25,
  opacity: 58,
  en: 0,
  xp: 0,
  auto: 1,
};
try {
  Object.assign(cfg, JSON.parse(localStorage.sahin3 || "{}"));
} catch {}
const save = () => {
    try {
      localStorage.sahin3 = JSON.stringify({
        ...cfg,
        ...(started ? initialEnv : {}),
      });
    } catch {
      notice(L("Yerel depolama dolu", "Storage full"));
    }
  },
  L = (a, b) => (cfg.en ? b : a),
  txt = (k, v) => ($(k).textContent = v),
  clamp = T.MathUtils.clamp;
let options = false,
  started = false,
  initialEnv = {};
function ui() {
  hub();
  document.documentElement.lang = L("tr", "en");
  for (let [k, a, b] of [
    ["mission", "Görev", "Mission"],
    ["free", "Serbest", "Free"],
    ["settings", "Ayarlar", "Settings"],
    ["lang", "EN", "TR"],
    ["go", "Uçuşa başla  →", "Launch  →"],
    ["home", "Ana menü", "Main menu"],
    ["replay", "Ağır çekim", "Slow replay"],
    ["resume", "Devam et", "Resume"],
    ["download", "Kaydı indir", "Download clip"],
  ])
    txt(k, L(a, b));
  txt(
    "badge",
    L("SEVİYE ", "LEVEL ") + levelNow() + "   /   " + cfg.xp + " XP",
  );
  for (let k of ["mission", "free", "settings"])
    $(k).className =
      k === (options ? "settings" : cfg.mode ? "free" : "mission")
        ? "active"
        : "";
  $("fields").replaceChildren();
  function field(k, label, values) {
    let l = document.createElement("label");
    l.textContent = label;
    let s = document.createElement(
      typeof values === "string" ? "select" : "input",
    );
    s.id = k;
    if (s.tagName === "SELECT") {
      values.split("|").forEach((v) => s.add(new Option(v)));
      s.selectedIndex = cfg[k];
    } else {
      [s.min, s.max] = values;
      s.type = "range";
      s.value = cfg[k];
    }
    s.oninput = () => {
      cfg[k] = s.tagName === "SELECT" ? s.selectedIndex : +s.value;
      save();
      if (k === "mode") ui();
    };
    l.append(s);
    $("fields").append(l);
  }
  let yn = L("Kapalı|Açık", "Off|On");
  if (options) {
    field("cycle", L("Dinamik hava ve saat", "Weather & time cycle"), yn);
    field("showfps", "FPS HUD", yn);
    field("economy", L("Pil tasarrufu", "Power saver"), yn);
    field(
      "quality",
      L("Grafik", "Graphics"),
      L("Düşük|Orta|Yüksek|Ultra", "Low|Medium|High|Ultra"),
    );
    field("fps", "FPS", "30|60");
    field("auto", L("Oto çözünürlük", "Auto resolution"), yn);
    field("mono", L("Siyah beyaz", "Monochrome"), yn);
    field("size", L("Çubuk boyutu", "Stick size"), [18, 34]);
    field("opacity", L("Opaklık", "Opacity"), [10, 100]);
    field("sound", L("Ses", "Sound"), yn);
  } else {
    field("mode", L("Oyun modu", "Mode"), names().join("|"));
    field(
      "map",
      L("Bölge", "Sector"),
      L(
        "Çelik fabrikası|Yıkık şehir|Kar köyü|Orman|Çöl|Havaalanı",
        "Steel mill|Ruined city|Snow village|Forest|Desert|Airfield",
      ),
    );
    field("nation", L("Ülke / taraf", "Country / side"), "Arven  ◆|Karsia  ▲");
    field(
      "day",
      L("Saat", "Time"),
      L("Sabah|Öğle|Akşam|Gece", "Dawn|Noon|Dusk|Night"),
    );
    field(
      "preset",
      L("Kontrol", "Profile"),
      L(
        "Başlangıç|Standart|Sport|Jiroskop|Sinematik",
        "Beginner|Standard|Sport|Gyro|Cinema",
      ),
    );
    field(
      "weather",
      L("Hava", "Weather"),
      L("Açık|Yağmur|Kar|Sis|Kum fırtınası", "Clear|Rain|Snow|Fog|Sandstorm"),
    );
  }
  txt(
    "info",
    options
      ? L("Ayarlar cihazda saklanır.", "Settings are saved locally.")
      : cfg.mode
        ? L(
            "Sınırsız uçuş • ◉ serbest kamera • REC video kaydı",
            "Unlimited flights • ◉ free camera • REC recording",
          )
        : L(
            "180 saniyede üç işaretli aracı devre dışı bırak.",
            "Disable three marked vehicles in 180 seconds.",
          ),
  );
  if (!options) {
    txt("info", desc()[cfg.mode]);
    $("free").textContent =
      cfg.mode > 1 ? names()[cfg.mode] : L("Serbest", "Free");
    $("map").addEventListener("change", () => {
      $("model").animate(
        [
          { opacity: 0, transform: "translateY(14px)" },
          { opacity: 1, transform: "none" },
        ],
        540,
      );
      $("menu").style.backgroundImage =
        "linear-gradient(90deg,#101815f5,#15211eaa 48%,#101815ee),url(map" +
        cfg.map +
        ".jpg)";
    });
  }
  txt(
    "help",
    L(
      "Sol çubuk / WASD · Yüksel, alçal ve dön. Sağ çubuk / oklar · İleri, geri ve yana uç. ◉ ile serbest kamerayı aç. Esc ile duraklat.",
      "Left stick / WASD · Altitude and turn. Right stick / arrows · Move. ◉ toggles free camera. Esc pauses.",
    ),
  );
  save();
}
$("lang").onclick = () => {
  cfg.en ^= 1;
  ui();
};
$("settings").onclick = () => {
  options = !options;
  ui();
};
for (let k of ["free", "mission"])
  $(k).onclick = () => {
    cfg.mode = +(k === "free");
    options = false;
    ui();
  };
$("full").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    txt(
      "info",
      L(
        "Bu tarayıcıda tam ekran desteklenmiyor.",
        "Fullscreen unavailable in this browser.",
      ),
    );
  }
};
ui();
const ball = new T.SphereGeometry(0.5, 12, 8),
  black = 0x171b1d,
  olive = 0x586044,
  blue = 0x425668;
function group(parent, x = 0, y = 0, z = 0) {
  let o = new T.Group();
  parent.add(o);
  o.position.set(x, y, z);
  return o;
}
function piece(parent, x, y, z, w, h, d, c, g = cube, rx = 0, ry = 0, rz = 0) {
  let o = new T.Mesh(g, new T.MeshLambertMaterial({ color: c }));
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  o.rotation.set(rx, ry, rz);
  parent.add(o);
  return o;
}
const flatMat = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.79,
  metalness: 0.12,
});
flatMat.onBeforeCompile = (s) => {
  s.vertexShader =
    "varying vec3 loc;\n" +
    s.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\n loc=position;",
    );
  s.fragmentShader =
    "varying vec3 loc;\nfloat grain(vec3 p){return fract(sin(dot(floor(p),vec3(127.1,311.7,74.7)))*4375.5453);}\n" +
    s.fragmentShader.replace(
      "#include <color_fragment>",
      `#include <color_fragment>
float ga=grain(loc*17.)*.6+grain(loc*9.)*.4;
float pat=ga>.68?1.52:ga<.32?.53:1.;
diffuseColor.rgb*=mix(1.,pat,.57)*(.85+grain(loc*130.)*.3);`,
    );
};
function bake(obj) {
  let gs = [];
  for (let a of [...obj.children])
    if (a.isMesh) {
      a.updateMatrix();
      let g = a.geometry.clone().applyMatrix4(a.matrix),
        c = a.material.color,
        n = g.attributes.position.count,
        arr = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) c.toArray(arr, i * 3);
      g.setAttribute("color", new T.BufferAttribute(arr, 3));
      gs.push(g);
      obj.remove(a);
      a.material.dispose();
    }
  let m = new T.Mesh(mergeGeometries(gs), flatMat);
  m.castShadow = m.receiveShadow = true;
  obj.add(m);
  return obj;
}
const hangar = new T.Scene(),
  displayCam = new T.PerspectiveCamera(32, 1, 0.01, 20),
  modelRen = new T.WebGLRenderer({
    canvas: $("model"),
    alpha: true,
    antialias: true,
  }),
  drone = group(hangar),
  rotors = [];
hangar.add(new T.HemisphereLight(0xe8fffa, 0xbacfaa, 2.6));
let key = new T.DirectionalLight(0xfdf2cb, 3);
key.position.set(-3, 5, 4);
hangar.add(key);
piece(drone, 0, 0, 0, 0.145, 0.084, 0.32, black);
piece(drone, 0, 0.071, 0, 0.115, 0.07, 0.24, olive);
for (let s of [-1, 1]) {
  piece(drone, 0, 0, 0, 0.038, 0.029, 0.56, 0x363f43, cube, 0, s * 0.83);
  piece(drone, 0, 0.075, s * 0.068, 0.12, 0.082, 0.028, black);
  piece(
    drone,
    s * 0.045,
    0.122,
    -0.145,
    0.009,
    0.2,
    0.009,
    black,
    pipe,
    -0.38,
    0,
    -0.2 * s,
  );
  for (let j of [-1, 1]) {
    let x = s * 0.204,
      z = j * 0.188;
    piece(drone, x, 0.015, z, 0.054, 0.066, 0.054, black, pipe);
    piece(drone, x, 0.04, z, 0.056, 0.009, 0.056, 0xcc7134, pipe);
    let r = group(drone, x, 0.06, z);
    rotors.push(r);
    for (let k = 0; k < 3; k++) {
      let a = k * 2.094;
      piece(
        r,
        0.068 * Math.sin(a),
        0,
        0.068 * Math.cos(a),
        0.033,
        0.008,
        0.14,
        0x535b56,
        ball,
        0,
        a,
      );
    }
    bake(r);
  }
}
piece(drone, 0, 0, 0.168, 0.09, 0.075, 0.04, 0x424749);
piece(drone, 0, 0, 0.203, 0.065, 0.05, 0.065, black, pipe, half);
piece(drone, 0, 0, 0.23, 0.042, 0.016, 0.042, 0x4b7489, pipe, half);
bake(drone);
function menuLoop(t) {
  if (started) return;
  let w = $("model").clientWidth,
    h = $("model").clientHeight;
  modelRen.setSize(w, h, false);
  displayCam.aspect = w / h;
  displayCam.updateProjectionMatrix();
  displayCam.position.set(0.4, 0.44, 1.06);
  displayCam.lookAt(0, 0, 0);
  drone.rotation.y = Math.sin(t * 0.0006) * 0.7;
  drone.position.y = 0.03 * Math.sin(t * 0.002);
  rotors.forEach((r) => (r.rotation.y = t * 0.002));
  modelRen.render(hangar, displayCam);
  requestAnimationFrame(menuLoop);
}
requestAnimationFrame(menuLoop);
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
let library;
new GLTFLoader().load(
  "models.glb",
  (g) => {
    library = g.scene;
  },
  undefined,
  () => console.warn("Using procedural backup models"),
);
function soldier(parent, team, pilot = false) {
  if (library) {
    let root = library.getObjectByName("pilot" + team).clone(),
      [body, l, r] = root.children,
      [goggles, al, ar] = body.children;
    parent.add(root);
    root.traverse((o) => {
      if (o.isMesh && o.geometry.attributes.color) {
        o.material = clothingPBR;
        o.receiveShadow = true;
        if (team === cfg.nation && cfg.uniform) {
          o.geometry = o.geometry.clone();
          let a = o.geometry.attributes.color,
            t = new T.Color(team ? blue : olive),
            c = new T.Color(cfg.uniform === 1 ? 0xafb6b5 : 0x998063);
          for (let i = 0; i < a.count; i++)
            if (Math.abs(a.getX(i) - t.r) < 0.001) a.setXYZ(i, c.r, c.g, c.b);
        }
      }
    });
    let limbs = [
      { s: -1, leg: l, arm: al, shin: l.children[0] },
      { s: 1, leg: r, arm: ar, shin: r.children[0] },
    ];
    return {
      root,
      pose(t, crouch = 0, glasses = 1, panic = false) {
        body.position.y = 1 + 0.012 * Math.sin(t * 3) - crouch * 0.35;
        body.rotation.x = crouch * 0.26;
        goggles.position.y = 0.705 + 0.101 * (1 - glasses);
        for (let { s, arm, leg, shin } of limbs) {
          let stride = pilot ? 0 : Math.sin(t) * s * (1 - crouch);
          leg.position.y = 0.94 - crouch * 0.31;
          leg.rotation.x = -crouch * 0.89 + stride * 0.49;
          shin.rotation.x = crouch * 1.74 + Math.max(0, -stride) * 0.38;
          arm.rotation.x = pilot
            ? -0.7 - 1.32 * Math.sin(Math.PI * glasses)
            : -0.45 - stride * 0.42;
          arm.rotation.z = -s * 0.14;
          let fore = arm.children[0];
          if (fore?.isGroup) {
            let raise = Math.sin(Math.PI * glasses);
            fore.rotation.x = pilot
              ? -1.13 - raise * 0.86
              : -0.56 - 0.2 * stride;
            fore.rotation.z = -s * (pilot ? 0.37 : 0.09);
            arm.rotation.x = pilot ? -0.39 - 0.85 * raise : arm.rotation.x;
          }

          if (panic) {
            arm.rotation.x = -2.34 + Math.sin(t * 3) * 0.33;
            arm.rotation.z = s * 0.44;
          }
        }
      },
    };
  }

  let root = group(parent),
    body = group(root, 0, 1, 0),
    c =
      team === cfg.nation && cfg.uniform
        ? [0, 0xafb6b5, 0x998063][cfg.uniform]
        : team
          ? blue
          : olive,
    vest = team ? 0x2f3944 : 0x3f4632,
    limbs = [];
  piece(body, 0, 0.27, 0, 0.52, 0.59, 0.33, c, ball);
  piece(body, 0, 0.26, 0, 0.43, 0.47, 0.34, vest);
  piece(body, 0, 0.27, -0.21, 0.36, 0.47, 0.18, c);
  for (let side of [-1, 1]) {
    piece(
      body,
      0.16 * side,
      0.397,
      0.175,
      0.062,
      0.242,
      0.05,
      c,
      cube,
      0,
      0,
      -side * 0.15,
    );
    piece(body, 0.16 * side, 0.415, 0.212, 0.064, 0.048, 0.02, black);
    piece(body, 0.24 * side, 0.045, 0, 0.11, 0.16, 0.18, vest);
    piece(body, 0.15 * side, 0.035, 0.16, 0.116, 0.11, 0.116, black);
    piece(body, side * 0.168, 0.84, -0.014, 0.034, 0.056, 0.199, black);
  }
  piece(body, 0, 0.485, 0.18, 0.16, 0.052, 0.014, black);
  piece(body, 0, 0.695, 0.13, 0.214, 0.069, 0.055, black, ball);
  piece(body, 0, 0.56, 0, 0.22, 0.23, 0.22, black, pipe);
  for (let i = -1; i <= 1; i++)
    piece(body, i * 0.127, 0.18, 0.19, 0.112, 0.19, 0.084, c);
  piece(body, 0, 0.72, 0, 0.298, 0.367, 0.309, black, ball);
  piece(body, 0, 0.77, 0.118, 0.226, 0.092, 0.07, 0xb48363);
  piece(body, 0, 0.845, -0.018, 0.376, 0.259, 0.38, c, ball);
  piece(body, 0, 0.817, 0.074, 0.356, 0.044, 0.32, vest);
  let goggles = group(body, 0, 0.75, 0.17);
  piece(goggles, 0, 0, 0, 0.319, 0.133, 0.117, black);
  piece(goggles, 0, 0, 0.063, 0.241, 0.086, 0.018, 0x35434a);
  bake(goggles);
  for (let s of [-1, 1]) {
    piece(body, s * 0.159, 0.735, 0, 0.07, 0.16, 0.12, vest, ball);
    let arm = group(body, s * 0.285, 0.45, 0),
      leg = group(root, s * 0.131, 0.94, 0);
    piece(arm, 0, -0.15, 0, 0.185, 0.43, 0.2, c, ball);
    piece(
      arm,
      s * 0.089,
      -0.12,
      0,
      0.014,
      0.077,
      0.115,
      team ? 0x88ceff : 0xffad52,
    );
    piece(arm, 0, -0.37, 0.111, 0.15, 0.354, 0.16, c, ball, -0.85);
    piece(arm, 0, -0.48, 0.235, 0.129, 0.175, 0.145, black, ball);
    piece(leg, 0, -0.18, 0, 0.234, 0.55, 0.255, c, ball);
    piece(leg, 0, -0.42, 0.06, 0.194, 0.18, 0.182, vest);
    let shin = group(leg, 0, -0.42, 0);
    piece(shin, 0, -0.175, 0, 0.19, 0.435, 0.213, c, ball);
    piece(shin, 0, -0.43, 0.054, 0.195, 0.172, 0.3, black);
    bake(shin);
    bake(leg);
    bake(arm);
    limbs.push({ s, arm, leg, shin });
  }
  bake(body);
  return {
    root,
    pose(t, crouch = 0, glasses = 1, panic = false) {
      body.position.y = 1 + 0.012 * Math.sin(t * 3) - crouch * 0.35;
      body.rotation.x = crouch * 0.26;
      goggles.position.y = 0.705 + 0.101 * (1 - glasses);
      for (let { s, arm, leg, shin } of limbs) {
        let stride = pilot ? 0 : Math.sin(t) * s * (1 - crouch);
        leg.position.y = 0.94 - crouch * 0.31;
        leg.rotation.x = -crouch * 0.89 + stride * 0.49;
        shin.rotation.x = crouch * 1.74 + Math.max(0, -stride) * 0.38;
        arm.rotation.x = pilot
          ? -0.7 - 1.32 * Math.sin(Math.PI * glasses)
          : -0.45 - stride * 0.42;
        arm.rotation.z = -s * 0.14;
        if (panic) {
          arm.rotation.x = -2.34 + Math.sin(t * 3) * 0.33;
          arm.rotation.z = s * 0.44;
        }
      }
    },
  };
}
function vehicle(truck, team) {
  if (library) {
    let v = library.getObjectByName((truck ? "truck" : "armor") + team).clone();
    scene.add(v);
    v.traverse((m) => {
      if (m.isMesh) {
        m.material = metalPBR;
        m.receiveShadow = true;
      }
    });
    return v;
  }
  let v = group(scene),
    c = team ? blue : olive;
  piece(v, 0, 0.98, 0, 3.2, 1, 6, c);
  for (let s of [-1, 1]) {
    if (!truck) piece(v, 1.57 * s, 0.62, 0, 0.68, 1.14, 6.4, black);
    for (let i = 0; i < 6; i++) {
      if (truck && [2, 3, 4].includes(i)) continue;
      piece(
        v,
        s * 1.6,
        0.59,
        -2.5 + i,
        1.1,
        0.68,
        1.1,
        black,
        pipe,
        0,
        0,
        half,
      );
      piece(v, s * 1.6, 0.59, -2.5 + i, 0.75, 0.73, 0.75, c, pipe, 0, 0, half);
    }
    piece(v, s * 1.2, 1.1, 3, 0.4, 0.17, 0.1, 0xffdb8a);
  }
  if (truck) {
    piece(v, 0, 2, -1, 3, 2, 4, c);
    piece(v, 0, 2, 2, 2.9, 1.4, 1.98, c);
    piece(v, 0, 2.15, 2.74, 3, 0.72, 0.6, black);
  } else {
    piece(v, 0, 1.77, -0.23, 3, 1, 3, c, pipe);
    piece(v, 0, 2.31, -0.58, 1, 0.25, 1, black, pipe);
    piece(v, 0, 1.89, 3, 0.25, 5, 0.25, c, pipe, half);
    piece(v, 0, 1.89, 5.42, 0.36, 0.62, 0.36, black, pipe, half);
  }
  for (let s of [-1, 1]) {
    piece(v, s * 1.64, 1.22, 0, 0.78, 0.13, 6.34, truck ? black : c);
    for (let i = 0; i < 6; i++) {
      if (truck && [2, 3, 4].includes(i)) continue;
      piece(
        v,
        s * 1.99,
        0.6,
        -2.5 + i,
        0.07,
        0.29,
        0.29,
        black,
        pipe,
        0,
        0,
        half,
      );
      if (!truck) piece(v, s * 1.98, 1.12, -2.5 + i, 0.18, 0.45, 0.92, c);
    }
    if (truck) {
      piece(v, s * 1.51, 2.13, 1.94, 0.05, 0.64, 0.88, 0x273640);
      piece(v, s * 0.71, 2.18, 3.05, 0.042, 0.75, 0.044, c);
      piece(v, s * 1.55, 1.62, 1.9, 0.04, 0.04, 0.32, black);
      piece(v, s * 1.67, 2.28, 2.45, 0.2, 0.36, 0.2, black);
      for (let j = 0; j < 6; j++)
        piece(v, s * 1.52, 2, -2.84 + j * 0.71, 0.11, 2.1, 0.112, 0x42483e);
    } else {
      piece(v, s * 0.93, 2.14, -0.46, 0.57, 0.32, 0.7, c);
      piece(v, s * 0.86, 2.98, -0.6, 0.025, 1.57, 0.025, black);
      piece(v, s * 1.15, 1.54, 1.94, 0.42, 0.12, 1.68, c);
      for (let j = 0; j < 25; j++)
        piece(
          v,
          s * 1.62,
          0.145,
          -2.91 + j * 0.24,
          0.74,
          0.19,
          0.155,
          0x323532,
        );
    }
  }
  piece(v, 0, 0.67, 3, 0.99, 0.37, 0.16, black);
  for (let i = 0; i < 4; i++)
    piece(v, 0, 0.53 + i * 0.09, 3.1, 0.96, 0.033, 0.043, 0x454847);
  piece(v, 0, 1.28, 3.02, 0.61, 0.22, 0.04, team ? 0x88ceff : 0xffad52);
  return bake(v);
}
let pilot,
  entities = [],
  trees = [],
  cloth = [],
  mist = [],
  debris = [],
  vehicles = [],
  wind = { value: 0 },
  dust,
  light;
const colors = [0xffe3b2, 0xf4f7ff, 0xffb487, 0x667eb0];
const skytex = tex("sky", 4);
skytex.wrapS = T.MirroredRepeatWrapping;
const sky = new T.Mesh(
  new T.CylinderGeometry(340, 340, 410, 96, 1, true),
  new T.MeshBasicMaterial({ map: skytex, side: T.BackSide, fog: false }),
);
scene.add(sky);
scene.background = new T.Color(0xd3d8dd);
scene.fog = new T.FogExp2(0xc3c8ce, 0.0046);
scene.add(new T.HemisphereLight(0xfffaff, 0xc2b8ac, 1.75));
let sun = new T.DirectionalLight(0xfff4e2, 1.65);
sun.position.set(-60, 120, 45);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -115,
  right: 115,
  top: 115,
  bottom: -115,
  near: 1,
  far: 320,
});
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.038;
sun.shadow.bias = -0.00021;
scene.add(sun);
ren.shadowMap.enabled = true;
ren.shadowMap.type = T.PCFShadowMap;
ren.shadowMap.autoUpdate = false;
ren.shadowMap.needsUpdate = true;
const maps = {
  wall: tex("0"),
  roof: tex("1", 3, 3),
  road: tex("2", 1, 17),
  road2: tex("2", 16, 1),
  grass: tex("3", 60, 60),
  steel: tex("1", 1, 2),
  city: tex("a0"),
  hut: tex("a1"),
  sand: tex("a2", 55, 55),
  wreck: tex("a3", 48, 48),
};
const plates = {},
  greenery = {},
  terrainNormal = {};
function tiled(k, n = 1, m = n) {
  const p = tex(k, n, m);
  p.anisotropy = 4;
  return p;
}
function normalFor(map) {
  let normal = new T.Texture();
  normal.wrapS = normal.wrapT = T.RepeatWrapping;
  normal.repeat.copy(map.repeat);
  normal.anisotropy = 2;
  function compute() {
    if (!map.image) return;
    let c = document.createElement("canvas"),
      n = (c.width = c.height = 512),
      g = c.getContext("2d");
    g.drawImage(map.image, 0, 0, n, n);
    let b = g.getImageData(0, 0, n, n),
      d = b.data,
      a = new Float32Array(n * n);
    for (let i = 0; i < a.length; i++)
      a[i] = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3;
    for (let i = 0; i < a.length; i++) {
      let x = (a[(i - 1) & 262143] - a[(i + 1) & 262143]) * 0.013,
        y = (a[(i + 512) & 262143] - a[(i - 512) & 262143]) * 0.013,
        l = 127 / Math.sqrt(1 + x * x + y * y);
      d[i * 4] = 128 + l * x;
      d[i * 4 + 1] = 128 + l * y;
      d[i * 4 + 2] = 128 + l;
    }
    g.putImageData(b, 0, 0);
    normal.image = c;
    normal.needsUpdate = true;
  }
  if (map.image) compute();
  else map.userData.compute = compute;
  return normal;
}
function surface(m) {
  if (greenery[m]) {
    let mat = new T.MeshLambertMaterial({
      map: greenery[m],
      emissiveMap: greenery[m],
      emissive: 0x90958d,
      side: T.DoubleSide,
      alphaTest: 0.49,
    });
    mat.onBeforeCompile = (s) => {
      s.uniforms.wind = wind;
      s.vertexShader =
        "uniform float wind;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\n transformed.x+=.021*uv.y*uv.y*sin(wind*1.71+instanceMatrix[3].z);",
        );
    };
    return mat;
  }
  if (maps[m] && cfg.quality > 0)
    return new T.MeshStandardMaterial({
      map: maps[m],
      normalMap: (terrainNormal[m] ??= normalFor(maps[m])),
      normalScale: new T.Vector2(0.68, 0.68),
      roughness: m === "road" && cfg.weather === 1 ? 0.39 : 0.91,
      metalness: m === "steel" ? 0.48 : 0.01,
      envMapIntensity: 0.38,
    });
  return new T.MeshLambertMaterial({ map: maps[m] || null });
}
function outfit(i, metal = false) {
  let p = plates[i],
    m = new T.MeshStandardMaterial({
      vertexColors: true,
      map: p,
      normalMap: normalFor(p),
      roughness: metal ? 0.61 : 0.89,
      metalness: metal ? 0.42 : 0.045,
      envMapIntensity: 0.78,
    });
  m.normalScale.setScalar(metal ? 0.45 : 0.33);
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <map_fragment>",
      `vec3 clothColor=texture2D(map,vMapUv).rgb;
diffuseColor.rgb*=mix(vec3(.64),clothColor*7.2, .76);
diffuseColor.rgb+=.017*clothColor;`,
    );
  };
  return m;
}
function dome() {
  let w = 256,
    h = 128,
    d = new Uint16Array(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let i = (y * w + x) * 4,
        v = y / h,
        u = x / w,
        k =
          0.24 +
          Math.max(0, v - 0.46) * 1.12 +
          Math.exp(-((v - 0.51) ** 2) * 110) * 0.39 +
          23 * Math.exp(-((v - 0.735) ** 2 + (u - 0.38) ** 2) * 730);
      for (let j = 0; j < 3; j++)
        d[i + j] = T.DataUtils.toHalfFloat(k * [0.92, 0.95, 1][j]);
      d[i + 3] = T.DataUtils.toHalfFloat(1);
    }
  let a = new T.DataTexture(d, w, h, T.RGBAFormat, T.HalfFloatType);
  a.mapping = T.EquirectangularReflectionMapping;
  a.needsUpdate = true;
  scene.environment = a;
  scene.environmentIntensity = cfg.day === 3 ? 0.11 : 0.43;
}
const card = new T.PlaneGeometry();
function tuft(x, z, w, h, type, shade = 0xffffff) {
  let angle = rnd() * 3.14;
  for (let j = 0; j < (cfg.quality > 1 ? 3 : 2); j++)
    add(
      x,
      h * 0.488,
      z,
      w,
      h,
      1,
      shade,
      type,
      card,
      0,
      angle + j * (cfg.quality > 1 ? 1.047 : 1.57),
    );
}
function car(x, z, turn) {
  let c = [0x7a847d, 0x8a6b5c, 0x464b4e, 0xaba69b][Math.floor(rnd() * 4)],
    co = Math.cos(turn),
    si = Math.sin(turn);
  let a = (u, y, v, w, h, d, color, g = cube, rx = 0, rz = 0) =>
    add(
      x + co * u + si * v,
      y,
      z + co * v - si * u,
      w,
      h,
      d,
      color,
      "plain",
      g,
      rx,
      turn,
      rz,
    );
  a(0, 0.52, 0, 1.86, 0.56, 4.56, c);
  a(0, 1.056, -0.22, 1.68, 0.59, 2.33, 0x222728);
  a(0, 1.398, -0.22, 1.71, 0.098, 2.38, c);
  for (let j of [-1, 1]) {
    a(0, 1.05, -0.22 + j * 1.467, 1.64, 0.078, 0.88, 0x303535, cube, 0.79 * j);
    a(0, 0.43, j * 2.28, 1.85, 0.13, 0.106, 0x1d2020);
    a(0.867 * j, 1.05, -0.2, 0.048, 0.67, 0.091, c);
    for (let k of [-1, 1]) {
      a(
        0.875 * j,
        0.344,
        1.49 * k,
        0.687,
        0.226,
        0.687,
        0x171919,
        pipe,
        0,
        half,
      );
      a(0.989 * j, 0.344, 1.49 * k, 0.39, 0.057, 0.39, 0x585652, pipe, 0, half);
      a(0.82 * j, 1.06, -0.22 + k * 1.46, 0.088, 0.08, 0.91, c, cube, 0.79 * k);
      a(
        j * 0.655,
        0.675,
        2.27 * k,
        0.389,
        0.146,
        0.05,
        k === 1 ? 0x938e78 : 0x6a3125,
      );
    }
  }
  walls.push([x, 0.71, z, 1, 0.72, 2.27]);
}
function street(n) {
  let dense = n === 1 || n === 0;
  if (dense) {
    for (let side of [-1, 1]) {
      for (let j = 0; j < 13; j++) {
        let z = 128 - j * 21,
          x = side * 10;
        add(x, 0.079, z, 4, 0.11, 21, 0xaaa5a0, "walk");
        for (let i = -10; i < 11; i++)
          add(
            side * 8.012,
            0.103,
            z + i,
            0.222,
            0.23,
            0.939,
            i % 4 ? 0x837f76 : 0x928c80,
          );
        if (j % 3 === 1 && z < 100)
          car(side * 7, z + 0.5, (rnd() - 0.5) * 0.62);
        if (j % 2 === 0) {
          add(x, 3.8, z, 0.16, 7.6, 0.16, 0x3d4141, "plain", pipe);
          add(
            x - side * 1.02,
            7.7,
            z,
            2.25,
            0.1,
            0.1,
            0x3f4344,
            "plain",
            cube,
            0,
            0,
            -side * 0.17,
          );
          add(x - side * 2.1, 7.81, z, 0.84, 0.166, 0.35, 0x4d5151);
          add(x - side * 2.1, 7.71, z, 0.68, 0.06, 0.26, 0xd3c592);
        }
        for (let l = 0; l < (cfg.quality + 1) * 11; l++) {
          let x1 = side * (7.4 + rnd() * 6),
            g = 0.1 + rnd() ** 3 * 1.3;
          add(
            x1,
            0.16 + g * 0.16,
            z - 9 + rnd() * 18,
            g,
            g * 0.63,
            g * 0.95,
            0xc4b9af,
            "debris",
            cube,
            rnd(),
            rnd() * 3,
            rnd(),
          );
        }
        if (n === 1 && j % 3 !== 1)
          tuft(
            side * 11.4,
            z - 4,
            6 + rnd() * 2,
            9 + rnd() * 5,
            "poplar",
            0xeae8df,
          );
      }
      for (let j = 0; j < 130; j++)
        if (rnd() > 0.33)
          add(side * 5.0, 0.052, 129 - j * 2, 0.099, 0.01, 1.95, 0x9b9282);
    }
    for (let i = 0; i < 58; i++)
      add(0.014, 0.05, 134 - i * 4.72, 0.123, 0.01, 1.96, 0x938970);
  }
  if (n === 1) {
    for (let i = 0; i < 10; i++)
      add(
        -113 + 25 * i,
        10,
        155 + rnd() * 9,
        26,
        19 + rnd() * 12,
        21,
        0xaca397,
        "fac" + (i % 4),
      );
    for (let s of [-1, 1])
      for (let i = 0; i < 14; i++) {
        let z = 125 - i * 19,
          x = s * (40 + rnd() * 6),
          h = 12 + rnd() * 20;
        solid(x, h / 2, z, 10, h, 16, 0xc3b7aa, "fac" + (i % 4));
      }
    for (let i = 0; i < 28; i++) {
      let x = (i % 2 ? 1 : -1) * (15 + rnd() * 37),
        h = 14 + rnd() * 22;
      add(x, h / 2, -150 - rnd() * 29, 18, h, 22, 0xb7ae9d, "fac" + (i % 4));
    }
    for (let j = 0; j < 12; j++) {
      let z = 110 - j * 21;
      for (let a of [-1, 1]) add(a * 12, 5, z, 0.15, 10, 0.15, 0x494439);
      for (let i = 0; i < 40; i++)
        add(
          -11.7 + 0.6 * i,
          8.32 + Math.pow(i - 20, 2) * 0.004,
          z,
          0.62,
          0.049,
          0.049,
          black,
          "plain",
          cube,
          0,
          0,
          (i - 20) * 0.013,
        );
    }
  }
  for (let j = 0; j < 65 + (cfg.quality + 1) * 99; j++) {
    let s = j % 2 ? 1 : -1,
      x = s * (6.9 + rnd() ** 2 * 22),
      z = rnd() * 274 - 137,
      r = rnd();
    if (n === 5) x *= 2.5;
    if (n === 4 && j % 6 !== 0) continue;
    tuft(
      x,
      z,
      0.54 + r * 1.51,
      0.29 + r * 0.88,
      r > 0.84 ? "bush" : "weeds",
      n === 2 ? 0xe7edef : 0xbbb5a5,
    );
  }
  for (let i = 0; i < (cfg.quality ? 310 : 110); i++) {
    let x = rnd() * 16 - 8,
      z = rnd() * 246 - 119;
    add(
      x,
      0.052,
      z,
      0.075 + rnd() * 0.25,
      0.022,
      0.06 + rnd() * 0.187,
      rnd() > 0.6 ? 0x706a62 : 0x463d35,
      "plain",
      cube,
      0,
      rnd() * 6,
    );
  }
}
function facade(x, z, h, w) {
  let side = x > 0 ? -1 : 1,
    front = x + side * (w / 2 + 0.15);
  for (let i = 0; i < 5; i++) {
    let y = ((i + 0.98) * h) / 5;
    add(front, y, z, 0.56, 0.202, w + 0.3, 0x696862);
    for (let j of [-1, 1]) {
      if (rnd() < 0.35) continue;
      let a = z + j * w * 0.28;
      add(front + side * 0.66, y, a, 1.83, 0.22, 4.4, 0x716f67);
      for (let q = -2; q <= 2; q++)
        add(front + side * 1.45, y + 0.55, a + q, 0.05, 1, 0.061, metal);
      add(front + side * 1.45, y + 1, a, 0.07, 0.075, 4.4, metal);
      if (rnd() > 0.43)
        add(front + side * 0.42, y + 0.5, a + 1.5, 0.88, 0.64, 1.17, 0x797975);
    }
  }
  for (let j of [-1, 1])
    add(
      front + side * 0.26,
      h / 2,
      z + j * (w / 2 - 0.76),
      0.17,
      h,
      0.17,
      0x514c45,
      "plain",
      pipe,
    );
  for (let i = 0; i < 8; i++)
    add(
      x + rnd() * w - w / 2,
      h + 0.35,
      z + rnd() * w - w / 2,
      0.24 + rnd() * 2,
      0.7 + rnd() * 2,
      0.6 + rnd(),
      0x92887d,
      "debris",
      cube,
      0.1,
      rnd(),
      0.23,
    );
}
let metalPBR,
  clothingPBR,
  rotationCount = 0,
  qualityNow = 0;
function preload4() {
  for (let i = 0; i < 4; i++) {
    plates[i] = tiled("m" + i, i === 1 ? 1.32 : 0.6);
    maps["fac" + i] = tiled("f" + i);
  }
  Object.assign(maps, {
    road: tiled("g0", 2, 38),
    road2: tiled("g0", 29, 2),
    grass: tiled("g2", 98),
    walk: tiled("g3", 1, 6),
    wreck: tiled("g1", 88),
    debris: tiled("g1"),
  });
  ["poplar", "fir", "weeds", "bush"].forEach(
    (m, i) => (greenery[m] = tex("v" + i)),
  );
}
preload4();
const gradeUniforms = {
  depth4: { value: null },
  hist: { value: null },
  pix: { value: new T.Vector2() },
  quality4: { value: 0 },
  exposure4: { value: 1 },
  blend4: { value: 0 },
  sun4: { value: new T.Vector2(-1, -1) },
  sway: { value: 0 },
};
function enrich() {
  metalPBR = outfit(0, true);
  clothingPBR = outfit(1);
  if (cfg.quality > 0) dome();
  qualityNow = cfg.quality;
  gradeUniforms.quality4.value = qualityNow;
}
const lastCam = new V(500, 0, 0),
  lastRot = new T.Quaternion();
let temporal,
  prev,
  buffer,
  counter4 = 0;
function render4(dt) {
  let q = cfg.quality;
  let k = ++counter4,
    dx = P.distanceTo(lastCam),
    angle = lastRot.angleTo(cam.quaternion);
  let u = gradeUniforms;
  if (q >= 2 && k % (q === 3 ? 3 : 7) === 0) ren.shadowMap.needsUpdate = true;
  let targetExposure = clamp(
    0.99 +
      cam.getWorldDirection(new V()).y * -0.25 +
      (cfg.map === 1 && P.y < 9 ? 0.09 : 0),
    0.77,
    1.3,
  );
  u.exposure4.value += (targetExposure - u.exposure4.value) * dt * 2;
  u.pix.value.set(1 / rt.width, 1 / rt.height);
  let a = sun.position
    .clone()
    .normalize()
    .multiplyScalar(200)
    .add(P)
    .project(cam);
  u.sun4.value.set(a.z > 1 ? -2 : a.x * 0.5 + 0.5, a.y * 0.5 + 0.5);
  u.sway.value = Math.min(1, angle * 13 + dx * 0.11);
  u.blend4.value = 0;
  if (q === 3) {
    if (!temporal || prev.width !== rt.width || prev.height !== rt.height) {
      prev?.dispose();
      buffer?.dispose();
      prev = new T.WebGLRenderTarget(rt.width, rt.height, {
        depthBuffer: false,
      });
      buffer = prev.clone();
      temporal = true;
    } else u.blend4.value = 0.63 * Math.max(0, 1 - angle * 90 - dx * 2);
    cam.setViewOffset(
      rt.width,
      rt.height,
      [0.22, -0.26, -0.11, 0.28][k % 4],
      [0.13, -0.21, 0.31, -0.34][k % 4],
      rt.width,
      rt.height,
    );
  }
  lastCam.copy(P);
  lastRot.copy(cam.quaternion);
  ren.setRenderTarget(rt);
  ren.render(scene, cam);
  ren.setRenderTarget(null);
  if (q === 3) {
    cam.clearViewOffset();
    u.hist.value = prev.texture;
  }
  u.depth4.value = rt.depthTexture;
}
const blit = new T.Scene(),
  copyM = new T.ShaderMaterial({
    uniforms: { src: { value: null } },
    vertexShader:
      "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader:
      "uniform sampler2D src; varying vec2 v;void main(){gl_FragColor=texture2D(src,v);}",
  });
blit.add(new T.Mesh(new T.PlaneGeometry(2, 2), copyM));
function composite4() {
  if (cfg.quality < 3) {
    ren.render(post, ortho);
    return;
  }
  ren.setRenderTarget(buffer);
  ren.render(post, ortho);
  ren.setRenderTarget(null);
  copyM.uniforms.src.value = buffer.texture;
  ren.render(blit, ortho);
  let swap = prev;
  prev = buffer;
  buffer = swap;
}
function animate4(dt, t) {
  for (let obj of [...clouds, ...entities.map((e) => e.v)]) {
    if (!obj) continue;
    let distance = P.distanceTo(obj.position);
    obj.children.forEach((m) => {
      if (m.isMesh && m.material === metalPBR)
        m.visible = distance < 110 + qualityNow * 40;
    });
  }
  for (let e of entities) {
    if (!e.v.visible) continue;
    let dist = P.distanceTo(e.v.position);
    if (e.s) {
      let b = e.v.children[0];
      for (let arm of b.children.slice(1, 3)) {
        if (arm.children[0])
          arm.children[0].visible = dist < 55 + 20 * qualityNow;
      }
      b.children[0].visible = dist < 62;
    }
    if (e.kind === "vehicle") {
      let travel = Math.abs(e.v.position.z - (e.lastZ ?? e.v.position.z));
      e.lastZ = e.v.position.z;
      for (let child of e.v.children) {
        if (child.name.startsWith("hub")) {
          child.visible = dist < 78 + qualityNow * 20;
          child.rotation.x += travel * 1.96;
          child.position.y =
            0.53 +
            (child.name.endsWith("0") || child.name.endsWith("7") ? 0.25 : 0) +
            0.037 *
              Math.sin(t * 5.4 + child.position.z * 1.8) *
              Math.min(1, travel * 100);
        }
        if (child.name.startsWith("belt"))
          child.position.z =
            ((child.position.z + travel + 0.097) % 0.193) - 0.097;
      }
      if (!e.stopped) e.v.rotation.x = 0.008 * Math.sin(t * 3 + e.i);
    }
  }
}

const cone = new T.ConeGeometry(0.5, 1, 9);
function world() {
  const { map: n, weather: w, day, quality: q, nation } = cfg;
  seed += n * 813;
  sky.material.color.set(colors[day]);
  scene.background.set(colors[day]);
  scene.fog.color.set(w === 4 ? 0xbba178 : colors[day]);
  scene.fog.density = [0.0044, 0.008, 0.009, 0.019, 0.016][w];
  sun.intensity = [1.8, 1.9, 1.54, 0.28][day];
  sun.color.set(colors[day]);
  sun.position.set(day === 2 ? 110 : -80, day === 1 ? 140 : 68, 40);
  scene.children.find((o) => o.isHemisphereLight).intensity = [
    1.2, 1.63, 0.96, 0.35,
  ][day];
  ren.shadowMap.enabled = q > 0;
  sun.shadow.mapSize.setScalar(q >= 2 ? 2048 : 1024);
  light = new T.PointLight(0xff9b51, 0, 30);
  scene.add(light);
  add(
    0,
    -0.21,
    0,
    820,
    0.4,
    820,
    n === 2 ? 0xb2b9c2 : 0xbabcac,
    n === 4 ? "sand" : n === 1 ? "wreck" : n === 2 ? "plain" : "grass",
  );
  for (let x of [-56, 0, 56])
    add(
      x,
      0,
      0,
      n === 5 ? 32 : 16,
      0.04,
      310,
      n === 5 ? 0x818383 : 0xbdbcbc,
      "road",
    );
  if (n !== 3)
    for (let z of [-98, -42, 14, 70, 126])
      add(0, 0.02, z, 225, 0.04, 14, 0xbdbbb8, "road2");
  if (n === 0) {
    for (let x of [-84, -28, 28, 84])
      for (let z of [-70, -14, 42, 98]) {
        let h = 8 + Math.floor(rnd() * 8),
          w = 30,
          d = 36;
        if (rnd() < 0.23) {
          solid(x, h * 0.88, z, 26, h * 1.76, 29, white, "city");
          continue;
        }
        solid(x, h / 2, z, w, h, d, white, "wall");
        solid(x, h + 0.15, z, w + 0.7, 0.3, d + 0.7, 0xded9d8, "roof");
        for (let j = -1; j <= 1; j += 2) {
          for (let i = -18; i <= 18; i += 6)
            add(x + j * 15.1, h / 2, z + i, 0.38, h, 0.38, 0x716f68);
          for (let i = -15; i <= 15; i += 5)
            add(x + i, h / 2, z + j * 18.1, 0.32, h, 0.38, 0x84827e);
          add(x + j * 15.15, 2.1, z, 0.4, 4.2, 5, metal, "roof");
          add(x + j * 15.6, 4.45, z, 1.6, 0.2, 6, dark);
          for (let i = -12; i <= 12; i += 3)
            add(x + j * 14.8, h + 1, z + i, 0.06, 1.4, 0.06, metal);
          add(x + j * 14.8, h + 1.68, z, 0.07, 0.07, 24, metal);
        }
        for (let j = -12; j <= 12; j += 6) {
          solid(x - 5, h + 1, z + j, 3, 1.8, 2, 0x766e63);
          add(x - 5, h + 2, z + j, 3.3, 0.2, 2.3, dark);
        }
      }
    for (let z of [-98, -42, 14, 70])
      for (let x of [-56, 0, 56]) {
        let y = 8 + rnd() * 4;
        for (let s of [-1, 1]) {
          solid(x + s * 10, y / 2, z, 0.55, y, 1, metal);
          for (let i = 0; i < y; i++)
            add(x + s * 10 + 0.35, i, z, 0.2, 0.08, 0.85, dark);
        }
        solid(x, y, z, 1.9, 23, 1.9, 0xba9483, "steel", pipe, 0);
        let last = batches["steel" + pipe.id].a.at(-1);
        dummy.rotation.set(0, 0, half);
        dummy.updateMatrix();
        last[0].copy(dummy.matrix);
        walls.pop();
        walls.push([x, y, z, 11.5, 1, 1]);
        for (let i = -10; i <= 10; i += 2)
          add(x + i, y, z, 2, 0.14, 2, metal, "plain", pipe, 0, 0, half);
        add(x, y - 1.2, z, 23, 0.45, 2, dark);
      }
    for (let i = 0; i < 8; i++) {
      let x = [-104, -94, -60, -51, 20, 32, 76, 97][i],
        z = -124 - rnd() * 14,
        h = 32 + rnd() * 42;
      solid(x, h / 2, z, 6, h, 6, 0x998984, "steel", pipe);
      for (let j = 0; j < 4; j++)
        add(
          x,
          h - j * 6 - 2,
          z,
          6.1,
          3,
          6.1,
          j % 2 ? 0xb3aba4 : rust,
          "plain",
          pipe,
        );
      for (let j = 4; j < h; j += 8)
        add(x, j, z, 6.6, 0.35, 6.6, dark, "plain", pipe);
    }
  } else if (n === 5) {
    for (let i = -14; i < 15; i++) {
      add(0, 0.05, i * 10, 0.52, 0.02, 5, white);
      for (let s of [-1, 1]) add(s * 14, 0.05, i * 10, 0.18, 0.02, 10, white);
    }
    for (let i = -2; i < 3; i++)
      for (let s of [-1, 1]) {
        solid(35 * s, 6, i * 54, 30, 12, 38, 0x939899, "roof");
        add(19.8 * s, 4.8, i * 54, 0.5, 9.6, 24, 0x494b50, "steel");
      }
    solid(78, 16, 13, 9, 32, 9, 0xb7b6ad);
    solid(78, 34, 13, 15, 5, 15, 0x353f46);
    add(78, 37, 13, 16, 1, 16, white);
  } else {
    for (let x of [-84, -28, 28, 84])
      for (let z of [-70, -14, 42, 98]) {
        if (n === 3 && rnd() > 0.2) continue;
        if (n === 1 && Math.abs(x) === 28 && z === 42) {
          for (let a of [-1, 1]) {
            solid(x + a * 10, 5, z, 0.6, 10, 22, white, "city");
            for (let b of [-1, 1])
              solid(x + a * 7, 5, z + b * 11, 6, 10, 0.5, white, "city");
          }
          solid(x, 10, z, 21, 0.5, 23, dark, "wreck");
          add(x, 0.04, z, 20, 0.08, 22, white, "wreck");
          continue;
        }
        let h = n === 1 ? 16 + rnd() * 12 : n === 4 ? 5 + rnd() * 6 : 6,
          w = n === 1 ? 30 : 14;
        solid(
          x,
          h / 2,
          z,
          w,
          h,
          w,
          white,
          n === 1 ? "fac" + Math.floor(rnd() * 4) : n === 4 ? "wall" : "hut",
        );
        if (n === 1) facade(x, z, h, w);
        if (n === 2 || n === 3)
          for (let s of [-1, 1])
            add(
              x + s * 3.6,
              h + 0.95,
              z,
              8.6,
              0.48,
              15.7,
              n === 2 ? white : metal,
              "plain",
              cube,
              0,
              0,
              -s * 0.34,
            );
        if (n === 1)
          for (let i = 0; i < 65; i++)
            add(
              x + rnd() * 31 - 15,
              rnd() * 1.3,
              z + 13 + rnd() * 4,
              1 + rnd() * 3,
              1,
              1.7,
              0x95887b,
              "debris",
              cube,
              rnd(),
              rnd(),
              rnd(),
            );
      }
  }
  for (let i = 0; i < (n === 3 ? (q ? 440 : 230) : n === 2 ? 220 : 80); i++) {
    let x = rnd() * 300 - 150,
      z = rnd() * 300 - 150,
      h = 5 + rnd() * 14;
    if (
      n === 4 ||
      n === 5 ||
      Math.abs(x) < 11 ||
      Math.abs(Math.abs(x) - 56) < 10 ||
      Math.abs(z - 14) < 8
    )
      continue;
    walls.push([x, h * 0.4, z, 0.33, h * 0.4, 0.33]);
    tuft(
      x,
      z,
      h * 0.8,
      h,
      n === 2 || rnd() < 0.45 ? "fir" : "poplar",
      n === 2 ? 0xd9e0e7 : 0xefe2da,
    );
  }
  if (n === 4)
    for (let i = 0; i < 100; i++)
      add(
        (rnd() - 0.5) * 400,
        0,
        (i % 2 ? 1 : -1) * (155 + rnd() * 35),
        50,
        20 + rnd() * 38,
        47,
        0xc7aa83,
        "plain",
        ball,
      );
  for (let i = 0; i < 18; i++) {
    let z = 138 - i * 16;
    add(-8, 4, z, 0.21, 8, 0.21, metal);
    add(-8, 7.86, z, 2, 0.13, 0.13, metal);
    for (let s of [-1, 1])
      for (let j = 0; j < 4; j++)
        add(
          -8 + s * 0.8,
          7.9 - Math.sin((j + 0.5) * 0.785) * 0.75,
          z - 2 - j * 4,
          0.043,
          0.043,
          4.1,
          black,
          "plain",
          cube,
          (1.5 - j) * 0.093,
        );
  }
  if (n !== 4 && n !== 5)
    for (let i = 0; i < 2200; i++) {
      let x = rnd() * 220 - 110,
        z = rnd() * 280 - 140;
      if (Math.abs(x) < 7) continue;
      add(
        x,
        0.25,
        z,
        0.13,
        rnd() + 0.2,
        0.13,
        0x767848,
        "pine",
        cone,
        0.3,
        rnd(),
        0.28,
      );
    }
  for (let i = 0; i < 2; i++) {
    let z = i ? -105 : 117,
      x = i ? 6 : -6,
      team = nation ^ i;
    solid(x, 2, z, 3.6, 4, 5, 0x626650, "roof");
    add(x, 5, z, 0.1, 10, 0.1, metal);
    let flag = new T.Mesh(
      new T.PlaneGeometry(3, 1.65, 12, 4),
      new T.MeshLambertMaterial({
        color: team ? 0x2963a2 : 0xdf6f22,
        side: T.DoubleSide,
      }),
    );
    flag.position.set(x + 1.5, 9, z);
    scene.add(flag);
    cloth.push(flag);
    for (let j = 0; j < 3; j++) {
      let f = z + (i ? -1 : 1) * (8 + j * 6);
      for (let d of [-1, 1])
        add(
          x + 0.96 * d,
          0.95,
          f,
          2.85,
          0.18,
          4.8,
          0x62654f,
          "plain",
          cube,
          0,
          0,
          -d * 0.74,
        );
      add(x, 0.65, f, 2.2, 1.3, 4.7, 0x424638);
      walls.push([x, 0.7, f, 1.9, 0.8, 2.4]);
    }
  }
  street(n);
  biome(n);
  for (let { m, g, a } of Object.values(batches)) {
    let mat = surface(m);
    if (m === "pine")
      mat.onBeforeCompile = (s) => {
        s.uniforms.wind = wind;
        s.vertexShader =
          "uniform float wind;\n" +
          s.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\n transformed.x+=.035*(position.y+.5)*sin(wind*2.+instanceMatrix[3].z);",
          );
      };
    let mesh = new T.InstancedMesh(g, mat, a.length);
    a.forEach(([mat, c], i) => {
      mesh.setMatrixAt(i, mat);
      mesh.setColorAt(i, c);
    });
    mesh.castShadow =
      m !== "plain" && !["road", "road2", "grass", "sand", "wreck"].includes(m);
    mesh.receiveShadow = true;
    scene.add(mesh);
  }
  pilot = soldier(scene, nation, true);
  pilot.root.scale.setScalar(cfg.avatar ? 1.09 : 1);
  pilot.root.position.set(-0.64, 0, 110.9);
  pilot.root.rotation.y = 2.52;
  scene.add(drone);
  drone.position.set(0, 0.137, 110);
  drone.rotation.y = Math.PI;
  for (let i = 0; i < 6; i++) {
    let truck = i % 2,
      v = vehicle(truck, i === 5 ? nation : 1 - nation);
    v.position.set(
      [
        [-2.2, 1.8, -2.8, 1, -1, 4.2][n],
        2,
        -2,
        56,
        -56,
        [-5.1, -5.25, 4, -5, -5, -8][n],
      ][i],
      0,
      [
        [76, 88, 71, 62, 83, 65][n],
        6,
        -70,
        -12,
        46,
        [46, 81, 30, 22, 32, 64][n],
      ][i],
    );
    vehicles.push(v);
    entities.push({
      v,
      kind: i === 5 ? "ally" : "vehicle",
      base: v.position.clone(),
      i,
    });
  }
  for (let i = 0; i < 12; i++) {
    let s = soldier(scene, i < 2 ? nation : 1 - nation),
      v = s.root;
    v.position.set(i % 2 ? -4.6 : 4.6, 0, 103 - i * 17);
    entities.push({
      v,
      s,
      i,
      kind: i < 2 ? "ally" : "npc",
      base: v.position.clone(),
    });
  }
  for (let i = 0; i < 40; i++) {
    let x = (i % 2 ? 1 : -1) * ((n === 5 ? 13 : 5.6) + rnd() * 1.3),
      z = 94 - i * 5 - (n % 3) * 1.72,
      v = group(scene),
      type = i % 3;
    if (type === 0) {
      piece(v, 0, 0.66, 0, 1, 1.32, 1, rust, pipe);
      for (let y of [0.2, 1]) piece(v, 0, y, 0, 1.04, 0.08, 1.04, dark, pipe);
    } else if (type === 1) {
      piece(v, 0, 0.7, 0, 1.4, 1.4, 1.4, 0x85654a);
      for (let x of [-0.56, 0.56]) piece(v, x, 0.7, 0, 0.1, 1.45, 1.44, metal);
    } else
      for (let j = 0; j < 4; j++)
        piece(v, 0, 0.22 + j * 0.45, 0, 2.7, 0.44, 0.65, 0x93918b);
    v.position.set(x, 0, z);
    bake(v);
    v.children[0].material = metalPBR;
    entities.push({ v, kind: "prop", base: v.position.clone(), i });
  }
  effects();
}
const rt = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
  }),
  post = new T.Scene(),
  ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
  shader = new T.ShaderMaterial({
    uniforms: {
      ...gradeUniforms,
      img: { value: rt.texture },
      t: { value: 0 },
      hit: { value: 0 },
      night: { value: 0 },
      bw: { value: 0 },
      speed: { value: 0 },
    },
    vertexShader:
      "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `
uniform sampler2D img,depth4,hist;
uniform float t,hit,bw,speed,night,quality4,exposure4,blend4,sway;
uniform vec2 pix,sun4;varying vec2 v;
float rand(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.54);}
float depthAt(vec2 a){return .08/(1.000107-texture2D(depth4,a).x);}
void main(){
vec2 q=v-.5;float r=dot(q,q);vec2 uv=.5+q*(.895+.246*r);
float line=rand(vec2(floor(v.y*425.),t));uv.x+=(line-.5)*(.00042+hit*.045);
vec2 d=q*r*.0065;
vec3 c=texture2D(img,uv).rgb;
float z=depthAt(uv);
c.rb=vec2(texture2D(img,uv+d).r,texture2D(img,uv-d).b);
if(quality4>=1.){
float occ=0.;vec3 bloom=vec3(0.);
for(int i=0;i<8;i++){
float a=float(i)*2.399;
vec2 off=vec2(cos(a),sin(a))*pix*(2.+float(i)*1.22);
float p=depthAt(uv+off);
float delta=(z-p)/max(z,.001);
occ+=smoothstep(.016,.085,delta)*(1.-smoothstep(.13,.38,delta));
bloom+=max(vec3(0.),texture2D(img,uv+off*2.).rgb-.72);}
c*=1.-occ*.058;
c+=bloom*.047;
}
float focus=depthAt(vec2(.5));
float blur=quality4>=2.?min(1.,abs(.32/z-.32/focus)):0.;
vec2 offset=q*.041*min(speed+sway*.4,1.)+blur*pix*2.;
c=mix(c,(texture2D(img,uv+offset).rgb+texture2D(img,uv-offset).rgb)*.5,min(.65,r+blur));
float glare=length(uv-sun4);c+=vec3(1.,.85,.61)*(.19*exp(-glare*5.)+1.2*exp(-glare*68.))*smoothstep(10.,60.,z);
c*=exposure4;
c=mix(c,vec3(dot(c,vec3(.26,.64,.1))),.105+bw*.895);
c=pow(max(c,vec3(0.)),vec3(.464))*1.086-.026;
c=c*vec3(1.021,1.,.966)+vec3(-.009,.003,.019);
float dirt=rand(floor(v*vec2(190.,95.)));
c*=1.-smoothstep(.995,1.,dirt)*.12*smoothstep(.1,.28,r);
c*=1.-.78*smoothstep(.273,.535,r);
if(blend4>.01){vec3 h=texture2D(hist,v).rgb;c=mix(c,clamp(h,c-.06,c+.06),blend4);}
c+=(rand(v+t)-.5)*(.025+hit*.56)+.004*sin(v.y*2450.)+.009*(line-.5);
if(night>.5)c=dot(c,vec3(.3,.6,.1))*vec3(.68,2.25,1.21);gl_FragColor=vec4(c,1.);}
`,
  });
post.add(new T.Mesh(new T.PlaneGeometry(2, 2), shader));
let res = 1;
const ctx = $("props").getContext("2d");
function resize() {
  let w = innerWidth,
    h = innerHeight,
    k = Math.min(
      devicePixelRatio,
      1.5,
      Math.sqrt(
        ([480000, 1000000, 1680000, 2800000][cfg.quality] * res) / w / h,
      ),
    );
  ren.setSize(w * k, h * k, false);
  rt.setSize(Math.floor(w * k), Math.floor(h * k));
  cam.aspect = w / h;
  cam.fov = w < h ? 95 : 70;
  cam.updateProjectionMatrix();
  ctx.canvas.width = w;
  ctx.canvas.height = h;
}
onresize = resize;
resize();
function props(t) {
  let w = innerWidth,
    h = innerHeight;
  ctx.clearRect(0, 0, w, h);
  for (let side of [1, -1]) {
    ctx.save();
    ctx.translate(w * (side === 1 ? 0.14 : 0.86), h * 0.845);
    ctx.scale(side * Math.min(w / 1350, h / 740), Math.min(w / 1350, h / 740));
    ctx.filter = "blur(2px)";
    function rect(x, y, a, b, c) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, a, b);
    }
    ctx.save();
    ctx.rotate(-0.85);
    rect(-27, 0, 54, 400, "#32313a");
    rect(-22, 0, 12, 400, "#45444b");
    ctx.restore();
    rect(-35, 7, 70, 54, "#22212a");
    rect(-35, 17, 70, 6, "#762e36");
    rect(-25, -1, 50, 12, "#373643");
    rect(-11, -13, 22, 16, "#aaaab3");
    for (let i = 0; i < 15; i++) {
      ctx.save();
      ctx.scale(1, 0.24);
      ctx.rotate(t * 37 + i * 0.16);
      rect(-226, -20, 452, 40, "rgba(200,201,214,.052)");
      ctx.restore();
    }
    ctx.restore();
  }
}
let audio,
  gain,
  osc,
  muted = false;
function audioStart() {
  if (!window.AudioContext) return;
  if (!audio) {
    audio = new AudioContext();
    gain = audio.createGain();
    gain.gain.value = 0;
    gain.connect(audio.destination);
    osc = audio.createOscillator();
    osc.type = "triangle";
    osc.connect(gain);
    osc.start();
  }
  audio.resume();
}
function boom() {
  if (!audio || muted) return;
  let b = audio.createBuffer(1, 22050, 44100),
    a = b.getChannelData(0);
  for (let i = 0; i < a.length; i++)
    a[i] = (Math.random() - 0.5) * Math.exp(-i / 3800);
  let s = audio.createBufferSource(),
    f = audio.createBiquadFilter();
  s.buffer = b;
  f.frequency.value = 520;
  s.connect(f).connect(audio.destination);
  s.start();
}
const keys = {},
  sticks = [
    { x: 0, y: 0 },
    { x: 0, y: 0 },
  ];
function reset() {
  for (let k in keys) keys[k] = false;
  sticks.forEach((s) => {
    s.id = null;
    s.el.parentElement.classList.remove("pressed");
    s.x = s.y = 0;
    s.el.style.transform = "";
  });
}
["left", "right"].forEach((id, i) => {
  let el = $(id),
    s = sticks[i];
  s.el = el.firstChild;
  function move(e) {
    if (s.id !== e.pointerId) return;
    let b = el.getBoundingClientRect(),
      x = e.clientX - b.x - b.width / 2,
      y = e.clientY - b.y - b.width / 2,
      r = b.width * 0.34,
      k = Math.max(r, Math.hypot(x, y));
    s.x = x / k;
    s.y = y / k;
    s.el.style.transform = "translate(" + s.x * r + "px," + s.y * r + "px)";
  }
  el.onpointerdown = (e) => {
    s.id = e.pointerId;
    el.setPointerCapture(e.pointerId);
    move(e);
  };
  el.onpointermove = move;
  el.onlostpointercapture = (e) => {
    if (s.id === e.pointerId) {
      s.id = null;
      s.el.parentElement.classList.remove("pressed");
      s.x = s.y = 0;
      s.el.style.transform = "";
    }
  };
});
const axis = (a, b, x) =>
  T.MathUtils.clamp((keys[a] ? 1 : 0) - (keys[b] ? 1 : 0) + x, -1, 1);
let echoLevel;
let phase = "intro",
  clock = 0,
  age = 0,
  elapsed = 0,
  paused = false,
  done = false,
  tour = false,
  noise = 0,
  bank = 0,
  yaw = 0,
  pitch = 0,
  vel = new V(),
  origin = new V(),
  goal = new V(),
  score = 0,
  crashes = 0,
  laps = 0,
  hit = null,
  record = [],
  last = 0,
  ambient,
  rec,
  chunks = [],
  replaying = false,
  rtime = 0,
  back,
  frames = 0,
  avg = 0;
function effects() {
  let c = document.createElement("canvas");
  c.width = c.height = 128;
  let g = c.getContext("2d"),
    gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "#fff");
  gr.addColorStop(1, "#fff0");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  let tex = new T.CanvasTexture(c);
  for (let e of [...entities, { v: pilot.root, kind: "npc" }]) {
    let m = new T.Mesh(
        new T.PlaneGeometry(1, 1),
        new T.MeshBasicMaterial({
          map: tex,
          color: 0x090909,
          transparent: true,
          opacity: 0.78,
          depthWrite: false,
        }),
      ),
      k = e.kind === "vehicle" ? 5 : e.kind === "prop" ? 2 : 1.2;
    m.rotation.x = -half;
    m.position.y = 0.081;
    m.renderOrder = 3;
    m.scale.set(k * 1.5, k * 2.2, 1);
    if (e.kind === "vehicle") {
      for (let s of [-1, 1]) {
        let shade = m.clone();
        shade.position.x = s * 1.5;
        shade.scale.set(1.85, 7.5, 1);
        shade.renderOrder = 4;
        e.v.add(shade);
      }
    }
    e.v.add(m);
    e.v.traverse(
      (a) => (a.castShadow = !!(cfg.quality >= 2 && a.isMesh && a !== m)),
    );
  }
  drone.traverse((a) => (a.castShadow = cfg.quality >= 2));
  for (let i = 0; i < 42; i++) {
    let s = new T.Sprite(
      new T.SpriteMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        color: i < 30 ? 0x363637 : 0xd4c6aa,
        opacity: 0.37,
      }),
    );
    scene.add(s);
    mist.push(s);
  }
  for (let i = 0; i < 34; i++) {
    let m = piece(
      scene,
      0,
      0,
      0,
      0.14,
      0.16,
      0.23,
      i % 3 ? 0x51443b : 0xff8528,
    );
    m.visible = false;
    debris.push(m);
  }
  if (
    cfg.cycle ||
    cfg.weather === 1 ||
    cfg.weather === 2 ||
    cfg.weather === 4
  ) {
    let a = Array.from({ length: 3600 }, () => rnd() * 50 - 25),
      geom = new T.BufferGeometry();
    geom.setAttribute("position", new T.Float32BufferAttribute(a, 3));
    dust = new T.Points(
      geom,
      new T.PointsMaterial({
        map: tex,
        color: cfg.weather === 4 ? 0xe7bf82 : white,
        size: cfg.weather === 2 ? 0.1 : 0.055,
        opacity: 0.66,
        transparent: true,
      }),
    );
    scene.add(dust);
    dust.visible = ![0, 3].includes(cfg.weather);
  }
  if (cfg.weather === 1 || cfg.map === 0 || cfg.map === 1)
    for (let i = 0; i < 28; i++) {
      let m = new T.Mesh(
        new T.CircleGeometry(1, 14),
        new T.ShaderMaterial({
          transparent: true,
          uniforms: {
            pano: { value: skytex },
            tone: { value: new T.Color(colors[cfg.day]) },
          },
          vertexShader:
            "varying vec3 wp;varying vec2 tc;void main(){tc=uv;wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}",
          fragmentShader: `varying vec3 wp;varying vec2 tc;uniform sampler2D pano;uniform vec3 tone;void main(){vec3 d=reflect(normalize(wp-cameraPosition),vec3(0.,1.,0.));float f=sin(wp.z*21.+wp.x*10.)*.018;vec3 a=texture2D(pano,vec2(atan(d.x,d.z)*.637,.22+.66*d.y+f)).rgb;gl_FragColor=vec4(a*tone*.53,.43*(1.-smoothstep(.33,.49,length(tc-.5)+f*4.)));}`,
        }),
      );
      m.position.set(
        (i % 2 ? 1 : -1) * (3.5 + rnd() * 3),
        0.061,
        rnd() * 228 - 114,
      );
      m.rotation.x = -half;
      m.scale.set(0.4 + rnd(), 1 + rnd() * 2, 1);
      scene.add(m);
    }
}
function atm(dt, t) {
  wind.value = t;
  cloth.forEach((f) => {
    let p = f.geometry.attributes.position;
    for (let i = 0; i < p.count; i++)
      p.setZ(i, 0.1 * (p.getX(i) + 1.5) * Math.sin(t * 4 - p.getX(i) * 4));
    p.needsUpdate = true;
  });
  mist.forEach((m, i) => {
    let k = (i * 0.137 + t * 0.063) % 1,
      j = i % 3;
    if (i < 30) {
      m.position.set([-65, 80, 28][j] + k * 14, k * 44 + 5, [-100, 65, -40][j]);
      m.scale.setScalar(9 + k * 29);
      m.material.opacity = 0.56 * (1 - k);
    } else {
      m.visible = phase === "intro" && age > 6 && age < 11;
      let l = age - 6;
      m.position.set(
        Math.sin(i * 8) * l,
        0.2 + l * 0.16,
        110 + Math.cos(i * 8) * l,
      );
      m.scale.setScalar(l * 1.7);
      m.material.opacity = 0.6 - l * 0.12;
    }
  });
  if (dust) {
    dust.position.copy(P);
    let p = dust.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      p.setY(
        i,
        ((p.getY(i) + 75 - dt * (cfg.weather === 1 ? 26 : 3)) % 50) - 25,
      );
      p.setX(
        i,
        ((p.getX(i) + 25 + dt * (cfg.weather === 4 ? 17 : 1)) % 50) - 25,
      );
    }
    p.needsUpdate = true;
  }
  light.intensity = Math.max(0, light.intensity - dt * 270);
  if (Math.floor(t / 11) !== Math.floor((t - dt) / 11)) {
    light.position.set(-65, 9, -100);
    light.intensity = 165;
    boom();
  }
  for (let e of entities) {
    if (!replaying && e.until && clock > e.until) {
      e.v.visible = true;
      e.until = 0;
    }
    if (e.stopped) continue;
    if (e.s) {
      if (animatePerson(e, t)) continue;
      let a = t * (e.i % 2 ? 0.55 : 0.31) + e.i;
      e.v.position.z = e.base.z + 7 * Math.sin(a);
      e.v.rotation.y = Math.cos(a) > 0 ? 0 : Math.PI;
      e.s.pose(a * 14, clamp(Math.abs(Math.sin(a)) * 8 - 6.9, 0, 1));
    } else if (e.i < 5 && e.kind === "vehicle") {
      let a = t * 0.156 + e.i;
      e.v.position.z = e.base.z + Math.sin(a) * (e.i === 0 ? 6 : 12);
      e.v.rotation.y = Math.cos(a) > 0 ? -0.47 : Math.PI - 0.47;
    }
  }
}
function sound() {
  if (muted) return;
  audioStart();
  if (!audio) return;
  let b = audio.createBuffer(1, 88200, 44100),
    a = b.getChannelData(0);
  for (let i = 0; i < a.length; i++) a[i] = Math.random() - 0.5;
  let s = audio.createBufferSource(),
    f = audio.createBiquadFilter();
  s.buffer = b;
  s.loop = true;
  ambient = audio.createGain();
  ambient.gain.value = 0;
  f.frequency.value = 820;
  s.connect(f).connect(ambient).connect(audio.destination);
  s.start();
  let echo = audio.createDelay(),
    vol = audio.createGain();
  echoLevel = vol;
  echo.delayTime.value = 0.19;
  vol.gain.value = 0.19;
  gain.connect(echo).connect(vol).connect(audio.destination);
}
function radio(start) {
  if (muted || !window.speechSynthesis) return;
  let msg = new SpeechSynthesisUtterance(
    start
      ? L("Merkez, bağlantı kuruldu.", "Control, signal acquired.")
      : L("Bağlantı kesildi.", "Signal lost."),
  );
  msg.lang = L("tr-TR", "en-US");
  msg.rate = 1.12;
  msg.volume = 0.43;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(msg);
}
function launch() {
  noise = 0;
  phase = "intro";
  pilot.root.rotation.y = 2.52;
  age = 0;
  yaw = bank = pitch = 0;
  vel.setScalar(0);
  tour = false;
  hit = null;
  drone.visible = true;
  drone.position.y = 0.135;
  reset();
  record = [];
  debris.forEach((m) => (m.visible = false));
  ren.shadowMap.needsUpdate = true;
}
function fly() {
  phase = "flight";
  age = 0;
  drone.visible = false;
  P.set(0, 3.7, 110);
  pitch = -0.1;
  noise = 0.23;
  radio(true);
  briefing();
  tour = cfg.mode === 6;
  ren.shadowMap.needsUpdate = true;
}
function external(t) {
  let k = clamp((t - 2.3) / 2.4, 0, 1);
  pilot.pose(t, 0.94, k);
  P.set(0.79 - k * 1.02, 0.55 + k * 0.71, 109.17 + k * 0.68);
  cam.lookAt(-0.35 - 0.28 * k, 0.63 + 0.59 * k, 110.52 + 0.38 * k);
}
function intro() {
  if (age < 5.2) {
    external(age);
    P.x += Math.sin(age * 0.6) * 0.08;
    if (age > 4.9) noise = (age - 4.9) * 2.5;
  } else {
    pilot.pose(clock, 0.94);
    drone.visible = false;
    noise = clamp((5.8 - age) * 2, 0, 1);
    let k = clamp((age - 7) / 4, 0, 1);
    P.set(0, 0.19 + 3.51 * k * k * (3 - 2 * k), 110);
    cam.rotation.set(-0.1 * k, 0, 0.013 * Math.sin(age * 33) * k, "YXZ");
    if (age > 11) fly();
  }
  rotors.forEach((r) => (r.rotation.y = clock * 6));
}
function crash(e) {
  phase = "loss";
  age = 0;
  hit = e;
  crashes++;
  noise = 0.65;
  boom();
  radio(false);
  light.position.copy(P);
  light.intensity = 185;
  reset();
  if (!impact(e) && e && e.kind !== "ally") {
    e.v.visible = false;
    e.until = 0;
    if (e.kind === "vehicle" || e.kind === "prop") {
      let xp = e.kind === "vehicle" ? 100 : 15;
      cfg.xp += xp;
      save();
      score += xp;
    }
    if (!cfg.mode && e.v === vehicles[laps]) {
      laps++;
      if (laps === 3) {
        cfg.wins++;
        save();
      }
    }
  }
  for (let m of debris) {
    m.visible = true;
    if (m.userData.glass) {
      m.userData.glass = false;
      m.material.color.set(0x57483f);
      m.scale.set(0.16, 0.16, 0.22);
    }
    m.position.copy(P);
    m.userData.v = new V(rnd() * 13 - 6, 2 + rnd() * 7, rnd() * 13 - 6);
  }
  $("flash").animate(
    [{ opacity: 1, background: "#ffbf71" }, { opacity: 0 }],
    350,
  );
  ren.shadowMap.needsUpdate = true;
}
function move(dt) {
  if (cfg.observer && socket?.readyState === 1) return;
  steering(dt);
  if (tour || hasRoute()) return;
  if (P.y <= 0.2) {
    crash(null);
    return;
  }
  for (let e of entities) {
    if (
      e.hurt != null ||
      !e.v.visible ||
      e.kind === "ally" ||
      (!cfg.mode && e.kind === "vehicle" && e.v !== vehicles[laps])
    )
      continue;
    let d = e.v.position,
      k = e.kind === "vehicle" ? 2 : e.s ? 0.52 : 0.94;
    if (
      Math.abs(P.x - d.x) < k &&
      Math.abs(P.z - d.z) < k * 1.5 &&
      P.y < (k === 2 ? 2.65 : 1.85)
    ) {
      crash(e);
      return;
    }
  }
  for (let [x, y, z, w, h, d] of walls)
    if (
      Math.abs(P.x - x) < w + 0.18 &&
      Math.abs(P.y - y) < h + 0.18 &&
      Math.abs(P.z - z) < d + 0.18
    ) {
      crash(null);
      return;
    }
}
function step(dt) {
  clock += dt;
  age += dt;
  noise = Math.max(0, noise - dt * 1.45);
  if (phase === "intro") intro();
  else if (phase === "flight") {
    if (cfg.observer && socket?.readyState === 1) return;
    elapsed += dt;
    stats(dt);
    checkpoint(dt);
    if (done) return;
    if (!cfg.mode && elapsed >= 360) {
      finish();
      return;
    }
    for (let i = 0, n = Math.ceil(dt / 0.018); i < n && phase === "flight"; i++)
      move(dt / n);
    record.push([clock, P.clone(), cam.quaternion.clone()]);
    while (record.length && clock - record[0][0] > 10) record.shift();
  } else {
    if (age < 1.15) {
      P.y += dt * 2;
      P.z += dt * 3;
      for (let m of debris) {
        let v = m.userData.v;
        v.y -= dt * 15;
        m.position.addScaledVector(v, dt);
        m.rotation.x += dt * 6;
        if (m.position.y < 0.15) {
          m.position.y = 0.15;
          v.y *= -0.4;
        }
      }
    } else {
      endScene(age - 1.15);
      noise = Math.max(0, 1.7 - age);
    }
    if (age > 4) {
      if (laps === 3) finish();
      else launch();
    }
  }
}
function pause() {
  if (paused || !started) return;
  if (rec?.state === "recording") {
    rec.stop();
    txt("rec", "REC");
  }
  save();
  paused = true;
  reset();
  if (gain) gain.gain.value = 0;
  if (ambient) ambient.gain.value = 0;
  $("sheet").hidden = false;
  $("hud").hidden = true;
  txt(
    "title",
    done
      ? result || laps === 3
        ? L("Görev tamam", "Mission complete")
        : L("Süre doldu", "Time up")
      : L("Duraklatıldı", "Paused"),
  );
  txt(
    "stats",
    (result || names()[cfg.mode]) +
      " · " +
      (hasRoute()
        ? progress + "/" + points.length
        : cfg.mode
          ? "∞"
          : laps + "/3") +
      "  ·  " +
      Math.floor(elapsed) +
      " s  ·  " +
      crashes +
      L(" çarpışma", " impacts") +
      "  ·  +" +
      score +
      " XP",
  );
  $("resume").hidden = done;
  $("replay").hidden = record.length < 2;
}
function finish() {
  archive();
  done = true;
  pause();
}
function resume() {
  paused = false;
  $("sheet").hidden = true;
  $("hud").hidden = false;
  last = performance.now();
}
$("pause").onclick = pause;
$("resume").onclick = resume;
$("home").onclick = () => {
  if (!done) archive();
  location.reload();
};
$("skip").onclick = () => {
  if (replaying) endReplay();
  else if (phase === "intro") fly();
  else if (laps === 3) finish();
  else launch();
};
$("camera").onclick = () => {
  if (cfg.mode) {
    tour = !tour;
    reset();
    vel.setScalar(0);
    if (
      !tour &&
      walls.some(
        ([x, y, z, w, h, d]) =>
          Math.abs(P.x - x) < w &&
          Math.abs(P.z - z) < d &&
          Math.abs(P.y - y) < h,
      )
    )
      fly();
  }
};
$("replay").onclick = () => {
  back = [
    P.clone(),
    cam.quaternion.clone(),
    hit?.v.visible,
    debris.map((d) => d.visible),
  ];
  if (hit) hit.v.visible = true;
  debris.forEach((d) => (d.visible = false));
  replaying = true;
  rtime = record[0][0];
  resume();
};
function endReplay() {
  drone.visible = false;
  drone.position.set(0, 0.137, 110);
  drone.rotation.set(0, Math.PI, 0);
  replaying = false;
  if (hit) hit.v.visible = back[2];
  debris.forEach((d, i) => (d.visible = back[3][i]));
  P.copy(back[0]);
  cam.quaternion.copy(back[1]);
  pause();
}
function replay(dt) {
  rtime += dt * 0.5;
  let i = record.findIndex((r) => r[0] >= rtime);
  if (i < 0) {
    endReplay();
    return;
  }
  let b = record[i],
    a = record[Math.max(0, i - 1)],
    k = (rtime - a[0]) / (b[0] - a[0] || 1);
  P.lerpVectors(a[1], b[1], k);
  cam.quaternion.slerpQuaternions(a[2], b[2], k);
}
onkeydown = (e) => {
  if ($("panel").open) return;
  if (e.code === "Escape" && !e.repeat) {
    if (replaying) endReplay();
    else if (paused && !done) resume();
    else pause();
  }
  keys[e.code] = true;
};
onkeyup = (e) => (keys[e.code] = false);
onblur = () => {
  if (replaying) endReplay();
  else pause();
};
document.onvisibilitychange = () => {
  if (document.hidden) onblur();
};
$("rec").onclick = () => {
  try {
    if (rec?.state === "recording") {
      rec.stop();
      txt("rec", "REC");
      return;
    }
    capSize();
    chunks = [];
    rec = new MediaRecorder(cap.captureStream(30));
    rec.ondataavailable = (e) => chunks.push(e.data);
    rec.onstop = () => {
      let a = $("download");
      a.hidden = false;
      a.href = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType }));
      a.download = "Sahin." + (rec.mimeType.includes("mp4") ? "mp4" : "webm");
      pause();
    };
    rec.start();
    txt("rec", "■");
  } catch {
    txt("rec", "N/A");
  }
};
function hud() {
  let flight = phase === "flight" && !replaying,
    fpv = replaying || flight || (phase === "intro" && age >= 5.2);
  for (let k of ["cross", "power", "score", "time", "call"])
    $(k).hidden = !fpv || tour;
  for (let k of ["left", "right"])
    $(k).hidden = !flight || (cfg.hand === 2 && k === "left");
  $("tools").hidden = (!flight && phase !== "loss") || replaying;
  $("rec").hidden = !flight;
  $("snap").hidden = !flight;
  $("camera").hidden = !cfg.mode || !flight || hasRoute();
  $("skip").hidden = flight;
  txt(
    "skip",
    replaying ? L("Tekrarı bitir", "Exit replay") : L("Atla", "Skip"),
  );
  txt(
    "caption",
    replaying
      ? "REPLAY  ×0.5"
      : tour
        ? L("Serbest kamera", "Free camera")
        : phase === "loss"
          ? L("SİNYAL KESİLDİ", "SIGNAL LOST")
          : phase === "intro" && age < 5.2
            ? (cfg.nation ? "KARSIA ▲" : "ARVEN ◆") + "  /  0" + (cfg.map + 1)
            : "",
  );
  let m = $("mark");
  m.hidden = !flight || (cfg.mode && !hasRoute()) || laps >= 3 || done;
  if (!m.hidden) {
    let v = (
        hasRoute()
          ? points[progress].clone()
          : vehicles[laps].position.clone().add(new V(0, 2.3, 0))
      ).project(cam),
      x = v.x,
      y = v.y;
    if (v.z > 1) {
      x = x > 0 ? -2 : 2;
      y = 0;
    }
    let r = Math.max(1, Math.abs(x) / 0.89, Math.abs(y) / 0.77);
    m.style.left = 50 + (50 * x) / r + "%";
    m.style.top = 50 - (50 * y) / r + "%";
    m.textContent = r > 1 ? "➤" : "◇";
    m.style.transform =
      "translate(-50%,-50%) rotate(" +
      (r > 1 ? -Math.atan2(y, x * cam.aspect) : 0) +
      "rad)";
  }
  txt("power", "▰ " + (cfg.mode ? "∞" : Math.ceil(100 - elapsed / 3.6) + "%"));
  txt(
    "score",
    "▂▄▆ " +
      (hasRoute()
        ? progress + "/" + points.length
        : cfg.mode
          ? score + " XP"
          : laps + "/3"),
  );
  txt(
    "time",
    [Math.floor(elapsed / 60), Math.floor(elapsed % 60)]
      .map((n) => String(n).padStart(2, "0"))
      .join(":"),
  );
  if (fpv && !tour && !(replaying && cfg.director)) {
    props(clock);
    if (cfg.weather === 1)
      for (let i = 1; i < 38; i++) {
        ctx.beginPath();
        ctx.arc(
          (Math.sin(i * 9) * 0.5 + 0.5) * innerWidth,
          (i * 89 + clock * 13) % innerHeight,
          (i % 6) + 2,
          0,
          5,
        );
        ctx.strokeStyle = "#ffffff61";
        ctx.stroke();
      }
  } else ctx.clearRect(0, 0, innerWidth, innerHeight);
}
function frame(ms) {
  requestAnimationFrame(frame);
  if (paused) return;
  let raw = (ms - last) / 1000;
  if (raw < 0.96 / (cfg.fps ? 60 : 30)) return;
  last = ms;
  let dt = Math.min(0.12, raw);
  if (cfg.auto) {
    avg += raw;
    if (++frames >= 45) {
      let old = res;
      res = clamp(
        res * (avg / frames > 0.046 ? 0.8 : avg / frames < 0.023 ? 1.09 : 1),
        0.43,
        1,
      );
      if (old !== res) resize();
      avg = frames = 0;
    }
  }
  if (replaying) replay(dt);
  else step(dt);
  if (paused) return;
  online(dt);
  replayCamera();
  atm(dt, replaying ? rtime : clock);
  environment(dt, clock);
  atmosphere();
  cleanGlass(dt);
  if (gain) {
    if (echoLevel) echoLevel.gain.value = cfg.map < 2 && P.y < 14 ? 0.33 : 0.04;
    gain.gain.value =
      phase === "flight"
        ? 0.046
        : phase === "intro"
          ? clamp((age - 6) * 0.02, 0, 0.046)
          : 0;
    osc.frequency.value = 135 + vel.length() * 5 + Math.sin(clock * 25) * 3;
    ambient.gain.value =
      0.027 +
      vel.length() * 0.003 +
      noise * 0.33 +
      (phase === "intro" ? 0.045 * (1 + Math.sin(age * 3)) : 0);
  }
  sky.position.copy(P);
  sky.position.y += 126;

  animate4(dt, clock);
  render4(dt);
  shader.uniforms.t.value = ms / 1000;
  shader.uniforms.hit.value = noise;
  shader.uniforms.bw.value = cfg.mono;
  shader.uniforms.speed.value = ((vel.length() / 19) * cfg.blur) / 65;
  shader.uniforms.night.value = +(cfg.mode === 4);
  composite4();
  if (rec?.state === "recording") capture();
  hud();
}
$("go").onclick = () => {
  if (started) return;
  initialEnv = {
    weather: cfg.weather,
    day: cfg.day,
    fps: cfg.fps,
    quality: cfg.quality,
  };
  started = true;
  modelRen.dispose();
  muted = !cfg.sound;
  if (cfg.mode === 4) cfg.day = 3;
  if (cfg.economy) {
    cfg.fps = 0;
    cfg.quality = 0;
  }
  if (!cfg.visited.includes(cfg.map)) cfg.visited.push(cfg.map);
  sound();
  enrich();
  world();
  details();
  polish();
  course();
  resize();
  pads();
  if (cfg.server && !preview) connect();
  $("menu").hidden = true;
  $("hud").hidden = false;
  $("hud").style.setProperty("--size", cfg.size + "vmin");
  $("hud").style.setProperty("--opacity", cfg.opacity / 100);
  launch();
  if (preview) {
    fly();
    record = preview.map((a) => [
      a[0],
      new V().fromArray(a, 1),
      new T.Quaternion().fromArray(a, 4),
    ]);
    $("replay").click();
  }
  last = performance.now();
  requestAnimationFrame(frame);
};
T.DefaultLoadingManager.onLoad = () => {
  $("go").disabled = false;
};

paint();
if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js").catch(() => {});
let breath,
  leaves = [],
  paneList = [],
  rabbits = [],
  lens,
  cyan,
  impactCenter,
  newShot = 0;
function polish() {
  breath = mist[0].clone();
  breath.material = breath.material.clone();
  breath.material.color.set(0xeef9ff);
  scene.add(breath);
  for (let j = 0; j < 17; j++) {
    let m = piece(
      scene,
      0,
      0,
      0,
      0.06,
      0.013,
      0.13,
      j % 2 ? 0x937235 : 0x887344,
      ball,
    );
    leaves.push(m);
  }
  for (let i = 0; i < 4; i++) {
    let r = group(scene);
    piece(r, 0, 0.22, 0, 0.31, 0.35, 0.53, 0x927d64, ball);
    piece(r, 0, 0.4, 0.2, 0.24, 0.25, 0.26, metal, ball);
    for (let j of [-1, 1])
      piece(
        r,
        j * 0.06,
        0.55,
        0.18,
        0.067,
        0.26,
        0.08,
        metal,
        ball,
        -0.31,
        0,
        j * 0.23,
      );
    bake(r);
    rabbits.push(r);
  }
  for (let i = 0; i < 6; i++) {
    let z = 50 - i * 27,
      x = i % 2 ? 7.1 : -6.8;
    let glass = piece(scene, x, 1.54, z, 2.65, 2.85, 0.045, 0xccedf6);
    glass.material.transparent = true;
    glass.material.opacity = 0.12;
    paneList.push(glass);
    for (let j of [-1, 1])
      piece(scene, x + j * 1.36, 1.5, z, 0.082, 3, 0.08, metal);
    piece(scene, x, 3, z, 2.82, 0.12, 0.09, metal);
  }
  if (cfg.mode === 1)
    for (let k of cfg.destroyed[cfg.map] || []) {
      let e = entities[k];
      if (!e || e.kind === "npc" || e.kind === "ally") continue;
      e.v.visible = false;
      e.stopped = true;
      if (e.kind === "vehicle") burn(e);
    }
  let bg = group(hangar);
}
function atmosphere() {
  let p = (clock * 0.54) % 1;
  breath.visible =
    (cfg.map === 2 || cfg.weather === 2) && phase === "intro" && age < 5;
  breath.position.set(-0.53, 1.27 + p * 0.19, 110.57 - p * 0.52);
  breath.scale.setScalar(0.11 + p * 0.4);
  breath.material.opacity = 0.42 * (1 - p);
  leaves.forEach((m, i) => {
    m.visible = phase === "intro" && age > 6.5;
    let k = Math.max(0, age - 6.5);
    m.position.set(
      Math.sin(i * 4) * (k + 0.4),
      0.1 + Math.abs(Math.sin(k * 4 + i)) * 0.28,
      110 + Math.cos(i * 4) * k,
    );
    m.rotation.set(k * 5, i, k * 4);
  });
  rabbits.forEach((r, i) => {
    r.position.set(
      i % 2 ? 7 : -7,
      0.06 + 0.2 * Math.abs(Math.sin(clock * 6)),
      62 - i * 36 + Math.sin(clock * 0.47) * 5,
    );
    r.rotation.y = Math.cos(clock * 0.47) > 0 ? 0 : Math.PI;
  });
  if (phase === "flight" && cfg.mode < 2 && !tour && !replaying)
    for (let m of paneList)
      if (
        m.visible &&
        P.y < 3 &&
        Math.abs(P.z - m.position.z) < 0.4 &&
        Math.abs(P.x - m.position.x) < 1.36
      ) {
        m.visible = false;
        noise = 0.29;
        buzz(12);
        for (let d of debris) {
          d.visible = true;
          d.position.copy(P);
          d.userData.glass = true;
          d.userData.v = new V(rnd() * 6 - 3, rnd() * 5, -rnd() * 4);
          d.scale.set(0.08, 0.03, 0.13);
          d.material.color.set(0xaacfd9);
        }
      }
}
function cleanGlass(dt) {
  if (phase === "flight")
    for (let d of debris)
      if (d.userData.glass && d.visible) {
        let v = d.userData.v;
        v.y -= dt * 10;
        d.position.addScaledVector(v, dt);
        d.rotation.z += dt * 5;
        if (d.position.y < 0.1) d.visible = false;
      }
}
function endScene(t) {
  external(4.6 - Math.min(2, t) * 0.81);
  pilot.pose(clock, 0.93, clamp(1 - t * 0.6, 0, 1));
  pilot.root.rotation.y = 2.52 + Math.sin(t * 2) * 0.33;
}
function decorateDrone() {
  for (let s of [-1, 1]) {
    for (let i = 0; i < 7; i++)
      piece(
        drone,
        s * 0.074,
        0.004,
        -0.107 + i * 0.028,
        0.005,
        0.022,
        0.015,
        0x878a81,
      );
    for (let j of [-1, 1]) {
      piece(
        drone,
        s * 0.205,
        0.054,
        j * 0.186,
        0.014,
        0.029,
        0.014,
        0xc59358,
        pipe,
      );
      piece(
        drone,
        s * 0.191,
        0.004,
        j * 0.156,
        0.012,
        0.038,
        0.012,
        0xa9b1ac,
        pipe,
      );
    }
    piece(
      drone,
      s * 0.044,
      -0.025,
      0.182,
      0.013,
      0.039,
      0.013,
      0xcacac3,
      pipe,
      half,
    );
  }
}
decorateDrone();
function biome(n) {
  if (n === 2 || n === 3) {
    for (let s of [-1, 1])
      for (let j = 0; j < 50; j++) {
        let z = 135 - j * 5.5,
          x = s * (9 + rnd() * 3);
        if (n === 2)
          add(
            x,
            0.014,
            z,
            4 + rnd() * 4,
            0.49 + rnd() * 0.84,
            6 + rnd() * 3,
            0xc3c7c8,
            "plain",
            ball,
          );
        if (n === 3) {
          let h = 8 + rnd() * 9;
          tuft(x, z, h * 0.79, h, j % 2 ? "fir" : "poplar", 0xe6e2c9);
          tuft(x - s * 1.4, z, 3.5, 1.42, "bush");
        }
        if (n === 2 && j % 7 === 0) tuft(x, z, 6, 9, "fir", white);
      }
  }
  if (n === 4) {
    scene.fog.color.set(0xd8c7ad);
    for (let j = 0; j < 140; j++) {
      let x = (j % 2 ? 1 : -1) * (8 + rnd() * 38),
        z = rnd() * 250 - 125;
      add(
        x,
        0.02,
        z,
        1 + rnd() * 6,
        1.4 * rnd(),
        1 + rnd() * 5,
        0xc49a6f,
        "debris",
        ball,
        0,
        rnd() * 3,
        0.13,
      );
    }
    for (let s of [-1, 1])
      for (let j = 0; j < 14; j++) {
        let h = 9 + rnd() * 22;
        add(
          s * (79 + rnd() * 36),
          0,
          145 - j * 23,
          48,
          h * 2,
          48,
          0xbd9d71,
          "plain",
          ball,
        );
      }
  }
  if (n === 5) {
    for (let s of [-1, 1])
      for (let j = 0; j < 45; j++) {
        add(
          s * 14.75,
          0.18,
          j * 6 - 135,
          0.25,
          0.42,
          0.25,
          0xe7b546,
          "plain",
          pipe,
        );
        if (j < 7)
          add(s * (2 + j * 1.52), 0.063, 86, 0.85, 0.015, 7.25, 0xc7c6bf);
      }
    for (let s of [-1, 1])
      for (let j = 0; j < 5; j++) {
        let z = -104 + j * 54;
        for (let k = -3; k <= 3; k++)
          add(19.46 * s, 5, z + k * 3.22, 0.17, 10, 0.16, dark);
        add(19.2 * s, 10, z, 0.6, 0.58, 26, 0x515256);
      }
  }
}

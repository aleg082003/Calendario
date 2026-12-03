/* =====================================================================
   Minijuego: Bruno (el yorkshire) corre hasta su comedero saltando
   a Gata, a Virgilio y a María, y recogiendo dientes ensarrados.
   Toca la pantalla (o espacio) para saltar.
   No hace falta tocar este archivo: los textos están en contenido.js
   ===================================================================== */
(function () {
  var LW = 600, LH = 360, GROUND = 300;     // tamaño "lógico" del juego
  var META = 7500;                          // distancia hasta llegar a María
  var GRAV = 2300, SALTO = 840;

  var CSS = `
  .yk { position: fixed; inset: 0; z-index: 60; display: flex; flex-direction: column;
        align-items: center; justify-content: center; gap: 10px;
        background: #fbf3e8; touch-action: none; -webkit-user-select: none; user-select: none;
        padding: calc(12px + env(safe-area-inset-top)) max(12px, env(safe-area-inset-right))
                 calc(12px + env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); }
  .yk[hidden] { display: none; }
  .yk-close { position: absolute; top: calc(8px + env(safe-area-inset-top)); right: max(10px, env(safe-area-inset-right));
              border: 0; background: rgba(58,31,29,.08); color: #3a1f1d; width: 40px; height: 40px;
              border-radius: 50%; font-size: 24px; line-height: 1; cursor: pointer; z-index: 2; }
  .yk-stage { position: relative; }
  .yk canvas { display: block; border-radius: 16px; box-shadow: 0 12px 30px rgba(58,31,29,.18); }
  .yk-hint { margin: 0; font-family: "Caveat", cursive; font-size: 22px; color: #7a5a55; text-align: center; }
  .yk-panel { position: absolute; inset: 0; display: grid; place-items: center; padding: 12px;
              background: rgba(251,243,232,.82); border-radius: 16px;
              -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px); }
  .yk-panel[hidden] { display: none; }
  .yk-box { text-align: center; max-width: 440px; max-height: 100%; overflow-y: auto; color: #3a1f1d;
            font-family: "Nunito", system-ui, sans-serif; animation: ykpop .45s cubic-bezier(.3,1.5,.5,1); }
  @keyframes ykpop { from { transform: scale(.7); opacity: 0; } }
  .yk-box h2 { font-family: "Fraunces", Georgia, serif; font-size: clamp(22px, 5vw, 32px); margin: 0 0 6px; line-height: 1.1; }
  .yk-box p { margin: 0 0 12px; font-size: clamp(14px, 3.6vw, 17px); line-height: 1.45; }
  .yk-box .yk-win { font-family: "Caveat", cursive; font-size: clamp(22px, 5.5vw, 30px); color: #8e2129; line-height: 1.25; }
  .yk-btns { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
  .yk-btn { font: 700 16px "Nunito", system-ui, sans-serif; color: #fff; background: #b8323a; border: 0;
            border-radius: 999px; padding: 12px 24px; cursor: pointer; box-shadow: 0 4px 0 #8e2129;
            touch-action: manipulation; }
  .yk-btn.sec { background: #fff; color: #3a1f1d; box-shadow: 0 4px 0 #e2d3bf; }
  .yk-btn:active { transform: translateY(3px); box-shadow: 0 1px 0 #8e2129; }
  `;

  var root, canvas, ctx, panel, hint, scale = 1, opts = {}, timer;
  var state, dog, obs, bones, parts, flakes, dist, speed, lives, inv, gotBones, goalX, nextObs, nextBone, cd, t, raf, last, ganado;

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");
  }

  // ---------- montaje ----------
  function build() {
    if (root) return;
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    root = document.createElement("div");
    root.className = "yk"; root.hidden = true;
    root.innerHTML = '<button class="yk-close" aria-label="Cerrar juego">×</button>' +
      '<div class="yk-stage"><canvas></canvas><div class="yk-panel" hidden></div></div>' +
      '<p class="yk-hint"></p>';
    document.body.appendChild(root);
    canvas = root.querySelector("canvas"); ctx = canvas.getContext("2d");
    panel = root.querySelector(".yk-panel"); hint = root.querySelector(".yk-hint");
    root.querySelector(".yk-close").addEventListener("click", cerrar);
    root.addEventListener("pointerdown", function (e) {
      if (e.target.closest("button")) return;
      e.preventDefault(); saltar();
    });
    panel.addEventListener("click", function (e) {
      var b = e.target.closest("[data-a]"); if (!b) return;
      if (b.dataset.a === "start" || b.dataset.a === "again") empezar();
      if (b.dataset.a === "close") cerrar();
    });
    document.addEventListener("keydown", function (e) {
      if (root.hidden) return;
      if (e.key === "Escape") { e.stopImmediatePropagation(); cerrar(); }
      else if (e.key === " " || e.key === "ArrowUp" || e.key === "w") { e.preventDefault(); saltar(); }
    }, true);
    window.addEventListener("resize", resize);
  }

  function resize() {
    if (!root || root.hidden) return;
    var vertical = window.innerHeight > window.innerWidth;
    LW = vertical ? 420 : 600;        // de pie: se ve menos camino pero todo más grande
    var maxW = Math.min(window.innerWidth - 24, 900), maxH = window.innerHeight - 120;
    var w = maxW, h = w * LH / LW;
    if (h > maxH) { h = maxH; w = h * LW / LH; }
    canvas.style.width = w + "px"; canvas.style.height = h + "px";
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    scale = canvas.width / LW;
    hint.textContent = "Toca la pantalla para saltar 🐾" + (vertical ? "  ·  gira el móvil para verlo en grande" : "");
  }

  function reset() {
    dog = { x: 70, y: GROUND, vy: 0, suelo: true, fase: 0 };
    obs = []; bones = []; parts = [];
    dist = 0; speed = 250; lives = 3; inv = 0; gotBones = 0; goalX = null;
    nextObs = 520; nextBone = 300; t = 0;
    if (!flakes) {
      flakes = [];
      for (var i = 0; i < 28; i++) flakes.push({ x: Math.random() * LW, y: Math.random() * LH, r: 1 + Math.random() * 2, v: 15 + Math.random() * 25 });
    }
  }

  // ---------- pantallas ----------
  function mostrar(tipo) {
    var p = opts.perro || "el yorkie";
    var aP = /^el /i.test(p) ? "al <b>" + esc(p.slice(3)) + "</b>" : "a <b>" + esc(p) + "</b>";   // "a el" → "al"
    var P = p.charAt(0).toUpperCase() + p.slice(1);
    var h = '<div class="yk-box">';
    if (tipo === "intro") {
      h += "<h2>" + esc(opts.titulo || "¡Ayuda al yorkie!") + "</h2>" +
           "<p>Ayuda " + aP + " a llegar a su comedero 🍖<br>" +
           "Salta a <b>Gata</b>, a <b>Virgilio</b> y a <b>María</b>, y recoge los <b>dientes ensarrados</b> 🦷 que se le van cayendo.</p>" +
           '<div class="yk-btns"><button class="yk-btn" data-a="start">¡A jugar! 🐾</button></div>';
    } else if (tipo === "lose") {
      h += "<h2>¡Ay! " + esc(P) + " se ha despistado 🙈</h2>" +
           "<p>Has recogido " + gotBones + (gotBones === 1 ? " diente ensarrado" : " dientes ensarrados") + ". ¡Otra vez, que tú puedes!</p>" +
           '<div class="yk-btns"><button class="yk-btn" data-a="again">Reintentar</button><button class="yk-btn sec" data-a="close">Salir</button></div>';
    } else if (tipo === "win") {
      h += "<h2>¡Lo conseguiste! 🏆</h2>" +
           '<p class="yk-win">' + esc(opts.mensajeVictoria || "¡Has ganado!") + "</p>" +
           "<p>Dientes ensarrados: " + gotBones + " 🦷</p>" +
           '<div class="yk-btns"><button class="yk-btn" data-a="close">Cerrar</button><button class="yk-btn sec" data-a="again">Jugar otra vez</button></div>';
    }
    panel.innerHTML = h + "</div>";
    panel.hidden = false;
  }

  function empezar() {
    clearTimeout(timer); reset(); panel.hidden = true; state = "cuenta"; cd = 3;
  }

  function saltar() {
    if (state === "juego" && dog.suelo) {
      dog.vy = -SALTO; dog.suelo = false;
      for (var i = 0; i < 6; i++) parts.push({ k: "polvo", x: dog.x + 30, y: GROUND - 2, vx: -60 - Math.random() * 80, vy: -Math.random() * 60, life: .4 });
    }
  }

  // ---------- lógica ----------
  function crearObstaculo() {
    var r = Math.random(), o;
    if (dist < 900) r = 0;                            // la primera siempre es Gata (la más fácil)
    if (r < 0.4) o = { k: "gata", x: LW + 20, w: 44 };
    else if (r < 0.7) o = { k: "virgilio", x: LW + 20, w: 36, extra: 35 };
    else o = { k: "maria", x: LW + 20, w: 36, extra: 35 };
    obs.push(o);
  }
  function cajaObs(o) {
    if (o.k === "gata") return { x: o.x + 6, y: GROUND - 42, w: 32, h: 42 };
    return { x: o.x + 9, y: GROUND - 70, w: 18, h: 70 };      // personas: estrechas pero altas
  }
  function cajaPerro() { return { x: dog.x + 18, y: dog.y - 48, w: 58, h: 44 }; }
  function choca(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

  function update(dt) {
    t += dt;
    var i;
    for (i = 0; i < flakes.length; i++) {
      var f = flakes[i]; f.y += f.v * dt; f.x -= (state === "juego" ? speed * 0.15 : 6) * dt;
      if (f.y > LH) { f.y = -4; f.x = Math.random() * LW; } if (f.x < -4) f.x = LW + 4;
    }
    for (i = parts.length - 1; i >= 0; i--) {
      var p = parts[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k !== "texto") p.vy += 300 * dt;
      if (p.life <= 0) parts.splice(i, 1);
    }

    if (state === "cuenta") { cd -= dt; if (cd <= -0.4) state = "juego"; return; }
    if (state === "ganado") {
      dog.fase += dt * 8; dog.y = GROUND - Math.abs(Math.sin(t * 6)) * 26;
      if (Math.random() < 0.25) parts.push({ k: "corazon", x: dog.x + 60 + Math.random() * 120, y: GROUND - 60, vx: (Math.random() - .5) * 80, vy: -140 - Math.random() * 120, life: 1.3 });
      return;
    }
    if (state !== "juego") return;

    speed = 250 + Math.min(dist / META, 1) * 120;
    var dx = speed * dt; dist += dx;
    dog.vy += GRAV * dt; dog.y += dog.vy * dt;
    if (dog.y >= GROUND) { dog.y = GROUND; dog.vy = 0; dog.suelo = true; }
    dog.fase += dt * speed / 16;
    if (inv > 0) inv -= dt;

    if (goalX === null) {
      if (dist >= nextObs) { crearObstaculo(); nextObs = dist + 330 + Math.random() * 290; }
      if (dist >= nextBone) { bones.push({ x: LW + 20, y: GROUND - 60 - Math.random() * 100 }); nextBone = dist + 220 + Math.random() * 300; }
      if (dist >= META) goalX = LW + 80;
    } else {
      goalX -= dx;
      if (goalX <= dog.x + 110) { ganar(); return; }
    }

    var pc = cajaPerro();
    for (i = obs.length - 1; i >= 0; i--) {
      var o = obs[i]; o.x -= dx + (o.extra || 0) * dt;
      if (o.x < -80) { obs.splice(i, 1); continue; }
      if (inv <= 0 && choca(pc, cajaObs(o))) golpe();
    }
    for (i = bones.length - 1; i >= 0; i--) {
      var b = bones[i]; b.x -= dx;
      if (b.x < -40) { bones.splice(i, 1); continue; }
      if (choca(pc, { x: b.x, y: b.y - 6, w: 28, h: 14 })) {
        bones.splice(i, 1); gotBones++;
        parts.push({ k: "texto", txt: "+1 🦷", x: b.x, y: b.y - 10, vx: 0, vy: -50, life: .8 });
      }
    }
  }

  function golpe() {
    lives--; inv = 1.3;
    parts.push({ k: "texto", txt: lives > 0 ? "¡Ay!" : "¡Noo!", x: dog.x + 40, y: dog.y - 70, vx: 0, vy: -40, life: .9 });
    for (var i = 0; i < 10; i++) parts.push({ k: "estrella", x: dog.x + 50, y: dog.y - 30, vx: (Math.random() - .5) * 260, vy: -Math.random() * 220, life: .6 });
    if (lives <= 0) { state = "perdido"; timer = setTimeout(function () { if (state === "perdido") mostrar("lose"); }, 700); }
  }

  function ganar() {
    state = "ganado"; ganado = true;
    try { if (opts.onWin) opts.onWin(); } catch (e) {}
    timer = setTimeout(function () { if (state === "ganado") mostrar("win"); }, 1300);
  }

  // ---------- dibujo ----------
  function ell(x, y, rx, ry, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }
  function circ(x, y, r, c) { ell(x, y, r, r, c); }
  function tri(a, b, c2, d, e, f, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c2, d); ctx.lineTo(e, f); ctx.closePath(); ctx.fill(); }
  function rrect(x, y, w, h, r, c) {
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); ctx.fill();
  }
  function corazon(x, y, s, c) {
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(x, y + s * .3);
    ctx.bezierCurveTo(x, y, x - s * .5, y, x - s * .5, y + s * .3);
    ctx.bezierCurveTo(x - s * .5, y + s * .6, x, y + s * .8, x, y + s);
    ctx.bezierCurveTo(x, y + s * .8, x + s * .5, y + s * .6, x + s * .5, y + s * .3);
    ctx.bezierCurveTo(x + s * .5, y, x, y, x, y + s * .3);
    ctx.fill();
  }

  function fondo() {
    var g = ctx.createLinearGradient(0, 0, 0, GROUND);
    g.addColorStop(0, "#ffd6e0"); g.addColorStop(1, "#fff1e2");
    ctx.fillStyle = g; ctx.fillRect(0, 0, LW, GROUND);
    // nubes
    for (var i = 0; i < 4; i++) {
      var cx = ((i * 190 + 60 - dist * 0.12) % (LW + 160) + LW + 160) % (LW + 160) - 80, cy = 50 + (i % 2) * 34;
      ell(cx, cy, 30, 12, "rgba(255,255,255,.85)"); ell(cx + 22, cy - 6, 20, 11, "rgba(255,255,255,.85)"); ell(cx - 20, cy - 3, 16, 9, "rgba(255,255,255,.85)");
    }
    // colinas
    colina(0.25, 238, 16, 110, "#e3d6ea");
    colina(0.45, 262, 12, 80, "#c9dfc0");
    // árboles de navidad
    var paso = 230, off = (dist * 0.45) % paso;
    for (var x = -off; x < LW + paso; x += paso) arbol(x + 40, 262);
    // suelo
    ctx.fillStyle = "#e2c497"; ctx.fillRect(0, GROUND, LW, LH - GROUND);
    ctx.fillStyle = "#9cc98a"; ctx.fillRect(0, GROUND - 2, LW, 9);
    ctx.fillStyle = "rgba(120,80,40,.18)";
    var o2 = dist % 46;
    for (var s = -o2; s < LW; s += 46) ctx.fillRect(s, GROUND + 26, 20, 4);
  }
  function colina(par, base, amp, per, c) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, GROUND);
    for (var x = 0; x <= LW; x += 10) ctx.lineTo(x, base + Math.sin((x + dist * par) / per) * amp);
    ctx.lineTo(LW, GROUND); ctx.closePath(); ctx.fill();
  }
  function arbol(x, y) {
    ctx.fillStyle = "#7a5a3a"; ctx.fillRect(x - 3, y - 4, 6, 10);
    tri(x - 20, y - 2, x, y - 46, x + 20, y - 2, "#2e5a4c");
    tri(x - 15, y - 20, x, y - 58, x + 15, y - 20, "#3a6e5c");
    var luces = ["#ffd166", "#ff5c7a", "#fff"];
    for (var i = 0; i < 5; i++) {
      var on = Math.sin(t * 4 + i + x) > 0;
      circ(x - 10 + i * 5, y - 10 - (i % 2) * 18, 1.8, on ? luces[i % 3] : "rgba(255,255,255,.3)");
    }
    circ(x, y - 58, 3, "#ffd166");
  }

  function perro(x, y, fase, aire) {
    ctx.save(); ctx.translate(x, y);
    var a = aire ? 0.7 : Math.sin(fase) * 0.55, b = aire ? -0.7 : -Math.sin(fase) * 0.55;
    ctx.translate(0, aire ? 0 : -Math.abs(Math.sin(fase)) * 2);
    // cola
    ctx.strokeStyle = "#4a5866"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(14, -30); ctx.quadraticCurveTo(2, -40, 8 + Math.sin(t * 20) * 4, -52); ctx.stroke();
    // patas de atrás (más oscuras)
    pata(22, -14, a, "#a8744a"); pata(56, -14, b, "#a8744a");
    // cuerpo con pelo largo
    ell(40, -27, 29, 15, "#56677a");
    ctx.fillStyle = "#56677a"; ctx.beginPath(); ctx.moveTo(12, -28);
    for (var i = 0; i <= 7; i++) ctx.lineTo(12 + i * 8, -11 + (i % 2 ? 3 : 0) + Math.sin(fase + i) * 1.5);
    ctx.lineTo(70, -28); ctx.closePath(); ctx.fill();
    ell(30, -32, 16, 6, "#6a7c90");                       // brillo del pelo
    ell(63, -24, 10, 11, "#d2a066");                      // pecho
    // patas de delante
    pata(28, -14, b, "#d2a066"); pata(62, -14, a, "#d2a066");
    // cabeza
    tri(60, -50, 63, -70, 70, -53, "#b9824a");             // orejas
    tri(72, -53, 79, -72, 82, -50, "#b9824a");
    tri(62, -52, 64, -64, 68, -53, "#e7b98a");
    ell(71, -43, 16, 14, "#d8a76d");
    ell(83, -36, 10, 7, "#e9c491");                       // hocico
    ell(78, -30, 9, 6, "#d8a76d");                        // barbita
    circ(91, -39, 3.4, "#2b1a14");                        // nariz
    circ(75, -46, 3, "#2b1a14"); circ(76, -47, 1.1, "#fff"); // ojo
    ell(67, -38, 4, 2.5, "rgba(255,120,150,.35)");        // mofletito
    // tupé de pelo entre las orejas (Bruno, sin lazo)
    tri(64, -54, 70, -63, 76, -54, "#c9935c");
    tri(68, -55, 74, -61, 79, -53, "#b9824a");
    ctx.restore();
  }
  function pata(x, y, ang, c) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); rrect(-3.5, 0, 7, 15, 3, c); ctx.restore(); }

  function etiqueta(txt, x, y) {
    ctx.font = "800 11px Nunito, sans-serif"; ctx.textAlign = "center";
    ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.strokeText(txt, x, y);
    ctx.fillStyle = "#3a1f1d"; ctx.fillText(txt, x, y);
  }

  function obstaculo(o) {
    var x = o.x;
    if (o.k === "gata") {
      // Gata: blanca con manchas negras
      ctx.strokeStyle = "#222"; ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x + 36, GROUND - 6); ctx.quadraticCurveTo(x + 54, GROUND - 14, x + 46, GROUND - 34 + Math.sin(t * 5) * 3); ctx.stroke();
      ell(x + 24, GROUND - 16, 16, 17, "#fafafa");
      ell(x + 30, GROUND - 22, 8, 7, "#222");                         // mancha del lomo
      ell(x + 20, GROUND - 5, 6, 4, "#222");                          // mancha de la pata
      circ(x + 16, GROUND - 38, 12, "#fafafa");
      tri(x + 6, GROUND - 44, x + 8, GROUND - 58, x + 15, GROUND - 48, "#222");
      tri(x + 17, GROUND - 49, x + 25, GROUND - 58, x + 26, GROUND - 44, "#fafafa");
      ctx.save(); ctx.beginPath(); ctx.arc(x + 16, GROUND - 38, 12, 0, Math.PI * 2); ctx.clip();
      ell(x + 9, GROUND - 44, 9, 7, "#222"); ctx.restore();             // mancha de la cara
      ctx.strokeStyle = "rgba(0,0,0,.15)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x + 16, GROUND - 38, 12, 0, Math.PI * 2); ctx.stroke();
      ell(x + 11, GROUND - 39, 2.6, 3.4, "#7fcf6a"); ell(x + 20, GROUND - 39, 2.6, 3.4, "#7fcf6a");
      ell(x + 11, GROUND - 39, 1, 2.6, "#111"); ell(x + 20, GROUND - 39, 1, 2.6, "#111");
      tri(x + 14, GROUND - 34, x + 17, GROUND - 34, x + 15.5, GROUND - 32, "#f29aa8");
      ctx.strokeStyle = "#999"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x + 6, GROUND - 33); ctx.lineTo(x - 4, GROUND - 35); ctx.moveTo(x + 6, GROUND - 31); ctx.lineTo(x - 4, GROUND - 30); ctx.stroke();
      etiqueta("Gata", x + 20, GROUND - 64);
    } else {
      persona(o.k, x);
    }
  }

  // Virgilio (calvo, piel marrón, vestido de vagabundo con su hatillo) y María (flequillo, pelo marrón)
  function persona(k, x) {
    var paso = Math.sin(t * 9 + x * 0.1) * 4;
    var vir = k === "virgilio";
    var skin = vir ? "#8a5a3b" : "#f0c9a6";
    ell(x + 18, GROUND + 1, 16, 3, "rgba(0,0,0,.12)");
    if (k === "maria") {
      rrect(x + 3, GROUND - 76, 30, 34, 10, "#6b3f22");               // melena por detrás
    }
    // piernas
    var pierna = vir ? "#55596a" : "#3f5e8c";
    rrect(x + 11 + paso, GROUND - 24, 6, 22, 3, pierna);
    rrect(x + 19 - paso, GROUND - 24, 6, 22, 3, pierna);
    if (vir) rrect(x + 19 - paso, GROUND - 16, 6, 5, 1, "#a0522d");      // remiendo en el pantalón
    rrect(x + 9 + paso, GROUND - 4, 9, 4, 2, "#2b1a14");
    rrect(x + 18 - paso, GROUND - 4, 9, 4, 2, "#2b1a14");
    if (vir) circ(x + 9 + paso, GROUND - 2.5, 2, skin);                  // dedo asomando por el zapato roto
    // hatillo de vagabundo (palo al hombro con un pañuelo de lunares)
    if (vir) {
      ctx.strokeStyle = "#7a5a3a"; ctx.lineWidth = 2.5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x + 30, GROUND - 30 + paso * .5); ctx.lineTo(x + 38, GROUND - 78); ctx.stroke();
      circ(x + 40, GROUND - 80, 8, "#c0392b");
      tri(x + 36, GROUND - 86, x + 40, GROUND - 92, x + 44, GROUND - 86, "#c0392b");
      circ(x + 37, GROUND - 81, 1.3, "#fff"); circ(x + 42, GROUND - 78, 1.3, "#fff"); circ(x + 41, GROUND - 84, 1.3, "#fff");
    }
    // cuerpo
    var ropa = vir ? "#6b6b3a" : "#e0475a";
    rrect(x + 7, GROUND - 52, 22, 32, 8, ropa);
    if (vir) {
      // abrigo raído: bajo deshilachado y remiendos cosidos
      for (var f = 0; f < 4; f++) tri(x + 7 + f * 5.5, GROUND - 22, x + 9.7 + f * 5.5, GROUND - 16 - (f % 2) * 2, x + 12.5 + f * 5.5, GROUND - 22, ropa);
      rrect(x + 10, GROUND - 46, 7, 6, 1, "#a0522d");
      rrect(x + 20, GROUND - 36, 6, 7, 1, "#5b7a99");
      ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 0.8; ctx.setLineDash([1.5, 1.5]);
      ctx.strokeRect(x + 10.5, GROUND - 45.5, 6, 5); ctx.strokeRect(x + 20.5, GROUND - 35.5, 5, 6);
      ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 1;                  // cuerda de cinturón
      ctx.beginPath(); ctx.moveTo(x + 8, GROUND - 30); ctx.lineTo(x + 28, GROUND - 31); ctx.stroke();
    }
    // brazos
    rrect(x + 3, GROUND - 50 - paso * .5, 6, 22, 3, ropa);
    rrect(x + 27, GROUND - 50 + paso * .5, 6, 22, 3, ropa);
    circ(x + 6, GROUND - 28 - paso * .5, 3, skin); circ(x + 30, GROUND - 28 + paso * .5, 3, skin);
    // cabeza
    circ(x + 18, GROUND - 63, 12, skin);
    if (vir) {
      ell(x + 13, GROUND - 71, 4, 2.2, "rgba(255,255,255,.28)");     // brillo de la calva
      ell(x + 6.5, GROUND - 62, 2.5, 4, "#9a9a9a");                    // pelillos canosos a los lados
      ell(x + 29.5, GROUND - 62, 2.5, 4, "#9a9a9a");
    }
    circ(x + 13, GROUND - 63, 1.8, "#2b1a14"); circ(x + 22, GROUND - 63, 1.8, "#2b1a14");
    if (vir) {
      ctx.save(); ctx.beginPath(); ctx.arc(x + 18, GROUND - 63, 12, 0, Math.PI * 2); ctx.clip();
      ell(x + 18, GROUND - 53, 11, 6.5, "#8c8c8c");                    // barba descuidada
      ctx.restore();
      ell(x + 18, GROUND - 57.5, 5.5, 2, "#6e6e6e");                   // bigote
      ctx.fillStyle = "#6e6e6e";
      for (var b = 0; b < 5; b++) ctx.fillRect(x + 10 + b * 3.6, GROUND - 52 + (b % 2), 1, 2);
      etiqueta("Virgilio", x + 18, GROUND - 96);
    } else {
      ell(x + 10, GROUND - 58, 2.5, 1.6, "rgba(255,120,150,.4)"); ell(x + 26, GROUND - 58, 2.5, 1.6, "rgba(255,120,150,.4)");
    }
    if (!vir) {
      ctx.strokeStyle = "#2b1a14"; ctx.lineWidth = 1.4;              // sonrisa
      ctx.beginPath(); ctx.arc(x + 18, GROUND - 58, 3, 0.2, Math.PI - 0.2); ctx.stroke();
      // pelo de arriba + flequillo recto
      ctx.fillStyle = "#6b3f22"; ctx.beginPath(); ctx.arc(x + 18, GROUND - 64, 13, Math.PI, 0); ctx.fill();
      ctx.fillRect(x + 6, GROUND - 68, 24, 4);
      rrect(x + 4, GROUND - 66, 5, 16, 2, "#6b3f22"); rrect(x + 27, GROUND - 66, 5, 16, 2, "#6b3f22");
      etiqueta("María", x + 18, GROUND - 82);
    }
  }

  // Diente ensarrado (los coleccionables): diente blanquito con dos raíces
  function diente(x, y) {
    y += Math.sin(t * 5 + x * 0.05) * 3;
    ctx.save(); ctx.translate(x + 14, y);
    ctx.fillStyle = "#fffdf7"; ctx.strokeStyle = "#cdbfa8"; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-9, -4);
    ctx.bezierCurveTo(-10, -12, -3, -12, 0, -9);
    ctx.bezierCurveTo(3, -12, 10, -12, 9, -4);
    ctx.bezierCurveTo(9, 2, 7, 4, 6, 10);
    ctx.quadraticCurveTo(4, 12, 3, 9);
    ctx.lineTo(1, 3);
    ctx.lineTo(-1, 3);
    ctx.lineTo(-3, 9);
    ctx.quadraticCurveTo(-4, 12, -6, 10);
    ctx.bezierCurveTo(-7, 4, -9, 2, -9, -4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ell(-4, -6, 2, 1.4, "rgba(255,255,255,1)");
    ctx.restore();
  }

  // Meta: el comedero de Bruno
  function meta(x) {
    ctx.fillStyle = "#7a5a3a"; ctx.fillRect(x + 6, GROUND - 74, 5, 74);
    rrect(x - 18, GROUND - 92, 56, 24, 5, "#c9935c");
    ctx.fillStyle = "#fff"; ctx.font = "800 13px Nunito, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("META", x + 10, GROUND - 75);
    var lat = 1 + Math.sin(t * 6) * 0.08;
    ctx.save(); ctx.translate(x + 62, GROUND - 46); ctx.scale(lat, lat);
    corazon(0, -10, 22, "#e0475a"); ctx.restore();
    ell(x + 62, GROUND - 12, 22, 6, "#a0522d");                       // pienso
    for (var i = 0; i < 6; i++) circ(x + 48 + i * 5, GROUND - 14 - (i % 2) * 2, 2.6, "#7a4a22");
    rrect(x + 38, GROUND - 14, 48, 14, 6, "#d64550");                 // cuenco
    ctx.fillStyle = "#fff"; ctx.font = "800 9px Nunito, sans-serif";
    ctx.fillText(String(opts.perro || "").replace(/^el /i, "").toUpperCase(), x + 62, GROUND - 4);
  }

  function hud() {
    for (var i = 0; i < 3; i++) corazon(22 + i * 24, 12, 18, i < lives ? "#e0475a" : "rgba(58,31,29,.18)");
    diente(96, 22);
    ctx.fillStyle = "#3a1f1d"; ctx.font = "700 15px Nunito, sans-serif"; ctx.textAlign = "left";
    ctx.fillText("× " + gotBones, 128, 27);
    var bw = Math.min(200, LW - 220), bx = LW - bw - 34, by = 16, prog = Math.min(dist / META, 1);
    rrect(bx, by, bw, 10, 5, "rgba(58,31,29,.12)");
    if (prog > 0) rrect(bx, by, Math.max(10, bw * prog), 10, 5, "#e98aa0");
    circ(bx + bw * prog, by + 5, 7, "#56677a"); circ(bx + bw * prog + 2, by + 3, 3, "#d8a76d");
    corazon(bx + bw + 14, by - 4, 16, "#e0475a");
  }

  function draw() {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    fondo();
    if (goalX !== null) meta(goalX);
    for (var i = 0; i < bones.length; i++) diente(bones[i].x, bones[i].y);
    for (i = 0; i < obs.length; i++) obstaculo(obs[i]);
    var parpadeo = inv > 0 && Math.floor(t * 14) % 2 === 0;
    if (!parpadeo) {
      ell(dog.x + 44, GROUND + 2, 30 - (GROUND - dog.y) * 0.08, 4, "rgba(0,0,0,.12)");
      perro(dog.x, dog.y, state === "intro" ? 0 : dog.fase, !dog.suelo && state === "juego");
    }
    for (i = 0; i < parts.length; i++) {
      var p = parts[i]; ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2));
      if (p.k === "texto") { ctx.fillStyle = "#3a1f1d"; ctx.font = "800 16px Nunito, sans-serif"; ctx.textAlign = "center"; ctx.fillText(p.txt, p.x, p.y); }
      else if (p.k === "corazon") corazon(p.x, p.y, 14, "#e0475a");
      else if (p.k === "estrella") circ(p.x, p.y, 3, "#ffd166");
      else circ(p.x, p.y, 3, "rgba(150,110,70,.6)");
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = "rgba(255,255,255,.9)";
    for (i = 0; i < flakes.length; i++) { ctx.beginPath(); ctx.arc(flakes[i].x, flakes[i].y, flakes[i].r, 0, Math.PI * 2); ctx.fill(); }
    if (state !== "intro") hud();
    if (state === "cuenta") {
      var n = Math.ceil(cd), txt = n > 0 ? String(n) : "¡Ya!";
      var k = 1 + (cd - Math.floor(cd)) * 0.4;
      ctx.save(); ctx.translate(LW / 2, LH / 2 - 20); ctx.scale(k, k);
      ctx.fillStyle = "#b8323a"; ctx.font = "700 64px Fraunces, Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(txt, 0, 0); ctx.restore(); ctx.textBaseline = "alphabetic";
    }
  }

  function frame(ts) {
    raf = requestAnimationFrame(frame);
    var dt = last ? Math.min((ts - last) / 1000, 0.033) : 0; last = ts;
    update(dt); draw();
  }

  function abrir(o) {
    opts = o || {}; ganado = false; clearTimeout(timer);
    build(); root.hidden = false;
    document.documentElement.classList.add("modal-open");
    resize(); reset(); state = "intro"; mostrar("intro");
    last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
  }
  function cerrar() {
    if (!root || root.hidden) return;
    root.hidden = true; state = "intro"; cancelAnimationFrame(raf); clearTimeout(timer);
    if (opts.onClose) opts.onClose(ganado);
  }

  window.JuegoYorkie = {
    abrir: abrir, cerrar: cerrar,
    estado: function () { return { state: state, dist: dist, lives: lives, dogX: dog && dog.x, dogY: dog && dog.y, obs: obs }; }
  };
})();

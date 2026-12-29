"use strict";
// =====================================================================
//  SONIDOS: todo se genera en el navegador, no hay archivos de audio.
//  TEMAS: cada pregunta usa uno al azar, sin repetir el anterior.
//    bpm  = velocidad      onda = square, triangle, sawtooth o sine
//    bajo y melodia = 16 pasos; números = semitonos, _ = silencio
//    bombo y platillo = "x" suena, "." silencio
// =====================================================================
const _ = null;
const TEMAS = [
  { nombre: "Suspenso", bpm: 100, onda: "triangle", bajo: [0,_,_,0,_,_,0,_,1,_,_,1,_,_,-2,_], melodia: [12,_,15,_,_,_,12,_,13,_,16,_,_,_,11,_], bombo: "x.......x.......", platillo: "....x.......x..." },
  { nombre: "Concurso", bpm: 124, onda: "square", bajo: [0,_,7,_,0,_,7,_,5,_,12,_,7,_,2,_], melodia: [12,_,16,19,_,16,_,_,17,_,21,17,_,14,11,_], bombo: "x...x...x...x...", platillo: "..x...x...x...x." },
  { nombre: "Espía", bpm: 112, onda: "sawtooth", bajo: [0,_,0,3,_,0,_,-2,0,_,0,6,_,5,3,_], melodia: [_,_,_,_,15,_,14,_,_,_,_,_,18,17,15,_], bombo: "x..x..x.x..x..x.", platillo: "....x.......x.x." },
  { nombre: "Cumbia", bpm: 98, onda: "square", bajo: [0,_,_,_,7,_,3,_,-2,_,_,_,5,_,2,_], melodia: [_,_,12,12,_,15,_,12,_,_,10,10,_,14,_,10], bombo: "x...x...x...x...", platillo: "x.xxx.xxx.xxx.xx" },
  { nombre: "Arcade", bpm: 138, onda: "square", bajo: [0,0,_,0,3,3,_,3,5,5,_,5,7,7,_,10], melodia: [12,_,19,_,15,_,22,_,17,_,24,_,19,22,19,_], bombo: "x...x...x...x...", platillo: "..x...x...x...xx" },
  { nombre: "Reloj", bpm: 120, onda: "sine", bajo: [0,_,_,_,_,_,_,_,-4,_,_,_,-5,_,_,_], melodia: [24,_,_,_,19,_,_,_,24,_,_,_,20,_,19,_], bombo: "x...............", platillo: "x...x...x...x..." },
  { nombre: "Funk", bpm: 106, onda: "sawtooth", bajo: [0,_,_,0,_,10,12,_,0,_,_,3,_,5,6,7], melodia: [_,_,_,_,19,_,_,17,_,_,_,_,22,_,19,_], bombo: "x..x....x.x.....", platillo: "x.x.x.x.x.x.x.xx" },
  { nombre: "Misterio", bpm: 88, onda: "triangle", bajo: [0,_,_,_,6,_,_,_,5,_,_,_,1,_,_,_], melodia: [12,13,_,_,18,_,17,_,15,_,_,13,_,_,11,_], bombo: "x.....x.x.......", platillo: "............x.x." },
];

const Sonido = (() => {
  let ctx, salida, musica, ruido, reloj = 0, ultimo = -1, tema = null, paso = 0, prox = 0, raiz = 45, prisa = false, temaVol = null;
  let on = true; try { on = localStorage.getItem("sot-sonido") !== "0"; } catch {}

  function despertar(){ // los navegadores solo permiten sonido después de tocar la pantalla
    if (!on) return;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC();
      salida = ctx.createDynamicsCompressor(); const vol = ctx.createGain(); vol.gain.value = .8;
      salida.connect(vol).connect(ctx.destination);
      musica = ctx.createGain(); musica.gain.value = .55; musica.connect(salida);
      ruido = ctx.createBuffer(1, ctx.sampleRate * .3, ctx.sampleRate);
      const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== "running") ctx.resume().catch(() => {});
  }
  const listo = () => on && ctx && ctx.state === "running";
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  function nota(t, f, dur, onda, vol, a = salida, hasta){
    const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createBiquadFilter();
    o.type = onda; o.frequency.setValueAtTime(f, t); if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t + dur);
    l.type = "lowpass"; l.frequency.value = 2600;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(l).connect(g).connect(a); o.start(t); o.stop(t + dur + .02);
  }
  function golpe(t, dur, filtro, vol, a = salida){
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido; f.type = "highpass"; f.frequency.value = filtro;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f).connect(g).connect(a); s.start(t); s.stop(t + dur);
  }
  function programar(){
    if (!tema || !listo()) return;
    if (prox < ctx.currentTime) prox = ctx.currentTime + .05;
    while (prox < ctx.currentTime + .35) {
      const s = 60 / (tema.bpm * (prisa ? 1.25 : 1)) / 4, i = paso % 16, b = tema.bajo[i], m = tema.melodia[i];
      if (b !== _) nota(prox, hz(raiz + b), s * 2.2, "triangle", .5, temaVol);
      if (m !== _ && paso >= 16) nota(prox, hz(raiz + 12 + m), s * 1.7, tema.onda, tema.onda === "sine" || tema.onda === "triangle" ? .3 : .13, temaVol); // la melodía entra en la segunda vuelta
      if (tema.bombo[i] === "x") nota(prox, 130, .16, "sine", .7, temaVol, 45);
      if (tema.platillo[i] === "x") golpe(prox, .05, 6500, .16, temaVol);
      prox += s; paso++;
    }
  }
  function parar(){
    clearInterval(reloj); tema = null;
    if (temaVol && ctx) { const g = temaVol; g.gain.setTargetAtTime(0, ctx.currentTime, .04); setTimeout(() => g.disconnect(), 500); }
    temaVol = null;
  }
  function empezar(){
    parar(); if (!on || !ctx) return;
    let i; do i = Math.floor(Math.random() * TEMAS.length); while (i === ultimo);
    ultimo = i; tema = TEMAS[i]; paso = 0; prisa = false;
    raiz = 41 + Math.floor(Math.random() * 7); // también cambia el tono
    temaVol = ctx.createGain(); temaVol.connect(musica);
    if (listo()) { const t = ctx.currentTime + .03; [0, 7, 12].forEach((n, k) => nota(t + k * .09, hz(raiz + 24 + n), .22, "square", .16)); prox = t + .42; }
    reloj = setInterval(programar, 90);
  }
  const acorde = (ns, sep, dur, onda, vol) => { const t = ctx.currentTime + .02; ns.forEach((n, i) => nota(t + i * sep, hz(n), dur, onda, vol)); };
  const fx = {
    bien(){ acorde([[72, 76, 79, 84], [67, 72, 76, 79], [74, 78, 81, 86]][Math.floor(Math.random() * 3)], .08, .35, "square", .2); },
    mal(){ const t = ctx.currentTime + .02;
      if (Math.random() < .5) [58, 57, 56, 55].forEach((n, i) => nota(t + i * .2, hz(n), i === 3 ? .7 : .19, "sawtooth", .3, salida, i === 3 ? hz(n - 2) : 0));
      else [0, .22].forEach(d => { nota(t + d, 155, .18, "sawtooth", .35); nota(t + d, 110, .18, "square", .25); }); },
    shot(){ const t = ctx.currentTime + .02; [2350, 3140, 4200].forEach(f => nota(t, f, .5, "sine", .18)); [0, .16, .32].forEach(d => nota(t + .35 + d, 210, .11, "sine", .5, salida, 430)); },
    penitencia(){ const t = ctx.currentTime + .02; [0, .1, .19, .27, .34, .4, .45, .5].forEach(d => golpe(t + d, .06, 1800, .3)); nota(t + .62, hz(48), .5, "triangle", .5); golpe(t + .62, .28, 4000, .4); },
    reveal(){ acorde([60, 67, 72], .06, .4, "triangle", .3); },
    tic(s){ const t = ctx.currentTime; nota(t, s === 1 ? 1320 : 880, .09, "square", .22); },
    final(){ const t = ctx.currentTime + .02; [[0, 67], [.14, 67], [.28, 67], [.42, 72], [.7, 70], [.84, 72], [.98, 76]].forEach(([d, n]) => { nota(t + d, hz(n), d === .98 ? .9 : .2, "square", .2); nota(t + d, hz(n - 12), d === .98 ? .9 : .2, "triangle", .3); }); },
  };
  ["pointerdown", "touchend", "click", "keydown"].forEach(e => addEventListener(e, despertar, { passive: true, capture: true }));
  document.addEventListener("visibilitychange", () => { if (document.hidden) ctx?.suspend(); else despertar(); });
  return {
    empezar, parar,
    apurar(){ prisa = true; },
    tocar(n, x){ if (listo()) fx[n](x); },
    activo: () => on,
    sonando: () => !!tema,
    cambiar(){ on = !on; try { localStorage.setItem("sot-sonido", on ? "1" : "0"); } catch {} if (on) despertar(); else parar(); return on; },
    tema: () => tema?.nombre, contexto: () => ({ ctx, salida }),
  };
})();

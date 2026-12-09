import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { HOTSPOTS, LED_STATES, SIGNALS } from '../data/product';
import { partOffset, HOTSPOT_PART } from '../lib/explodeLayout';

const SHELL = '#ece9e3';
const ACCESSORY = '#3b3f45';

// Modelos de la versión actual (carcasa v6, XIAO ESP32-C6, accesorios de cuarto de vuelta), en public/models/v6.
// Todos vienen en posición de armado con los ejes de CadQuery (X largo, Y espesor con el frente en −Y, Z alto) y se
// llevan al espacio del visor: x = largo, y = alto, z = hacia el frente.
const toViewer = (x, y, z) => [x, z, -y];
// group: capa que se separa al explosionar; part: pieza interna (ver lib/explodeLayout.js); only: accesorio que la muestra
const PARTS = [
  { file: 'tapa', group: 'front', color: SHELL, shell: true },
  { file: 'collar', group: 'front', color: SHELL, shell: true },
  { file: 'base', group: 'base', color: SHELL, shell: true },
  { file: 'boton', group: 'front', part: 'btn', color: '#2f9be0', cap: true },
  { file: 'c_pb', group: 'front', part: 'xiao', color: '#2e7d3a' },
  { file: 'c_cobre', group: 'front', part: 'xiao', color: '#c9a35a', metal: 0.7, rough: 0.4 },
  { file: 'c_xiao', group: 'front', part: 'xiao', color: '#1f2a36' },
  { file: 'c_res', group: 'front', part: 'xiao', color: '#d9c29a' },
  { file: 'c_metal_xiao', group: 'front', part: 'xiao', color: '#b8bcc2', metal: 0.8, rough: 0.35 },
  { file: 'c_negro_xiao', group: 'front', part: 'xiao', color: '#1b1b1b' },
  { file: 'c_mpu', group: 'front', part: 'mpu', color: '#2456b8' },
  { file: 'c_metal_mpu', group: 'front', part: 'mpu', color: '#b8bcc2', metal: 0.8, rough: 0.35 },
  { file: 'c_negro_mpu', group: 'front', part: 'mpu', color: '#1b1b1b' },
  { file: 'c_aht', group: 'front', part: 'htu', color: '#6a2c91' },
  { file: 'c_metal_htu', group: 'front', part: 'htu', color: '#b8bcc2', metal: 0.8, rough: 0.35 },
  { file: 'c_motor', group: 'front', part: 'motor', color: '#c0c4c8', metal: 0.8, rough: 0.3 },
  { file: 'c_metal_sw', group: 'front', part: 'sw', color: '#b8bcc2', metal: 0.8, rough: 0.35 },
  { file: 'c_negro_sw', group: 'front', part: 'sw', color: '#1b1b1b' },
  { file: 'c_metal_btn', group: 'front', part: 'btn', color: '#b8bcc2', metal: 0.8, rough: 0.35 },
  { file: 'c_negro_btn', group: 'front', part: 'btn', color: '#1b1b1b' },
  { file: 'c_ledrgb', group: 'front', part: 'led1', led: 'status' },
  { file: 'c_metal_led1', group: 'front', part: 'led1', color: '#b8bcc2', metal: 0.8, rough: 0.35 },
  { file: 'c_ledbat', group: 'front', part: 'led2', led: 'battery' },
  { file: 'c_metal_led2', group: 'front', part: 'led2', color: '#b8bcc2', metal: 0.8, rough: 0.35 },
  { file: 'c_bateria', group: 'battery', color: '#a9b0b8', metal: 0.5, rough: 0.45 },
  { file: 'montura', group: 'acc', color: '#e0733a', only: ['clip', 'casco'] },
  { file: 'clip_receptor', group: 'acc', color: ACCESSORY, only: ['clip'] },
  { file: 'clip_pinza', group: 'acc', color: '#1d2024', only: ['clip'] },
  { file: 'casco', group: 'acc', color: ACCESSORY, only: ['casco'] },
];
const LED_POS = [[-6.3, 5.3], [3.7, 5.3]];   // LED de estado y de batería (x, y del visor); la punta asoma en z ≈ 10

const EXPLODE = { front: 34, base: -26, battery: 18, acc: -52 };

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,.35)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export default function ClipViewer({
  ledState = 'normal', batteryLow = false, vibrate = false, explode = 0, interior = false, reminder = false, pressKey = 0,
  accessory = 'none', autoRotate = true, showLabels = true, selected = null, onSelect, resetKey = 0,
}) {
  const mountRef = useRef(null);
  const overlayRef = useRef(null);
  const propsRef = useRef({});
  const apiRef = useRef(null);
  const dotRefs = useRef({});
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    propsRef.current = { ledState, batteryLow, vibrate, explode, interior, reminder, pressKey, accessory, autoRotate, showLabels, selected };
  });

  useEffect(() => {
    const mount = mountRef.current;
    let cancelled = false;
    let raf = 0;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.5;
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8794a8, 0.25));
    const sun = new THREE.DirectionalLight(0xffffff, 1.9);
    sun.position.set(60, 100, 90);
    scene.add(sun);

    const camera = new THREE.PerspectiveCamera(32, 1, 1, 1000);
    camera.position.set(78, 44, 128);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 70;
    controls.maxDistance = 320;
    controls.autoRotateSpeed = 1.1;
    controls.saveState();

    // Sombra de contacto
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(190, 190),
      new THREE.MeshBasicMaterial({ map: glowTexture(), color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -34;
    scene.add(shadow);

    const root = new THREE.Group();
    scene.add(root);
    const groups = { front: new THREE.Group(), base: new THREE.Group(), battery: new THREE.Group(), acc: new THREE.Group() };
    groups.base.add(groups.battery);
    root.add(groups.front, groups.base, groups.acc);

    // Piezas internas: cada una en su grupo para separarla al explosionar
    const parts = {};
    ['xiao', 'mpu', 'htu', 'motor', 'sw', 'btn', 'led1', 'led2'].forEach((k) => { parts[k] = new THREE.Group(); groups.front.add(parts[k]); });
    const buttonPress = new THREE.Group();   // la tapa del botón se hunde al presionar
    parts.btn.add(buttonPress);

    // LEDs: el cuerpo toma el color del estado y un halo lo hace brillar
    const ledMat = new THREE.MeshStandardMaterial({ color: '#334155', emissive: '#000000', roughness: 0.25, transparent: true, opacity: 0.95 });
    const batMat = new THREE.MeshStandardMaterial({ color: '#334155', emissive: '#000000', roughness: 0.25, transparent: true, opacity: 0.95 });
    const glowTex = glowTexture();
    const mkGlow = ([x, y]) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
      sp.position.set(x, y, 11.5);
      sp.scale.setScalar(10);
      return sp;
    };
    const glow1 = mkGlow(LED_POS[0]);
    const glow2 = mkGlow(LED_POS[1]);
    parts.led1.add(glow1);
    parts.led2.add(glow2);

    // Anclas de los puntos de interés
    const anchors = HOTSPOTS.map((h) => {
      const a = new THREE.Object3D();
      a.position.set(...h.pos);
      groups[h.group].add(a);
      return a;
    });

    const shellMats = [];
    const accMeshes = [];
    const loader = new STLLoader();
    Promise.all(PARTS.map((p) => new Promise((resolve, reject) => {
      loader.load(`/models/v6/${p.file}.stl`, (geo) => {
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const [x, y, z] = toViewer(pos.getX(i), pos.getY(i), pos.getZ(i));
          pos.setXYZ(i, x, y, z);
        }
        geo.deleteAttribute('normal');
        const g2 = toCreasedNormals(geo, Math.PI / 5);
        const mat = p.led === 'status' ? ledMat : p.led === 'battery' ? batMat
          : new THREE.MeshStandardMaterial({ color: p.color, roughness: p.rough ?? (p.group === 'acc' ? 0.7 : 0.5), metalness: p.metal ?? 0.02 });
        if (p.shell) shellMats.push(mat);
        const mesh = new THREE.Mesh(g2, mat);
        if (p.cap) buttonPress.add(mesh);
        else if (p.part) parts[p.part].add(mesh);
        else groups[p.group].add(mesh);
        if (p.only) accMeshes.push([mesh, p.only]);
        resolve();
      }, undefined, reject);
    }))).then(() => { if (!cancelled) setStatus('ready'); }).catch(() => { if (!cancelled) setStatus('error'); });

    // Tamaño
    const resize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.zoom = Math.min(1, Math.max(0.5, w / h / 1.5)); // en vertical, aleja el modelo
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    const state = { pressKey: propsRef.current.pressKey, ackT0: -99, explode: 0, shellOpacity: 1, transparentOn: false };
    const v = new THREE.Vector3();
    const n = new THREE.Vector3();
    const toCam = new THREE.Vector3();
    const clock = new THREE.Clock();
    const tmpOff = new THREE.Vector3();

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const p = propsRef.current;

      controls.autoRotate = !!p.autoRotate;
      controls.update();

      // Explosión suavizada
      state.explode += ((p.explode ?? 0) - state.explode) * 0.12;
      const e = state.explode;
      groups.front.position.z = EXPLODE.front * e;
      groups.base.position.z = EXPLODE.base * e;
      groups.battery.position.z = EXPLODE.battery * e;
      groups.acc.position.z = EXPLODE.acc * e;
      // Cada componente se separa individualmente; sus puntos de interés y cables lo siguen
      Object.entries(parts).forEach(([k, g]) => partOffset(k, e, g.position));
      HOTSPOTS.forEach((hs, i) => {
        const k = HOTSPOT_PART[hs.id];
        if (k) anchors[i].position.set(hs.pos[0], hs.pos[1], hs.pos[2]).add(partOffset(k, e, tmpOff));
      });

      // Accesorio (la montura va pegada al dorso cuando hay uno)
      accMeshes.forEach(([m, only]) => { m.visible = only.includes(p.accessory); });

      // Transparencia de la carcasa (vista interior)
      const targetOp = p.interior ? 0.16 : 1;
      state.shellOpacity += (targetOp - state.shellOpacity) * 0.15;
      const trans = state.shellOpacity < 0.99;
      shellMats.forEach((m) => {
        m.opacity = state.shellOpacity;
        if (m.transparent !== trans) { m.transparent = trans; m.depthWrite = !trans; m.needsUpdate = true; }
      });

      // Botón de hidratación: al presionar, la tapa se hunde y el clip confirma (LED verde ×2 + vibración corta)
      if (p.pressKey !== state.pressKey) { state.pressKey = p.pressKey; state.ackT0 = t; }
      const dtAck = t - state.ackT0;
      const acking = dtAck >= 0 && dtAck < 1.5;
      const pressDepth = dtAck >= 0 && dtAck < 0.5 ? Math.sin((dtAck / 0.5) * Math.PI) : 0;
      buttonPress.position.y = -0.85 * pressDepth;   // la tapa del botón (pared superior) se hunde
      const ackOn = acking && dtAck > 0.45 && (dtAck % 0.5) < 0.28;

      // LEDs (prioridad: confirmación > recordatorio > estado)
      let cfg = LED_STATES[p.ledState] || LED_STATES.normal;
      let blink = cfg.blink === 'fast' ? (Math.sin(t * 9) > 0 ? 1 : 0.15) : cfg.blink === 'slow' ? ((t % 2.4) < 0.4 ? 1 : 0.12) : 1;
      if (acking) { cfg = { color: SIGNALS.registro.color }; blink = ackOn ? 1 : 0.1; }
      else if (p.reminder) { cfg = { color: SIGNALS.recordatorio.color }; blink = 0.55 + 0.45 * Math.sin(t * 3.2); }
      ledMat.emissive.set(cfg.color);
      ledMat.emissiveIntensity = 2.2 * blink;
      ledMat.color.set(cfg.color);
      glow1.material.color.set(cfg.color);
      glow1.material.opacity = 0.85 * blink;
      glow1.scale.setScalar(9 + 2 * blink);
      const low = !!p.batteryLow;
      batMat.emissive.set(low ? '#ef4444' : '#000000');
      batMat.emissiveIntensity = low ? 2 : 0;
      batMat.color.set(low ? '#ef4444' : '#334155');
      glow2.material.color.set('#ef4444');
      glow2.material.opacity = low ? 0.8 : 0;

      // Vibración
      const remBuzz = p.reminder && !acking && (t % 1.6) < 0.35;
      const ackBuzz = acking && dtAck > 0.45 && dtAck < 0.8;
      const pattern = p.ledState === 'descanso' ? (t % 4) < 2 && (t % 0.4) < 0.2 : true; // 5 pulsos y luego silencio (acortado)
      if ((p.vibrate && pattern) || remBuzz || ackBuzz) root.position.set(Math.sin(t * 95) * 0.45, Math.cos(t * 80) * 0.35, 0);
      else root.position.set(0, 0, 0);

      // Puntos de interés proyectados sobre el canvas
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      HOTSPOTS.forEach((hs, i) => {
        const el = dotRefs.current[hs.id];
        if (!el) return;
        anchors[i].getWorldPosition(v);
        let visible = p.showLabels;
        if (hs.interior) visible = visible && !!p.interior;
        else if (hs.normal) {
          n.set(...hs.normal);
          toCam.copy(camera.position).sub(v).normalize();
          visible = visible && n.dot(toCam) > 0.12;
        }
        v.project(camera);
        if (v.z > 1) visible = false;
        el.style.opacity = visible ? '1' : '0';
        el.style.pointerEvents = visible ? 'auto' : 'none';
        el.style.transform = `translate(${(v.x * 0.5 + 0.5) * w - 11}px, ${(-v.y * 0.5 + 0.5) * h - 11}px)`;
      });

      renderer.render(scene, camera);
    };
    animate();

    apiRef.current = { controls };

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.map?.dispose?.(); m.dispose(); });
      });
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
      apiRef.current = null;
    };
  }, []);

  useEffect(() => { apiRef.current?.controls.reset(); }, [resetKey]);

  return (
    <div className="relative w-full h-full">
      <div ref={mountRef} className="absolute inset-0" />
      <div ref={overlayRef} className="absolute inset-0 overflow-hidden pointer-events-none">
        {HOTSPOTS.map((h) => (
          <button
            key={h.id}
            ref={(el) => { dotRefs.current[h.id] = el; }}
            onClick={() => onSelect?.(h.id)}
            title={h.title}
            style={{ opacity: 0, transition: 'opacity .2s' }}
            className={`absolute top-0 left-0 w-[22px] h-[22px] rounded-full text-[11px] font-bold flex items-center justify-center cursor-pointer border-2 shadow-md ${selected === h.id ? 'bg-heat-500 text-white border-white scale-110' : 'bg-navy-900/85 text-white border-white/80 hover:bg-heat-500'}`}
          >
            {h.n}
          </button>
        ))}
      </div>
      {status !== 'ready' && (
        <div className="absolute inset-0 flex items-center justify-center text-sm text-slate-500">
          {status === 'loading' ? 'Cargando modelo 3D…' : 'No se pudo cargar el modelo 3D.'}
        </div>
      )}
    </div>
  );
}

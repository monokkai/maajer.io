import { useEffect, useRef, useState } from "react";
import type * as Three from "three";
import type { DioramaLink } from "../data/diorama";

type Props = {
  links: DioramaLink[];
  modelUrl: string;
  stillUrl: string;
};

type Status = "loading" | "ready" | "failed";

const AZIMUTH_DEG = 42;
const ELEVATION_DEG = 32;
const FOLLOW_AZIMUTH_DEG = 5;
const FOLLOW_ELEVATION_DEG = 2.5;
const FRAME_PADDING = 1.04;
const HIGHLIGHT_LIFT = 0.12;
const HIGHLIGHT_GLOW = 0.22;

export default function Diorama({ links, modelUrl, stillUrl }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [active, setActive] = useState<{
    link: DioramaLink;
    touch: boolean;
  } | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const labelEl = labelRef.current;
    if (!wrap || !canvas || !labelEl) return;
    let disposed = false;
    let teardown = () => {};

    const start = async () => {
      const THREE = await import("three");
      const { GLTFLoader } =
        await import("three/examples/jsm/loaders/GLTFLoader.js");
      if (disposed) return;

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
      });
      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.NoToneMapping;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      const scene = new THREE.Scene();
      scene.add(new THREE.HemisphereLight("#ffffff", "#8e9bac", 1.9));
      const sun = new THREE.DirectionalLight("#ffffff", 1.6);
      sun.position.set(-7, 14, 9);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      Object.assign(sun.shadow.camera, {
        left: -11,
        right: 11,
        top: 11,
        bottom: -11,
        near: 1,
        far: 50,
      });
      sun.shadow.bias = -0.0004;
      sun.shadow.normalBias = 0.02;
      scene.add(sun);

      const gltf = await new GLTFLoader().loadAsync(modelUrl);
      if (disposed) {
        renderer.dispose();
        return;
      }
      const model = gltf.scene;
      model.traverse(o => {
        if ((o as Three.Mesh).isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
        }
      });
      scene.add(model);

      const me = model.getObjectByName("me");
      const mixer = new THREE.AnimationMixer(model);
      const sit = gltf.animations.find(a => a.name === "sit");
      if (sit && me) mixer.clipAction(sit, me).play();
      mixer.update(0.5);

      type Target = {
        link: DioramaLink;
        roots: Three.Object3D[];
        baseY: number[];
        materials: Three.MeshStandardMaterial[];
        meshes: Three.Mesh[];
        top: Three.Vector3;
        highlight: number;
      };
      const targets: Target[] = [];
      for (const link of links) {
        const roots = link.nodes
          .map(n => model.getObjectByName(n))
          .filter((o): o is Three.Object3D => !!o);
        if (roots.length === 0) continue;
        const materials: Three.MeshStandardMaterial[] = [];
        const meshes: Three.Mesh[] = [];
        for (const root of roots) {
          root.traverse(o => {
            const mesh = o as Three.Mesh;
            if (!mesh.isMesh) return;
            const own = (mesh.material as Three.MeshStandardMaterial).clone();
            mesh.material = own;
            mesh.userData.linkId = link.id;
            materials.push(own);
            meshes.push(mesh);
          });
        }
        const box = new THREE.Box3();
        roots.forEach(r => box.expandByObject(r));
        targets.push({
          link,
          roots,
          baseY: roots.map(r => r.position.y),
          materials,
          meshes,
          top: new THREE.Vector3(
            (box.min.x + box.max.x) / 2,
            box.max.y,
            (box.min.z + box.max.z) / 2
          ),
          highlight: 0,
        });
      }
      const pickable = targets.flatMap(t => t.meshes);
      const boat = model.getObjectByName("boat");
      const boatY = boat?.position.y ?? 0;
      const boatHeading = boat?.quaternion.clone() ?? new THREE.Quaternion();
      const boatRoll = new THREE.Quaternion();
      const forwardAxis = new THREE.Vector3(0, 0, 1);

      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
      const bounds = new THREE.Box3().setFromObject(model);
      const center = bounds.getCenter(new THREE.Vector3());
      const corners: Three.Vector3[] = [];
      for (const x of [bounds.min.x, bounds.max.x])
        for (const y of [bounds.min.y, bounds.max.y])
          for (const z of [bounds.min.z, bounds.max.z])
            corners.push(new THREE.Vector3(x, y, z));
      const view = {
        az: AZIMUTH_DEG,
        el: ELEVATION_DEG,
        targetAz: AZIMUTH_DEG,
        targetEl: ELEVATION_DEG,
      };
      const aim = () => {
        const az = THREE.MathUtils.degToRad(view.az);
        const el = THREE.MathUtils.degToRad(view.el);
        const dir = new THREE.Vector3(
          Math.sin(az) * Math.cos(el),
          Math.sin(el),
          Math.cos(az) * Math.cos(el)
        );
        camera.position.copy(center).addScaledVector(dir, 60);
        camera.lookAt(center);
        camera.updateMatrixWorld();
      };
      const fit = () => {
        const w = wrap.clientWidth;
        const h = wrap.clientHeight;
        if (w === 0 || h === 0) return;
        renderer.setSize(w, h, false);
        view.az = AZIMUTH_DEG;
        view.el = ELEVATION_DEG;
        aim();
        let mx = 0;
        let my = 0;
        for (const c of corners) {
          const p = c.clone().applyMatrix4(camera.matrixWorldInverse);
          mx = Math.max(mx, Math.abs(p.x));
          my = Math.max(my, Math.abs(p.y));
        }
        const aspect = w / h;
        const half = Math.max(mx / aspect, my) * FRAME_PADDING;
        Object.assign(camera, {
          left: -half * aspect,
          right: half * aspect,
          top: half,
          bottom: -half,
        });
        camera.updateProjectionMatrix();
      };
      fit();

      const raycaster = new THREE.Raycaster();
      const ndc = new THREE.Vector2();
      let hoveredId: string | null = null;
      let lastPointerType = "mouse";
      const targetAt = (event: PointerEvent | MouseEvent) => {
        const rect = canvas.getBoundingClientRect();
        ndc.set(
          ((event.clientX - rect.left) / rect.width) * 2 - 1,
          -((event.clientY - rect.top) / rect.height) * 2 + 1
        );
        raycaster.setFromCamera(ndc, camera);
        const hit = raycaster.intersectObjects(pickable, false)[0];
        const id = hit?.object.userData.linkId as string | undefined;
        return id ? (targets.find(t => t.link.id === id) ?? null) : null;
      };
      const setHovered = (target: Target | null, touch: boolean) => {
        const id = target?.link.id ?? null;
        if (id === hoveredId) return;
        hoveredId = id;
        wrap.style.cursor = target ? "pointer" : "";
        setActive(target ? { link: target.link, touch } : null);
      };
      const open = (link: DioramaLink) => {
        setHovered(null, false);
        if (link.external)
          window.open(link.href, "_blank", "noopener,noreferrer");
        else if (link.href.startsWith("#"))
          document
            .querySelector(link.href)
            ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
        else window.location.assign(link.href);
      };
      const onPointerMove = (event: PointerEvent) => {
        const rect = wrap.getBoundingClientRect();
        const px = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const py = ((event.clientY - rect.top) / rect.height) * 2 - 1;
        if (!reduceMotion) {
          view.targetAz = AZIMUTH_DEG + px * FOLLOW_AZIMUTH_DEG;
          view.targetEl = ELEVATION_DEG - py * FOLLOW_ELEVATION_DEG;
        }
        if (event.pointerType !== "touch") setHovered(targetAt(event), false);
      };
      const onPointerLeave = (event: PointerEvent) => {
        view.targetAz = AZIMUTH_DEG;
        view.targetEl = ELEVATION_DEG;
        if (event.pointerType !== "touch") setHovered(null, false);
      };
      const onPointerDown = (event: PointerEvent) => {
        lastPointerType = event.pointerType;
      };
      const onClick = (event: MouseEvent) => {
        const target = targetAt(event);
        if (!target) {
          setHovered(null, false);
          return;
        }
        if (lastPointerType === "touch" && hoveredId !== target.link.id) {
          setHovered(target, true);
          return;
        }
        open(target.link);
      };
      canvas.addEventListener("pointermove", onPointerMove);
      canvas.addEventListener("pointerleave", onPointerLeave);
      canvas.addEventListener("pointerdown", onPointerDown);
      canvas.addEventListener("click", onClick);
      const onOpenActive = (event: Event) => {
        const link = targets.find(
          t => t.link.id === (event as CustomEvent<string>).detail
        )?.link;
        if (link) open(link);
      };
      wrap.addEventListener("diorama-open", onOpenActive);

      const clock = new THREE.Clock();
      const projected = new THREE.Vector3();
      const tick = () => {
        const dt = Math.min(clock.getDelta(), 0.1);
        const t = clock.elapsedTime;
        mixer.update(dt);
        const ease = 1 - Math.exp(-dt * 6);
        view.az += (view.targetAz - view.az) * ease;
        view.el += (view.targetEl - view.el) * ease;
        aim();
        if (boat && !reduceMotion) {
          boat.position.y = boatY + Math.sin(t * 1.4) * 0.04;
          boatRoll.setFromAxisAngle(forwardAxis, Math.sin(t * 1.1) * 0.04);
          boat.quaternion.copy(boatHeading).multiply(boatRoll);
        }
        for (const target of targets) {
          const goal = target.link.id === hoveredId ? 1 : 0;
          target.highlight +=
            (goal - target.highlight) *
            (reduceMotion ? 1 : 1 - Math.exp(-dt * 12));
          const lift =
            target.link.id === "about" ? 0 : target.highlight * HIGHLIGHT_LIFT;
          target.roots.forEach(
            (r, i) => (r.position.y = target.baseY[i] + lift)
          );
          for (const m of target.materials)
            if (!m.emissiveMap)
              m.emissive.setScalar(target.highlight * HIGHLIGHT_GLOW);
        }
        const shown = targets.find(x => x.link.id === hoveredId);
        if (shown) {
          projected.copy(shown.top);
          projected.y += HIGHLIGHT_LIFT + 0.15;
          projected.project(camera);
          const x = ((projected.x + 1) / 2) * wrap.clientWidth;
          const y = ((1 - projected.y) / 2) * wrap.clientHeight;
          labelEl.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
        }
        renderer.render(scene, camera);
      };
      let running = false;
      const run = (on: boolean) => {
        if (on === running) return;
        running = on;
        renderer.setAnimationLoop(on ? tick : null);
        if (on) clock.getDelta();
      };
      const visibility = new IntersectionObserver(([entry]) =>
        run(entry.isIntersecting)
      );
      visibility.observe(wrap);
      const resize = new ResizeObserver(() => {
        fit();
        if (!running) renderer.render(scene, camera);
      });
      resize.observe(wrap);
      tick();
      setStatus("ready");

      teardown = () => {
        run(false);
        visibility.disconnect();
        resize.disconnect();
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerleave", onPointerLeave);
        canvas.removeEventListener("pointerdown", onPointerDown);
        canvas.removeEventListener("click", onClick);
        wrap.removeEventListener("diorama-open", onOpenActive);
        renderer.dispose();
      };
    };

    start().catch(() => {
      if (!disposed) setStatus("failed");
    });
    return () => {
      disposed = true;
      teardown();
    };
  }, [links, modelUrl]);

  const openActive = () => {
    if (active)
      wrapRef.current?.dispatchEvent(
        new CustomEvent("diorama-open", { detail: active.link.id })
      );
  };

  return (
    <div
      ref={wrapRef}
      data-diorama={status}
      role="group"
      aria-label="A 3D diorama of my desk on the Explanada in Alicante"
      className="relative h-full w-full select-none touch-manipulation"
    >
      {status === "failed" ? (
        <img src={stillUrl} alt="" className="h-full w-full object-contain" />
      ) : (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`block h-full w-full transition-opacity duration-500 motion-reduce:transition-none ${status === "ready" ? "opacity-100" : "opacity-0"}`}
        />
      )}

      {status === "loading" && (
        <p
          className="absolute inset-0 grid place-items-center font-display text-xl text-muted"
          aria-live="polite"
        >
          <span className="animate-pulse">loading diorama…</span>
        </p>
      )}

      <div
        ref={labelRef}
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-0 font-display text-lg leading-none whitespace-nowrap transition-opacity duration-150 ${active ? "opacity-100" : "opacity-0"}`}
      >
        <span className="block bg-fg px-2 pt-1 pb-0.5 text-bg">
          {active?.link.label}
          {active?.link.external ? " ↗" : ""}
        </span>
      </div>

      {active?.touch && (
        <button
          type="button"
          onClick={openActive}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-fg px-4 pt-1.5 pb-1 font-display text-xl leading-none text-bg"
        >
          open {active.link.label} {active.link.external ? "↗" : "→"}
        </button>
      )}

      <ul className="sr-only">
        {links.map(link => (
          <li key={link.id}>
            <a
              href={link.href}
              {...(link.external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

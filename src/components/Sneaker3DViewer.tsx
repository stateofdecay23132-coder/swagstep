import { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { useLang } from "../i18n";
import { IconRotate } from "./icons";

interface Sneaker3DViewerProps {
  modelUrl?: string;
  className?: string;
  accentColor?: string;
  shoeName?: string;
}

export function Sneaker3DViewer({
  modelUrl = "/models/sneaker_shoe.glb",
  className = "",
  accentColor,
  shoeName = "SWAGSTEP 3D",
}: Sneaker3DViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { lang } = useLang();

  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [wireframe, setWireframe] = useState(false);
  const [activePreset, setActivePreset] = useState<"front" | "side" | "sole" | "top">("front");

  // Keep refs for mutable Three.js objects
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelRef = useRef<THREE.Group | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Reset view to default angle
  const setCameraAngle = useCallback((preset: "front" | "side" | "sole" | "top") => {
    if (!cameraRef.current || !controlsRef.current) return;
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    setActivePreset(preset);

    switch (preset) {
      case "front":
        camera.position.set(1.6, 1.1, 2.0);
        break;
      case "side":
        camera.position.set(2.4, 0.4, 0.0);
        break;
      case "sole":
        camera.position.set(0.0, -1.8, 0.8);
        break;
      case "top":
        camera.position.set(0.2, 2.4, 0.4);
        break;
    }
    controls.target.set(0, 0, 0);
    controls.update();
  }, []);

  // Toggle wireframe mode
  const toggleWireframe = useCallback(() => {
    if (!modelRef.current) return;
    const nextState = !wireframe;
    setWireframe(nextState);
    modelRef.current.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => {
            if ("wireframe" in m) {
              (m as THREE.MeshStandardMaterial).wireframe = nextState;
            }
          });
        } else if (mesh.material && "wireframe" in mesh.material) {
          (mesh.material as THREE.MeshStandardMaterial).wireframe = nextState;
        }
      }
    });
  }, [wireframe]);

  // Apply accent color if provided
  useEffect(() => {
    if (!modelRef.current || !accentColor) return;
    try {
      const color = new THREE.Color(accentColor);
      modelRef.current.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          // Apply tint to accent elements or materials if available
          if (mesh.name.toLowerCase().includes("accent") || mesh.name.toLowerCase().includes("logo")) {
            if (mesh.material && !Array.isArray(mesh.material)) {
              (mesh.material as THREE.MeshStandardMaterial).color = color;
            }
          }
        }
      });
    } catch {
      // Ignore color parse errors
    }
  }, [accentColor]);

  // Setup Three.js scene
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let isDisposed = false;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera
    const aspect = container.clientWidth / (container.clientHeight || 450);
    const camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 100);
    camera.position.set(1.6, 1.1, 2.0);
    cameraRef.current = camera;

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight || 450);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    // 4. Controls
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 0.9;
    controls.maxDistance = 4.5;
    controls.maxPolarAngle = Math.PI / 2 + 0.3; // Allow slight under-view to inspect sole
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 1.8;
    controlsRef.current = controls;

    // 5. Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(4, 6, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.0001;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd4e4ff, 1.2);
    fillLight.position.set(-5, 3, -3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xfff5e6, 1.6);
    rimLight.position.set(0, 5, -5);
    scene.add(rimLight);

    const bottomBounce = new THREE.DirectionalLight(0xffffff, 0.6);
    bottomBounce.position.set(0, -4, 0);
    scene.add(bottomBounce);

    // 6. Ground Shadow Disc
    const shadowGeo = new THREE.PlaneGeometry(3.5, 3.5);
    const canvasTexture = document.createElement("canvas");
    canvasTexture.width = 128;
    canvasTexture.height = 128;
    const ctx = canvasTexture.getContext("2d");
    if (ctx) {
      const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 60);
      gradient.addColorStop(0, "rgba(20, 18, 16, 0.35)");
      gradient.addColorStop(0.5, "rgba(20, 18, 16, 0.15)");
      gradient.addColorStop(1, "rgba(20, 18, 16, 0.0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 128, 128);
    }
    const shadowTex = new THREE.CanvasTexture(canvasTexture);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.42;
    scene.add(shadowPlane);

    // 7. Load GLB Model
    const loader = new GLTFLoader();
    setLoading(true);
    setError(null);

    loader.load(
      modelUrl,
      (gltf) => {
        if (isDisposed) return;
        const model = gltf.scene;
        modelRef.current = model;

        // Compute bounding box and center/scale model
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const targetScale = 1.45 / (maxDim || 1);

        model.position.x = -center.x * targetScale;
        model.position.y = -center.y * targetScale + 0.1;
        model.position.z = -center.z * targetScale;
        model.scale.setScalar(targetScale);

        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            if (mesh.material) {
              const mat = mesh.material as THREE.MeshStandardMaterial;
              mat.roughness = Math.max(0.25, mat.roughness ?? 0.5);
              mat.envMapIntensity = 1.0;
            }
          }
        });

        scene.add(model);
        setLoading(false);
      },
      (xhr) => {
        if (xhr.total > 0) {
          const pct = Math.round((xhr.loaded / xhr.total) * 100);
          setProgress(pct);
        }
      },
      (err) => {
        if (isDisposed) return;
        console.error("Error loading 3D model:", err);
        setError(lang === "ru" ? "Не удалось загрузить 3D модель" : "Failed to load 3D model");
        setLoading(false);
      },
    );

    // 8. Render loop
    const animate = () => {
      if (isDisposed) return;
      controls.update();
      renderer.render(scene, camera);
      animFrameRef.current = requestAnimationFrame(animate);
    };
    animate();

    // 9. Resize handler
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight || 450;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(container);

    // Cleanup
    return () => {
      isDisposed = true;
      resizeObserver.disconnect();
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);

      controls.dispose();
      renderer.dispose();

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else if (mesh.material) {
            mesh.material.dispose();
          }
        }
      });
    };
  }, [modelUrl, lang]);

  // Sync autoRotate state with controls
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  return (
    <div
      ref={containerRef}
      className={`relative aspect-[4/5] w-full select-none overflow-hidden rounded-none bg-paper-dim sm:aspect-[5/5] ${className}`}
    >
      <canvas ref={canvasRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-paper/85 backdrop-blur-sm">
          <div className="relative flex h-14 w-14 items-center justify-center">
            <span className="absolute h-full w-full animate-ping rounded-full bg-lime/40" />
            <span className="h-10 w-10 animate-spin rounded-full border-2 border-ink border-t-transparent" />
          </div>
          <p className="mt-4 font-display text-sm font-bold uppercase tracking-wider text-ink">
            {lang === "ru" ? "Загрузка 3D модели" : "Loading 3D Sneaker"}
          </p>
          <div className="mt-2 h-1 w-36 overflow-hidden rounded-full bg-ink/10">
            <div
              className="h-full bg-ink transition-all duration-300"
              style={{ width: `${Math.max(15, progress)}%` }}
            />
          </div>
          <span className="mono mt-1 text-[11px] text-ink-soft">
            {progress > 0 ? `${progress}%` : "WebGL Studio"}
          </span>
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-paper-dim">
          <p className="font-display text-base font-bold uppercase text-ink">{error}</p>
          <p className="mt-2 max-w-xs text-xs text-ink-soft">
            {lang === "ru"
              ? "Проверьте поддержку WebGL в браузере или обновите страницу."
              : "Check WebGL support in your browser or reload the page."}
          </p>
        </div>
      )}

      {/* Interactive Controls Overlay */}
      {!loading && !error && (
        <>
          {/* Top Info Badge */}
          <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 bg-ink px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-paper shadow-sm">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime" />
              3D · 360° View
            </span>
            <span className="mono hidden text-[10px] uppercase tracking-wider text-ink-soft sm:inline-block">
              {shoeName}
            </span>
          </div>

          {/* Quick Camera Angle Presets */}
          <div className="absolute left-3 bottom-3 flex flex-wrap gap-1">
            {(
              [
                { id: "front", label: lang === "ru" ? "3/4" : "Front" },
                { id: "side", label: lang === "ru" ? "Профиль" : "Profile" },
                { id: "sole", label: lang === "ru" ? "Подошва" : "Sole" },
                { id: "top", label: lang === "ru" ? "Сверху" : "Top" },
              ] as const
            ).map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setCameraAngle(preset.id)}
                className={`px-2 py-1 text-[10px] font-semibold uppercase tracking-wider transition-colors border ${
                  activePreset === preset.id
                    ? "border-ink bg-ink text-paper"
                    : "border-ink/20 bg-paper/80 text-ink backdrop-blur hover:border-ink"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Action buttons (Right side) */}
          <div className="absolute right-3 top-3 flex flex-col gap-1.5">
            {/* Auto-rotate toggle */}
            <button
              type="button"
              onClick={() => setAutoRotate(!autoRotate)}
              title={lang === "ru" ? "Авто-вращение" : "Auto-rotate"}
              aria-label="Auto-rotate"
              className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                autoRotate
                  ? "border-ink bg-ink text-lime"
                  : "border-ink/20 bg-paper/85 text-ink hover:border-ink"
              }`}
            >
              <IconRotate size={15} />
            </button>

            {/* Wireframe toggle */}
            <button
              type="button"
              onClick={toggleWireframe}
              title={lang === "ru" ? "Каркас (Сетка)" : "Wireframe mode"}
              aria-label="Wireframe"
              className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                wireframe
                  ? "border-ink bg-ink text-paper"
                  : "border-ink/20 bg-paper/85 text-ink hover:border-ink"
              }`}
            >
              <span className="mono text-[10px] font-bold">#</span>
            </button>
          </div>

          {/* Bottom Interaction Hint */}
          <div className="pointer-events-none absolute right-3 bottom-3 hidden rounded bg-paper/75 px-2 py-1 text-[10px] uppercase tracking-wider text-ink-soft backdrop-blur sm:block">
            {lang === "ru" ? "Тяните для вращения · Колёсико: зум" : "Drag to spin · Scroll to zoom"}
          </div>
        </>
      )}
    </div>
  );
}

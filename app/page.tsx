"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

type ViewName = "portal" | "map" | "archive" | "about" | "contact";

type Project = {
  id: string;
  title: string;
  type: string;
  year: string;
  sector: string;
  x: number;
  y: number;
  shape: string;
  description: string;
  concept: string;
};

const projects: Project[] = [
  {
    id: "AR-01",
    title: "Radiant Spire",
    type: "Cultural / Mixed Use",
    year: "2026",
    sector: "Sector 7–G",
    x: 52,
    y: 46,
    shape: "spire",
    description:
      "A vertical civic archive where light is treated as a building material, threading public rooms through a luminous structural core.",
    concept: "LIGHT AS MEMORY",
  },
  {
    id: "AR-02",
    title: "Veil Library",
    type: "Library / Research",
    year: "2025",
    sector: "Sector 4–N",
    x: 25,
    y: 28,
    shape: "library",
    description:
      "An introverted repository wrapped in translucent stone, revealing its hidden circulation as dusk falls.",
    concept: "KNOWLEDGE IN VEILS",
  },
  {
    id: "AR-03",
    title: "Tidal Reliquary",
    type: "Landscape / Memorial",
    year: "2025",
    sector: "Sector 9–E",
    x: 76,
    y: 66,
    shape: "reliquary",
    description:
      "A tidal archive that appears and disappears with the waterline, recording time through erosion, reflection and ritual.",
    concept: "TIDE AS CLOCK",
  },
  {
    id: "AR-04",
    title: "Taikoo Wharf",
    type: "Urban / Waterfront",
    year: "2024",
    sector: "Sector 5–K",
    x: 64,
    y: 34,
    shape: "garden",
    description:
      "A waterfront intervention that stitches public circulation, heritage fragments, and vertical volumes into a civic landscape.",
    concept: "PUBLIC HARBOUR RITUAL",
  },
  {
    id: "AR-05",
    title: "Aging City",
    type: "Urban / Mobility",
    year: "2024",
    sector: "Sector 2–W",
    x: 18,
    y: 74,
    shape: "garden",
    description:
      "A vertical mobility belt that links rooftops, parks, and facades into a barrier-free network for aging communities.",
    concept: "VERTICAL VITALITY",
  },
];

function ParticleField({ calm = false }: { calm?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let width = 0;
    let height = 0;
    let pointerX = 0;
    let pointerY = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const move = (event: globalThis.PointerEvent) => {
      pointerX = (event.clientX / width - 0.5) * 18;
      pointerY = (event.clientY / height - 0.5) * 10;
    };
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });

    const render = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const horizon = height * (calm ? 0.72 : 0.44);
      const rows = calm ? 16 : 32;
      const cols = calm ? 36 : 58;
      ctx.save();
      ctx.translate(pointerX, pointerY);
      for (let z = 1; z < rows; z++) {
        const depth = z / rows;
        const y = horizon + Math.pow(depth, 1.8) * height * 0.72;
        const spread = width * (0.18 + depth * 1.15);
        for (let x = 0; x < cols; x++) {
          const px = width / 2 - spread / 2 + (x / (cols - 1)) * spread;
          const wave =
            Math.sin(x * 0.55 + z * 0.3 + time * 0.00028) * (5 + depth * 10);
          const alpha = (calm ? 0.08 : 0.11) + depth * (calm ? 0.08 : 0.32);
          ctx.fillStyle = `rgba(${x % 9 === 0 ? "143,119,181" : "202,203,211"},${alpha})`;
          ctx.beginPath();
          ctx.arc(px, y + wave, calm ? 0.55 : 0.75 + depth, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (!calm) {
        const towers = [
          [0.34, 0.32, 150],
          [0.5, 0.22, 245],
          [0.63, 0.35, 110],
          [0.76, 0.3, 180],
        ];
        towers.forEach(([tx, ty, h], index) => {
          const baseX = width * tx + pointerX * (index + 1) * 0.1;
          const baseY = horizon + height * ty;
          const lines = 10 + index * 3;
          for (let i = 0; i < lines; i++) {
            const offset = (i - lines / 2) * 4.5;
            const flicker = 0.12 + Math.sin(time * 0.001 + i) * 0.045;
            ctx.strokeStyle = `rgba(${index === 1 ? "149,122,195" : "203,205,215"},${flicker})`;
            ctx.beginPath();
            ctx.moveTo(baseX + offset, baseY);
            ctx.lineTo(baseX + offset * 0.5, baseY - h - Math.sin(i) * 18);
            ctx.stroke();
          }
        });
      }
      ctx.restore();
      if (!reduced) frame = requestAnimationFrame(render);
    };
    render(0);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
    };
  }, [calm]);

  return <canvas ref={canvasRef} className="particle-field" aria-hidden="true" />;
}

function Hud({
  view,
  portfolioOpen,
  menuOpen,
  setMenuOpen,
  goTo,
}: {
  view: ViewName;
  portfolioOpen: boolean;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  goTo: (view: ViewName) => void;
}) {
  return (
    <header className={`hud ${view === "portal" ? "hud-hidden" : ""}`}>
      <button className="brand-mark" onClick={() => goTo("map")} aria-label="返回地图">
        <span className="brand-glyph">L</span>
        <span>LEAHVERSE</span>
      </button>
      <div className="hud-location">
        <span className="live-dot" />
        {portfolioOpen
          ? "FEATURED WORKS"
          : view === "map"
            ? "SECTOR 7–G"
            : view === "about"
              ? "ABOUT"
              : view === "contact"
                ? "CONTACT"
                : "ARCHIVE AR–01"}
      </div>

    </header>
  );
}

function Portal({
  onEnter,
  onUnlock,
  onOpening,
}: {
  onEnter: () => void;
  onUnlock: () => void;
  onOpening: () => void;
}) {
  // 新开场三幕：左下→右上显影 → leahverse 铭牌流光 → 铭牌中心向四周溶解进地图。
  const onEnterRef = useRef(onEnter);
  const onUnlockRef = useRef(onUnlock);
  const onOpeningRef = useRef(onOpening);
  useEffect(() => {
    onEnterRef.current = onEnter;
    onUnlockRef.current = onUnlock;
    onOpeningRef.current = onOpening;
  });

  const timersRef = useRef<number[]>([]);
  const finishedRef = useRef(false);

  // 单幕：开场即扫，扫光 8s 内完成（0.75x 速），淡入淡出与切页按 2/3 压缩
  const INTRO_MS = 8333;

  const finishToMap = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    // 音乐在首个用户手势后播放（浏览器自动播放策略）
    onUnlockRef.current();
    onOpeningRef.current();
    window.setTimeout(() => onEnterRef.current(), 233);
  };

  useEffect(() => {
    const img = new Image();
    img.decoding = "async";
    img.src = "/intro-bg.png";
    timersRef.current = [
      window.setTimeout(finishToMap, INTRO_MS + 350),
    ];
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="portal portal-intro" aria-label="开场">
      <div className="intro-stage">
        <div className="intro-reveal" aria-hidden="true" />
      </div>
      <button
        className="intro-skip"
        onClick={finishToMap}
        aria-label="点击跳过开场，进入主页"
      />
    </main>
  );
}

function BuildingGlyph({ shape }: { shape: string }) {
  return (
    <div className={`building-glyph ${shape}`}>
      <span className="building-layer layer-a" />
      <span className="building-layer layer-b" />
      <span className="building-layer layer-c" />
      <span className="building-core" />
    </div>
  );
}

const castleAssetVersion = "20260906a";

const mapCastles = [
  {
    id: "castle1",
    src: `/castle1.png?v=${castleAssetVersion}`,
    label: "Featured Works",
    originX: "48.9%",
    originY: "47.3%",
    glowOriginY: "57%",
    hit: { left: "38.9%", top: "20%", width: "21%", height: "54.5%" },
  },
  {
    id: "castle2",
    src: `/castle2.png?v=${castleAssetVersion}`,
    label: "About Me",
    originX: "22.6%",
    originY: "20.4%",
    glowOriginY: "24.8%",
    hit: { left: "16.8%", top: "6.5%", width: "12.5%", height: "27.9%" },
  },
  {
    id: "castle3",
    src: `/castle3.png?v=${castleAssetVersion}`,
    label: "Contact",
    originX: "69.9%",
    originY: "45.6%",
    glowOriginY: "50.7%",
    hit: { left: "64.5%", top: "29.8%", width: "11.9%", height: "31.5%" },
  },
] as const;

type PortfolioLevel = "categories" | "architectural" | "ai-works";

type FolderTheme = {
  src: string;
  label: string;
  ink: string;
  hit: { left: string; width: string };
  originX?: string;
  originY?: string;
  spine?: boolean;
  projectKey?: "cliff-church" | "pit-courtyard" | "taikoo-wharf" | "aging-city";
};

/* Root Featured Works — two category folders (1774×887). */
const categoryAssetVersion = "20261119a";
const categoryBackdropSrc = `/portfolio/cover/work%20project%20bg.png?v=${categoryAssetVersion}`;
const categoryThemes: FolderTheme[] = [
  {
    src: `/portfolio/cover/work%20project1.png?v=${categoryAssetVersion}`,
    label: "Architectural Works",
    ink: "#4c2b21",
    originX: "30.5%",
    originY: "45.5%",
    hit: { left: "15%", width: "31%" },
  },
  {
    src: `/portfolio/cover/work%20project2.png?v=${categoryAssetVersion}`,
    label: "AI Works",
    ink: "#2b2218",
    originX: "72%",
    originY: "47.4%",
    hit: { left: "56%", width: "32%" },
  },
];

/* Level 1 — old overlapping archive rack from /portfolio/cover2. */
const archiveAssetVersion = "20261119b";
const archiveBackdropSrc = `/portfolio/cover2/portfolio%20cover6.jpg?v=${archiveAssetVersion}`;
const archiveThemes: FolderTheme[] = [
  {
    src: `/portfolio/cover2/profit%20cover1.png?v=${archiveAssetVersion}`,
    label: "Architectural Works",
    ink: "#4c2b21",
    spine: true,
    hit: { left: "0%", width: "19.5%" },
  },
  {
    src: `/portfolio/cover2/portfolio%20cover2.png?v=${archiveAssetVersion}`,
    label: "CLIFF CHURCH",
    ink: "#2b2218",
    projectKey: "cliff-church",
    hit: { left: "19.5%", width: "18.5%" },
  },
  {
    src: `/portfolio/cover2/portfolio%20cover3.png?v=${archiveAssetVersion}`,
    label: "PIT COURTYARD",
    ink: "#2b2218",
    projectKey: "pit-courtyard",
    hit: { left: "38%", width: "19%" },
  },
  {
    src: `/portfolio/cover2/portfolio%20cover4.png?v=${archiveAssetVersion}`,
    label: "TAIKOO WHARF",
    ink: "#1a100c",
    projectKey: "taikoo-wharf",
    hit: { left: "57%", width: "18%" },
  },
  {
    src: `/portfolio/cover2/portfolio%20cover5.png?v=${archiveAssetVersion}`,
    label: "AGING CITY",
    ink: "#1a1c22",
    projectKey: "aging-city",
    hit: { left: "75%", width: "20%" },
  },
];

const projectByArchiveKey: Record<
  NonNullable<FolderTheme["projectKey"]>,
  Project
> = {
  "cliff-church": { ...projects[0], title: "Cliff Church" },
  "pit-courtyard": { ...projects[2], title: "Pit Courtyard" },
  "taikoo-wharf": projects[3],
  "aging-city": projects[4],
};

/* 新开场动画占位：cover 素材按需加载，老 Portal 的 asset gate 已移除。 */
const paperAssetVersion = "20260906d";
const coverSources: string[] = [];

function MapView({
  selected,
  setSelected,
  enterArchive,
  portfolioOpen,
  setPortfolioOpen,
  goTo,
}: {
  selected: Project | null;
  setSelected: (project: Project | null) => void;
  enterArchive: (project: Project) => void;
  portfolioOpen: boolean;
  setPortfolioOpen: (open: boolean) => void;
  goTo: (view: ViewName) => void;
}) {
  const [offsetX, setOffsetX] = useState(0);
  const [entered, setEntered] = useState(false);
  const [transitionComplete, setTransitionComplete] = useState(false);
  const [scrollHintVisible, setScrollHintVisible] = useState(true);
  const [hoveredCastle, setHoveredCastle] = useState<string | null>(null);
  const [hoveredFolder, setHoveredFolder] = useState<number | null>(null);
  const [portfolioLevel, setPortfolioLevel] = useState<PortfolioLevel>("categories");
  const [folderTransit, setFolderTransit] = useState<
    "idle" | "stowing" | "held" | "opening"
  >("idle");
  // Keep SSR/first paint width stable for archive peel math.
  const [viewportW, setViewportW] = useState(1440);
  const folderTransitTimerRef = useRef(0);
  const viewportRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fluoroRef = useRef<HTMLDivElement>(null);
  const baseImageRef = useRef<HTMLImageElement | null>(null);
  const overlayImageRef = useRef<HTMLImageElement | null>(null);
  const pointer = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, ready: false });
  const rafRef = useRef(0);
  const hintReadyRef = useRef(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setEntered(true));
    const transitionTimer = window.setTimeout(() => setTransitionComplete(true), 2400);
    const readyTimer = window.setTimeout(() => {
      hintReadyRef.current = true;
    }, 400);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(transitionTimer);
      window.clearTimeout(readyTimer);
    };
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const onWheel = (event: WheelEvent) => {
      if (portfolioOpen) return;
      event.preventDefault();
      if (hintReadyRef.current) setScrollHintVisible(false);
      const mapPlane = planeRef.current;
      const canvasWidth = mapPlane?.getBoundingClientRect().width ?? viewport.clientWidth;
      const maxPanX = Math.max(0, (canvasWidth - viewport.clientWidth) / 2);
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      setOffsetX((prev) => Math.min(maxPanX, Math.max(-maxPanX, prev - delta)));
    };

    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", onWheel);
  }, [portfolioOpen]);

  // Warm the cache for the whole portfolio rack + backdrop as soon as the map
  // mounts. They are <img> tags inside the (hidden) overlay, so without this
  // a first click on Featured Works opens to blank paper while ~5MB of art
  // downloads from the CDN.
  useEffect(() => {
    const sync = () => setViewportW(window.innerWidth);
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);

  useEffect(() => {
    const sources = [
      categoryBackdropSrc,
      ...categoryThemes.map((theme) => theme.src),
      archiveBackdropSrc,
      ...archiveThemes.map((theme) => theme.src),
      ...mapCastles.map((castle) => castle.src),
    ];
    const images = sources.map((src) => {
      const img = new Image();
      img.decoding = "async";
      img.src = src;
      return img;
    });
    return () => {
      images.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
    };
  }, []);

  const openPortfolio = () => {
    setSelected(null);
    setHoveredFolder(null);
    setPortfolioLevel("categories");
    setFolderTransit("idle");
    setPortfolioOpen(true);
  };

  const openArchitecturalLevel = () => {
    setHoveredFolder(null);
    window.clearTimeout(folderTransitTimerRef.current);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setFolderTransit("idle");
      setPortfolioLevel("architectural");
      return;
    }

    // Show every sheet tucked under the spine, then ease them open.
    setFolderTransit("held");
    setPortfolioLevel("architectural");
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        folderTransitTimerRef.current = window.setTimeout(() => {
          setFolderTransit("opening");
          folderTransitTimerRef.current = window.setTimeout(() => {
            setFolderTransit("idle");
          }, 3400);
        }, 280);
      });
    });
  };

  const backToFeaturedWorks = () => {
    setHoveredFolder(null);
    window.clearTimeout(folderTransitTimerRef.current);
    setFolderTransit("idle");
    setPortfolioLevel("categories");
  };

  useEffect(() => {
    return () => window.clearTimeout(folderTransitTimerRef.current);
  }, []);

  const isArchiveLevel = portfolioLevel === "architectural";
  const isAiWorkLevel = portfolioLevel === "ai-works";
  const activeFolderThemes = isArchiveLevel ? archiveThemes : categoryThemes;
  const activeBackdropSrc = isArchiveLevel || isAiWorkLevel ? archiveBackdropSrc : categoryBackdropSrc;

  /**
   * Categories: no peel. Archive level: overlapping-folder shifts.
   * Spine (index 0) never moves; sheets ease out from under it on enter,
   * then hover peels later folders open.
   */
  const folderShiftPx = (index: number) => {
    if (!isArchiveLevel || index === 0) return 0;
    const w = viewportW;
    if (folderTransit === "stowing" || folderTransit === "held") {
      // Pull every sheet fully under the spine column (≈0–19.5%) before open.
      const tabLeft =
        Number.parseFloat(archiveThemes[index]?.hit.left ?? "0") / 100;
      const tabWidth =
        Number.parseFloat(archiveThemes[index]?.hit.width ?? "20") / 100;
      const spineEdge = 0.175;
      return -Math.round(w * (tabLeft + tabWidth - spineEdge + 0.04));
    }
    const rest = -Math.round(w * 0.0055 * index);
    if (folderTransit === "opening") return rest;
    let peel = 0;
    if (hoveredFolder !== null && hoveredFolder > 0 && index >= hoveredFolder) {
      const open = Math.round(w * 0.028);
      const retreat = Math.round(w * 0.014);
      peel =
        index === hoveredFolder
          ? open
          : open + (index - hoveredFolder) * retreat;
    }
    return rest + peel;
  };

  useEffect(() => {
    const viewport = viewportRef.current;
    const canvas = canvasRef.current;
    const plane = planeRef.current;
    if (!viewport || !canvas || !plane) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const maskCanvas = document.createElement("canvas");
    const maskCtx = maskCanvas.getContext("2d");
    const revealCanvas = document.createElement("canvas");
    const revealCtx = revealCanvas.getContext("2d");
    if (!maskCtx || !revealCtx) return;

    const baseImage = new Image();
    baseImage.src = "/footprint.png";
    baseImageRef.current = baseImage;

    const overlayImage = new Image();
    overlayImage.src = "/overlay.png";
    overlayImageRef.current = overlayImage;

    const LERP = 0.18;
    const FADE_LERP = 0.08;
    const TRAIL_LENGTH = 10;
    const trail: { x: number; y: number }[] = [];
    const glow = { visible: 0, target: 0, time: 0, idle: 0, lastMove: 0 };

    const resize = () => {
      const width = plane.clientWidth;
      const height = plane.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const bw = Math.max(1, Math.floor(width * dpr));
      const bh = Math.max(1, Math.floor(height * dpr));
      canvas.width = bw;
      canvas.height = bh;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      maskCanvas.width = bw;
      maskCanvas.height = bh;
      revealCanvas.width = bw;
      revealCanvas.height = bh;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      maskCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      revealCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!pointer.current.ready) {
        pointer.current.x = width * 0.5;
        pointer.current.y = height * 0.5;
        pointer.current.tx = pointer.current.x;
        pointer.current.ty = pointer.current.y;
        pointer.current.ready = true;
      }
    };

    const drawGlow = (
      target: CanvasRenderingContext2D,
      x: number,
      y: number,
      radius: number,
      alpha: number,
    ) => {
      if (alpha <= 0.01 || radius <= 0) return;
      const gradient = target.createRadialGradient(x, y, radius * 0.94, x, y, radius);
      gradient.addColorStop(0, `rgba(255,255,255,${alpha})`);
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      target.fillStyle = gradient;
      target.beginPath();
      target.arc(x, y, radius, 0, Math.PI * 2);
      target.fill();
    };

    const draw = () => {
      const width = plane.clientWidth;
      const height = plane.clientHeight;
      const p = pointer.current;
      p.x += (p.tx - p.x) * LERP;
      p.y += (p.ty - p.y) * LERP;
      glow.visible += (glow.target - glow.visible) * FADE_LERP;
      glow.time += 0.016;

      const stillMs = performance.now() - glow.lastMove;
      const idleTarget = stillMs > 50 ? 1 : 0;
      glow.idle += (idleTarget - glow.idle) * 0.22;
      fluoroRef.current?.classList.toggle("is-idle", stillMs > 180 && glow.visible > 0.2);

      trail.push({ x: p.x, y: p.y });
      if (trail.length > TRAIL_LENGTH) trail.shift();

      // Both layers drawn with identical drawImage sizing → no CSS/canvas misalignment warp
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(
        canvas.width / width,
        0,
        0,
        canvas.height / height,
        0,
        0,
      );
      // Keep the reveal canvas from exposing a different fallback color while image assets load.
      ctx.fillStyle = "#a48c6e";
      ctx.fillRect(0, 0, width, height);

      const overlay = overlayImageRef.current;
      if (overlay?.complete && overlay.naturalWidth > 0) {
        ctx.drawImage(overlay, 0, 0, width, height);
      }

      if (glow.visible > 0.01) {
        const baseRadius = Math.min(width, height) * 0.045;
        const pulse = 0.5 + 0.5 * Math.sin(glow.time * 2.6);
        const radius = baseRadius * (1 - glow.idle * 0.28 + glow.idle * pulse * 0.58);
        const alpha = glow.visible * (1 - glow.idle * (0.72 * (1 - pulse)));

        maskCtx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
        maskCtx.clearRect(0, 0, width, height);
        maskCtx.globalCompositeOperation = "lighter";
        const trailMix = 1 - glow.idle * 0.85;
        trail.forEach((point, index) => {
          const trailAlpha = ((index + 1) / trail.length) * alpha * 0.45 * Math.max(trailMix, 0.15);
          const trailRadius = radius * (0.78 + (index / trail.length) * 0.22);
          drawGlow(maskCtx, point.x, point.y, trailRadius, trailAlpha);
        });
        maskCtx.globalCompositeOperation = "source-over";
        drawGlow(maskCtx, p.x, p.y, radius, alpha);

        revealCtx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
        revealCtx.clearRect(0, 0, width, height);
        const base = baseImageRef.current;
        if (base?.complete && base.naturalWidth > 0) {
          revealCtx.drawImage(base, 0, 0, width, height);
        }
        revealCtx.globalCompositeOperation = "destination-in";
        revealCtx.drawImage(maskCanvas, 0, 0, width, height);
        revealCtx.globalCompositeOperation = "source-over";

        ctx.drawImage(revealCanvas, 0, 0, width, height);
      }

      rafRef.current = window.requestAnimationFrame(draw);
    };

    const syncFluoro = (clientX: number, clientY: number, visible: boolean) => {
      const el = fluoroRef.current;
      if (!el) return;
      el.style.transform = `translate3d(${clientX}px, ${clientY}px, 0)`;
      el.classList.toggle("is-visible", visible);
    };

    const onPointerMove = (event: globalThis.PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.current.tx = ((event.clientX - rect.left) / rect.width) * plane.clientWidth;
      pointer.current.ty = ((event.clientY - rect.top) / rect.height) * plane.clientHeight;
      glow.target = 1;
      glow.lastMove = performance.now();
      syncFluoro(event.clientX, event.clientY, true);
      fluoroRef.current?.classList.remove("is-idle");
    };
    const onPointerEnter = (event: globalThis.PointerEvent) => {
      glow.target = 1;
      glow.lastMove = performance.now();
      syncFluoro(event.clientX, event.clientY, true);
    };
    const onPointerLeave = () => {
      glow.target = 0;
      syncFluoro(0, 0, false);
      fluoroRef.current?.classList.remove("is-idle");
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(plane);
    baseImage.addEventListener("load", resize);
    overlayImage.addEventListener("load", resize);
    viewport.addEventListener("pointermove", onPointerMove);
    viewport.addEventListener("pointerenter", onPointerEnter);
    viewport.addEventListener("pointerleave", onPointerLeave);
    rafRef.current = window.requestAnimationFrame(draw);

    return () => {
      observer.disconnect();
      baseImage.removeEventListener("load", resize);
      overlayImage.removeEventListener("load", resize);
      viewport.removeEventListener("pointermove", onPointerMove);
      viewport.removeEventListener("pointerenter", onPointerEnter);
      viewport.removeEventListener("pointerleave", onPointerLeave);
      window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <main
      className={`map-view ${entered ? "is-entered" : ""} ${transitionComplete ? "is-rendered" : "is-rendering"} ${selected ? "is-deconstructed" : ""} ${portfolioOpen ? "is-portfolio" : ""}`}
    >
      <div className="map-viewport" ref={viewportRef}>
        <div
          className="map-plane"
          ref={planeRef}
          style={{ ["--pan-x" as string]: `${offsetX}px` }}
        >
          <div className="map-plane-stage">
            <canvas ref={canvasRef} className="map-reveal-canvas" aria-hidden="true" />
            {mapCastles.map((castle) => (
              <div
                key={castle.id}
                className={`castle-float-slot${hoveredCastle === castle.id ? " is-hovered" : ""}`}
                style={{
                  ["--castle-ox" as string]: castle.originX,
                  ["--castle-oy" as string]: castle.originY,
                  ["--castle-glow-oy" as string]: castle.glowOriginY,
                  ["--hit-l" as string]: castle.hit.left,
                  ["--hit-t" as string]: castle.hit.top,
                  ["--hit-w" as string]: castle.hit.width,
                  ["--hit-h" as string]: castle.hit.height,
                }}
              >
                <div className="castle-float-bob" aria-hidden="true">
                  <img
                    src={castle.src}
                    alt=""
                    className="castle-float-glow"
                    draggable={false}
                  />
                  <img
                    src={castle.src}
                    alt=""
                    className="castle-float"
                    draggable={false}
                  />
                </div>
                <button
                  type="button"
                  className="castle-float-hit"
                  aria-label={castle.label}
                  onClick={
                    castle.id === "castle1"
                      ? openPortfolio
                      : castle.id === "castle2"
                        ? () => goTo("about")
                        : castle.id === "castle3"
                          ? () => goTo("contact")
                          : undefined
                  }
                  onPointerEnter={() => setHoveredCastle(castle.id)}
                  onPointerLeave={() => setHoveredCastle(null)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div ref={fluoroRef} className="fluorescent-cursor" aria-hidden="true" />
      <div
        className={`map-scroll-hint${scrollHintVisible && !portfolioOpen ? "" : " is-dismissed"}`}
        aria-hidden={!entered || !scrollHintVisible || portfolioOpen}
      >
        <div className="map-scroll-hint-img" role="img" aria-label="" />
      </div>
      <div className="map-scale">0 —— 100 —— 200M</div>
      <aside className={`project-dossier ${selected ? "is-visible" : ""}`} aria-hidden={!selected}>
        {selected && (
          <>
            <button className="panel-close" onClick={() => setSelected(null)} aria-label="关闭项目信息">×</button>
            <div className="dossier-code">{selected.id} / {selected.sector}</div>
            <div className="holo-mini"><BuildingGlyph shape={selected.shape} /></div>
            <p className="eyebrow">[DECRYPTED]</p>
            <h2>{selected.title}</h2>
            <div className="dossier-meta">
              <span>{selected.type}</span><span>{selected.year}</span>
            </div>
            <p className="dossier-description">{selected.description}</p>
            <div className="concept-line"><span>PRIMARY SPELL</span>{selected.concept}</div>
            <button className="enter-archive" onClick={() => enterArchive(selected)}>
              <span>ENTER ARCHIVE</span><i>↗</i>
            </button>
          </>
        )}
      </aside>

      <div
        className={[
          "portfolio-overlay",
          portfolioOpen ? "is-open" : "",
          isAiWorkLevel ? "is-ai-level" : isArchiveLevel ? "is-archive-level" : "is-category-level",
          folderTransit !== "idle" ? "is-transiting" : "",
          folderTransit === "stowing" ? "is-stowing" : "",
          folderTransit === "held" ? "is-held" : "",
          folderTransit === "opening" ? "is-opening" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        aria-hidden={!portfolioOpen}
        data-portfolio-level={portfolioLevel}
      >
      <div
        className="folder-backdrop"
        aria-hidden="true"
      >
        <img
          src={activeBackdropSrc}
          alt=""
          className="folder-cover-img"
          draggable={false}
        />
      </div>
      <button
        type="button"
        className="portfolio-mark portfolio-mark-close"
        onClick={() => {
          if (isAiWorkLevel || isArchiveLevel) {
            backToFeaturedWorks();
          } else {
            setPortfolioOpen(false);
          }
        }}
        aria-label={isArchiveLevel ? "返回 Featured Works" : "返回主页面"}
        tabIndex={portfolioOpen ? 0 : -1}
      >
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path
            d="M10 10 L30 30"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          <path
            d="M30 10 L10 30"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
        </svg>
      </button>
      <div
        className={`folder-rack${isArchiveLevel ? " is-archive" : " is-categories"}`}
        role="list"
        onPointerLeave={() => setHoveredFolder(null)}
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          if (rect.width <= 0) return;
          const x = (event.clientX - rect.left) / rect.width;
          const next = activeFolderThemes.findIndex((theme) => {
            const left = Number.parseFloat(theme.hit.left) / 100;
            const width = Number.parseFloat(theme.hit.width) / 100;
            return x >= left && x <= left + width;
          });
          setHoveredFolder(next >= 0 ? next : null);
        }}
      >
          {activeFolderThemes.map((theme, index) => {
            const hovered = hoveredFolder === index;
            const isSpine = Boolean(theme.spine);
            const shift = folderShiftPx(index);
            return (
              <div
                key={`${portfolioLevel}-${theme.label}`}
                className={`folder-slot${hovered ? " is-hovered" : ""}${isSpine ? " is-spine" : ""}`}
                style={{
                  ["--folder-i" as string]: index,
                  ["--folder-ox" as string]: theme.originX ?? "50%",
                  ["--folder-oy" as string]: theme.originY ?? "50%",
                  ["--folder-shift" as string]: `${shift}px`,
                  ["--hit-l" as string]: theme.hit.left,
                  ["--hit-w" as string]: theme.hit.width,
                  zIndex: isArchiveLevel
                    ? activeFolderThemes.length - index
                    : hovered
                      ? 12
                      : index + 1,
                }}
              >
                <div
                  className={`folder-layer${isSpine ? " is-spine" : ""}`}
                  aria-hidden="true"
                  style={
                    isArchiveLevel && !isSpine
                      ? { transform: `translateX(${shift}px)` }
                      : undefined
                  }
                >
                  <img
                    src={theme.src}
                    alt=""
                    className="folder-cover-img"
                    draggable={false}
                  />
                </div>
                <button
                  type="button"
                  role="listitem"
                  className={`folder-hit${isSpine ? " is-spine-hit" : ""}`}
                  style={
                    isArchiveLevel && !isSpine
                      ? { transform: `translateX(${shift}px)` }
                      : undefined
                  }
                  aria-label={theme.label}
                  aria-disabled={isSpine}
                  tabIndex={portfolioOpen && !isSpine ? 0 : -1}
                  onClick={() => {
                    if (isSpine) return;
                    if (!isArchiveLevel) {
                      if (theme.label === "Architectural Works") {
                        openArchitecturalLevel();
                      }
                      if (theme.label === "AI Works") {
                        setPortfolioLevel("ai-works");
                        return;
                      }
                      // AI Works level-1 assets TBD
                      return;
                    }
                    if (theme.projectKey) {
                      enterArchive(projectByArchiveKey[theme.projectKey]);
                    }
                  }}
                  onFocus={() => {
                    if (!isSpine) setHoveredFolder(index);
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
      {isAiWorkLevel && portfolioOpen && (
        <AiWorksPage close={backToFeaturedWorks} />
      )}
    </main>
  );
}

type AiTabId = "I" | "II" | "III" | "IV";

/** Hit strips over Roman tabs — % of the page sheet (same for I / II). */
const AI_TAB_HITS: { id: AiTabId; top: string; height: string; left: string; width: string }[] = [
  { id: "I", top: "6.8%", height: "8.2%", left: "81%", width: "9%" },
  { id: "II", top: "16.8%", height: "8.4%", left: "81%", width: "9%" },
  { id: "III", top: "27.1%", height: "8.4%", left: "81%", width: "9%" },
  { id: "IV", top: "37.3%", height: "8.4%", left: "81%", width: "9%" },
];

/** Cache-bust when AI Works folder art is re-exported under the same names. */
const aiWorksAssetVersion = "20261202c";

/** Editable page template content (placeholder copy — swap later). */
type AiPageContent = {
  kicker: string;
  title: string;
  meta: string;
  lead: string;
  body: string[];
  image?: string;
};

const AI_PAGE_CONTENT: Record<"I" | "II", AiPageContent> = {
  I: {
    kicker: "AI WORKS · 01",
    title: "轻量小程序",
    meta: "微信小程序数字化解决方案",
    image: `/portfolio/ai work/wechat program.png?v=${aiWorksAssetVersion}`,
    lead:
      "一次轻量化数字实践，探索 AI 工具如何重塑小企业技术落地的门槛与路径。",
    body: [
      "本项目是针对一家缺乏技术团队与预算的小企业，采用 Cursor 智能 IDE 结合 Claude 模型系列，完全基于微信小程序前端技术栈（WXML + WXSS + JavaScript）完成的数字化实践。数据存储采用小程序本地存储方案，配合微信开放平台接口实现核心功能，以纯前端技术路径快速构建并上线。",
      "项目将 AI 定位为协作者而非工具：独立负责从需求分析、UI 设计、交互到后台配置的全流程开发，精准定位企业「服务分类不精确」的核心痛点，规划小程序的核心功能与内容架构。上线后通过实际使用反馈持续优化界面与产品陈列，最终商户产品加购率提升 60%，显著拉动企业营收增长。",
    ],
  },
  II: {
    kicker: "AI WORKS · 02",
    title: "内容引擎工作流",
    meta: "公众号智能推文系统",
    image: `/portfolio/ai work/work flow.png?v=${aiWorksAssetVersion}`,
    lead:
      "一套模块化智能工作流，将内容生产拆解为可配置、可复用的标准化链路，让机构以零技术门槛持续输出高质感推文，实现从选题到发布的全自动化运转。",
    body: [
      "本项目基于 Coze 平台为一家内修与心灵培训机构搭建全链路公众号推文工作流。系统以「主题词」为入口，自动触发内容生成引擎：大模型节点负责观点提炼与文案撰写，图像生成节点同步输出氛围视觉，知识库节点实时调用机构自有素材，最终通过公众号发布节点完成一键推送。",
      "机构运营者可在后台随时切换主题词，AI 即时响应生成多套文案与视觉方案；知识库支持自主填充与动态更新，确保输出内容始终贴合机构最新的教学理念与品牌调性。区别于传统代运营的高依赖、低响应模式，这套系统将内容产能从外部采购转为内部资产沉淀，内容质量与产出频次实现双重可控。系统上线后，公众号活跃度显著提升，有效触达并转化了更广泛的潜在客群。",
    ],
  },
};

/** Keep 「服务分类不精确」 at weight 450 inside tab I body (rest is 300). */
function renderAiBodyParagraph(text: string) {
  const em = "「服务分类不精确」";
  const at = text.indexOf(em);
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <span className="ai-sheet-em">{em}</span>
      {text.slice(at + em.length)}
    </>
  );
}

/** Beige page content sheet — title, image, intro, body (top to bottom). */
function AiSheet({ tab }: { tab: "I" | "II" }) {
  const content = AI_PAGE_CONTENT[tab];
  return (
    <article className={`ai-sheet-article${tab === "I" ? " is-tab-one" : ""}`}>
      <p className="ai-sheet-kicker">{content.kicker}</p>
      <div className="ai-sheet-rule" aria-hidden="true" />
      <header className="ai-sheet-head">
        <h2 className="ai-sheet-title">{content.title}</h2>
        <p className="ai-sheet-meta">{content.meta}</p>
      </header>
      <figure className={`ai-sheet-media${content.image ? " has-image" : ""}`}>
        <div className="ai-sheet-media-frame">
          {content.image ? (
            <img
              src={content.image}
              alt=""
              className="ai-sheet-media-img"
              draggable={false}
              decoding="async"
            />
          ) : (
            <span>IMAGE</span>
          )}
        </div>
      </figure>
      {tab === "I" ? (
        <div className="ai-sheet-copy">
          <p className="ai-sheet-lead">{content.lead}</p>
          <div className="ai-sheet-body">
            {content.body.map((paragraph, index) => (
              <p key={`${tab}-${index}`}>{renderAiBodyParagraph(paragraph)}</p>
            ))}
          </div>
        </div>
      ) : (
        <>
          <p className="ai-sheet-lead">{content.lead}</p>
          <div className="ai-sheet-body">
            {content.body.map((paragraph, index) => (
              <p key={`${tab}-${index}`}>{paragraph}</p>
            ))}
          </div>
        </>
      )}
    </article>
  );
}

function AiWorksPage({ close }: { close: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLImageElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLImageElement>(null);
  const openAnimRef = useRef<Animation | null>(null);
  const [activeTab, setActiveTab] = useState<AiTabId>("I");
  const [tabsReady, setTabsReady] = useState(false);
  const [folderOpen, setFolderOpen] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      if (pageRef.current) pageRef.current.style.transform = "translate3d(0, 0, 0)";
      if (sheetRef.current) sheetRef.current.style.transform = "translate3d(0, 0, 0)";
      setFolderOpen(true);
      setTabsReady(true);
      return;
    }

    let cancelled = false;
    let raf1 = 0;
    let raf2 = 0;

    const decodeImg = (img: HTMLImageElement | null) => {
      if (!img) return Promise.resolve();
      if (img.complete && img.naturalWidth > 0) {
        return img.decode?.().catch(() => undefined) ?? Promise.resolve();
      }
      return new Promise<void>((resolve) => {
        const done = () => resolve();
        img.addEventListener("load", done, { once: true });
        img.addEventListener("error", done, { once: true });
      }).then(() => img.decode?.().catch(() => undefined));
    };

    const beginSlide = () => {
      if (cancelled) return;
      const pageImg = pageRef.current;
      if (!pageImg) return;

      const travel = pageImg.getBoundingClientRect().width * 0.86;
      const sheet = sheetRef.current;
      pageImg.style.willChange = "transform";
      pageImg.style.transform = `translate3d(${-travel}px, 0, 0)`;
      if (sheet) {
        sheet.style.willChange = "transform";
        sheet.style.transform = `translate3d(${-travel}px, 0, 0)`;
      }
      void pageImg.offsetWidth;

      setFolderOpen(true);

      openAnimRef.current?.cancel();
      const keyframes = [
        { transform: `translate3d(${-travel}px, 0, 0)` },
        { transform: "translate3d(0, 0, 0)" },
      ];
      const timing = {
        duration: 3100,
        easing: "cubic-bezier(0.22, 0.61, 0.36, 1)",
        fill: "forwards" as const,
      };
      const anim = pageImg.animate(keyframes, timing);
      const sheetAnim = sheet?.animate(keyframes, timing);
      openAnimRef.current = anim;

      void anim.finished
        .then(() => {
          if (cancelled) return;
          pageImg.style.transform = "translate3d(0, 0, 0)";
          pageImg.style.willChange = "auto";
          if (sheet) {
            sheet.style.transform = "translate3d(0, 0, 0)";
            sheet.style.willChange = "auto";
          }
          anim.cancel();
          sheetAnim?.cancel();
          setTabsReady(true);
        })
        .catch(() => undefined);
    };

    // Warm tab II page (same geometry as I — only tab state differs).
    const preloadII = new Image();
    preloadII.decoding = "async";
    preloadII.src = `/portfolio/ai work/profit2.3-page.png?v=${aiWorksAssetVersion}`;

    void Promise.all([
      decodeImg(pageRef.current),
      decodeImg(labelRef.current),
      decodeImg(preloadII),
    ]).then(() => {
      if (cancelled) return;
      // Paint the tucked page once, then slide open.
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(beginSlide);
      });
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      openAnimRef.current?.cancel();
    };
  }, []);

  const selectTab = (id: AiTabId) => {
    if (id !== "I" && id !== "II") return;
    setActiveTab(id);
  };

  return (
    <div
      ref={rootRef}
      className={[
        "ai-works-page",
        folderOpen ? "is-folder-open" : "",
        activeTab === "II" ? "is-tab-ii" : "is-tab-i",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <button
        type="button"
        className="ai-works-close"
        onClick={close}
        aria-label="返回主页面"
      >
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path d="M10 10 L30 30" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M30 10 L10 30" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
        </svg>
      </button>
      <div className="ai-works-backdrop" aria-hidden="true">
        <img
          src="/portfolio/cover2/portfolio cover6.jpg"
          alt=""
          className="ai-works-bg"
          draggable={false}
        />
      </div>
      <div className="ai-works-image-layer">
        <div className={`ai-works-stage${tabsReady ? " is-tabs-ready" : ""}`}>
          <img
            ref={pageRef}
            src={`/portfolio/ai work/profit2.3.png?v=${aiWorksAssetVersion}`}
            alt=""
            className="ai-works-image ai-works-image-page"
            draggable={false}
            decoding="async"
            fetchPriority="high"
          />
          <img
            src={`/portfolio/ai work/profit2.3-page.png?v=${aiWorksAssetVersion}`}
            alt=""
            className="ai-works-image ai-works-image-page ai-works-image-page-ii"
            draggable={false}
            decoding="async"
            aria-hidden={activeTab !== "II"}
          />
          <div ref={sheetRef} className="ai-works-sheet" aria-hidden="true">
            <div className="ai-works-sheet-inner">
              <AiSheet tab={activeTab === "II" ? "II" : "I"} />
            </div>
          </div>
          <img
            ref={labelRef}
            src={`/portfolio/ai work/profit2.2.png?v=${aiWorksAssetVersion}`}
            alt=""
            className="ai-works-image ai-works-image-label"
            draggable={false}
            decoding="async"
            fetchPriority="high"
          />
          {tabsReady && (
            <div
              className="ai-works-tab-hits is-page"
              role="tablist"
              aria-label="AI Works pages"
            >
              {AI_TAB_HITS.map((tab) => {
                const enabled = tab.id === "I" || tab.id === "II";
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    className={`ai-works-tab-hit${activeTab === tab.id ? " is-active" : ""}`}
                    style={{
                      top: tab.top,
                      height: tab.height,
                      left: tab.left,
                      width: tab.width,
                    }}
                    aria-label={`Page ${tab.id}`}
                    aria-selected={activeTab === tab.id}
                    aria-disabled={!enabled}
                    tabIndex={enabled ? 0 : -1}
                    onClick={() => selectTab(tab.id)}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ArchiveView({ project, close }: { project: Project; close: () => void }) {
  const [phase, setPhase] = useState<"enter" | "shown" | "leave">("enter");
  const [archiveData, setArchiveData] = useState<{ title: string; subtitle: string; body: string[] } | null>(null);
  const [heroImages, setHeroImages] = useState<string[]>([]);

  const sourceKey =
    project.id === "AR-03"
      ? "pit-courtyard"
      : project.id === "AR-04"
        ? "taikoo-wharf"
        : project.id === "AR-05"
          ? "aging-city"
          : "cliff-church";
  const archiveTitle =
    project.id === "AR-03"
      ? "PIT COURTYARD"
      : project.id === "AR-04"
        ? "TAIKOO WHARF"
        : project.id === "AR-05"
          ? "AGING CITY"
          : project.title.toUpperCase();
  const archiveImagePrefix =
    sourceKey === "pit-courtyard"
      ? "/portfolio/pit-courtyard/pit-courtyard"
      : sourceKey === "taikoo-wharf"
        ? "/portfolio/taikoo-wharf/taikoo-wharf"
        : sourceKey === "aging-city"
          ? "/portfolio/aging-city/aging-city"
          : "/portfolio/cliff-church/cliff-church";

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setPhase("shown"));
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const loadArchive = async () => {
      try {
        const res = await fetch(`/portfolio/${sourceKey}/${sourceKey}.txt`);
        const text = await res.text();
        const lines = text
          .replace(/\r/g, "")
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);

        const readLabel = (label: string) => {
          const line = lines.find((entry) => entry.startsWith(`${label}：`));
          return line?.slice(label.length + 1).trim() ?? "";
        };

        const bodyIndex = lines.findIndex((entry) => entry.startsWith("正文："));
        const bodyLines =
          bodyIndex >= 0
            ? [
                lines[bodyIndex].slice("正文：".length).trim(),
                ...lines.slice(bodyIndex + 1),
              ].filter(Boolean)
            : [];

        setArchiveData({
          title: (readLabel("主标题") || archiveTitle).toUpperCase(),
          subtitle: readLabel("副标题") || project.description,
          body: bodyLines.length ? bodyLines : [project.description],
        });
        setHeroImages(
          sourceKey === "pit-courtyard"
            ? [
                `${archiveImagePrefix}-main.jpg`,
                `${archiveImagePrefix}-2.jpg`,
                `${archiveImagePrefix}-10.png`,
                `${archiveImagePrefix}-11.png`,
                `${archiveImagePrefix}-12.png`,
                `${archiveImagePrefix}-13.png`,
                `${archiveImagePrefix}-14.png`,
                `${archiveImagePrefix}-15.png`,
                `${archiveImagePrefix}-16.png`,
              ]
            : sourceKey === "taikoo-wharf"
            ? [
                `${archiveImagePrefix}-main.jpg`,
                `${archiveImagePrefix}-2.png`,
                `${archiveImagePrefix}-3.png`,
                `${archiveImagePrefix}-4.png`,
                `${archiveImagePrefix}-5.png`,
                `${archiveImagePrefix}-6.png`,
              ]
            : sourceKey === "aging-city"
            ? [
                `${archiveImagePrefix}-main.jpg`,
                `${archiveImagePrefix}-12.png`,
                `${archiveImagePrefix}-13.png`,
                `${archiveImagePrefix}-14.png`,
              ]
            : [
                "/portfolio/cliff-church/cliff-church-main.jpg",
                "/portfolio/cliff-church/cliff-church-3.jpg",
                "/portfolio/cliff-church/cliff-church-4.jpg",
                "/portfolio/cliff-church/cliff-church-5.jpg",
                "/portfolio/cliff-church/cliff-church-6.jpg",
                "/portfolio/cliff-church/cliff-church-7.jpg",
              ]
        );
      } catch {
        setArchiveData({
          title: archiveTitle,
          subtitle:
            sourceKey === "pit-courtyard"
              ? "This project modernizes traditional Dikengyuan (subterranean courtyards) by optimizing light, ventilation, and spatial connections. It transforms this eco-friendly regional heritage into sustainable housing for contemporary living."
              : sourceKey === "taikoo-wharf"
              ? "To reconnect Taikoo Wharf with its local community, this project inserts transparent vertical volumes to reclaim public space for residents, transforming the heritage site into an inclusive, contemporary waterfront landmark."
              : sourceKey === "aging-city"
              ? "In hyper-dense Hong Kong, an elevated walkway stitches together parks, facades, and rooftops through newly inserted volumes. This barrier-free \"Vertical Vitality Belt\" enhances elderly mobility while fostering intergenerational community life."
              : "Anchored within Bonifacio's eroded cliffs, architectural corridors interconnect three native reefs to frame a newly unified scenic vision.",
          body:
            sourceKey === "pit-courtyard"
              ? [
                  "As one of the traditional Chinese buildings, the dikeng-yuan has been replaced, and only a small number of them still exist on the Loess Plateau. However, as a green, environmentally friendly, low energy consumption and traditional way of living with cultural heritage, I think it is worth to improve it to make it conform to the current concept of architecture and living, and slowly adapt to the characteristics of the times so that this way of living can be preserved and inherited. This is not only a kind of preservation of the architecture, but also has the significance of the times and regional characteristics.",
                  "By connecting the courtyard and the courtyard, new space is created on the site, and the disadvantages of light and ventilation are also optimized. The concept of community is introduced to increase the interaction between kilns and kilns, and between residents and residents. By enhancing the public space between the buildings, the communication between people is enhanced to make the traditional buildings more in line with modern life and bring more convenience to the residents in their daily lives. The underground building will be more connected to the outside world and will no longer be an independent building. The project explores the collision between above and below ground, rural and urban, traditional and modern. It is transformed into a house that meets the modern living life, development and sustainability, so that it is not abandoned by the times.",
                ]
              : sourceKey === "taikoo-wharf"
              ? [
                  "Amidst a landscape dominated by modern high-rises, the historic Taikoo Wharf stands along the Pearl River, visually contrasting with its contemporary surroundings. On-site research revealed that while adaptive reuse extended the warehouse’s functional life, its new programming primarily serves tourists while neglecting local residents—failing to fully realize its potential social value.",
                  "To address this, the project re-evaluates the relationship between Taikoo Wharf and its urban context, introducing new public spaces that restore activity areas to the local community. By re-establishing connections between residents, tourists, and the site, the design enriches the venue with multi-functional programming. Architecturally, transparent vertical volumes are inserted to remedy the lack of vertical dimension, creating a dynamic interaction with the existing heritage structures. This intervention seamlessly integrates the site into its modern environment, transforming Taikoo Wharf into a unified architectural ensemble that harmonizes with the river and forms a striking waterfront landmark.",
                ]
              : sourceKey === "aging-city"
              ? [
                  "In response to Hong Kong's hyper-dense, extremely compact, and vertically oriented urban environment, traditional ground-plane urban renewal models are no longer sufficient. Breaking free from the limits of the two-dimensional ground level, this project proposes a 3D Spatial Intervention framework.",
                  "Centered around an Elevated Walkway System, the network acts as a spatial conduit weaving through the gaps between high-rises—seamlessly stitching together neighborhood parks, civic plazas, building facades, and high-altitude rooftop spaces. By strategically inserting medium-to-large functional nodes across various elevations, the design reactivates isolated, fragmented, and underutilized urban stock spaces (such as vacant rooftops and building envelopes), integrating them into a continuous, transparent, and dynamic three-dimensional public network.",
                  "These inserted architectural volumes interlock with the elevated walkways, extending public life beyond the ground plane into the vertical dimension. For elderly residents, the meandering walkway creates a gentle, all-weather, barrier-free pedestrian route that completely bypasses heavy street traffic, steep terrain, and vehicle-pedestrian conflicts. By reorganizing multi-level space and accommodating hybrid programs, the project dismantles the spatial detachment typical of high-density living, establishing a \"Vertical Vitality Belt\" that encourages intergenerational connectivity and presents an inclusive new paradigm for aging in place.",
                ]
              : [
                  `${archiveTitle} is a modern sanctuary of quiet reflection. Anchored within Bonifacio's eroded cliffs, architectural corridors interconnect three native reefs to frame a newly unified scenic vision.`,
                  "The architecture respects the natural terrain, with structural anchors engineered to withstand erosion from waves and coastal winds. It forms a visual continuation of the white limestone headlands, creating a symbiotic dialogue between sacred geometries and untamed landscape.",
                  "The main corridor floats above the crashing sea, with crystalline glass panels that invite dynamic light and water views. In the heart of the chapel, light streams down from a natural crevice in the karst cliff, casting sacred patterns across the polished raw stone floor.",
                ],
        });
        setHeroImages(
          sourceKey === "pit-courtyard"
            ? ["/portfolio/pit-courtyard/pit-courtyard-2.jpg"]
            : sourceKey === "taikoo-wharf"
            ? ["/portfolio/taikoo-wharf/taikoo-wharf-main.jpg"]
            : sourceKey === "aging-city"
            ? ["/portfolio/aging-city/aging-city-main.jpg"]
            : ["/portfolio/cliff-church/cliff-church-main.jpg"]
        );
      }
    };
    void loadArchive();
  }, [archiveTitle, project.description, sourceKey]);

  const requestClose = () => {
    if (phase === "leave") return;
    setPhase("leave");
    window.setTimeout(close, 420);
  };

  const title = archiveData?.title ?? archiveTitle;
  const subtitle = archiveData?.subtitle ?? project.description;
  const body = archiveData?.body ?? [project.description];
  const coverImage =
    heroImages[0] ??
    (sourceKey === "pit-courtyard"
      ? "/portfolio/pit-courtyard/pit-courtyard-main.jpg"
      : sourceKey === "taikoo-wharf"
      ? "/portfolio/taikoo-wharf/taikoo-wharf-main.jpg"
      : sourceKey === "aging-city"
      ? "/portfolio/aging-city/aging-city-main.jpg"
      : "/portfolio/cliff-church/cliff-church-main.jpg");
  const galleryImages =
    sourceKey === "pit-courtyard" || sourceKey === "aging-city"
      ? heroImages.slice(1)
      : heroImages;

  return (
    <main
      className={`archive-view${phase === "shown" ? " is-shown" : ""}${phase === "leave" ? " is-leaving" : ""}`}
    >
      <div className="archive-topbar">
        <div className="archive-brand-block">
          <p className="archive-kicker">ARCHITECTURAL WORKS</p>
          <p className="archive-brand-title">{"// "}{title}</p>
        </div>
        <button className="close-archive" onClick={requestClose} aria-label="关闭档案页">
          ×
        </button>
      </div>

      <div className="archive-shell">
        <article className="archive-card">
          <div className="archive-media">
            <img src={coverImage} alt={title} className="archive-image" draggable={false} />
          </div>

          <header className="archive-header">
            <h1>{title}</h1>
            <p className="archive-subtitle">{subtitle}</p>
          </header>

          <div className="archive-divider" aria-hidden="true" />

          <section className="archive-copy" aria-label="项目说明">
            {body.map((paragraph, index) => (
              <p key={`${title}-${index}`}>{paragraph}</p>
            ))}
          </section>

          <section className="archive-gallery" aria-label="项目图片">
            {galleryImages.map((src, index) => (
              <figure key={`${title}-image-${index}`} className="archive-gallery-item">
                <img src={src} alt={`${title} image ${index + 1}`} draggable={false} />
              </figure>
            ))}
          </section>

          <div className="archive-bottom-line" aria-hidden="true">
            <span />
            <i>∞</i>
            <span />
          </div>
        </article>
      </div>
    </main>
  );
}

function AboutView({ close }: { close: () => void }) {
  return (
    <main className="about-view about-desk">
      <ParticleField calm />
      <button
        type="button"
        className="portfolio-mark portfolio-mark-back about-back"
        onClick={close}
        aria-label="返回主页面"
      >
        <svg viewBox="0 0 52 40" aria-hidden="true">
          <path
            d="M42 34 V18 A14 14 0 0 0 28 4 H16"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8 4 L26 -1.2 V9.2 Z"
            fill="currentColor"
          />
        </svg>
      </button>
      <div className="desk-scene" aria-hidden="true">
        <div className="desk-surface wood" />
        <div className="desk-vignette" />
        <div className="desk-letter l1"><i className="wax" /></div>
        <div className="desk-letter l2" />
        <div className="desk-letter l3"><i className="wax" /></div>
        <div className="desk-quill" />
        <div className="desk-ink" />
      </div>
      <div className="magic-book is-fixed" role="img" aria-label="about me">
        <div className="book-spread book-topdown">
          <div className="book-page book-left">
            <p className="book-script">
              Spatial designer &amp; visual director.
              I build civic rooms, luminous archives
              and harbor rituals — between
              Shanghai and London.
            </p>
            <p className="book-sign">— Leah</p>
          </div>
          <div className="book-page book-right">
            <p className="book-eyebrow">FIELD NOTES · 2024 — 2026</p>
            <ul className="book-list sketch">
              <li><b>2026</b><span>Radiant Spire — cultural / mixed use</span></li>
              <li><b>2025</b><span>Veil Library — research repository</span></li>
              <li><b>2024</b><span>Taikoo Wharf — waterfront civic landscape</span></li>
            </ul>
            <p className="book-copy dim">Commissions open for 2026 — remote worldwide.</p>
          </div>
          <div className="book-spine" />
          <div className="book-strap" />
        </div>
        <div className="book-shadow" />
      </div>
    </main>
  );
}

function ContactView({ close }: { close: () => void }) {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const subject = encodeURIComponent(`[leahverse] ${form.name || "Hello"}`);
    const body = encodeURIComponent(`${form.message}\n\n— ${form.name}\n${form.email}`);
    window.location.href = `mailto:hello@leahverse.studio?subject=${subject}&body=${body}`;
    setSent(true);
  };

  const field = (key: "name" | "email" | "message") => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value })),
  });

  return (
    <main className="contact-view">
      <ParticleField calm />
      <button type="button" className="view-exit" onClick={close} aria-label="返回主页">×</button>
      <div className="contact-folder">
        <div className="folder-tab">CONTACT / OPEN CHANNEL</div>
        <div className="contact-intro">
          <p className="eyebrow">GET IN TOUCH</p>
          <h1>Send a<br />Signal</h1>
          <p>
            Commissions, collaborations, or simply a hello —
            the archive is always listening. I reply within two working days.
          </p>
        </div>
        <div className="contact-grid">
          <form className="contact-form" onSubmit={submit}>
            <label>
              <span>NAME</span>
              <input type="text" required placeholder="How should I call you" {...field("name")} />
            </label>
            <label>
              <span>EMAIL</span>
              <input type="email" required placeholder="Where the reply goes" {...field("email")} />
            </label>
            <label>
              <span>MESSAGE</span>
              <textarea required rows={6} placeholder="Tell me about the space you imagine" {...field("message")} />
            </label>
            <button type="submit" className="contact-send">
              <span>{sent ? "OPENED YOUR MAIL APP — PRESS SEND" : "TRANSMIT MESSAGE"}</span>
              <i>↗</i>
            </button>
          </form>
          <aside className="contact-channels">
            <p className="section-num">DIRECT CHANNELS</p>
            <a href="mailto:hello@leahverse.studio" className="channel-row">
              <b>MAIL</b><span>hello@leahverse.studio</span><i>↗</i>
            </a>
            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" className="channel-row">
              <b>INSTAGRAM</b><span>@leahverse</span><i>↗</i>
            </a>
            <a href="https://www.behance.net/" target="_blank" rel="noreferrer" className="channel-row">
              <b>BEHANCE</b><span>/leahverse</span><i>↗</i>
            </a>
            <div className="contact-note">
              <p className="section-num">AVAILABILITY</p>
              <p>Currently accepting spatial design & visual direction commissions for 2026 — remote worldwide, onsite in Shanghai / London.</p>
            </div>
          </aside>
        </div>
        <div className="record-footer">SIGNAL ENDS · LEAHVERSE · 2026</div>
      </div>
    </main>
  );
}

export default function Home() {
  const [view, setView] = useState<ViewName>("portal");
  const [showPortal, setShowPortal] = useState(true);
  const [selected, setSelected] = useState<Project | null>(null);
  const [archiveProject, setArchiveProject] = useState<Project>(projects[0]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [portfolioOpen, setPortfolioOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUnlockedRef = useRef(false);

  const applyMusicRate = (audio: HTMLAudioElement) => {
    audio.playbackRate = 0.75;
    audio.preservesPitch = true;
  };

  const playMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    applyMusicRate(audio);
    audio.volume = 0.45;
    audio.muted = false;
    void audio
      .play()
      .then(() => {
        audioUnlockedRef.current = true;
      })
      .catch(() => {
        // Still blocked (no gesture yet): retry on the first interaction.
        const retry = () => {
          window.removeEventListener("pointerdown", retry);
          window.removeEventListener("keydown", retry);
          if (audio.paused) playMusic();
        };
        window.addEventListener("pointerdown", retry, { once: true });
        window.addEventListener("keydown", retry, { once: true });
      });
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    applyMusicRate(audio);
    if (view === "map" || view === "archive") {
      // Keep the clock running once it has started.
      if (!audio.paused) {
        audio.volume = 0.45;
        audio.muted = false;
      }
    } else if (view === "portal" || view === "about" || view === "contact") {
      audio.pause();
    }
  }, [view]);

  // Browsers reject play() outside a user gesture, so the scheduled start at
  // the Leah tick sounds only after the visitor's first click (the intro skip
  // or anything else). playMusic's catch arms that one-shot retry.

  const goTo = (next: ViewName) => {
    setMenuOpen(false);
    setSelected(null);
    setPortfolioOpen(false);
    setView(next);
    setShowPortal(next === "portal");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const enterArchive = (project: Project) => {
    setArchiveProject(project);
    setSelected(null);
    setView("archive");
    window.scrollTo(0, 0);
  };

  // 地图常驻预热：首屏挂载时（开场动画期间）就把底图双层与城堡全部解码，
  // 进入主页 / 从关于我返回时底图与热点已就绪，不再现下现画。
  // MapView 自身常驻挂载（非 map 时仅视觉隐藏），canvas 与图片缓存不销毁，
  // 返回主页不再重走 2.4s 模糊进场。
  useEffect(() => {
    const sources = [
      "/footprint.png",
      "/overlay.png",
      "/castle1.png",
      "/castle2.png",
      "/castle3.png",
    ];
    sources.forEach((src) => {
      const img = new Image();
      img.decoding = "async";
      img.src = src;
    });
  }, []);

  return (
    <div className="lumen-app">
      <audio ref={audioRef} src="/bg-music-96.mp3" loop preload="metadata" playsInline />
      <div className="noise" aria-hidden="true" />
      <div className="frame-corners" aria-hidden="true"><i /><i /><i /><i /></div>
      <Hud
        view={showPortal ? "portal" : view}
        portfolioOpen={portfolioOpen}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        goTo={goTo}
      />
      {view === "about" && <AboutView close={() => setView("map")} />}
      {view === "contact" && <ContactView close={() => setView("map")} />}
      <div
        aria-hidden={view !== "map"}
        style={{ display: view === "map" ? undefined : "none" }}
      >
        <MapView
          selected={selected}
          setSelected={setSelected}
          enterArchive={enterArchive}
          portfolioOpen={portfolioOpen}
          setPortfolioOpen={setPortfolioOpen}
          goTo={goTo}
        />
      </div>
      {view === "archive" && (
        <ArchiveView
          project={archiveProject}
          close={() => {
            setView("map");
            setPortfolioOpen(true);
          }}
        />
      )}
      {view === "about" && <AboutView close={() => setView("map")} />}
      {view === "contact" && <ContactView close={() => setView("map")} />}
      {showPortal && (
        <Portal
          onUnlock={playMusic}
          onOpening={() => setView("map")}
          onEnter={() => setShowPortal(false)}
        />
      )}
    </div>
  );
}

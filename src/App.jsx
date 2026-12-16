import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import {
  SlidersHorizontal,
  HelpCircle,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Heart,
  Shirt,
  Copy,
  ExternalLink,
  Shuffle,
  RotateCcw,
  X,
  Tv,
  Compass,
  MoveVertical,
  LayoutGrid,
  ZoomIn,
  Swords,
  RefreshCw,
  ThumbsUp,
  Trophy,
  Cloud
} from "lucide-react";

// --- Global Configuration ---
const CONFIG = {
  DATABASE_URL: "https://raw.githubusercontent.com/sujxxx/vv/refs/heads/main/GalleryLinks2.txt",
  MATCHES_URL: "https://raw.githubusercontent.com/sujxxx/vv/refs/heads/main/vxn_outfit_matches_1788988701106.txt",
  STUDIOS: [
    { id: "all", name: "All Studios", url: "https://raw.githubusercontent.com/sujxxx/vv/refs/heads/main/GalleryLinks2.txt" },
    { id: "blacked", name: "Blacked", url: "https://raw.githubusercontent.com/sujxxx/vv/refs/heads/main/Bd.txt" },
    { id: "blackedraw", name: "BlackedRaw", url: "https://raw.githubusercontent.com/sujxxx/vv/refs/heads/main/BRaw.txt" },
    { id: "tushy", name: "Tushy", url: "https://raw.githubusercontent.com/sujxxx/vv/refs/heads/main/T.txt" },
    { id: "tushyraw", name: "TushyRaw", url: "https://raw.githubusercontent.com/sujxxx/vv/refs/heads/main/Traw.txt" },
    { id: "vixen", name: "Vixen", url: "https://raw.githubusercontent.com/sujxxx/vv/refs/heads/main/Vx.txt" },
    { id: "deeper", name: "Deeper", url: "https://raw.githubusercontent.com/sujxxx/vv/refs/heads/main/D.txt" },
    { id: "slayed", name: "Slayed", url: "https://raw.githubusercontent.com/sujxxx/vv/refs/heads/main/Sly.txt" },
    { id: "milfy", name: "Milfy", url: "https://raw.githubusercontent.com/sujxxx/vv/refs/heads/main/Mf.txt" }
  ],
  SFW_MAX: 17,
  NSFW_MIN: 18,
  SLIDESHOW_INTERVAL: 3200,
  ZOOM_FACTOR: 2.6,
  PREFETCH_COUNT: 5,
  MAX_CACHE_SIZE: 60,
  IMAGE_LOAD_TIMEOUT_MS: 12000,
  VOTES_POLL_INTERVAL_MS: 15000
};

const GH_CONFIG = {
  owner: "sujxxx",
  repo: "gallery",
  path: "saved-categories.json",
  votesPath: "showdown-votes.json",
  branch: "main",
  token: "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"
};

const LOCAL_VOTES_KEY = "gallery_showdown_votes_v1";
const LOCAL_USER_VOTES_KEY = "gallery_showdown_user_choice_v1";
const LOCAL_PENDING_DELTAS_KEY = "gallery_showdown_pending_deltas_v1";

// --- Base64 UTF-8 Helpers ---
function toBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function fromBase64Utf8(b64) {
  const bin = atob(b64.replace(/\n/g, ""));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

// --- URL Normalization & Fallback Helpers ---
function normalizeImageUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  let cleaned = rawUrl.trim();
  cleaned = cleaned.replace(/^[<"'`]+|[>"'`]+$/g, "").trim();
  if (!cleaned) return "";

  if (cleaned.startsWith("//")) {
    cleaned = `https:${cleaned}`;
  }

  if (cleaned.startsWith("http://")) {
    cleaned = cleaned.replace(/^http:\/\//i, "https://");
  }

  return cleaned;
}

function buildCandidateUrls(url) {
  const normalized = normalizeImageUrl(url);
  if (!normalized) return [];

  const candidates = [];

  const showMatch = normalized.match(/^https?:\/\/(?:www\.)?pixhost\.to\/show\/(\d+)\/([^/?#]+)/i);
  if (showMatch) {
    const [, folderId, fileName] = showMatch;
    ["img1", "img2", "img3", "img4", "t1", "t2", "t3", "t4"].forEach((sub) => {
      const basePath = sub.startsWith("img") ? "images" : "thumbs";
      candidates.push(`https://${sub}.pixhost.to/${basePath}/${folderId}/${fileName}`);
    });
    return Array.from(new Set(candidates));
  }

  const thumbMatch = normalized.match(/^https?:\/\/t(\d+)\.pixhost\.to\/thumbs\/(\d+)\/([^/?#]+)/i);
  if (thumbMatch) {
    const [, serverNum, folderId, fileName] = thumbMatch;
    candidates.push(`https://img${serverNum}.pixhost.to/images/${folderId}/${fileName}`);
    candidates.push(normalized);
    return Array.from(new Set(candidates));
  }

  const imgMatch = normalized.match(/^https?:\/\/img(\d+)\.pixhost\.to\/images\/(\d+)\/([^/?#]+)/i);
  if (imgMatch) {
    const [, serverNum, folderId, fileName] = imgMatch;
    candidates.push(normalized);
    ["1", "2", "3", "4"].forEach((num) => {
      if (num !== serverNum) {
        candidates.push(`https://img${num}.pixhost.to/images/${folderId}/${fileName}`);
      }
    });
    candidates.push(`https://t${serverNum}.pixhost.to/thumbs/${folderId}/${fileName}`);
    return Array.from(new Set(candidates));
  }

  candidates.push(normalized);
  return Array.from(new Set(candidates));
}

// --- Deterministic Showdown Match Key Generator ---
function getMatchKey(items) {
  if (!Array.isArray(items) || items.length < 2) return "";
  const sortedUrls = items
    .map((u) => normalizeImageUrl(u))
    .filter(Boolean)
    .sort();
  return sortedUrls.join("||");
}

function createEmptyMatchTallies() {
  return {
    look1: 0,
    look2: 0,
    totalVotes: 0,
    updatedAt: null
  };
}

function sanitizeVotesMap(raw) {
  const result = {};
  if (!raw || typeof raw !== "object") return result;

  Object.entries(raw).forEach(([key, val]) => {
    if (!key || typeof key !== "string" || !val || typeof val !== "object") return;
    const look1 = Number.isFinite(Number(val.look1)) ? Math.max(0, Math.floor(Number(val.look1))) : 0;
    const look2 = Number.isFinite(Number(val.look2)) ? Math.max(0, Math.floor(Number(val.look2))) : 0;
    const totalVotes = Math.max(
      look1 + look2,
      Number.isFinite(Number(val.totalVotes)) ? Math.floor(Number(val.totalVotes)) : 0
    );
    result[key] = {
      look1,
      look2,
      totalVotes,
      updatedAt: typeof val.updatedAt === "string" ? val.updatedAt : null
    };
  });

  return result;
}

function shuffleArray(arr) {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}

function extractPixhostIndex(url) {
  try {
    const match = url.match(/_(\d+)\.[^.]+$/);
    if (match && match[1]) {
      return parseInt(match[1], 10);
    }
  } catch (err) {
    console.warn("Unable to parse Pixhost index from URL:", url, err);
  }
  return null;
}

function parsePresetFile(text) {
  const presets = [];
  const presetBlocks = text.split(/-----------------------------------------------------[\r\n]+\s*PRESET #/);

  presetBlocks.forEach((block) => {
    const p1Match = block.match(/Photo 1:\s*(https?:\/\/[^\s]+)/i);
    const p2Match = block.match(/Photo 2:\s*(https?:\/\/[^\s]+)/i);
    const captionMatch = block.match(
      /CAPTION:\s*([\s\S]*?)(?=(\n\n-----------------------------------------------------|\s*=====================================================|$))/i
    );

    if (p1Match && p2Match) {
      const u1 = normalizeImageUrl(p1Match[1]);
      const u2 = normalizeImageUrl(p2Match[1]);
      if (u1 && u2) {
        const items = [u1, u2];
        const caption = captionMatch
          ? captionMatch[1].trim()
          : `who wore it better ${items[0]} or ${items[1]} ??`;
        presets.push({ items, caption });
      }
    }
  });

  if (presets.length === 0) {
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
    let currentPair = [];
    let currentCaption = "";
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      if (line.startsWith("Photo 1:") || line.startsWith("Photo 2:")) {
        const urlMatch = line.match(/(https?:\/\/[^\s]+)/i);
        if (urlMatch) {
          const norm = normalizeImageUrl(urlMatch[1]);
          if (norm) currentPair.push(norm);
        }
      } else if (line.startsWith("CAPTION:")) {
        currentCaption = line.replace("CAPTION:", "").trim();
      }
      if (currentPair.length === 2) {
        presets.push({
          items: [...currentPair],
          caption: currentCaption || `who wore it better ${currentPair[0]} or ${currentPair[1]} ??`
        });
        currentPair = [];
        currentCaption = "";
      }
    }
  }

  return presets;
}

// --- Dominant Color Extraction for Dynamic Showdown UI ---
function getReadableTextColor(r, g, b) {
  // Relative luminance check so text stays high-contrast against vibrant photo hues
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luminance > 0.56 ? "#090b10" : "#ffffff";
}

function buildColorThemeFromRgb(r, g, b) {
  const clampedR = Math.max(0, Math.min(255, Math.round(r)));
  const clampedG = Math.max(0, Math.min(255, Math.round(g)));
  const clampedB = Math.max(0, Math.min(255, Math.round(b)));

  // Boost saturation slightly for vibrant floating badges & bars
  const maxC = Math.max(clampedR, clampedG, clampedB);
  const minC = Math.min(clampedR, clampedG, clampedB);
  const avg = (maxC + minC) / 2;

  const boost = (val) => {
    const delta = val - avg;
    return Math.max(24, Math.min(248, Math.round(avg + delta * 1.28)));
  };

  const popR = boost(clampedR);
  const popG = boost(clampedG);
  const popB = boost(clampedB);

  return {
    rgb: `${popR}, ${popG}, ${popB}`,
    solid: `rgb(${popR}, ${popG}, ${popB})`,
    softBg: `rgba(${popR}, ${popG}, ${popB}, 0.22)`,
    panelBg: `rgba(${popR}, ${popG}, ${popB}, 0.14)`,
    border: `rgba(${popR}, ${popG}, ${popB}, 0.55)`,
    glow: `0 12px 32px rgba(${popR}, ${popG}, ${popB}, 0.36)`,
    textOnSolid: getReadableTextColor(popR, popG, popB)
  };
}

function useDominantColor(imageSrc, fallbackRgb) {
  const fallbackR = fallbackRgb[0];
  const fallbackG = fallbackRgb[1];
  const fallbackB = fallbackRgb[2];

  const [theme, setTheme] = useState(() =>
    buildColorThemeFromRgb(fallbackR, fallbackG, fallbackB)
  );

  useEffect(() => {
    let active = true;
    const defaultTheme = buildColorThemeFromRgb(fallbackR, fallbackG, fallbackB);
    setTheme(defaultTheme);

    const candidates = buildCandidateUrls(imageSrc);
    const targetUrl = candidates[0];
    if (!targetUrl) return undefined;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.referrerPolicy = "no-referrer";

    img.onload = () => {
      if (!active) return;
      try {
        const canvas = document.createElement("canvas");
        const size = 24;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let weightSum = 0;

        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 128) continue;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const sat = max === 0 ? 0 : (max - min) / max;
          // Prefer moderately saturated midtones over pure black/white backdrop pixels
          const brightnessPenalty = max < 22 || (min > 235 && sat < 0.1) ? 0.2 : 1;
          const weight = (0.35 + sat * 1.4) * brightnessPenalty;

          rSum += r * weight;
          gSum += g * weight;
          bSum += b * weight;
          weightSum += weight;
        }

        if (weightSum > 0) {
          setTheme(
            buildColorThemeFromRgb(rSum / weightSum, gSum / weightSum, bSum / weightSum)
          );
        }
      } catch {
        // Cross-origin or canvas restriction falls back gracefully to default theme
      }
    };

    img.onerror = () => {
      if (active) setTheme(defaultTheme);
    };

    img.src = targetUrl;

    return () => {
      active = false;
    };
  }, [imageSrc, fallbackR, fallbackG, fallbackB]);

  return theme;
}

// --- Error Boundary Component ---
class ViewerErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error && error.message ? error.message : "Unexpected rendering error"
    };
  }

  componentDidCatch(error, info) {
    console.error("ViewerErrorBoundary caught error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-screen h-[100dvh] bg-[#0b0c10] text-slate-100 flex flex-col items-center justify-center p-6 text-center gap-4">
          <div className="bg-[#13161d] border border-amber-500/20 rounded-2xl p-6 max-w-md w-full shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
            <h2 className="text-lg font-bold text-white mb-2">Viewer Recovered from Error</h2>
            <p className="text-xs text-slate-400 mb-5">{this.state.errorMessage}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMessage: "" })}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs px-4 py-1.5 rounded-lg border border-amber-200/60 transition-colors"
            >
              Reload Gallery
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// --- Resilient Image Component with Candidate Fallback & Retry ---
function ResilientGalleryImage({
  src,
  alt = "Gallery item",
  className = "",
  style = undefined,
  draggable = false,
  onLoadStart,
  onLoadSuccess,
  onLoadFailure,
  showRetryButton = true
}) {
  const candidates = useMemo(() => buildCandidateUrls(src), [src]);
  const [candidateIdx, setCandidateIdx] = useState(0);
  const [attemptNonce, setAttemptNonce] = useState(0);
  const [status, setStatus] = useState("loading");
  const timeoutRef = useRef(null);
  const hasNotifiedFinishRef = useRef(false);
  const onLoadStartRef = useRef(onLoadStart);
  const onLoadSuccessRef = useRef(onLoadSuccess);
  const onLoadFailureRef = useRef(onLoadFailure);

  useEffect(() => {
    onLoadStartRef.current = onLoadStart;
    onLoadSuccessRef.current = onLoadSuccess;
    onLoadFailureRef.current = onLoadFailure;
  }, [onLoadStart, onLoadSuccess, onLoadFailure]);

  const notifyFinish = useCallback(() => {
    if (!hasNotifiedFinishRef.current) {
      hasNotifiedFinishRef.current = true;
      if (onLoadSuccessRef.current) onLoadSuccessRef.current(src);
    }
  }, [src]);

  useEffect(() => {
    setCandidateIdx(0);
    setAttemptNonce(0);
    hasNotifiedFinishRef.current = false;
    if (candidates.length === 0) {
      setStatus("error");
      if (onLoadFailureRef.current) onLoadFailureRef.current(src);
      return;
    }
    setStatus("loading");
    if (onLoadStartRef.current) onLoadStartRef.current();
  }, [src, candidates.length]);

  const activeSrc = useMemo(() => {
    const base = candidates[candidateIdx] || "";
    if (!base) return "";
    if (attemptNonce === 0) return base;
    const sep = base.includes("?") ? "&" : "?";
    return `${base}${sep}retry=${attemptNonce}`;
  }, [candidates, candidateIdx, attemptNonce]);

  useEffect(() => {
    if (status !== "loading" || !activeSrc) return undefined;
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      if (candidateIdx + 1 < candidates.length) {
        setCandidateIdx((prev) => prev + 1);
      } else {
        setStatus("error");
        if (onLoadFailureRef.current) onLoadFailureRef.current(src);
      }
    }, CONFIG.IMAGE_LOAD_TIMEOUT_MS);

    return () => clearTimeout(timeoutRef.current);
  }, [status, activeSrc, candidateIdx, candidates.length, src]);

  const handleImgLoad = useCallback(
    (e) => {
      clearTimeout(timeoutRef.current);
      const imgEl = e && e.currentTarget;
      if (imgEl && imgEl.naturalWidth <= 2 && imgEl.naturalHeight <= 2) {
        if (candidateIdx + 1 < candidates.length) {
          setCandidateIdx((prev) => prev + 1);
          return;
        }
      }
      setStatus("loaded");
      notifyFinish();
    },
    [notifyFinish, candidateIdx, candidates.length]
  );

  const handleImgError = useCallback(() => {
    clearTimeout(timeoutRef.current);
    if (candidateIdx + 1 < candidates.length) {
      setCandidateIdx((prev) => prev + 1);
    } else {
      setStatus("error");
      if (onLoadFailureRef.current) onLoadFailureRef.current(src);
    }
  }, [candidateIdx, candidates.length, src]);

  const handleManualRetry = useCallback(
    (e) => {
      if (e) e.stopPropagation();
      hasNotifiedFinishRef.current = false;
      setCandidateIdx(0);
      setAttemptNonce((prev) => prev + 1);
      setStatus("loading");
      if (onLoadStartRef.current) onLoadStartRef.current();
    },
    []
  );

  if (!activeSrc || status === "error") {
    return (
      <div className="flex flex-col items-center justify-center gap-3 p-5 text-center bg-[#121418] border border-white/10 rounded-2xl shadow-md max-w-sm mx-auto">
        <p className="text-xs font-medium text-zinc-300">Unable to load image</p>
        <p className="text-[11px] text-zinc-500 break-all line-clamp-2">{src}</p>
        <div className="flex items-center gap-2">
          {showRetryButton && (
            <button
              type="button"
              onClick={handleManualRetry}
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-white text-slate-950 font-semibold text-xs px-3 py-1.5 rounded-lg border border-white transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          )}
          {src && (
            <a
              href={src}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1 bg-[#1b202b] hover:bg-[#232938] border border-white/15 text-slate-100 font-medium text-xs px-3 py-1.5 rounded-lg transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open</span>
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <img
      key={`${activeSrc}-${attemptNonce}`}
      src={activeSrc}
      alt={alt}
      draggable={draggable}
      decoding="async"
      onLoad={handleImgLoad}
      onError={handleImgError}
      className={className}
      style={{
        opacity: 1,
        ...style
      }}
    />
  );
}

// --- Full-Bleed Floating Showdown Card with Dominant Color Styling ---
function ShowdownFloatingCard({
  url,
  idx,
  slotVotes,
  slotPercent,
  mySlotVotes,
  isLeading,
  isCastingVote,
  onVote
}) {
  const fallbackRgb = idx === 0 ? [244, 63, 94] : [56, 189, 248];
  const theme = useDominantColor(url, fallbackRgb);

  return (
    <div
      className="group relative w-full h-full min-h-[240px] rounded-2xl overflow-hidden bg-[#0e1015] flex items-center justify-center transition-all duration-300"
      style={{
        border: `1.5px solid ${isLeading ? theme.solid : theme.border}`,
        boxShadow: isLeading ? theme.glow : "0 18px 48px rgba(0,0,0,0.75)"
      }}
    >
      {/* Full-bleed image taking maximum area */}
      <ResilientGalleryImage
        src={url}
        alt={`Showdown Look ${idx + 1}`}
        className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.015]"
      />

      {/* Top Floating Badge Row over the photo */}
      <div className="pointer-events-none absolute top-3 inset-x-3 z-20 flex items-center justify-between gap-2">
        <div
          className="flex items-center gap-1.5 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-bold tracking-wide"
          style={{
            backgroundColor: theme.solid,
            color: theme.textOnSolid,
            boxShadow: "0 6px 20px rgba(0,0,0,0.45)"
          }}
        >
          <span>Look 0{idx + 1}</span>
          {isLeading && (
            <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-black/25 text-white text-[9px] font-bold uppercase">
              Leading
            </span>
          )}
        </div>

        <div
          className="flex items-center gap-1.5 bg-[#0b0c10]/85 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-bold text-white"
          style={{
            border: `1px solid ${theme.border}`,
            boxShadow: "0 6px 20px rgba(0,0,0,0.45)"
          }}
        >
          <span>{slotVotes}</span>
          <span className="text-white/40">•</span>
          <span style={{ color: theme.solid }}>{slotPercent}%</span>
        </div>
      </div>

      {/* Bottom Floating Vote Button directly over the photo */}
      <div className="absolute bottom-3 inset-x-3 z-20 flex items-center justify-center">
        <button
          type="button"
          disabled={isCastingVote}
          onClick={onVote}
          className="w-full max-w-xs flex items-center justify-center gap-2 py-2 px-4 rounded-full text-xs font-bold transition-all active:scale-[0.98] backdrop-blur-md cursor-pointer disabled:opacity-60"
          style={{
            backgroundColor: theme.solid,
            color: theme.textOnSolid,
            border: `1px solid ${theme.border}`,
            boxShadow: theme.glow
          }}
        >
          <ThumbsUp className="w-3.5 h-3.5 shrink-0" />
          <span>+1 Vote Look 0{idx + 1}</span>
          {mySlotVotes > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-black/25 text-white">
              +{mySlotVotes}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}

function GalleryViewer() {
  // --- Core State ---
  const [selectedStudios, setSelectedStudios] = useState(new Set([CONFIG.DATABASE_URL]));
  const [rawLinks, setRawLinks] = useState([]);
  const [allLinks, setAllLinks] = useState([]);
  const [filterMode, setFilterMode] = useState("all");
  const [rangeFilter, setRangeFilter] = useState({ min: null, max: null, mode: null });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [lastRandomIndex, setLastRandomIndex] = useState(0);
  const [isDerailed, setIsDerailed] = useState(false);
  const [derailedLinearIndex, setDerailedLinearIndex] = useState(0);

  const [cardViewMode, setCardViewMode] = useState(false);
  const [isSlideshowActive, setIsSlideshowActive] = useState(false);
  const [controlsHidden, setControlsHidden] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(true);

  const [categories, setCategories] = useState({
    vxnBikinis: new Set(),
    favorites: new Set(),
    matchLater: new Set(),
    gameGroups: []
  });

  const [showdownVotes, setShowdownVotes] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LOCAL_VOTES_KEY) || "{}");
      return sanitizeVotesMap(saved);
    } catch {
      return {};
    }
  });

  const [userVoteChoices, setUserVoteChoices] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_USER_VOTES_KEY) || "{}");
    } catch {
      return {};
    }
  });

  const [pendingDeltas, setPendingDeltas] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_PENDING_DELTAS_KEY) || "{}");
    } catch {
      return {};
    }
  });

  const [votesSyncStatus, setVotesSyncStatus] = useState("idle");
  const [isCastingVote, setIsCastingVote] = useState(false);

  const [toastMsg, setToastMsg] = useState(null);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  const [reviewList, setReviewList] = useState([]);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [isReviewShuffled, setIsReviewShuffled] = useState(false);

  const [isZoomed, setIsZoomed] = useState(false);
  const [transform, setTransform] = useState({ scale: 1, translateX: 0, translateY: 0 });

  const [drawerMinInput, setDrawerMinInput] = useState("");
  const [drawerMaxInput, setDrawerMaxInput] = useState("");

  const cachedShaRef = useRef(null);
  const votesShaRef = useRef(null);
  const votesSyncQueueRef = useRef(Promise.resolve());
  const pendingDeltasRef = useRef(pendingDeltas);
  const preloadCacheRef = useRef(new Map());
  const failedUrlsRef = useRef(new Set());
  const lastStepDirectionRef = useRef(1);
  const wakeLockRef = useRef(null);
  const dragStartRef = useRef(null);
  const touchStartRef = useRef(null);
  const pinchStartRef = useRef(null);
  const hasDraggedRef = useRef(false);
  const lastTapRef = useRef(0);
  const carouselRef = useRef(null);
  const cardRefs = useRef([]);
  const viewfinderRef = useRef(null);
  const bootStartedRef = useRef(false);

  useEffect(() => {
    pendingDeltasRef.current = pendingDeltas;
    try {
      localStorage.setItem(LOCAL_PENDING_DELTAS_KEY, JSON.stringify(pendingDeltas));
    } catch (err) {
      console.warn("Failed to persist pending vote deltas:", err);
    }
  }, [pendingDeltas]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_VOTES_KEY, JSON.stringify(showdownVotes));
    } catch (err) {
      console.warn("Failed to persist showdown votes cache:", err);
    }
  }, [showdownVotes]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_USER_VOTES_KEY, JSON.stringify(userVoteChoices));
    } catch (err) {
      console.warn("Failed to persist local user vote choices:", err);
    }
  }, [userVoteChoices]);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (toastMsg) {
      const timer = setTimeout(() => setToastMsg(null), 2400);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [toastMsg]);

  // --- Fetch Remote Cumulative Showdown Votes from Shared GitHub File ---
  const fetchRemoteShowdownVotes = useCallback(async (forceRefreshSha = false) => {
    if (!GH_CONFIG.token || GH_CONFIG.token.includes("YOUR_GITHUB_TOKEN")) {
      return { votes: null, sha: null };
    }

    try {
      const res = await fetch(
        `https://api.github.com/repos/${GH_CONFIG.owner}/${GH_CONFIG.repo}/contents/${GH_CONFIG.votesPath}?ref=${GH_CONFIG.branch}&t=${Date.now()}`,
        {
          headers: {
            Accept: "application/vnd.github+json",
            Authorization: `Bearer ${GH_CONFIG.token}`
          }
        }
      );

      if (res.status === 404) {
        if (forceRefreshSha) votesShaRef.current = null;
        return { votes: {}, sha: null };
      }

      if (!res.ok) {
        throw new Error(`Votes fetch failed with status ${res.status}`);
      }

      const data = await res.json();
      votesShaRef.current = data.sha || null;
      const decoded = data.content ? JSON.parse(fromBase64Utf8(data.content)) : {};
      const parsedVotes = sanitizeVotesMap(decoded.matches || decoded);
      return { votes: parsedVotes, sha: data.sha || null };
    } catch (err) {
      console.warn("Failed to fetch remote cumulative showdown votes:", err);
      return { votes: null, sha: votesShaRef.current };
    }
  }, []);

  // --- Flush Pending Cumulative Deltas to Shared GitHub File ---
  const flushVoteDeltasToRemote = useCallback(async () => {
    if (!GH_CONFIG.token || GH_CONFIG.token.includes("YOUR_GITHUB_TOKEN")) {
      setVotesSyncStatus("offline");
      return;
    }

    const deltasSnapshot = pendingDeltasRef.current;
    const deltaKeys = Object.keys(deltasSnapshot);
    if (deltaKeys.length === 0) return;

    setVotesSyncStatus("syncing");

    let attempt = 0;
    const maxAttempts = 3;
    let committed = false;

    while (attempt < maxAttempts && !committed) {
      attempt += 1;
      try {
        const latestRemote = await fetchRemoteShowdownVotes(attempt > 1);
        const baseVotes = latestRemote.votes ? { ...latestRemote.votes } : { ...showdownVotes };
        const currentSha = latestRemote.sha || votesShaRef.current;

        const currentPending = pendingDeltasRef.current;
        Object.entries(currentPending).forEach(([matchKey, delta]) => {
          const d1 = Math.max(0, Math.floor(Number(delta && delta.look1) || 0));
          const d2 = Math.max(0, Math.floor(Number(delta && delta.look2) || 0));
          if (d1 === 0 && d2 === 0) return;

          const existing = baseVotes[matchKey] || createEmptyMatchTallies();
          const nextLook1 = existing.look1 + d1;
          const nextLook2 = existing.look2 + d2;
          baseVotes[matchKey] = {
            look1: nextLook1,
            look2: nextLook2,
            totalVotes: nextLook1 + nextLook2,
            updatedAt: new Date().toISOString()
          };
        });

        const payloadObj = {
          version: 1,
          updatedAt: new Date().toISOString(),
          matches: baseVotes
        };

        const putBody = {
          message: `Cumulative showdown vote update (${deltaKeys.length} match${deltaKeys.length === 1 ? "" : "es"})`,
          content: toBase64Utf8(JSON.stringify(payloadObj, null, 2)),
          branch: GH_CONFIG.branch,
          ...(currentSha ? { sha: currentSha } : {})
        };

        const putRes = await fetch(
          `https://api.github.com/repos/${GH_CONFIG.owner}/${GH_CONFIG.repo}/contents/${GH_CONFIG.votesPath}`,
          {
            method: "PUT",
            headers: {
              Accept: "application/vnd.github+json",
              "Content-Type": "application/json",
              Authorization: `Bearer ${GH_CONFIG.token}`
            },
            body: JSON.stringify(putBody)
          }
        );

        if (putRes.status === 409 || putRes.status === 422) {
          votesShaRef.current = null;
          continue;
        }

        if (!putRes.ok) {
          throw new Error(`Votes commit failed with status ${putRes.status}`);
        }

        const putData = await putRes.json();
        if (putData.content && putData.content.sha) {
          votesShaRef.current = putData.content.sha;
        }

        setPendingDeltas((prev) => {
          const nextPending = { ...prev };
          Object.keys(currentPending).forEach((k) => {
            const p1 = Math.max(0, Math.floor(Number(currentPending[k] && currentPending[k].look1) || 0));
            const p2 = Math.max(0, Math.floor(Number(currentPending[k] && currentPending[k].look2) || 0));
            const cur1 = Math.max(0, Math.floor(Number(nextPending[k] && nextPending[k].look1) || 0)) - p1;
            const cur2 = Math.max(0, Math.floor(Number(nextPending[k] && nextPending[k].look2) || 0)) - p2;
            if (cur1 <= 0 && cur2 <= 0) {
              delete nextPending[k];
            } else {
              nextPending[k] = { look1: Math.max(0, cur1), look2: Math.max(0, cur2) };
            }
          });
          return nextPending;
        });

        setShowdownVotes(baseVotes);
        setVotesSyncStatus("synced");
        committed = true;
      } catch (err) {
        console.warn(`Showdown vote sync attempt ${attempt} failed:`, err);
        if (attempt >= maxAttempts) {
          setVotesSyncStatus("offline");
        }
      }
    }
  }, [fetchRemoteShowdownVotes, showdownVotes]);

  const queueVoteSync = useCallback(() => {
    votesSyncQueueRef.current = votesSyncQueueRef.current
      .catch(() => {})
      .then(() => flushVoteDeltasToRemote());
    return votesSyncQueueRef.current;
  }, [flushVoteDeltasToRemote]);

  const refreshCumulativeVotes = useCallback(
    async (showFeedback = false) => {
      setVotesSyncStatus("syncing");
      const { votes } = await fetchRemoteShowdownVotes(true);
      if (votes) {
        setShowdownVotes(() => {
          const merged = { ...votes };
          Object.entries(pendingDeltasRef.current).forEach(([matchKey, delta]) => {
            const d1 = Math.max(0, Math.floor(Number(delta && delta.look1) || 0));
            const d2 = Math.max(0, Math.floor(Number(delta && delta.look2) || 0));
            const base = merged[matchKey] || createEmptyMatchTallies();
            const next1 = base.look1 + d1;
            const next2 = base.look2 + d2;
            merged[matchKey] = {
              look1: next1,
              look2: next2,
              totalVotes: next1 + next2,
              updatedAt: base.updatedAt
            };
          });
          return merged;
        });
        setVotesSyncStatus("synced");
        if (showFeedback) {
          showToast("Synced cumulative showdown votes");
        }
      } else {
        setVotesSyncStatus("offline");
        if (showFeedback) {
          showToast("Showing cached votes (offline/retry)");
        }
      }
    },
    [fetchRemoteShowdownVotes, showToast]
  );

  const castShowdownVote = useCallback(
    async (group, slotKey) => {
      if (!group || !Array.isArray(group.items) || group.items.length < 2) return;
      const matchKey = getMatchKey(group.items);
      if (!matchKey) return;

      setIsCastingVote(true);

      setShowdownVotes((prev) => {
        const current = prev[matchKey] || createEmptyMatchTallies();
        const nextLook1 = current.look1 + (slotKey === "look1" ? 1 : 0);
        const nextLook2 = current.look2 + (slotKey === "look2" ? 1 : 0);
        return {
          ...prev,
          [matchKey]: {
            look1: nextLook1,
            look2: nextLook2,
            totalVotes: nextLook1 + nextLook2,
            updatedAt: new Date().toISOString()
          }
        };
      });

      setUserVoteChoices((prev) => {
        const existing = prev[matchKey] || { look1: 0, look2: 0, total: 0 };
        return {
          ...prev,
          [matchKey]: {
            look1: existing.look1 + (slotKey === "look1" ? 1 : 0),
            look2: existing.look2 + (slotKey === "look2" ? 1 : 0),
            total: existing.total + 1,
            lastChoice: slotKey
          }
        };
      });

      setPendingDeltas((prev) => {
        const existingDelta = prev[matchKey] || { look1: 0, look2: 0 };
        return {
          ...prev,
          [matchKey]: {
            look1: existingDelta.look1 + (slotKey === "look1" ? 1 : 0),
            look2: existingDelta.look2 + (slotKey === "look2" ? 1 : 0)
          }
        };
      });

      showToast(slotKey === "look1" ? "+1 vote for Look 01" : "+1 vote for Look 02");

      try {
        await queueVoteSync();
      } finally {
        setIsCastingVote(false);
      }
    },
    [queueVoteSync, showToast]
  );

  useEffect(() => {
    if (!isReviewModalOpen) return undefined;
    refreshCumulativeVotes(false);
    const intervalId = setInterval(() => {
      if (Object.keys(pendingDeltasRef.current).length === 0) {
        refreshCumulativeVotes(false);
      }
    }, CONFIG.VOTES_POLL_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [isReviewModalOpen, refreshCumulativeVotes]);

  // --- Map Raw Link Index ---
  const rawIndexMap = useMemo(() => {
    const map = new Map();
    rawLinks.forEach((url, i) => map.set(url, i));
    return map;
  }, [rawLinks]);

  // --- Active Display Pool ---
  const displayList = useMemo(() => {
    if (filterMode === "vxnBikinis") return Array.from(categories.vxnBikinis);
    if (filterMode === "favorites") return Array.from(categories.favorites);
    if (filterMode === "matchLater") return Array.from(categories.matchLater);
    if (isDerailed) return rawLinks;
    return allLinks;
  }, [filterMode, categories, isDerailed, rawLinks, allLinks]);

  const safeCurrentIndex = useMemo(() => {
    if (displayList.length === 0) return 0;
    return Math.min(currentIndex, displayList.length - 1);
  }, [currentIndex, displayList.length]);

  const hasActiveFilter = useMemo(() => {
    const isCustomStudio =
      selectedStudios.size > 1 ||
      (selectedStudios.size === 1 && !selectedStudios.has(CONFIG.DATABASE_URL));
    const hasRange = rangeFilter.min !== null || rangeFilter.max !== null;
    return filterMode !== "all" || isCustomStudio || hasRange;
  }, [filterMode, selectedStudios, rangeFilter]);

  // --- Local & Remote Sync ---
  const saveLocalCategories = useCallback((cats) => {
    try {
      const payload = {
        vxnBikinis: Array.from(cats.vxnBikinis),
        favorites: Array.from(cats.favorites),
        matchLater: Array.from(cats.matchLater)
      };
      localStorage.setItem("gallery_categories", JSON.stringify(payload));
    } catch (err) {
      console.warn("Failed to save local categories:", err);
    }
  }, []);

  const handleFilterModeChange = useCallback(
    (mode) => {
      if (mode === "all") {
        setIsDerailed(false);
        setFilterMode("all");
        setCurrentIndex(() => {
          if (allLinks.length === 0) return 0;
          return Math.min(lastRandomIndex, allLinks.length - 1);
        });
        return;
      }

      if (filterMode === "all" && !isDerailed && allLinks.length > 0) {
        setLastRandomIndex(safeCurrentIndex);
      }
      setFilterMode(mode);
      setCurrentIndex(0);
    },
    [allLinks.length, filterMode, isDerailed, lastRandomIndex, safeCurrentIndex]
  );

  const syncRemoteCategory = useCallback(
    async (cats, updatedKey) => {
      saveLocalCategories(cats);
      if (!GH_CONFIG.token || GH_CONFIG.token.includes("YOUR_GITHUB_TOKEN")) return;

      const bodyObj = {
        vxnBikinis: Array.from(cats.vxnBikinis),
        favorites: Array.from(cats.favorites),
        matchLater: Array.from(cats.matchLater)
      };

      try {
        if (!cachedShaRef.current) {
          const headRes = await fetch(
            `https://api.github.com/repos/${GH_CONFIG.owner}/${GH_CONFIG.repo}/contents/${GH_CONFIG.path}?ref=${GH_CONFIG.branch}`,
            {
              headers: {
                Accept: "application/vnd.github+json",
                Authorization: `Bearer ${GH_CONFIG.token}`
              }
            }
          );
          if (headRes.ok) {
            const headData = await headRes.json();
            cachedShaRef.current = headData.sha;
          }
        }

        const putRes = await fetch(
          `https://api.github.com/repos/${GH_CONFIG.owner}/${GH_CONFIG.repo}/contents/${GH_CONFIG.path}`,
          {
            method: "PUT",
            headers: {
              Accept: "application/vnd.github+json",
              "Content-Type": "application/json",
              Authorization: `Bearer ${GH_CONFIG.token}`
            },
            body: JSON.stringify({
              message: `Update ${updatedKey} list via VXN App`,
              content: toBase64Utf8(JSON.stringify(bodyObj, null, 2)),
              branch: GH_CONFIG.branch,
              ...(cachedShaRef.current ? { sha: cachedShaRef.current } : {})
            })
          }
        );

        if (putRes.ok) {
          const putData = await putRes.json();
          if (putData.content && putData.content.sha) {
            cachedShaRef.current = putData.content.sha;
          }
        }
      } catch (err) {
        console.warn("GitHub category sync failed:", err);
      }
    },
    [saveLocalCategories]
  );

  // Load Categories
  const loadCategories = useCallback(async () => {
    let localData = {};
    try {
      localData = JSON.parse(localStorage.getItem("gallery_categories") || "{}");
    } catch {
      localData = {};
    }

    let loadedBikinis = new Set((localData.vxnBikinis || []).map(normalizeImageUrl).filter(Boolean));
    let loadedFavs = new Set((localData.favorites || []).map(normalizeImageUrl).filter(Boolean));
    let loadedMatches = new Set((localData.matchLater || []).map(normalizeImageUrl).filter(Boolean));

    if (GH_CONFIG.token && !GH_CONFIG.token.includes("YOUR_GITHUB_TOKEN")) {
      try {
        const res = await fetch(
          `https://api.github.com/repos/${GH_CONFIG.owner}/${GH_CONFIG.repo}/contents/${GH_CONFIG.path}?ref=${GH_CONFIG.branch}&t=${Date.now()}`,
          {
            headers: {
              Accept: "application/vnd.github+json",
              Authorization: `Bearer ${GH_CONFIG.token}`
            }
          }
        );
        if (res.ok) {
          const data = await res.json();
          cachedShaRef.current = data.sha;
          const parsed = JSON.parse(fromBase64Utf8(data.content));
          if (Array.isArray(parsed.vxnBikinis)) {
            loadedBikinis = new Set(parsed.vxnBikinis.map(normalizeImageUrl).filter(Boolean));
          }
          if (Array.isArray(parsed.favorites)) {
            loadedFavs = new Set(parsed.favorites.map(normalizeImageUrl).filter(Boolean));
          }
          if (Array.isArray(parsed.matchLater)) {
            loadedMatches = new Set(parsed.matchLater.map(normalizeImageUrl).filter(Boolean));
          }
        }
      } catch (err) {
        console.warn("GitHub load failed:", err);
      }
    }

    setCategories((prev) => ({
      ...prev,
      vxnBikinis: loadedBikinis,
      favorites: loadedFavs,
      matchLater: loadedMatches
    }));
  }, []);

  // --- Fetch Studio Links ---
  const fetchStudioLinks = useCallback(
    async (studiosToFetch, range) => {
      setIsImageLoading(true);
      try {
        const fetchUrls = Array.from(studiosToFetch);
        const promises = fetchUrls.map((url) =>
          fetch(url).then((r) => {
            if (!r.ok) throw new Error(`Failed to fetch ${url}`);
            return r.text();
          })
        );
        const texts = await Promise.all(promises);

        const combinedSet = new Set();
        texts.forEach((txt) => {
          txt
            .split(/\r?\n/)
            .map((l) => normalizeImageUrl(l))
            .filter((u) => /^https?:\/\//i.test(u))
            .forEach((u) => combinedSet.add(u));
        });

        const links = Array.from(combinedSet);
        setRawLinks(links);

        let filtered = links;
        if (range && (range.min !== null || range.max !== null)) {
          const minVal = range.min !== null ? range.min : -Infinity;
          const maxVal = range.max !== null ? range.max : Infinity;
          filtered = links.filter((u) => {
            const idx = extractPixhostIndex(u);
            return idx !== null && idx >= minVal && idx <= maxVal;
          });
        }

        const shuffled = shuffleArray(filtered);
        setAllLinks(shuffled);
        setIsDerailed(false);
        setCurrentIndex(0);
        setLastRandomIndex(0);
        showToast(`Loaded ${shuffled.length} gallery items`);
      } catch (err) {
        console.error("Error fetching studio links:", err);
        showToast("Error connecting to studio source");
      } finally {
        setIsImageLoading(false);
      }
    },
    [showToast]
  );

  // Load Outfit Showdown Matches
  const loadMatches = useCallback(async () => {
    try {
      const res = await fetch(CONFIG.MATCHES_URL);
      if (!res.ok) throw new Error("Failed to fetch matches file");
      const text = await res.text();
      const parsed = parsePresetFile(text);
      setCategories((prev) => ({ ...prev, gameGroups: parsed }));
    } catch (err) {
      console.warn("Failed to load showdown matches:", err);
    }
  }, []);

  // Initial Boot
  useEffect(() => {
    if (bootStartedRef.current) return;
    bootStartedRef.current = true;

    if (!localStorage.getItem("gallery_onboarding_seen")) {
      setIsOnboardingOpen(true);
    }
    loadCategories();
    loadMatches();
    refreshCumulativeVotes(false);
    fetchStudioLinks(selectedStudios, rangeFilter);
  }, [fetchStudioLinks, loadCategories, loadMatches, rangeFilter, selectedStudios, refreshCumulativeVotes]);

  // --- Navigation & Slideshow Controls ---
  const stopSlideshow = useCallback(() => {
    if (isSlideshowActive) {
      setIsSlideshowActive(false);
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
    }
  }, [isSlideshowActive]);

  const toggleSlideshow = useCallback(async () => {
    if (!isSlideshowActive) {
      setIsSlideshowActive(true);
      if ("wakeLock" in navigator) {
        try {
          wakeLockRef.current = await navigator.wakeLock.request("screen");
        } catch (err) {
          console.warn("Wake lock unavailable:", err);
        }
      }
    } else {
      stopSlideshow();
    }
  }, [isSlideshowActive, stopSlideshow]);

  const scrollCardIntoCenter = useCallback(
    (idx, behavior = "smooth") => {
      if (!cardViewMode) return;
      const targetCard = cardRefs.current[idx];
      if (targetCard && typeof targetCard.scrollIntoView === "function") {
        targetCard.scrollIntoView({
          behavior,
          inline: "center",
          block: "nearest"
        });
      }
    },
    [cardViewMode]
  );

  useEffect(() => {
    if (!cardViewMode) return undefined;
    const rafId = requestAnimationFrame(() => {
      scrollCardIntoCenter(safeCurrentIndex, "smooth");
    });
    return () => cancelAnimationFrame(rafId);
  }, [cardViewMode, safeCurrentIndex, scrollCardIntoCenter]);

  const handleSelectCard = useCallback(
    (idx) => {
      if (displayList.length === 0) return;
      const boundedIdx = Math.max(0, Math.min(idx, displayList.length - 1));
      stopSlideshow();
      setCurrentIndex(boundedIdx);
      if (filterMode === "all" && !isDerailed) {
        setLastRandomIndex(boundedIdx);
      }
      requestAnimationFrame(() => {
        scrollCardIntoCenter(boundedIdx, "smooth");
      });
    },
    [displayList.length, stopSlideshow, filterMode, isDerailed, scrollCardIntoCenter]
  );

  const nextImageRandom = useCallback(() => {
    if (displayList.length === 0) return;
    setIsZoomed(false);
    setTransform({ scale: 1, translateX: 0, translateY: 0 });

    if (isDerailed && filterMode === "all") {
      setIsDerailed(false);
      const nextIdx = (lastRandomIndex + 1) % allLinks.length;
      setCurrentIndex(nextIdx);
      setLastRandomIndex(nextIdx);
      if (cardViewMode) {
        requestAnimationFrame(() => scrollCardIntoCenter(nextIdx, "smooth"));
      }
    } else {
      setCurrentIndex((prev) => {
        const nextIdx = (prev + 1) % displayList.length;
        if (filterMode === "all") setLastRandomIndex(nextIdx);
        if (cardViewMode) {
          requestAnimationFrame(() => scrollCardIntoCenter(nextIdx, "smooth"));
        }
        return nextIdx;
      });
    }
  }, [
    displayList.length,
    isDerailed,
    filterMode,
    lastRandomIndex,
    allLinks.length,
    cardViewMode,
    scrollCardIntoCenter
  ]);

  const prevImageRandom = useCallback(() => {
    if (displayList.length === 0) return;
    setIsZoomed(false);
    setTransform({ scale: 1, translateX: 0, translateY: 0 });

    if (isDerailed && filterMode === "all") {
      setIsDerailed(false);
      const prevIdx = (lastRandomIndex - 1 + allLinks.length) % allLinks.length;
      setCurrentIndex(prevIdx);
      setLastRandomIndex(prevIdx);
      if (cardViewMode) {
        requestAnimationFrame(() => scrollCardIntoCenter(prevIdx, "smooth"));
      }
    } else {
      setCurrentIndex((prev) => {
        const prevIdx = (prev - 1 + displayList.length) % displayList.length;
        if (filterMode === "all") setLastRandomIndex(prevIdx);
        if (cardViewMode) {
          requestAnimationFrame(() => scrollCardIntoCenter(prevIdx, "smooth"));
        }
        return prevIdx;
      });
    }
  }, [
    displayList.length,
    isDerailed,
    filterMode,
    lastRandomIndex,
    allLinks.length,
    cardViewMode,
    scrollCardIntoCenter
  ]);

  const nextImageLinear = useCallback(() => {
    if (displayList.length === 0) return;
    lastStepDirectionRef.current = 1;
    setIsZoomed(false);
    setTransform({ scale: 1, translateX: 0, translateY: 0 });

    if (filterMode === "all") {
      const currentItemUrl = displayList[safeCurrentIndex];
      if (!isDerailed) {
        setIsDerailed(true);
        setLastRandomIndex(safeCurrentIndex);
        const lIdx = rawIndexMap.get(currentItemUrl) ?? 0;
        const nextLinear = (lIdx + 1) % rawLinks.length;
        setDerailedLinearIndex(nextLinear);
        setCurrentIndex(nextLinear);
      } else {
        const nextLinear = (derailedLinearIndex + 1) % rawLinks.length;
        setDerailedLinearIndex(nextLinear);
        setCurrentIndex(nextLinear);
      }
    } else {
      setCurrentIndex((prev) => (prev + 1) % displayList.length);
    }
  }, [
    displayList,
    safeCurrentIndex,
    filterMode,
    isDerailed,
    rawIndexMap,
    rawLinks.length,
    derailedLinearIndex
  ]);

  const prevImageLinear = useCallback(() => {
    if (displayList.length === 0) return;
    lastStepDirectionRef.current = -1;
    setIsZoomed(false);
    setTransform({ scale: 1, translateX: 0, translateY: 0 });

    if (filterMode === "all") {
      const currentItemUrl = displayList[safeCurrentIndex];
      if (!isDerailed) {
        setIsDerailed(true);
        setLastRandomIndex(safeCurrentIndex);
        const lIdx = rawIndexMap.get(currentItemUrl) ?? 0;
        const prevLinear = (lIdx - 1 + rawLinks.length) % rawLinks.length;
        setDerailedLinearIndex(prevLinear);
        setCurrentIndex(prevLinear);
      } else {
        const prevLinear = (derailedLinearIndex - 1 + rawLinks.length) % rawLinks.length;
        setDerailedLinearIndex(prevLinear);
        setCurrentIndex(prevLinear);
      }
    } else {
      setCurrentIndex((prev) => (prev - 1 + displayList.length) % displayList.length);
    }
  }, [
    displayList,
    safeCurrentIndex,
    filterMode,
    isDerailed,
    rawIndexMap,
    rawLinks.length,
    derailedLinearIndex
  ]);

  // Slideshow Timer Loop
  useEffect(() => {
    if (isSlideshowActive) {
      const timer = setInterval(nextImageRandom, CONFIG.SLIDESHOW_INTERVAL);
      return () => clearInterval(timer);
    }
    return undefined;
  }, [isSlideshowActive, nextImageRandom]);

  // --- Category Actions ---
  const toggleCategoryItem = useCallback(
    (catKey, label) => {
      const targetUrl = displayList[safeCurrentIndex];
      if (!targetUrl) return;

      setCategories((prev) => {
        const nextSet = new Set(prev[catKey]);
        const exists = nextSet.has(targetUrl);
        if (exists) {
          nextSet.delete(targetUrl);
          showToast(`Removed from ${label}`);
        } else {
          nextSet.add(targetUrl);
          showToast(`Saved to ${label}`);
        }
        const updatedCats = { ...prev, [catKey]: nextSet };
        syncRemoteCategory(updatedCats, catKey);
        return updatedCats;
      });
    },
    [displayList, safeCurrentIndex, showToast, syncRemoteCategory]
  );

  const exportFavorites = useCallback(() => {
    const activeExportConfig =
      filterMode === "vxnBikinis"
        ? {
            set: categories.vxnBikinis,
            filename: "vxn-bikinis.txt",
            emptyMsg: "No VXN Bikinis saved to export"
          }
        : filterMode === "matchLater"
        ? {
            set: categories.matchLater,
            filename: "match-later.txt",
            emptyMsg: "No Match Later items saved to export"
          }
        : {
            set: categories.favorites,
            filename: "favorites.txt",
            emptyMsg: "No favorites saved to export"
          };

    if (activeExportConfig.set.size === 0) {
      showToast(activeExportConfig.emptyMsg);
      return;
    }

    const blob = new Blob([Array.from(activeExportConfig.set).join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const linkEl = document.createElement("a");
    linkEl.href = url;
    linkEl.download = activeExportConfig.filename;
    linkEl.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${activeExportConfig.filename}`);
  }, [categories.favorites, categories.vxnBikinis, categories.matchLater, filterMode, showToast]);

  const copyImageLink = useCallback(() => {
    const targetUrl = displayList[safeCurrentIndex];
    if (!targetUrl) return;
    navigator.clipboard
      .writeText(targetUrl)
      .then(() => showToast("Image link copied!"))
      .catch(() => showToast("Copy failed"));
  }, [displayList, safeCurrentIndex, showToast]);

  const copyImageToClipboard = useCallback(async () => {
    const targetUrl = displayList[safeCurrentIndex];
    if (!targetUrl) return;

    try {
      showToast("Copying image payload...");
      const res = await fetch(targetUrl, { mode: "cors", referrerPolicy: "no-referrer" });
      const blob = await res.blob();

      let pngBlob = blob;
      if (blob.type !== "image/png") {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.referrerPolicy = "no-referrer";
        const objectUrl = URL.createObjectURL(blob);
        img.src = objectUrl;
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
        });
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0);
        }
        URL.revokeObjectURL(objectUrl);
        pngBlob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      }

      if (pngBlob && typeof ClipboardItem !== "undefined" && navigator.clipboard && navigator.clipboard.write) {
        await navigator.clipboard.write([
          new ClipboardItem({ [pngBlob.type]: pngBlob })
        ]);
        showToast("Image copied to clipboard!");
      } else {
        copyImageLink();
      }
    } catch {
      copyImageLink();
    }
  }, [displayList, safeCurrentIndex, showToast, copyImageLink]);

  const openSourceAlbum = useCallback(() => {
    const targetUrl = displayList[safeCurrentIndex];
    if (targetUrl) window.open(targetUrl, "_blank", "noopener,noreferrer");
  }, [displayList, safeCurrentIndex]);

  // --- Preload Cache Optimization ---
  const currentUrl = displayList[safeCurrentIndex];

  useEffect(() => {
    if (!currentUrl) {
      setIsImageLoading(false);
      return;
    }
    const candidates = buildCandidateUrls(currentUrl);
    const primaryUrl = candidates[0];
    if (primaryUrl && preloadCacheRef.current.has(primaryUrl)) {
      const cachedImg = preloadCacheRef.current.get(primaryUrl);
      if (cachedImg && cachedImg.complete && cachedImg.naturalWidth > 0) {
        setIsImageLoading(false);
      }
    }
  }, [currentUrl]);

  const enqueuePrefetch = useCallback((url, highPriority = false) => {
    const candidates = buildCandidateUrls(url);
    const primaryUrl = candidates[0];
    if (!primaryUrl || failedUrlsRef.current.has(primaryUrl)) return;

    const cache = preloadCacheRef.current;
    if (cache.has(primaryUrl)) {
      const existing = cache.get(primaryUrl);
      cache.delete(primaryUrl);
      cache.set(primaryUrl, existing);
      return;
    }

    while (cache.size >= CONFIG.MAX_CACHE_SIZE) {
      const oldestKey = cache.keys().next().value;
      if (!oldestKey) break;
      cache.delete(oldestKey);
    }

    const img = new Image();
    img.decoding = "async";
    img.referrerPolicy = "no-referrer";
    if ("fetchPriority" in img) {
      img.fetchPriority = highPriority ? "high" : "low";
    }
    img.onerror = () => {
      failedUrlsRef.current.add(primaryUrl);
    };
    img.src = primaryUrl;
    cache.set(primaryUrl, img);
  }, []);

  useEffect(() => {
    setIsZoomed(false);
    setTransform({ scale: 1, translateX: 0, translateY: 0 });

    const len = displayList.length;
    if (len > 1) {
      const dir = lastStepDirectionRef.current;
      const forwardHorizon = isDerailed ? CONFIG.PREFETCH_COUNT * 2 : CONFIG.PREFETCH_COUNT;
      const backwardHorizon = isDerailed ? 3 : CONFIG.PREFETCH_COUNT;

      for (let step = 1; step <= forwardHorizon; step += 1) {
        const nextIdx = (safeCurrentIndex + step * dir + len * 2) % len;
        enqueuePrefetch(displayList[nextIdx], step <= 2);
      }

      for (let step = 1; step <= backwardHorizon; step += 1) {
        const prevIdx = (safeCurrentIndex - step * dir + len * 2) % len;
        enqueuePrefetch(displayList[prevIdx], false);
      }
    }
  }, [currentUrl, safeCurrentIndex, displayList, isDerailed, enqueuePrefetch]);

  // --- Viewfinder Zoom & Bounded Pan Helpers ---
  const clampPan = useCallback((nextX, nextY, scale) => {
    if (scale <= 1) return { x: 0, y: 0 };
    const container = viewfinderRef.current;
    const width = container ? container.clientWidth : window.innerWidth;
    const height = container ? container.clientHeight : window.innerHeight;
    const maxPanX = Math.max(0, ((scale - 1) * width) / 2);
    const maxPanY = Math.max(0, ((scale - 1) * height) / 2);
    return {
      x: Math.min(Math.max(nextX, -maxPanX), maxPanX),
      y: Math.min(Math.max(nextY, -maxPanY), maxPanY)
    };
  }, []);

  const zoomToPoint = useCallback(
    (targetScale, clientX, clientY) => {
      const clampedScale = Math.min(Math.max(targetScale, 1), 4);
      if (clampedScale <= 1.01) {
        setIsZoomed(false);
        setTransform({ scale: 1, translateX: 0, translateY: 0 });
        return;
      }

      const prevScale = transform.scale || 1;
      const ratio = clampedScale / prevScale;
      let nextX = transform.translateX * ratio;
      let nextY = transform.translateY * ratio;

      if (typeof clientX === "number" && typeof clientY === "number" && viewfinderRef.current) {
        const rect = viewfinderRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const offsetX = clientX - centerX;
        const offsetY = clientY - centerY;
        nextX = transform.translateX * ratio - offsetX * (ratio - 1);
        nextY = transform.translateY * ratio - offsetY * (ratio - 1);
      }

      const bounded = clampPan(nextX, nextY, clampedScale);
      setIsZoomed(true);
      setTransform({ scale: clampedScale, translateX: bounded.x, translateY: bounded.y });
    },
    [clampPan, transform.scale, transform.translateX, transform.translateY]
  );

  const handleViewportClick = useCallback(
    (e) => {
      if (hasDraggedRef.current) {
        hasDraggedRef.current = false;
        return;
      }
      stopSlideshow();
      if (!isZoomed) {
        zoomToPoint(CONFIG.ZOOM_FACTOR, e.clientX, e.clientY);
      } else {
        zoomToPoint(1);
      }
    },
    [stopSlideshow, isZoomed, zoomToPoint]
  );

  const handleWheel = useCallback(
    (e) => {
      e.preventDefault();
      stopSlideshow();
      const zoomStep = e.deltaY < 0 ? 0.35 : -0.35;
      zoomToPoint((transform.scale || 1) + zoomStep, e.clientX, e.clientY);
    },
    [stopSlideshow, zoomToPoint, transform.scale]
  );

  const handleMouseDown = useCallback(
    (e) => {
      if (!isZoomed || e.button !== 0) return;
      hasDraggedRef.current = false;
      dragStartRef.current = {
        x: e.clientX - transform.translateX,
        y: e.clientY - transform.translateY
      };
    },
    [isZoomed, transform.translateX, transform.translateY]
  );

  const handleMouseMove = useCallback(
    (e) => {
      if (!dragStartRef.current || !isZoomed) return;
      hasDraggedRef.current = true;
      const rawX = e.clientX - dragStartRef.current.x;
      const rawY = e.clientY - dragStartRef.current.y;
      const bounded = clampPan(rawX, rawY, transform.scale);
      setTransform((prev) => ({
        ...prev,
        translateX: bounded.x,
        translateY: bounded.y
      }));
    },
    [isZoomed, clampPan, transform.scale]
  );

  const handleMouseUp = useCallback(() => {
    dragStartRef.current = null;
    setTimeout(() => {
      hasDraggedRef.current = false;
    }, 0);
  }, []);

  const handleTouchStart = useCallback(
    (e) => {
      if (e.touches.length === 2) {
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        pinchStartRef.current = {
          dist,
          initialScale: transform.scale || 1,
          midX,
          midY
        };
        touchStartRef.current = null;
        return;
      }

      if (e.touches.length === 1) {
        const tx = e.touches[0].clientX;
        const ty = e.touches[0].clientY;
        touchStartRef.current = {
          x: tx,
          y: ty,
          panOriginX: tx - transform.translateX,
          panOriginY: ty - transform.translateY
        };

        const now = Date.now();
        if (now - lastTapRef.current < 300) {
          stopSlideshow();
          if (!isZoomed) {
            zoomToPoint(CONFIG.ZOOM_FACTOR, tx, ty);
          } else {
            zoomToPoint(1);
          }
        }
        lastTapRef.current = now;
      }
    },
    [transform.scale, transform.translateX, transform.translateY, isZoomed, stopSlideshow, zoomToPoint]
  );

  const handleTouchMove = useCallback(
    (e) => {
      if (e.touches.length === 2 && pinchStartRef.current) {
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        if (pinchStartRef.current.dist > 0) {
          const nextScale =
            pinchStartRef.current.initialScale * (dist / pinchStartRef.current.dist);
          zoomToPoint(nextScale, pinchStartRef.current.midX, pinchStartRef.current.midY);
        }
        return;
      }

      if (e.touches.length === 1 && isZoomed && touchStartRef.current) {
        const rawX = e.touches[0].clientX - touchStartRef.current.panOriginX;
        const rawY = e.touches[0].clientY - touchStartRef.current.panOriginY;
        const bounded = clampPan(rawX, rawY, transform.scale);
        setTransform((prev) => ({
          ...prev,
          translateX: bounded.x,
          translateY: bounded.y
        }));
      }
    },
    [isZoomed, zoomToPoint, clampPan, transform.scale]
  );

  const handleTouchEnd = useCallback(
    (e) => {
      if (e.touches.length < 2) {
        pinchStartRef.current = null;
      }
      if (isZoomed || !touchStartRef.current || e.changedTouches.length !== 1) {
        touchStartRef.current = null;
        return;
      }
      const endX = e.changedTouches[0].clientX;
      const endY = e.changedTouches[0].clientY;
      const diffX = touchStartRef.current.x - endX;
      const diffY = touchStartRef.current.y - endY;

      if (Math.abs(diffX) > 45 && Math.abs(diffX) > Math.abs(diffY)) {
        stopSlideshow();
        if (diffX > 0) nextImageRandom();
        else prevImageRandom();
      } else if (Math.abs(diffY) > 50 && Math.abs(diffY) > Math.abs(diffX)) {
        stopSlideshow();
        if (diffY > 0) nextImageLinear();
        else prevImageLinear();
      }
      touchStartRef.current = null;
    },
    [isZoomed, stopSlideshow, nextImageRandom, prevImageRandom, nextImageLinear, prevImageLinear]
  );

  // --- Showdown / Review Functions ---
  const openShowdowns = useCallback(async () => {
    stopSlideshow();
    let groups = categories.gameGroups;
    if (!groups || groups.length === 0) {
      try {
        const res = await fetch(CONFIG.MATCHES_URL);
        const text = await res.text();
        groups = parsePresetFile(text);
        setCategories((prev) => ({ ...prev, gameGroups: groups }));
      } catch (err) {
        console.warn("Showdown fetch error:", err);
      }
    }

    if (!groups || groups.length === 0) {
      showToast("No showdown matches available");
      return;
    }

    const list = isReviewShuffled ? shuffleArray(groups) : groups;
    setReviewList(list);
    setReviewIndex(0);
    setIsReviewModalOpen(true);
    refreshCumulativeVotes(false);
  }, [stopSlideshow, categories.gameGroups, isReviewShuffled, showToast, refreshCumulativeVotes]);

  const nextReviewGroup = useCallback(() => {
    if (reviewList.length === 0) return;
    setReviewIndex((prev) => (prev + 1) % reviewList.length);
  }, [reviewList.length]);

  const prevReviewGroup = useCallback(() => {
    if (reviewList.length === 0) return;
    setReviewIndex((prev) => (prev - 1 + reviewList.length) % reviewList.length);
  }, [reviewList.length]);

  const toggleReviewShuffle = () => {
    const nextState = !isReviewShuffled;
    setIsReviewShuffled(nextState);
    if (categories.gameGroups.length > 0) {
      setReviewList(nextState ? shuffleArray(categories.gameGroups) : categories.gameGroups);
      setReviewIndex(0);
    }
    showToast(`Shuffle ${nextState ? "ON" : "OFF"}`);
  };

  // --- Keyboard Event Dispatcher ---
  useEffect(() => {
    const handleKeyDown = (e) => {
      const targetTag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
      if (targetTag === "input" || targetTag === "textarea") return;

      if (isFilterModalOpen || isOnboardingOpen || isHelpModalOpen || isReviewModalOpen) {
        if (e.key === "Escape") {
          setIsFilterModalOpen(false);
          setIsOnboardingOpen(false);
          setIsHelpModalOpen(false);
          setIsReviewModalOpen(false);
        }
        if (isReviewModalOpen) {
          if (e.key === "ArrowRight") nextReviewGroup();
          if (e.key === "ArrowLeft") prevReviewGroup();
          if (e.key === "1" && reviewList[reviewIndex]) {
            castShowdownVote(reviewList[reviewIndex], "look1");
          }
          if (e.key === "2" && reviewList[reviewIndex]) {
            castShowdownVote(reviewList[reviewIndex], "look2");
          }
        }
        return;
      }

      const key = e.key.toLowerCase();

      if (e.code === "Space" || key === " ") {
        e.preventDefault();
        stopSlideshow();
        nextImageRandom();
        return;
      }

      if (e.shiftKey) {
        if (key === "f") {
          e.preventDefault();
          setIsFilterModalOpen(true);
        } else if (key === "m") {
          handleFilterModeChange("matchLater");
        } else if (key === "?") {
          setIsHelpModalOpen(true);
        }
      } else if (key === "t") {
        setCardViewMode((prev) => !prev);
      } else if (key === "d") {
        openShowdowns();
      } else if (key === "i") {
        copyImageToClipboard();
      } else if (key === "m") {
        toggleCategoryItem("matchLater", "Match Later");
      } else if (key === "v") {
        toggleCategoryItem("vxnBikinis", "VXN Bikinis");
      } else if (key === "f") {
        toggleCategoryItem("favorites", "Favorites");
      } else if (key === "e") {
        exportFavorites();
      } else if (key === "c") {
        copyImageLink();
      } else if (key === "a") {
        openSourceAlbum();
      } else if (key === "b") {
        setControlsHidden((prev) => !prev);
      } else if (key === "arrowright") {
        stopSlideshow();
        nextImageRandom();
      } else if (key === "arrowleft") {
        stopSlideshow();
        prevImageRandom();
      } else if (key === "arrowdown") {
        stopSlideshow();
        nextImageLinear();
      } else if (key === "arrowup") {
        stopSlideshow();
        prevImageLinear();
      } else if (key === "s") {
        toggleSlideshow();
      } else if (key === "?" || key === "/") {
        setIsHelpModalOpen(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isFilterModalOpen,
    isOnboardingOpen,
    isHelpModalOpen,
    isReviewModalOpen,
    reviewList,
    reviewIndex,
    castShowdownVote,
    stopSlideshow,
    nextImageRandom,
    prevImageRandom,
    nextImageLinear,
    prevImageLinear,
    toggleSlideshow,
    toggleCategoryItem,
    exportFavorites,
    copyImageLink,
    copyImageToClipboard,
    openSourceAlbum,
    handleFilterModeChange,
    nextReviewGroup,
    prevReviewGroup,
    openShowdowns
  ]);

  // --- Studio Chip Toggle ---
  const handleStudioToggle = (studioUrl) => {
    stopSlideshow();
    setSelectedStudios((prev) => {
      const nextSet = new Set(prev);
      if (studioUrl === CONFIG.DATABASE_URL) {
        nextSet.clear();
        nextSet.add(CONFIG.DATABASE_URL);
      } else {
        nextSet.delete(CONFIG.DATABASE_URL);
        if (nextSet.has(studioUrl)) nextSet.delete(studioUrl);
        else nextSet.add(studioUrl);

        if (nextSet.size === 0) nextSet.add(CONFIG.DATABASE_URL);
      }
      fetchStudioLinks(nextSet, rangeFilter);
      return nextSet;
    });
  };

  const currentGroup = reviewList[reviewIndex];
  const currentMatchKey = useMemo(
    () => (currentGroup ? getMatchKey(currentGroup.items) : ""),
    [currentGroup]
  );

  const currentMatchTallies = useMemo(() => {
    if (!currentMatchKey) return createEmptyMatchTallies();
    return showdownVotes[currentMatchKey] || createEmptyMatchTallies();
  }, [currentMatchKey, showdownVotes]);

  const currentUserChoice = useMemo(() => {
    if (!currentMatchKey) return null;
    return userVoteChoices[currentMatchKey] || null;
  }, [currentMatchKey, userVoteChoices]);

  const cumulativeAllMatchesTotal = useMemo(() => {
    return Object.values(showdownVotes).reduce((sum, entry) => {
      const count = entry && typeof entry.totalVotes === "number" ? entry.totalVotes : 0;
      return sum + count;
    }, 0);
  }, [showdownVotes]);

  const look1Percent = useMemo(() => {
    const total = currentMatchTallies.look1 + currentMatchTallies.look2;
    if (total <= 0) return 50;
    return Math.round((currentMatchTallies.look1 / total) * 100);
  }, [currentMatchTallies.look1, currentMatchTallies.look2]);

  const look2Percent = useMemo(() => {
    const total = currentMatchTallies.look1 + currentMatchTallies.look2;
    if (total <= 0) return 50;
    return 100 - look1Percent;
  }, [currentMatchTallies.look1, currentMatchTallies.look2, look1Percent]);

  const look1Color = useDominantColor(currentGroup?.items?.[0] || "", [244, 63, 94]);
  const look2Color = useDominantColor(currentGroup?.items?.[1] || "", [56, 189, 248]);

  const isBikini = currentUrl && categories.vxnBikinis.has(currentUrl);
  const isFav = currentUrl && categories.favorites.has(currentUrl);

  return (
    <div className="relative w-screen h-[100dvh] bg-[#0b0c10] text-slate-100 font-sans overflow-hidden select-none touch-none">
      {/* Subtle ambient backdrop */}
      <div
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,rgba(245,158,11,0.04),transparent_55%),radial-gradient(circle_at_bottom_right,rgba(244,63,94,0.04),transparent_55%)] z-20"
        aria-hidden="true"
      />

      {/* --- Main Viewport Canvas / Card View --- */}
      <main className="relative w-full h-full flex items-center justify-center z-10 overflow-hidden">
        {isImageLoading && !cardViewMode && currentUrl && (
          <div className="absolute w-10 h-10 border-2 border-white/10 border-t-amber-400 rounded-full animate-spin z-20 pointer-events-none" />
        )}

        {!cardViewMode ? (
          <div
            ref={viewfinderRef}
            onWheel={handleWheel}
            className={`w-full h-full flex items-center justify-center overflow-hidden relative ${
              isZoomed ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"
            }`}
            onClick={handleViewportClick}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {displayList[safeCurrentIndex] && (
              <ResilientGalleryImage
                key={`${displayList[safeCurrentIndex]}-${safeCurrentIndex}`}
                src={displayList[safeCurrentIndex]}
                alt="Gallery display item"
                draggable={false}
                onLoadStart={() => setIsImageLoading(true)}
                onLoadSuccess={() => setIsImageLoading(false)}
                onLoadFailure={() => setIsImageLoading(false)}
                className="max-w-[98%] max-h-[98%] object-contain rounded-xl shadow-lg transition-[opacity,transform] duration-150 ease-out will-change-transform select-none"
                style={{
                  transform: `translate3d(${transform.translateX}px, ${transform.translateY}px, 0) scale(${transform.scale})`
                }}
              />
            )}

            {isZoomed && (
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  zoomToPoint(1);
                }}
                className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2.5 bg-[#151821]/95 hover:bg-[#1c202b] backdrop-blur-xl border border-amber-400/25 text-slate-100 px-4 py-2 rounded-full text-xs font-semibold shadow-md cursor-pointer transition-all"
              >
                <span className="text-amber-300">{Math.round(transform.scale * 100)}%</span>
                <span className="text-slate-600">•</span>
                <span className="text-slate-200">Reset Zoom</span>
              </div>
            )}
          </div>
        ) : (
          <div
            ref={carouselRef}
            className="w-full h-full flex items-center overflow-x-auto overflow-y-hidden snap-x snap-mandatory gap-6 px-[calc(50vw-min(16rem,42vw))] scroll-smooth"
          >
            {displayList.map((url, idx) => {
              const isSelectedCard = idx === safeCurrentIndex;
              return (
                <div
                  key={`${url}-${idx}`}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelectedCard}
                  onClick={() => handleSelectCard(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleSelectCard(idx);
                    }
                  }}
                  className={`flex-shrink-0 w-[clamp(280px,32vw,420px)] h-[74vh] snap-center flex flex-col items-center justify-between relative bg-[#13161d]/90 border rounded-2xl p-4 backdrop-blur-md transition-all duration-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400/50 ${
                    isSelectedCard
                      ? "border-amber-400/50 shadow-md scale-[1.02] bg-[#171b24] z-10"
                      : "border-white/10 hover:border-white/20"
                  }`}
                >
                  <div className="w-full flex items-center justify-between text-[11px] font-semibold text-slate-400 px-1 pb-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full ${
                        isSelectedCard ? "bg-amber-400 text-slate-950 font-bold" : "bg-white/[0.06] text-slate-300"
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectCard(Math.max(0, idx - 1));
                        }}
                        disabled={idx === 0}
                        className="p-1 rounded-md bg-[#1c212c] hover:bg-[#252b39] border border-white/10 disabled:opacity-30 text-slate-200 transition-colors"
                        title="Previous Card"
                        aria-label="Previous card"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectCard(Math.min(displayList.length - 1, idx + 1));
                        }}
                        disabled={idx === displayList.length - 1}
                        className="p-1 rounded-md bg-[#1c212c] hover:bg-[#252b39] border border-white/10 disabled:opacity-30 text-slate-200 transition-colors"
                        title="Next Card"
                        aria-label="Next card"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="flex-1 w-full min-h-0 flex items-center justify-center">
                    <ResilientGalleryImage
                      src={url}
                      alt={`Gallery item ${idx + 1}`}
                      showRetryButton={false}
                      className="w-full h-full object-contain rounded-lg pointer-events-none"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* --- Dynamic Floating Overlay Bars --- */}
        <div
          className={`absolute inset-0 pointer-events-none flex flex-col justify-between p-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] z-30 transition-opacity duration-300 ${
            isZoomed ? "opacity-0" : "opacity-100"
          }`}
        >
          {/* Top Bar Header Controls */}
          <header
            className={`flex items-center justify-between w-full gap-3 transition-transform duration-300 ${
              controlsHidden ? "-translate-y-12 opacity-0 pointer-events-none" : "translate-y-0 pointer-events-auto"
            }`}
          >
            <div className="bg-[#13161d]/90 backdrop-blur-xl border border-white/10 px-4 py-2 rounded-full text-xs font-semibold text-slate-100 shadow-sm whitespace-nowrap">
              {displayList.length > 0 ? `${safeCurrentIndex + 1} / ${displayList.length}` : "0 / 0"}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto">
              <button
                type="button"
                onClick={openShowdowns}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500 hover:bg-rose-400 border border-rose-300/60 text-white transition-colors whitespace-nowrap"
                title="Open Outfit Showdown Arena (D)"
                aria-label="Open Outfit Showdown Arena"
              >
                <Swords className="w-3.5 h-3.5 text-white" />
                <span>Showdown</span>
                {cumulativeAllMatchesTotal > 0 && (
                  <span className="ml-0.5 px-1.5 py-0.2 rounded bg-black/25 text-[10px] font-bold text-white">
                    {cumulativeAllMatchesTotal}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  stopSlideshow();
                  setIsFilterModalOpen(true);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                  hasActiveFilter
                    ? "bg-amber-400 hover:bg-amber-300 border-amber-200/70 text-slate-950"
                    : "bg-[#191d26] hover:bg-[#222733] border-white/15 text-slate-100"
                }`}
                title="Open Filter Drawer (Shift + F)"
                aria-label="Open Filter Drawer"
              >
                <SlidersHorizontal className={`w-3.5 h-3.5 ${hasActiveFilter ? "text-slate-950" : "text-amber-400"}`} />
                <span>Filter</span>
              </button>

              <a
                href="https://vxncinema.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-950 bg-violet-400 hover:bg-violet-300 border border-violet-200/70 transition-colors whitespace-nowrap"
              >
                <Tv className="w-3.5 h-3.5 text-slate-950" />
                <span>VXN Cinema</span>
              </a>

              <button
                type="button"
                onClick={() => setIsHelpModalOpen(true)}
                className="bg-sky-400 hover:bg-sky-300 border border-sky-200/70 text-slate-950 p-1.5 rounded-lg transition-colors"
                title="Full Guide & Shortcuts (?)"
                aria-label="Full Guide & Shortcuts"
              >
                <HelpCircle className="w-4 h-4 text-slate-950" />
              </button>

              <button
                type="button"
                onClick={() => setControlsHidden((prev) => !prev)}
                className="flex items-center gap-1 bg-[#191d26] hover:bg-[#222733] border border-white/15 text-slate-200 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors"
                title="Hide UI Controls (B)"
              >
                {controlsHidden ? <Eye className="w-3.5 h-3.5 text-slate-200" /> : <EyeOff className="w-3.5 h-3.5 text-slate-300" />}
                <span className="hidden sm:inline">Hide (B)</span>
              </button>
            </div>
          </header>

          {/* Left / Right Screen Arrows */}
          <button
            type="button"
            onClick={() => {
              stopSlideshow();
              prevImageRandom();
            }}
            className={`absolute left-4 top-1/2 -translate-y-1/2 pointer-events-auto bg-[#161a22] hover:bg-[#202633] border border-white/15 hover:border-amber-400/50 text-slate-100 w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              controlsHidden ? "opacity-0 pointer-events-none" : "opacity-90 hover:opacity-100"
            }`}
            aria-label="Previous image"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              stopSlideshow();
              nextImageRandom();
            }}
            className={`absolute right-4 top-1/2 -translate-y-1/2 pointer-events-auto bg-[#161a22] hover:bg-[#202633] border border-white/15 hover:border-amber-400/50 text-slate-100 w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              controlsHidden ? "opacity-0 pointer-events-none" : "opacity-90 hover:opacity-100"
            }`}
            aria-label="Next image"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Bottom Bar Controls Hub */}
          <nav
            className={`mx-auto pointer-events-auto flex items-center gap-1 bg-[#13161d]/95 backdrop-blur-xl border border-white/15 px-2.5 py-1.5 rounded-full transition-transform duration-300 overflow-x-auto ${
              controlsHidden ? "translate-y-12 opacity-0 pointer-events-none" : "translate-y-0 pointer-events-auto"
            }`}
          >
            <button
              type="button"
              onClick={toggleSlideshow}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors ${
                isSlideshowActive
                  ? "bg-emerald-400 hover:bg-emerald-300 text-slate-950 border-emerald-200/70"
                  : "bg-[#1b202b] hover:bg-[#242a38] text-slate-100 border-white/10"
              }`}
            >
              {isSlideshowActive ? (
                <Pause className="w-3 h-3 fill-current text-slate-950" />
              ) : (
                <Play className="w-3 h-3 fill-current text-emerald-400" />
              )}
              <span>{isSlideshowActive ? "Pause (S)" : "Slideshow (S)"}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleCategoryItem("vxnBikinis", "VXN Bikinis")}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors ${
                isBikini
                  ? "bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-200/70"
                  : "bg-[#1b202b] hover:bg-[#242a38] text-slate-100 border-white/10"
              }`}
            >
              <Shirt className={`w-3 h-3 ${isBikini ? "fill-current text-slate-950" : "text-amber-400"}`} />
              <span className="hidden sm:inline">Add to VXN Bikinis (V)</span>
            </button>

            <button
              type="button"
              onClick={() => toggleCategoryItem("favorites", "Favorites")}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors ${
                isFav
                  ? "bg-rose-500 hover:bg-rose-400 text-white border-rose-300/70"
                  : "bg-[#1b202b] hover:bg-[#242a38] text-slate-100 border-white/10"
              }`}
            >
              <Heart className={`w-3 h-3 ${isFav ? "fill-current text-white" : "text-rose-400"}`} />
              <span className="hidden sm:inline">Add to Favourites (F)</span>
            </button>

            <button
              type="button"
              onClick={copyImageLink}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#1b202b] hover:bg-[#242a38] border border-white/10 text-slate-100 transition-colors"
            >
              <Copy className="w-3 h-3 text-sky-400" />
              <span className="hidden sm:inline">Copy Link (C)</span>
            </button>

            <button
              type="button"
              onClick={openSourceAlbum}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#1b202b] hover:bg-[#242a38] border border-white/10 text-slate-100 transition-colors"
            >
              <ExternalLink className="w-3 h-3 text-violet-400" />
              <span className="hidden sm:inline">Album (A)</span>
            </button>
          </nav>
        </div>
      </main>

      {/* --- Notification Toast --- */}
      {toastMsg && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-[#151821]/95 backdrop-blur-xl text-slate-100 text-xs font-medium px-5 py-2.5 rounded-full border border-amber-400/25 shadow-md z-50 transition-all">
          {toastMsg}
        </div>
      )}

      {/* --- Filter Hub Modal --- */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#13161d] border border-white/10 rounded-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto p-6 shadow-xl flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div>
                <h2 className="text-lg font-bold text-white">Filter Gallery</h2>
                <p className="text-xs text-slate-400">
                  Select studio network feeds, saved categories, or custom ranges.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsFilterModalOpen(false)}
                className="text-slate-300 hover:text-white p-1 rounded-lg bg-[#1b202b] hover:bg-[#242a38] border border-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <div className="text-[10px] font-semibold tracking-wider text-amber-300/80 uppercase mb-2">
                Saved Collections
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleFilterModeChange("vxnBikinis");
                    setIsFilterModalOpen(false);
                  }}
                  className={`p-2 rounded-lg text-xs font-semibold border transition-colors text-center ${
                    filterMode === "vxnBikinis"
                      ? "bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-200/70"
                      : "bg-[#191d26] border-white/10 text-slate-200 hover:bg-[#222733]"
                  }`}
                >
                  VXN Bikinis
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleFilterModeChange("favorites");
                    setIsFilterModalOpen(false);
                  }}
                  className={`p-2 rounded-lg text-xs font-semibold border transition-colors text-center ${
                    filterMode === "favorites"
                      ? "bg-rose-500 hover:bg-rose-400 text-white border-rose-300/70"
                      : "bg-[#191d26] border-white/10 text-slate-200 hover:bg-[#222733]"
                  }`}
                >
                  Favorites
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleFilterModeChange("all");
                    setIsFilterModalOpen(false);
                  }}
                  className={`p-2 rounded-lg text-xs font-semibold border transition-colors text-center ${
                    filterMode === "all"
                      ? "bg-sky-400 hover:bg-sky-300 text-slate-950 border-sky-200/70"
                      : "bg-[#191d26] border-white/10 text-slate-200 hover:bg-[#222733]"
                  }`}
                >
                  All Photos
                </button>
              </div>
            </div>

            <div>
              <div className="text-[10px] font-semibold tracking-wider text-amber-300/80 uppercase mb-2">
                Studios (Multi-Select)
              </div>
              <div className="grid grid-cols-3 gap-2">
                {CONFIG.STUDIOS.map((studio) => {
                  const isActive = selectedStudios.has(studio.url);
                  return (
                    <button
                      key={studio.id}
                      type="button"
                      onClick={() => handleStudioToggle(studio.url)}
                      className={`p-2 rounded-lg text-xs font-medium border transition-colors text-center ${
                        isActive
                          ? "bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-200/70 font-semibold"
                          : "bg-[#191d26] border-white/10 text-slate-200 hover:bg-[#222733]"
                      }`}
                    >
                      {studio.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-[10px] font-semibold tracking-wider text-amber-300/80 uppercase mb-2">
                Pixhost Range
              </div>
              <div className="grid grid-cols-2 gap-2 mb-3">
                <button
                  type="button"
                  onClick={() => {
                    const nextRange = { min: 1, max: CONFIG.SFW_MAX, mode: "sfw" };
                    setRangeFilter(nextRange);
                    fetchStudioLinks(selectedStudios, nextRange);
                    setFilterMode("all");
                    showToast("SFW range active");
                  }}
                  className={`p-2 rounded-lg text-xs font-semibold border transition-colors text-center ${
                    rangeFilter.mode === "sfw"
                      ? "bg-sky-400 hover:bg-sky-300 text-slate-950 border-sky-200/70"
                      : "bg-[#172130] border-sky-400/25 text-sky-200 hover:bg-[#1e2b3f]"
                  }`}
                >
                  SFW
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextRange = { min: CONFIG.NSFW_MIN, max: null, mode: "nsfw" };
                    setRangeFilter(nextRange);
                    fetchStudioLinks(selectedStudios, nextRange);
                    setFilterMode("all");
                    showToast("NSFW range active");
                  }}
                  className={`p-2 rounded-lg text-xs font-semibold border transition-colors text-center ${
                    rangeFilter.mode === "nsfw"
                      ? "bg-rose-500 hover:bg-rose-400 text-white border-rose-300/70"
                      : "bg-[#2a1720] border-rose-400/25 text-rose-200 hover:bg-[#361d28]"
                  }`}
                >
                  NSFW
                </button>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={drawerMinInput}
                  onChange={(e) => setDrawerMinInput(e.target.value)}
                  className="w-full bg-[#0b0c10] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400/50"
                />
                <span className="text-xs text-slate-500">to</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={drawerMaxInput}
                  onChange={(e) => setDrawerMaxInput(e.target.value)}
                  className="w-full bg-[#0b0c10] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400/50"
                />
                <button
                  type="button"
                  onClick={() => {
                    const minVal = drawerMinInput !== "" ? parseInt(drawerMinInput, 10) : null;
                    const maxVal = drawerMaxInput !== "" ? parseInt(drawerMaxInput, 10) : null;
                    const nextRange = {
                      min: Number.isNaN(minVal) ? null : minVal,
                      max: Number.isNaN(maxVal) ? null : maxVal,
                      mode: "custom"
                    };
                    setRangeFilter(nextRange);
                    fetchStudioLinks(selectedStudios, nextRange);
                    setFilterMode("all");
                    showToast("Custom Range Applied");
                  }}
                  className="bg-amber-400 hover:bg-amber-300 text-slate-950 border border-amber-200/70 font-semibold text-xs px-3.5 py-1.5 rounded-lg transition-colors"
                >
                  Apply
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.08] pt-4 mt-2">
              <button
                type="button"
                onClick={() => {
                  const defaultRange = { min: null, max: null, mode: null };
                  setRangeFilter(defaultRange);
                  setDrawerMinInput("");
                  setDrawerMaxInput("");
                  const defaultSet = new Set([CONFIG.DATABASE_URL]);
                  setSelectedStudios(defaultSet);
                  fetchStudioLinks(defaultSet, defaultRange);
                  handleFilterModeChange("all");
                  showToast("Filters reset to default");
                }}
                className="bg-[#191d26] hover:bg-[#222733] border border-white/15 text-slate-200 text-xs font-medium px-3.5 py-1.5 rounded-lg transition-colors"
              >
                Reset All
              </button>
              <button
                type="button"
                onClick={() => setIsFilterModalOpen(false)}
                className="bg-amber-400 hover:bg-amber-300 text-slate-950 border border-amber-200/70 font-semibold text-xs px-5 py-1.5 rounded-lg transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- Navigation Highlights Onboarding Screen --- */}
      {isOnboardingOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#13161d] border border-white/10 rounded-2xl max-w-lg w-full max-h-[88vh] overflow-y-auto p-6 shadow-xl flex flex-col gap-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-amber-400 text-slate-950 mb-2">
                  Quick Start
                </span>
                <h2 className="text-xl font-bold text-white">Navigation Highlights</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Essential ways to move through the gallery. Open{" "}
                  <span className="text-sky-300 font-medium">Help (?)</span> anytime for all shortcuts and controls.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  localStorage.setItem("gallery_onboarding_seen", "true");
                  setIsOnboardingOpen(false);
                }}
                className="text-slate-300 hover:text-white p-1 rounded-lg bg-[#1b202b] hover:bg-[#242a38] border border-white/10 transition-colors"
                aria-label="Close onboarding"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {[
                {
                  icon: Compass,
                  accent: "text-amber-300 bg-amber-500/15 border-amber-400/30",
                  title: "Random Browse",
                  desc: "Step through shuffled photos with side arrows or swipe left/right.",
                  badge: "← / → · Space"
                },
                {
                  icon: MoveVertical,
                  accent: "text-emerald-300 bg-emerald-500/15 border-emerald-400/30",
                  title: "Linear Studio Sequence",
                  desc: "Follow photos in studio order using up/down arrows or vertical swipe.",
                  badge: "↑ / ↓ · Swipe"
                },
                {
                  icon: LayoutGrid,
                  accent: "text-violet-300 bg-violet-500/15 border-violet-400/30",
                  title: "Card Strip View",
                  desc: "Switch to a horizontal card strip to jump directly to any photo.",
                  badge: "T"
                },
                {
                  icon: SlidersHorizontal,
                  accent: "text-sky-300 bg-sky-500/15 border-sky-400/30",
                  title: "Studios, Range & Saved Lists",
                  desc: "Filter by studio, SFW/NSFW or custom range, or view saved collections.",
                  badge: "Shift + F"
                },
                {
                  icon: ZoomIn,
                  accent: "text-rose-300 bg-rose-500/15 border-rose-400/30",
                  title: "Zoom & Pan Inspect",
                  desc: "Click or double-tap any photo to zoom in, then drag to inspect details.",
                  badge: "Click / Pinch"
                }
              ].map((item) => {
                const IconComponent = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3.5 bg-white/[0.025] border border-white/[0.07] rounded-xl p-3.5"
                  >
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${item.accent}`}>
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                        <kbd className="bg-[#0b0c10] border border-white/10 rounded-md px-2 py-0.5 text-[10px] font-mono text-slate-300 shrink-0">
                          {item.badge}
                        </kbd>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => {
                  localStorage.setItem("gallery_onboarding_seen", "true");
                  setIsOnboardingOpen(false);
                  setIsHelpModalOpen(true);
                }}
                className="flex items-center gap-1.5 bg-sky-400 hover:bg-sky-300 border border-sky-200/70 text-slate-950 font-semibold text-xs px-3.5 py-1.5 rounded-lg transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5 text-slate-950" />
                <span>All Controls & Shortcuts</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  localStorage.setItem("gallery_onboarding_seen", "true");
                  setIsOnboardingOpen(false);
                }}
                className="bg-amber-400 hover:bg-amber-300 text-slate-950 border border-amber-200/70 font-semibold text-xs px-5 py-1.5 rounded-lg transition-colors"
              >
                Start Browsing
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- Full Help & Shortcuts Modal --- */}
      {isHelpModalOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#13161d] border border-sky-400/20 rounded-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto p-6 shadow-xl flex flex-col gap-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">VXN Gallery Guide</h2>
                <p className="text-xs text-slate-400">
                  Complete reference for navigation, collections, clipboard actions, and gestures.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsHelpModalOpen(false)}
                className="text-slate-300 hover:text-white p-1 rounded-lg bg-[#1b202b] hover:bg-[#242a38] border border-white/10 transition-colors"
                aria-label="Close help modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-4">
              <div>
                <div className="text-[10px] font-semibold text-sky-300 uppercase tracking-wider mb-2">
                  Navigation & Filters
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {[
                    { label: "Open Showdown Arena", key: "D" },
                    { label: "Vote Look 01 / Look 02 in Showdown", key: "1 / 2" },
                    { label: "Master Filter Drawer", key: "Shift + F" },
                    { label: "Copy Image File", key: "I" },
                    { label: "Tag Bikini / Favorite", key: "V / F" },
                    { label: "Tag Match Later (Hidden)", key: "M" },
                    { label: "View Match Later Collection", key: "Shift + M" },
                    { label: "Toggle Card View Mode", key: "T" }
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between bg-white/[0.03] border border-white/[0.06] px-3 py-1.5 rounded-lg text-xs"
                    >
                      <span className="text-slate-300">{item.label}</span>
                      <kbd className="bg-[#0b0c10] border border-white/10 rounded px-2 py-0.5 text-[11px] font-mono text-amber-200">
                        {item.key}
                      </kbd>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-semibold text-sky-300 uppercase tracking-wider mb-2">
                  Controls & Gestures
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {[
                    { label: "Next / Prev Random Image", key: "← / → | Space" },
                    { label: "Linear Studio Unrestricted", key: "↑ / ↓ | Swipe Vert" },
                    { label: "Toggle Overlay UI", key: "B" },
                    { label: "Zoom / Pan Canvas Image", key: "Click / Drag / Pinch" },
                    { label: "Autoplay Slideshow", key: "S" }
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between bg-white/[0.03] border border-white/[0.06] px-3 py-1.5 rounded-lg text-xs"
                    >
                      <span className="text-slate-300">{item.label}</span>
                      <kbd className="bg-[#0b0c10] border border-white/10 rounded px-2 py-0.5 text-[11px] font-mono text-amber-200">
                        {item.key}
                      </kbd>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setIsHelpModalOpen(false)}
                className="bg-sky-400 hover:bg-sky-300 text-slate-950 border border-sky-200/70 font-semibold text-xs px-5 py-1.5 rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- Outfit Showdown / Match Review Modal --- */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 bg-[#0b0c10]/95 backdrop-blur-xl z-50 flex flex-col justify-between p-3 sm:p-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] overflow-hidden">
          <div
            className="pointer-events-none fixed inset-0 transition-all duration-500"
            style={{
              background: `radial-gradient(circle at 22% 50%, ${look1Color.panelBg}, transparent 52%), radial-gradient(circle at 78% 50%, ${look2Color.panelBg}, transparent 52%)`
            }}
            aria-hidden="true"
          />

          <header className="relative z-20 flex items-center justify-between gap-2 w-full max-w-7xl mx-auto flex-wrap">
            <div className="flex items-center gap-2 bg-[#13161d]/90 border border-white/10 backdrop-blur-xl px-3.5 py-1.5 rounded-full">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              <span className="text-[11px] font-semibold uppercase tracking-widest text-amber-300">
                Showdown
              </span>
              <span className="text-slate-600">•</span>
              <span className="text-xs font-semibold text-white">
                #{reviewIndex + 1} / {reviewList.length}
              </span>
              <span className="hidden md:inline text-slate-600">•</span>
              <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300">
                <Trophy className="w-3 h-3 text-amber-400" />
                {currentMatchTallies.totalVotes} Total Votes
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => refreshCumulativeVotes(true)}
                className="flex items-center gap-1.5 bg-[#191d26] hover:bg-[#222733] border border-white/15 text-slate-100 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors"
                title="Refresh cumulative multi-user votes"
                aria-label="Refresh cumulative votes"
              >
                {votesSyncStatus === "syncing" ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-300" />
                ) : (
                  <Cloud className={`w-3.5 h-3.5 ${votesSyncStatus === "offline" ? "text-amber-400" : "text-emerald-400"}`} />
                )}
                <span className="hidden sm:inline">
                  {votesSyncStatus === "syncing"
                    ? "Syncing..."
                    : votesSyncStatus === "offline"
                    ? "Cached"
                    : "Synced"}
                </span>
              </button>

              <button
                type="button"
                onClick={prevReviewGroup}
                className="bg-[#191d26] hover:bg-[#222733] border border-white/15 text-slate-100 p-1.5 rounded-lg transition-colors"
                title="Previous Showdown (←)"
                aria-label="Previous showdown"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextReviewGroup}
                className="bg-[#191d26] hover:bg-[#222733] border border-white/15 text-slate-100 p-1.5 rounded-lg transition-colors"
                title="Next Showdown (→)"
                aria-label="Next showdown"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsReviewModalOpen(false)}
                className="flex items-center gap-1 bg-rose-500 hover:bg-rose-400 border border-rose-300/70 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>Exit</span>
              </button>
            </div>
          </header>

          <div className="relative z-10 flex-1 flex flex-col items-center justify-center my-2 min-h-0 w-full max-w-7xl mx-auto gap-2.5">
            {currentGroup && (
              <div className="relative grid grid-cols-1 sm:grid-cols-2 items-stretch justify-center gap-3 sm:gap-5 w-full flex-1 min-h-0">
                <div className="hidden sm:flex items-center justify-center pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30">
                  <div className="w-10 h-10 rounded-full bg-[#0b0c10]/90 border border-white/20 backdrop-blur-md flex items-center justify-center text-[11px] font-extrabold tracking-wider text-white">
                    VS
                  </div>
                </div>

                {currentGroup.items.map((url, idx) => {
                  const slotKey = idx === 0 ? "look1" : "look2";
                  const slotVotes = idx === 0 ? currentMatchTallies.look1 : currentMatchTallies.look2;
                  const slotPercent = idx === 0 ? look1Percent : look2Percent;
                  const mySlotVotes =
                    currentUserChoice && typeof currentUserChoice[slotKey] === "number"
                      ? currentUserChoice[slotKey]
                      : 0;
                  const isLeading =
                    currentMatchTallies.look1 !== currentMatchTallies.look2 &&
                    ((idx === 0 && currentMatchTallies.look1 > currentMatchTallies.look2) ||
                      (idx === 1 && currentMatchTallies.look2 > currentMatchTallies.look1));

                  return (
                    <ShowdownFloatingCard
                      key={`${url}-${idx}`}
                      url={url}
                      idx={idx}
                      slotVotes={slotVotes}
                      slotPercent={slotPercent}
                      mySlotVotes={mySlotVotes}
                      isLeading={isLeading}
                      isCastingVote={isCastingVote}
                      onVote={() => castShowdownVote(currentGroup, slotKey)}
                    />
                  );
                })}
              </div>
            )}

            {/* Clear Scoreboard Strip */}
            {currentGroup && (
              <div className="w-full max-w-3xl bg-[#13161d]/90 border border-white/10 backdrop-blur-xl rounded-full px-4 py-2 flex flex-col gap-1.5 shrink-0">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span style={{ color: look1Color.solid }}>
                    Look 01: {currentMatchTallies.look1} ({look1Percent}%)
                  </span>
                  <span className="text-slate-200">
                    Total: {currentMatchTallies.totalVotes}
                  </span>
                  <span style={{ color: look2Color.solid }}>
                    Look 02: {currentMatchTallies.look2} ({look2Percent}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/[0.08] overflow-hidden flex">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${look1Percent}%`,
                      backgroundColor: look1Color.solid
                    }}
                  />
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${look2Percent}%`,
                      backgroundColor: look2Color.solid
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          <footer className="relative z-20 mx-auto flex items-center justify-center gap-1.5 bg-[#13161d]/95 border border-white/15 backdrop-blur-xl px-3 py-1.5 rounded-full flex-wrap">
            <button
              type="button"
              onClick={toggleReviewShuffle}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                isReviewShuffled
                  ? "bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-200/70"
                  : "bg-[#1b202b] hover:bg-[#242a38] text-slate-100 border-white/10"
              }`}
            >
              <Shuffle className={`w-3 h-3 ${isReviewShuffled ? "text-slate-950" : "text-amber-400"}`} />
              <span>Shuffle: {isReviewShuffled ? "ON" : "OFF"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setReviewIndex(0);
                showToast("Reset to #1 showdown match");
              }}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#1b202b] hover:bg-[#242a38] border border-white/10 text-slate-100 transition-colors"
            >
              <RotateCcw className="w-3 h-3 text-rose-400" />
              <span>Restart (#1)</span>
            </button>
          </footer>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ViewerErrorBoundary>
      <GalleryViewer />
    </ViewerErrorBoundary>
  );
}

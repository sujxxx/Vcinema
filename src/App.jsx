import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Clapperboard,
  Radio,
  Dices,
  Users,
  Heart,
  Menu,
  X,
  Search,
  SlidersHorizontal,
  XCircle,
  Info,
  Maximize2,
  Grid,
  Tv,
  Play,
  ExternalLink,
  Shuffle,
  CheckCircle2,
  ArrowLeft,
  Film,
  Calendar,
  Download,
  Upload,
  RotateCw,
  Pencil,
  Check,
  Pin,
  Volume2,
  VolumeX,
  ChevronDown,
  Keyboard,
  Sun,
  Moon,
  Star,
  Clock,
  Copy,
  Images,
  Sparkles,
  Crown,
  MessageSquareText,
  ListVideo,
  CheckSquare,
  Square,
  List,
  LayoutGrid,
  PanelBottom,
  PanelTop,
  Home,
  Command,
  Compass,
  ArrowRight
} from 'lucide-react';

// --- Global Configuration ---
const GITHUB_RAW_URL = 'https://raw.githubusercontent.com/sujxxx/vv/refs/heads/main/thumbs';
const EMBED_TXT_URL = 'embed.txt';
const DEFAULT_SEED_WATCH_LATER = [];
const STUDIO_IDS = ['vixen', 'tushy', 'tushyraw', 'blacked', 'blackedraw'];

const STUDIO_FILTER_COLORS = {
  vixen: {
    active: 'bg-fuchsia-600/90 text-white border-fuchsia-400/60 shadow-sm shadow-fuchsia-500/25 backdrop-blur-md',
    inactiveDark: 'bg-fuchsia-500/12 text-fuchsia-300 border-fuchsia-500/35 hover:bg-fuchsia-500/22 backdrop-blur-sm',
    inactiveLight: 'bg-fuchsia-50/80 text-fuchsia-800 border-fuchsia-300/80 hover:bg-fuchsia-100/90 backdrop-blur-sm',
    cardDark: 'bg-gradient-to-b from-[#1a0f1c] via-[#110b13] to-[#0a070b] border-fuchsia-500/35 shadow-2xl shadow-black/75 hover:border-fuchsia-300/80 hover:shadow-fuchsia-500/15',
    cardLight: 'bg-gradient-to-b from-fuchsia-50/95 to-[#f4f6fa] border-fuchsia-300/90 shadow-sm hover:border-fuchsia-500/80 hover:shadow-md',
    titleHoverDark: 'group-hover:text-fuchsia-300',
    titleHoverLight: 'group-hover:text-fuchsia-700',
    perfTextDark: 'text-fuchsia-300 hover:text-fuchsia-200',
    perfTextLight: 'text-fuchsia-700 hover:text-fuchsia-900',
    thumbBorderDark: 'border-fuchsia-500/25',
    thumbBorderLight: 'border-fuchsia-200',
    dot: 'bg-fuchsia-500'
  },
  tushy: {
    active: 'bg-cyan-600/90 text-white border-cyan-400/60 shadow-sm shadow-cyan-500/25 backdrop-blur-md',
    inactiveDark: 'bg-cyan-500/12 text-cyan-300 border-cyan-500/35 hover:bg-cyan-500/22 backdrop-blur-sm',
    inactiveLight: 'bg-cyan-50/80 text-cyan-900 border-cyan-300/80 hover:bg-cyan-100/90 backdrop-blur-sm',
    cardDark: 'bg-gradient-to-b from-[#0e1920] via-[#091116] to-[#06090c] border-cyan-500/35 shadow-2xl shadow-black/75 hover:border-cyan-300/80 hover:shadow-cyan-500/15',
    cardLight: 'bg-gradient-to-b from-cyan-50/95 to-[#f4f6fa] border-cyan-300/90 shadow-sm hover:border-cyan-500/80 hover:shadow-md',
    titleHoverDark: 'group-hover:text-cyan-300',
    titleHoverLight: 'group-hover:text-cyan-800',
    perfTextDark: 'text-cyan-300 hover:text-cyan-200',
    perfTextLight: 'text-cyan-800 hover:text-cyan-950',
    thumbBorderDark: 'border-cyan-500/25',
    thumbBorderLight: 'border-cyan-200',
    dot: 'bg-cyan-500'
  },
  tushyraw: {
    active: 'bg-orange-600/90 text-white border-orange-400/60 shadow-sm shadow-orange-500/25 backdrop-blur-md',
    inactiveDark: 'bg-orange-500/12 text-orange-300 border-orange-500/35 hover:bg-orange-500/22 backdrop-blur-sm',
    inactiveLight: 'bg-orange-50/80 text-orange-900 border-orange-300/80 hover:bg-orange-100/90 backdrop-blur-sm',
    cardDark: 'bg-gradient-to-b from-[#1d140e] via-[#120d0a] to-[#0a0705] border-orange-500/35 shadow-2xl shadow-black/75 hover:border-orange-300/80 hover:shadow-orange-500/15',
    cardLight: 'bg-gradient-to-b from-orange-50/95 to-[#f4f6fa] border-orange-300/90 shadow-sm hover:border-orange-500/80 hover:shadow-md',
    titleHoverDark: 'group-hover:text-orange-300',
    titleHoverLight: 'group-hover:text-orange-800',
    perfTextDark: 'text-orange-300 hover:text-orange-200',
    perfTextLight: 'text-orange-800 hover:text-orange-950',
    thumbBorderDark: 'border-orange-500/25',
    thumbBorderLight: 'border-orange-200',
    dot: 'bg-orange-500'
  },
  blacked: {
    active: 'bg-violet-600/90 text-white border-violet-400/60 shadow-sm shadow-violet-500/25 backdrop-blur-md',
    inactiveDark: 'bg-violet-500/12 text-violet-300 border-violet-500/35 hover:bg-violet-500/22 backdrop-blur-sm',
    inactiveLight: 'bg-violet-50/80 text-violet-900 border-violet-300/80 hover:bg-violet-100/90 backdrop-blur-sm',
    cardDark: 'bg-gradient-to-b from-[#161121] via-[#0e0b16] to-[#08060c] border-violet-500/35 shadow-2xl shadow-black/75 hover:border-violet-300/80 hover:shadow-violet-500/15',
    cardLight: 'bg-gradient-to-b from-violet-50/95 to-[#f4f6fa] border-violet-300/90 shadow-sm hover:border-violet-500/80 hover:shadow-md',
    titleHoverDark: 'group-hover:text-violet-300',
    titleHoverLight: 'group-hover:text-violet-800',
    perfTextDark: 'text-violet-300 hover:text-violet-200',
    perfTextLight: 'text-violet-800 hover:text-violet-950',
    thumbBorderDark: 'border-violet-500/25',
    thumbBorderLight: 'border-violet-200',
    dot: 'bg-violet-500'
  },
  blackedraw: {
    active: 'bg-indigo-600/90 text-white border-indigo-400/60 shadow-sm shadow-indigo-500/25 backdrop-blur-md',
    inactiveDark: 'bg-indigo-500/12 text-indigo-300 border-indigo-500/35 hover:bg-indigo-500/22 backdrop-blur-sm',
    inactiveLight: 'bg-indigo-50/80 text-indigo-900 border-indigo-300/80 hover:bg-indigo-100/90 backdrop-blur-sm',
    cardDark: 'bg-gradient-to-b from-[#101524] via-[#0b0e18] to-[#06080e] border-indigo-500/35 shadow-2xl shadow-black/75 hover:border-indigo-300/80 hover:shadow-indigo-500/15',
    cardLight: 'bg-gradient-to-b from-indigo-50/95 to-[#f4f6fa] border-indigo-300/90 shadow-sm hover:border-indigo-500/80 hover:shadow-md',
    titleHoverDark: 'group-hover:text-indigo-300',
    titleHoverLight: 'group-hover:text-indigo-800',
    perfTextDark: 'text-indigo-300 hover:text-indigo-200',
    perfTextLight: 'text-indigo-800 hover:text-indigo-950',
    thumbBorderDark: 'border-indigo-500/25',
    thumbBorderLight: 'border-indigo-200',
    dot: 'bg-indigo-500'
  }
};

const PERFORMER_TIER_RANKS = [
  { id: 'GOAT', label: 'GOAT', badge: 'bg-amber-500/20 text-amber-400 border-amber-500/40 backdrop-blur-sm' },
  { id: 'Generational', label: 'Generational', badge: 'bg-purple-500/20 text-purple-300 border-purple-500/40 backdrop-blur-sm' },
  { id: 'Personal Favourite', label: 'Personal Favourite', badge: 'bg-rose-500/20 text-rose-400 border-rose-500/40 backdrop-blur-sm' },
  { id: 'Underrated', label: 'Underrated', badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 backdrop-blur-sm' }
];

const D1_API_BASE_URL = 'https://vxn-watchlater-api.v-620.workers.dev';
const PIXHOST_THUMB_CACHE_KEY = 'vxn_pixhost_thumb_cache_v2';
const pixhostThumbMemoryCache = new Map();
const pixhostInFlightRequests = new Map();

const PUBLIC_PROFILE_ID = 'public';
const PRIVATE_PROFILE_ID = 'private';
const PUBLIC_UNLOCK_PASSCODE = '300486';
const CLOUD_FETCH_TIMEOUT_MS = 6500;

const IDB_DB_NAME = 'vxn_cinema_vault_db';
const IDB_STORE_NAME = 'profiles';

const memoryStorageFallback = new Map();

function safeGetStorage(key, fallbackValue = null) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const val = window.localStorage.getItem(key);
      if (val !== null) return val;
    }
  } catch {
    // Incognito or sandboxed storage may throw SecurityError.
  }
  return memoryStorageFallback.has(key) ? memoryStorageFallback.get(key) : fallbackValue;
}

function safeSetStorage(key, value) {
  const stringVal = String(value);
  memoryStorageFallback.set(key, stringVal);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, stringVal);
    }
  } catch {
    // Ignore storage quota or SecurityError in private browsing modes.
  }
}

function safeGetJsonStorage(key, fallbackObj) {
  const raw = safeGetStorage(key, null);
  if (raw === null || raw === undefined || raw === '') return fallbackObj;
  try {
    return JSON.parse(raw);
  } catch {
    return fallbackObj;
  }
}

(function initPixhostThumbCache() {
  const saved = safeGetJsonStorage(PIXHOST_THUMB_CACHE_KEY, {});
  if (saved && typeof saved === 'object') {
    Object.entries(saved).forEach(([k, v]) => {
      if (typeof v === 'string' && v.length > 0) {
        pixhostThumbMemoryCache.set(k, v);
      }
    });
  }
})();

function persistPixhostThumbCache() {
  try {
    const obj = {};
    const entries = Array.from(pixhostThumbMemoryCache.entries()).slice(-600);
    entries.forEach(([k, v]) => {
      obj[k] = v;
    });
    safeSetStorage(PIXHOST_THUMB_CACHE_KEY, JSON.stringify(obj));
  } catch {
    // Ignore cache persistence errors.
  }
}

function isPixhostUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  return /https?:\/\/(?:www\.)?(?:pixhost\.to|img\d*\.pixhost\.to)\/(gallery|show|thumbs|images)\//i.test(
    rawUrl.trim()
  );
}

function upgradePixhostImageUrl(rawUrl) {
  const url = String(rawUrl || '').trim();
  if (!url || !/^https?:\/\//i.test(url)) return '';
  if (/pixhost\.to\/thumbs\//i.test(url)) {
    return url
      .replace(/https?:\/\/t(\d+)\.pixhost\.to\/thumbs\//i, 'https://img$1.pixhost.to/images/')
      .replace(/\/thumbs\//i, '/images/');
  }
  return url;
}

function extractCandidateImageUrls(data, fallbackEndpoint) {
  const candidates = [];
  const pushUrl = (val) => {
    if (typeof val !== 'string') return;
    const trimmed = val.trim();
    if (!trimmed) return;
    const upgraded = upgradePixhostImageUrl(trimmed);
    if (upgraded && !candidates.includes(upgraded)) candidates.push(upgraded);
    if (!candidates.includes(trimmed)) candidates.push(trimmed);
  };

  if (data && typeof data === 'object') {
    pushUrl(data.full);
    pushUrl(data.fullUrl);
    pushUrl(data.original);
    pushUrl(data.image);
    pushUrl(data.hd);
    pushUrl(data.large);
    pushUrl(data.thumbnail);
    pushUrl(data.thumb);
    pushUrl(data.url);
    if (Array.isArray(data.images)) {
      data.images.slice(0, 3).forEach(pushUrl);
    }
  }

  if (fallbackEndpoint && !candidates.includes(fallbackEndpoint)) {
    candidates.push(fallbackEndpoint);
  }
  return candidates;
}

async function fetchPixhostThumbnailFromWorker(galleryUrl) {
  const cleanGalleryUrl = String(galleryUrl || '').trim();
  if (!isPixhostUrl(cleanGalleryUrl)) return [];

  if (pixhostThumbMemoryCache.has(cleanGalleryUrl)) {
    const cached = pixhostThumbMemoryCache.get(cleanGalleryUrl);
    return Array.isArray(cached) ? cached : [cached];
  }
  if (pixhostInFlightRequests.has(cleanGalleryUrl)) {
    return pixhostInFlightRequests.get(cleanGalleryUrl);
  }

  const reqPromise = (async () => {
    try {
      const cleanBase = String(D1_API_BASE_URL || '').replace(/\/+$/, '');
      if (!cleanBase.startsWith('https://')) return [];

      const directCandidates = [];
      if (/pixhost\.to\/thumbs\//i.test(cleanGalleryUrl)) {
        const upgraded = upgradePixhostImageUrl(cleanGalleryUrl);
        if (upgraded && upgraded !== cleanGalleryUrl) directCandidates.push(upgraded);
        directCandidates.push(cleanGalleryUrl);
      }

      const endpoint = `${cleanBase}/thumb?url=${encodeURIComponent(cleanGalleryUrl)}&size=full&hd=1`;
      const res = await fetch(endpoint, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        credentials: 'omit'
      });

      if (!res.ok) {
        if (directCandidates.length > 0) {
          pixhostThumbMemoryCache.set(cleanGalleryUrl, directCandidates);
          persistPixhostThumbCache();
        }
        return directCandidates;
      }

      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        const extracted = extractCandidateImageUrls(data, null);
        const merged = Array.from(new Set([...extracted, ...directCandidates])).filter((u) =>
          /^https?:\/\//i.test(u)
        );
        if (merged.length > 0) {
          pixhostThumbMemoryCache.set(cleanGalleryUrl, merged);
          persistPixhostThumbCache();
          return merged;
        }
        return directCandidates;
      }

      if (contentType.startsWith('image/')) {
        const merged = Array.from(new Set([...directCandidates, endpoint]));
        pixhostThumbMemoryCache.set(cleanGalleryUrl, merged);
        persistPixhostThumbCache();
        return merged;
      }
      return directCandidates;
    } catch {
      return [];
    } finally {
      pixhostInFlightRequests.delete(cleanGalleryUrl);
    }
  })();

  pixhostInFlightRequests.set(cleanGalleryUrl, reqPromise);
  return reqPromise;
}

function extractCdnStreamUrl(item) {
  if (!item) return '';
  const candidates = [item.cdnLink, item.streamUrl, item.videoUrl, item.link, item.galleryLink];
  for (const raw of candidates) {
    const val = String(raw || '').trim();
    if (!val || !/^https?:\/\//i.test(val)) continue;
    if (
      /\.(m3u8|mp4|webm|mpd|m4v)(\?|$)/i.test(val) ||
      /cdn|stream|hls|media|video|b-cdn|cloudfront|akamai|vimeocdn/i.test(val)
    ) {
      return val;
    }
  }
  return String(item.link || '').trim();
}

function SceneCardThumbnail({
  galleryUrl,
  title,
  studio,
  isPrivateTokenActive,
  isLightMode,
  studioColors
}) {
  const containerRef = useRef(null);
  const canTryPixhost = isPixhostUrl(galleryUrl);

  const getInitialCandidates = useCallback(() => {
    if (!canTryPixhost) return [];
    const cached = pixhostThumbMemoryCache.get(galleryUrl);
    if (Array.isArray(cached) && cached.length > 0) return cached;
    if (typeof cached === 'string' && cached.length > 0) return [cached];
    if (/pixhost\.to\/thumbs\//i.test(galleryUrl)) {
      const upgraded = upgradePixhostImageUrl(galleryUrl);
      return upgraded && upgraded !== galleryUrl ? [upgraded, galleryUrl] : [galleryUrl];
    }
    return [];
  }, [canTryPixhost, galleryUrl]);

  const [candidates, setCandidates] = useState(getInitialCandidates);
  const [candidateIndex, setCandidateIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [naturalDims, setNaturalDims] = useState(null);

  useEffect(() => {
    setCandidates(getInitialCandidates());
    setCandidateIndex(0);
    setNaturalDims(null);
  }, [getInitialCandidates]);

  useEffect(() => {
    if (!canTryPixhost || candidates.length > 0) return;
    const node = containerRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '320px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [canTryPixhost, candidates.length]);

  useEffect(() => {
    if (!isVisible || !canTryPixhost || candidates.length > 0) return;
    let cancelled = false;
    setIsLoading(true);
    fetchPixhostThumbnailFromWorker(galleryUrl).then((resolvedList) => {
      if (cancelled) return;
      if (Array.isArray(resolvedList) && resolvedList.length > 0) {
        setCandidates(resolvedList);
        setCandidateIndex(0);
      }
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [isVisible, canTryPixhost, galleryUrl, candidates.length]);

  const activeImgSrc = candidateIndex < candidates.length ? candidates[candidateIndex] : null;
  const handleImgError = useCallback(() => setCandidateIndex((prev) => prev + 1), []);
  const handleImgLoad = useCallback((e) => {
    const img = e.currentTarget;
    if (img?.naturalWidth && img?.naturalHeight) {
      setNaturalDims({ w: img.naturalWidth, h: img.naturalHeight });
    }
  }, []);

  const borderAccent = isPrivateTokenActive
    ? 'bg-zinc-950/95 border-amber-500/25'
    : isLightMode
    ? `bg-slate-200/80 ${studioColors?.thumbBorderLight || 'border-slate-300/80'}`
    : `bg-slate-950/95 ${studioColors?.thumbBorderDark || 'border-slate-800/80'}`;

  return (
    <a
      ref={containerRef}
      href={galleryUrl}
      target="_blank"
      rel="noopener noreferrer"
      title={`Open ${title} gallery`}
      className={`relative flex items-center justify-center w-full h-60 sm:h-72 overflow-hidden border-b group/thumb p-1.5 sm:p-2 ${borderAccent}`}
    >
      {activeImgSrc ? (
        <>
          <img
            src={activeImgSrc}
            alt={title}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={handleImgLoad}
            onError={handleImgError}
            style={
              naturalDims
                ? { maxWidth: `${Math.max(naturalDims.w, 120)}px`, maxHeight: `${Math.max(naturalDims.h, 120)}px` }
                : undefined
            }
            className="w-full h-full object-contain rounded-lg shadow-sm transition-transform duration-300 group-hover/thumb:scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 group-hover/thumb:opacity-100 transition-opacity duration-300 flex items-end justify-between p-2.5 pointer-events-none">
            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-white/15 text-amber-200 text-[10px] font-bold backdrop-blur-md border border-white/20 shadow-sm">
              {naturalDims && naturalDims.w >= 800
                ? 'HD'
                : naturalDims
                ? `${naturalDims.w}×${naturalDims.h}`
                : 'HQ'}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 text-white text-[10px] font-bold backdrop-blur-md border border-white/25 shadow-sm">
              <Images className="w-3 h-3" />
              Gallery
            </span>
          </div>
        </>
      ) : (
        <div
          className={`w-full h-full rounded-xl border border-dashed flex flex-col items-center justify-center gap-2 px-4 text-center transition ${
            isPrivateTokenActive
              ? 'border-amber-500/30 bg-amber-950/15 text-amber-100/85'
              : isLightMode
              ? 'border-slate-300 bg-slate-100/90 text-slate-800'
              : 'border-slate-700/80 bg-slate-900/65 text-slate-200'
          }`}
        >
          <span
            className={`text-[10px] font-extrabold uppercase tracking-widest opacity-65 ${
              isPrivateTokenActive
                ? 'text-amber-300'
                : isLightMode
                ? 'text-slate-600'
                : 'text-slate-400'
            }`}
          >
            {isLoading ? 'Loading HQ preview…' : `${studio}`}
          </span>
          <span
            style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            className="text-sm sm:text-base font-extrabold leading-snug line-clamp-4 break-words"
          >
            {title}
          </span>
        </div>
      )}
    </a>
  );
}

function sanitizeSyncKey(raw) {
  return String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '');
}

function getProfileStorageKey(profileId, baseKey) {
  const safeProfile = sanitizeSyncKey(profileId) || PUBLIC_PROFILE_ID;
  return `${baseKey}__${safeProfile}`;
}

function createEmptyProfileState(darkMode = false) {
  return {
    v: 2,
    backend: 'd1',
    updatedAt: new Date().toISOString(),
    darkMode,
    favorites: [],
    watchLater: [...DEFAULT_SEED_WATCH_LATER],
    sceneRatings: {},
    sceneReviews: {},
    sceneRequests: [],
    followedPerformers: [],
    performerMeta: {},
    submittedPerformerDescriptions: [],
    deletedTombstones: { favorites: {}, watchLater: {}, followedPerformers: {}, ratings: {} },
    customChannelNames: {},
    pinnedChannelIds: [],
    savedMultiPresets: []
  };
}

function normalizeSnapshot(raw, fallbackDarkMode = false) {
  const base = createEmptyProfileState(fallbackDarkMode);
  if (!raw || typeof raw !== 'object') return base;
  return {
    ...base,
    ...raw,
    v: 2,
    backend: 'd1',
    favorites: Array.isArray(raw.favorites) ? raw.favorites : [],
    watchLater: Array.isArray(raw.watchLater) ? raw.watchLater : [],
    sceneRatings: raw.sceneRatings && typeof raw.sceneRatings === 'object' ? raw.sceneRatings : {},
    sceneReviews: raw.sceneReviews && typeof raw.sceneReviews === 'object' ? raw.sceneReviews : {},
    sceneRequests: Array.isArray(raw.sceneRequests) ? raw.sceneRequests : [],
    followedPerformers: Array.isArray(raw.followedPerformers) ? raw.followedPerformers : [],
    performerMeta: raw.performerMeta && typeof raw.performerMeta === 'object' ? raw.performerMeta : {},
    submittedPerformerDescriptions: Array.isArray(raw.submittedPerformerDescriptions)
      ? raw.submittedPerformerDescriptions
      : [],
    deletedTombstones: {
      favorites: raw.deletedTombstones?.favorites || {},
      watchLater: raw.deletedTombstones?.watchLater || {},
      followedPerformers: raw.deletedTombstones?.followedPerformers || {},
      ratings: raw.deletedTombstones?.ratings || {}
    },
    customChannelNames:
      raw.customChannelNames && typeof raw.customChannelNames === 'object' ? raw.customChannelNames : {},
    pinnedChannelIds: Array.isArray(raw.pinnedChannelIds) ? raw.pinnedChannelIds : [],
    savedMultiPresets: Array.isArray(raw.savedMultiPresets) ? raw.savedMultiPresets : []
  };
}

function loadD1MirrorState(profileId, fallbackDarkMode = false) {
  const key = getProfileStorageKey(profileId, 'vxn_d1_mirror');
  const saved = safeGetJsonStorage(key, null);
  return normalizeSnapshot(saved, fallbackDarkMode);
}

function saveD1MirrorState(profileId, payload) {
  const key = getProfileStorageKey(profileId, 'vxn_d1_mirror');
  safeSetStorage(key, JSON.stringify(payload));
}

function openVaultIdb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE_NAME)) {
        db.createObjectStore(IDB_STORE_NAME, { keyPath: 'profileId' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
  });
}

async function saveSnapshotToIdb(profileId, payload) {
  try {
    const db = await openVaultIdb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE_NAME, 'readwrite');
      const store = tx.objectStore(IDB_STORE_NAME);
      store.put({ profileId, payload, savedAt: Date.now() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Non-fatal fallback.
  }
}

async function loadSnapshotFromIdb(profileId) {
  try {
    const db = await openVaultIdb();
    const record = await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE_NAME, 'readonly');
      const store = tx.objectStore(IDB_STORE_NAME);
      const req = store.get(profileId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return record?.payload || null;
  } catch {
    return null;
  }
}

function safeGetUrlSyncParam() {
  try {
    if (typeof window === 'undefined' || !window.location || !window.location.search) return '';
    const params = new URLSearchParams(window.location.search);
    return sanitizeSyncKey(params.get('sync') || params.get('profile') || '');
  } catch {
    return '';
  }
}

function cleanTrailingHyphens(rawTitle) {
  return String(rawTitle || '')
    .replace(/[\s\u00A0]*[-–—]+[\s\u00A0]*$/g, '')
    .trim();
}

function isD1Configured() {
  const cleanUrl = String(D1_API_BASE_URL || '').trim();
  return cleanUrl.startsWith('https://') && !cleanUrl.includes('REPLACE_WITH_');
}

function buildD1Headers() {
  return { 'Content-Type': 'application/json', Accept: 'application/json' };
}

function extractStateFromD1Response(data) {
  if (!data || typeof data !== 'object') return null;
  if (data.state && typeof data.state === 'object') return data.state;
  if (data.data?.state && typeof data.data.state === 'object') return data.data.state;
  if (Array.isArray(data.rows) && data.rows[0]?.state && typeof data.rows[0].state === 'object') {
    return data.rows[0].state;
  }
  if (Array.isArray(data) && data[0]?.state && typeof data[0].state === 'object') {
    return data[0].state;
  }
  if (Array.isArray(data.favorites) || Array.isArray(data.watchLater) || data.sceneRatings) {
    return data;
  }
  return null;
}

function parsePowerSearchQuery(rawQuery) {
  const tokens = String(rawQuery || '').trim().split(/\s+/).filter(Boolean);
  const parsed = {
    includeStudios: [],
    excludeStudios: [],
    includePerformers: [],
    excludePerformers: [],
    ratingFilter: null,
    unratedOnly: false,
    ratedOnly: false,
    soloOnly: false,
    collabOnly: false,
    freeTerms: []
  };

  for (const token of tokens) {
    const lower = token.toLowerCase();
    if (lower.startsWith('-studio:')) {
      const val = lower.slice(8).trim();
      if (val) parsed.excludeStudios.push(val);
    } else if (lower.startsWith('studio:')) {
      const val = lower.slice(7).trim();
      if (val) parsed.includeStudios.push(val);
    } else if (lower.startsWith('-performer:') || lower.startsWith('-cast:')) {
      const val = lower.replace(/^-(performer|cast):/, '').replace(/_/g, ' ').trim();
      if (val) parsed.excludePerformers.push(val);
    } else if (lower.startsWith('performer:') || lower.startsWith('cast:')) {
      const val = lower.replace(/^(performer|cast):/, '').replace(/_/g, ' ').trim();
      if (val) parsed.includePerformers.push(val);
    } else if (lower === 'unrated:true' || lower === 'unrated:1') {
      parsed.unratedOnly = true;
    } else if (lower === 'unrated:false' || lower === 'rated:true') {
      parsed.ratedOnly = true;
    } else if (lower === 'solo:true' || lower === 'solo:1') {
      parsed.soloOnly = true;
    } else if (lower === 'solo:false') {
      parsed.collabOnly = true;
    } else if (lower.startsWith('rating:')) {
      const expr = lower.slice(7).trim();
      const match = expr.match(/^(>=|<=|>|<|=)?(\d+(?:\.\d+)?)$/);
      if (match) parsed.ratingFilter = { op: match[1] || '=', val: parseFloat(match[2]) };
      else parsed.freeTerms.push(lower);
    } else {
      parsed.freeTerms.push(lower);
    }
  }
  return parsed;
}

function matchesPowerSearch(item, parsedQuery, ratingScore) {
  if (parsedQuery.includeStudios.length > 0 && !parsedQuery.includeStudios.includes(item.studio)) return false;
  if (parsedQuery.excludeStudios.includes(item.studio)) return false;

  const lowerPerfs = item.performers.map((p) => p.toLowerCase());
  for (const incPerf of parsedQuery.includePerformers) {
    if (!lowerPerfs.some((p) => p.includes(incPerf))) return false;
  }
  for (const excPerf of parsedQuery.excludePerformers) {
    if (lowerPerfs.some((p) => p.includes(excPerf))) return false;
  }

  if (parsedQuery.unratedOnly && ratingScore > 0) return false;
  if (parsedQuery.ratedOnly && ratingScore <= 0) return false;
  if (parsedQuery.soloOnly && item.performers.length !== 1) return false;
  if (parsedQuery.collabOnly && item.performers.length <= 1) return false;

  if (parsedQuery.ratingFilter) {
    if (ratingScore <= 0) return false;
    const { op, val } = parsedQuery.ratingFilter;
    if (op === '>' && !(ratingScore > val)) return false;
    if (op === '>=' && !(ratingScore >= val)) return false;
    if (op === '<' && !(ratingScore < val)) return false;
    if (op === '<=' && !(ratingScore <= val)) return false;
    if (op === '=' && !(ratingScore === val)) return false;
  }

  if (parsedQuery.freeTerms.length > 0) {
    const fullText = `${item.filename} ${item.link} ${item.galleryLink || ''} ${item.performers.join(' ')} ${item.dateStr}`.toLowerCase();
    if (!parsedQuery.freeTerms.every((t) => fullText.includes(t))) return false;
  }
  return true;
}

const FALLBACK_EMBEDS = `
<iframe src="https://thedaddy.li/cast/stream-503.php" width="100%" height="100%" style="border:0;" allowfullscreen></iframe>
<iframe src="https://thedaddy.li/cast/stream-506.php" width="100%" height="100%" style="border:0;" allowfullscreen></iframe>
<iframe src="https://thedaddy.li/cast/stream-507.php" width="100%" height="100%" style="border:0;" allowfullscreen></iframe>
<iframe src="https://thedaddy.li/cast/stream-508.php" width="100%" height="100%" style="border:0;" allowfullscreen></iframe>
<iframe src="https://thedaddy.li/cast/stream-509.php" width="100%" height="100%" style="border:0;" allowfullscreen></iframe>
<iframe src="https://thedaddy.li/cast/stream-520.php" width="100%" height="100%" style="border:0;" allowfullscreen></iframe>
<iframe src="https://thedaddy.li/cast/stream-518.php" width="100%" height="100%" style="border:0;" allowfullscreen></iframe>
<iframe src="https://thedaddy.li/cast/stream-501.php" width="100%" height="100%" style="border:0;" allowfullscreen></iframe>
<iframe src="https://thedaddy.li/cast/stream-505.php" width="100%" height="100%" style="border:0;" allowfullscreen></iframe>
`;

const STUDIO_ACCENTS = {
  home: { heroText: 'Catalog & Discovery', badgeClass: 'bg-rose-50 text-rose-700 border-rose-200', accentText: 'text-rose-600', selection: 'selection:bg-rose-600 selection:text-white' },
  live: { heroText: 'Live Broadcast & Multi-Grid', badgeClass: 'bg-red-50 text-red-700 border-red-200', accentText: 'text-red-600', selection: 'selection:bg-red-600 selection:text-white' },
  lucky: { heroText: 'Random Reel Shuffle', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200', accentText: 'text-amber-600', selection: 'selection:bg-amber-500 selection:text-slate-950' },
  vixen: { heroText: 'Vixen Studio Archive', badgeClass: 'bg-pink-50 text-pink-700 border-pink-200', accentText: 'text-pink-600', selection: 'selection:bg-pink-600 selection:text-white' },
  tushy: { heroText: 'Tushy Studio Archive', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200', accentText: 'text-amber-600', selection: 'selection:bg-amber-600 selection:text-white' },
  tushyraw: { heroText: 'TushyRaw Studio Archive', badgeClass: 'bg-orange-50 text-orange-700 border-orange-200', accentText: 'text-orange-600', selection: 'selection:bg-orange-600 selection:text-white' },
  blacked: { heroText: 'Blacked Studio Archive', badgeClass: 'bg-purple-50 text-purple-700 border-purple-200', accentText: 'text-purple-600', selection: 'selection:bg-purple-600 selection:text-white' },
  blackedraw: { heroText: 'BlackedRaw Studio Archive', badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200', accentText: 'text-indigo-600', selection: 'selection:bg-indigo-600 selection:text-white' },
  performers: { heroText: 'Performers Directory & Granular Controls', badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/30', accentText: 'text-rose-500', selection: 'selection:bg-rose-600' },
  watchlist: { heroText: 'Watched Scenes', badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/30', accentText: 'text-rose-500', selection: 'selection:bg-rose-600' },
  watchlater: { heroText: 'Watch Later Queue', badgeClass: 'bg-sky-50 text-sky-700 border-sky-200', accentText: 'text-sky-600', selection: 'selection:bg-sky-600 selection:text-white' }
};

const PAGE_BATCH_SIZE = 36;

function parseEmbedText(rawText) {
  const channels = [];
  const lines = String(rawText || '').split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
  lines.forEach((line, idx) => {
    let srcUrl = '';
    const match = line.match(/src=["']([^"']+)["']/i);
    if (match && match[1]) srcUrl = match[1];
    else if (line.startsWith('http://') || line.startsWith('https://')) srcUrl = line;

    if (srcUrl) {
      let channelNum = `Live Channel ${idx + 1}`;
      const streamMatch = srcUrl.match(/stream-(\d+)/i);
      if (streamMatch) channelNum = `Stream #${streamMatch[1]}`;
      channels.push({ id: idx, defaultName: channelNum, url: srcUrl, rawTag: line });
    }
  });
  return channels;
}

function buildGalleryUrl(item) {
  if (!item) return '#';
  const rawLink = String(item.link || '').trim();
  if (rawLink) {
    if (rawLink.includes('/gallery')) return rawLink;
    if (/\/video[s]?\/?/i.test(rawLink)) return rawLink.replace(/\/video[s]?\/?/i, '/gallery/');
    return `${rawLink.replace(/\/+$/, '')}/gallery`;
  }
  return 'https://www.vixen.com/gallery';
}

function parseCatalogText(rawText) {
  const lines = String(rawText || '').split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
  const parsedItems = [];
  const perfMap = {};

  for (const line of lines) {
    const urlMatches = line.match(/https?:\/\/[^\s]+/g);
    let link = '';
    let galleryLink = '';
    let textPart = line;

    if (urlMatches && urlMatches.length > 0) {
      link = urlMatches[0];
      if (urlMatches.length > 1) galleryLink = urlMatches[1];
      for (const u of urlMatches) textPart = textPart.replace(u, '');
    }

    textPart = cleanTrailingHyphens(textPart);
    if (textPart.length > 0) {
      const filename = textPart;
      const lowerName = filename.toLowerCase();

      let studio = 'other';
      if (lowerName.includes('vixen')) studio = 'vixen';
      else if (lowerName.includes('tushyraw') || lowerName.includes('tushy raw')) studio = 'tushyraw';
      else if (lowerName.includes('tushy')) studio = 'tushy';
      else if (lowerName.includes('blackedraw') || lowerName.includes('blacked raw')) studio = 'blackedraw';
      else if (lowerName.includes('blacked')) studio = 'blacked';

      const dateMatch = filename.match(/\b(20\d{2}[./]\d{2}[./]\d{2}|\d{2}[./]\d{2}[./]20\d{2})\b/);
      const dateStr = dateMatch ? dateMatch[0].replace(/\./g, '-') : '2000-01-01';

      let performers = [];
      let sceneTitle = filename;
      const cleanMiddle = filename.replace(
        /^(Vixen|TushyRaw|Tushy|BlackedRaw|Blacked)\s+(\d{4}[./]\d{2}[./]\d{2}|\d{2}[./]\d{2}[./]20\d{4})\s*/i,
        ''
      );
      if (cleanMiddle.includes(' - ')) {
        const segments = cleanMiddle.split(' - ');
        if (segments[0]) performers = segments[0].split(',').map((p) => p.trim()).filter(Boolean);
        if (segments.length > 1) sceneTitle = segments.slice(1).join(' - ').trim();
      } else if (cleanMiddle.includes(' — ')) {
        const segments = cleanMiddle.split(' — ');
        if (segments[0]) performers = segments[0].split(',').map((p) => p.trim()).filter(Boolean);
        if (segments.length > 1) sceneTitle = segments.slice(1).join(' — ').trim();
      } else if (cleanMiddle.includes(' ')) {
        const firstSpace = cleanMiddle.indexOf(' ');
        if (firstSpace !== -1) {
          performers = cleanMiddle.substring(0, firstSpace).split(',').map((p) => p.trim()).filter(Boolean);
          sceneTitle = cleanMiddle.substring(firstSpace + 1).trim();
        }
      }

      sceneTitle = cleanTrailingHyphens(sceneTitle) || cleanTrailingHyphens(filename);

      const itemObj = {
        uid: `${parsedItems.length}-${link || galleryLink || filename}`,
        id: link || galleryLink || filename,
        filename,
        sceneTitle,
        link,
        galleryLink: galleryLink || buildGalleryUrl({ link, studio }),
        studio,
        dateStr,
        performers
      };

      parsedItems.push(itemObj);
      performers.forEach((perf) => {
        if (!perfMap[perf]) perfMap[perf] = [];
        perfMap[perf].push(itemObj);
      });
    }
  }

  return { items: parsedItems, performersMap: perfMap };
}

function sortItemsList(list, sortOrder, orderedLinks = null) {
  return [...list].sort((a, b) => {
    if (sortOrder === 'recent_added' && Array.isArray(orderedLinks)) {
      const idxA = orderedLinks.indexOf(a.link);
      const idxB = orderedLinks.indexOf(b.link);
      return (idxA === -1 ? Number.MAX_SAFE_INTEGER : idxA) - (idxB === -1 ? Number.MAX_SAFE_INTEGER : idxB);
    }
    if (sortOrder === 'oldest_added' && Array.isArray(orderedLinks)) {
      const idxA = orderedLinks.indexOf(a.link);
      const idxB = orderedLinks.indexOf(b.link);
      return (idxB === -1 ? -1 : idxB) - (idxA === -1 ? -1 : idxA);
    }
    if (sortOrder === 'date_desc') return new Date(b.dateStr) - new Date(a.dateStr);
    if (sortOrder === 'date_asc') return new Date(a.dateStr) - new Date(b.dateStr);
    if (sortOrder === 'title_asc') return a.sceneTitle.localeCompare(b.sceneTitle);
    if (sortOrder === 'title_desc') return b.sceneTitle.localeCompare(a.sceneTitle);
    return 0;
  });
}

function getRandomSubarray(arr, size) {
  if (!Array.isArray(arr) || arr.length === 0) return [];
  const targetSize = Math.min(size, arr.length);
  const shuffled = arr.slice(0);
  let i = arr.length;
  const min = Math.max(0, i - targetSize);
  while (i-- > min) {
    const index = Math.floor((i + 1) * Math.random());
    const temp = shuffled[index];
    shuffled[index] = shuffled[i];
    shuffled[i] = temp;
  }
  return shuffled.slice(min);
}

function CinemaApp() {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = safeGetStorage('vxn_dark_mode', null);
    return saved === null ? false : saved === 'true';
  });

  const [bottomNavMode, setBottomNavMode] = useState(() => {
    const saved = safeGetStorage('vxn_bottom_nav', null);
    return saved === null ? true : saved === 'true';
  });

  const [watchedViewMode, setWatchedViewMode] = useState(() => {
    const saved = safeGetStorage('vxn_watched_view', 'cards');
    return saved === 'compact' ? 'compact' : 'cards';
  });

  const [activeProfileId, setActiveProfileId] = useState(() => {
    const urlKey = safeGetUrlSyncParam();
    if (urlKey === PRIVATE_PROFILE_ID) return PRIVATE_PROFILE_ID;
    if (urlKey === PUBLIC_PROFILE_ID) return PUBLIC_PROFILE_ID;
    const storedMode = safeGetStorage('vxn_d1_mode', 'public');
    return storedMode === 'private' ? PRIVATE_PROFILE_ID : PUBLIC_PROFILE_ID;
  });

  const initialProfileState = useMemo(
    () => loadD1MirrorState(activeProfileId, darkMode),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [isPublicListsUnlocked, setIsPublicListsUnlocked] = useState(false);
  const [footerDotOpen, setFooterDotOpen] = useState(false);
  const [footerPasscodeInput, setFooterPasscodeInput] = useState('');
  const [copiedFlag, setCopiedFlag] = useState('');

  const [sceneRatings, setSceneRatings] = useState(initialProfileState.sceneRatings);
  const [sceneReviews, setSceneReviews] = useState(initialProfileState.sceneReviews);
  const [reviewDrafts, setReviewDrafts] = useState({});
  const [sceneRequests, setSceneRequests] = useState(initialProfileState.sceneRequests);
  const [sceneRequestDraft, setSceneRequestDraft] = useState('');
  const [sceneRequestStudioDraft, setSceneRequestStudioDraft] = useState('vixen');
  const [sceneRequestListFilter, setSceneRequestListFilter] = useState('all');
  const [sceneRequestKindFilter, setSceneRequestKindFilter] = useState('all');
  const [brokenLinkDraft, setBrokenLinkDraft] = useState('');
  const [brokenLinkTypeDraft, setBrokenLinkTypeDraft] = useState('broken_watch');
  const [brokenLinkStudioDraft, setBrokenLinkStudioDraft] = useState('vixen');
  const [followedPerformers, setFollowedPerformers] = useState(initialProfileState.followedPerformers);
  const [performerMeta, setPerformerMeta] = useState(initialProfileState.performerMeta);
  const [submittedPerformerDescriptions, setSubmittedPerformerDescriptions] = useState(
    initialProfileState.submittedPerformerDescriptions
  );
  const [deletedTombstones, setDeletedTombstones] = useState(initialProfileState.deletedTombstones);

  const [recapViewOpen, setRecapViewOpen] = useState(false);
  const [recapSelectedAttributes] = useState([
    'favourites',
    'GOAT',
    'Generational',
    'Personal Favourite',
    'Underrated'
  ]);
  const [smartFilterChip, setSmartFilterChip] = useState('all');
  const [listStudioFilter, setListStudioFilter] = useState('all');

  const [watchedSearchQuery, setWatchedSearchQuery] = useState('');
  const [watchedHeartedOnly, setWatchedHeartedOnly] = useState(false);
  const [selectedPlaylistIds, setSelectedPlaylistIds] = useState([]);
  const [playlistPreviewText, setPlaylistPreviewText] = useState('');

  const [itemsData, setItemsData] = useState([]);
  const [performersMap, setPerformersMap] = useState({});
  const [liveChannels, setLiveChannels] = useState([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  const [currentTab, setCurrentTab] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [studiosDropdownOpen, setStudiosDropdownOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');
  const [selectedPerformerFilter, setSelectedPerformerFilter] = useState(null);
  const [selectedPerformerStudioFilter, setSelectedPerformerStudioFilter] = useState('all');
  const [selectedCoStarFilter, setSelectedCoStarFilter] = useState(null);

  const [favorites, setFavorites] = useState(initialProfileState.favorites);
  const [watchlistSort, setWatchlistSort] = useState('recent_added');

  const [watchLater, setWatchLater] = useState(initialProfileState.watchLater);
  const [watchLaterSort, setWatchLaterSort] = useState('recent_added');

  const [studioDicePicks, setStudioDicePicks] = useState({});

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [quickSearchQuery, setQuickSearchQuery] = useState('');
  const [quickSearchExpanded, setQuickSearchExpanded] = useState(false);
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [advStudio, setAdvStudio] = useState('all');
  const [advPerformer, setAdvPerformer] = useState('all');
  const [advYear, setAdvYear] = useState('all');
  const [advMonth, setAdvMonth] = useState('all');
  const [advSort, setAdvSort] = useState('date_desc');

  const [homeVisibleCount, setHomeVisibleCount] = useState(PAGE_BATCH_SIZE);
  const [studioVisibleCount, setStudioVisibleCount] = useState(PAGE_BATCH_SIZE);

  const [studioSearchQuery, setStudioSearchQuery] = useState('');
  const [studioYearFilter, setStudioYearFilter] = useState('all');
  const [studioMonthFilter, setStudioMonthFilter] = useState('all');
  const [studioSort, setStudioSort] = useState('date_desc');
  const [perfSearchQuery, setPerfSearchQuery] = useState('');
  const [perfSort, setPerfSort] = useState('followed');
  const [perfTierFilter] = useState('all');
  const [liveSearchQuery, setLiveSearchQuery] = useState('');

  const [currentLiveChannelIndex, setCurrentLiveChannelIndex] = useState(0);
  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [isMultiStreamMode, setIsMultiStreamMode] = useState(false);
  const [activeMultiLayout, setActiveMultiLayout] = useState('2');
  const [multiStreamSlots, setMultiStreamSlots] = useState({});
  const [slotReloadTokens, setSlotReloadTokens] = useState({});
  const [soloSlotIndex, setSoloSlotIndex] = useState(null);

  const [customChannelNames, setCustomChannelNames] = useState(initialProfileState.customChannelNames);
  const [pinnedChannelIds, setPinnedChannelIds] = useState(initialProfileState.pinnedChannelIds);
  const [savedMultiPresets, setSavedMultiPresets] = useState(initialProfileState.savedMultiPresets);
  const [editingChannelId, setEditingChannelId] = useState(null);
  const [editingChannelDraft, setEditingChannelDraft] = useState('');

  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [luckySeed, setLuckySeed] = useState(0);
  const [toastMessage, setToastMessage] = useState(null);
  const [showScrollTopBtn, setShowScrollTopBtn] = useState(false);
  const [showStickyHomeSearch, setShowStickyHomeSearch] = useState(false);

  const searchInputRef = useRef(null);
  const homeHeroSearchAnchorRef = useRef(null);
  const topBarSearchContainerRef = useRef(null);
  const topBarSearchInputRef = useRef(null);
  const studiosDropdownRef = useRef(null);
  const commandInputRef = useRef(null);
  const importFileInputRef = useRef(null);
  const hydratedProfileRef = useRef('');
  const lastPushedSnapshotRef = useRef('');
  const initialMountHandledRef = useRef(false);
  const dirtySinceLastPushRef = useRef(false);
  const lastLocalEditAtRef = useRef(0);
  const remoteUpdatedAtRef = useRef(0);
  const isPrivateBrowsingRef = useRef(false);

  const isPrivateMode = activeProfileId === PRIVATE_PROFILE_ID;
  const isPublicTokenMode = !isPrivateMode;
  const isPublicRemovalLocked = isPublicTokenMode && !isPublicListsUnlocked;
  const canAccessBookmarkLists = isPrivateMode || isPublicListsUnlocked;
  const isPrivateTokenActive = activeProfileId === PRIVATE_PROFILE_ID;

  useEffect(() => {
    try {
      const testKey = '__vxn_ls_test__';
      window.localStorage.setItem(testKey, '1');
      window.localStorage.removeItem(testKey);
      isPrivateBrowsingRef.current = false;
    } catch {
      isPrivateBrowsingRef.current = true;
    }
  }, []);

  useEffect(() => {
    safeSetStorage('vxn_bottom_nav', String(bottomNavMode));
  }, [bottomNavMode]);

  useEffect(() => {
    safeSetStorage('vxn_watched_view', watchedViewMode);
  }, [watchedViewMode]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (!document.getElementById('vxn-display-fonts')) {
      const link = document.createElement('link');
      link.id = 'vxn-display-fonts';
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700;9..144,800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';
      document.head.appendChild(link);
    }
  }, []);

  const showToast = useCallback((msg) => setToastMessage(msg), []);

  const markLocalEdit = useCallback(() => {
    dirtySinceLastPushRef.current = true;
    lastLocalEditAtRef.current = Date.now();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setShowScrollTopBtn(y > 520);
      if (currentTab === 'home') {
        const anchorBottom = homeHeroSearchAnchorRef.current
          ? homeHeroSearchAnchorRef.current.getBoundingClientRect().bottom
          : 260;
        setShowStickyHomeSearch(anchorBottom < 56 || y > 320);
      } else {
        setShowStickyHomeSearch(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentTab]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (topBarSearchContainerRef.current && !topBarSearchContainerRef.current.contains(e.target)) {
        setQuickSearchOpen(false);
        if (!quickSearchQuery.trim() && !searchInput.trim()) setQuickSearchExpanded(false);
      }
      if (studiosDropdownRef.current && !studiosDropdownRef.current.contains(e.target)) {
        setStudiosDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [quickSearchQuery, searchInput]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    if (commandPaletteOpen) {
      setTimeout(() => commandInputRef.current?.focus(), 20);
    } else {
      setCommandQuery('');
    }
  }, [commandPaletteOpen]);

  const buildCurrentSyncPayload = useCallback(
    () => ({
      v: 2,
      backend: 'd1',
      updatedAt: new Date().toISOString(),
      darkMode,
      favorites,
      watchLater,
      sceneRatings,
      sceneReviews,
      sceneRequests,
      followedPerformers,
      performerMeta,
      submittedPerformerDescriptions,
      deletedTombstones,
      customChannelNames,
      pinnedChannelIds,
      savedMultiPresets
    }),
    [
      darkMode,
      favorites,
      watchLater,
      sceneRatings,
      sceneReviews,
      sceneRequests,
      followedPerformers,
      performerMeta,
      submittedPerformerDescriptions,
      deletedTombstones,
      customChannelNames,
      pinnedChannelIds,
      savedMultiPresets
    ]
  );

  useEffect(() => {
    safeSetStorage('vxn_dark_mode', String(darkMode));
    safeSetStorage('vxn_d1_mode', isPrivateMode ? 'private' : 'public');
    if (!activeProfileId || hydratedProfileRef.current !== activeProfileId) return;

    const snapshot = buildCurrentSyncPayload();
    saveD1MirrorState(activeProfileId, snapshot);
    if (!isPrivateBrowsingRef.current) saveSnapshotToIdb(activeProfileId, snapshot);
  }, [activeProfileId, isPrivateMode, darkMode, buildCurrentSyncPayload]);

  const mergeSnapshotsNonDestructively = useCallback((remote, local) => {
    const r = normalizeSnapshot(remote);
    const l = normalizeSnapshot(local);
    const mergeTombMap = (key) => ({ ...(r.deletedTombstones[key] || {}), ...(l.deletedTombstones[key] || {}) });
    const tombstones = {
      favorites: mergeTombMap('favorites'),
      watchLater: mergeTombMap('watchLater'),
      followedPerformers: mergeTombMap('followedPerformers'),
      ratings: mergeTombMap('ratings')
    };
    const unionWithTombstones = (arrA, arrB, tombMap) => {
      const a = Array.isArray(arrA) ? arrA : [];
      const b = Array.isArray(arrB) ? arrB : [];
      return Array.from(new Set([...b, ...a])).filter((id) => !tombMap[id]);
    };
    const mergedRatings = { ...r.sceneRatings, ...l.sceneRatings };
    Object.keys(tombstones.ratings).forEach((k) => {
      if (!l.sceneRatings[k] && !r.sceneRatings[k]) delete mergedRatings[k];
    });
    const mergedReviews = { ...r.sceneReviews };
    Object.entries(l.sceneReviews).forEach(([k, val]) => {
      const remoteList = Array.isArray(mergedReviews[k]) ? mergedReviews[k] : [];
      const localList = Array.isArray(val) ? val : val ? [String(val)] : [];
      const combined = Array.from(new Set([...remoteList, ...localList].map((s) => String(s).trim()).filter(Boolean)));
      if (combined.length > 0) mergedReviews[k] = combined;
    });
    const mergedPerformerMeta = { ...r.performerMeta };
    Object.entries(l.performerMeta).forEach(([perf, meta]) => {
      const prev = mergedPerformerMeta[perf] || { rank: '', description: '' };
      mergedPerformerMeta[perf] = {
        rank: meta?.rank || prev.rank || '',
        description: meta?.description && meta.description.trim().length > 0 ? meta.description : prev.description || ''
      };
    });
    const reqMap = new Map();
    [...r.sceneRequests, ...l.sceneRequests].forEach((req) => {
      if (req?.id) reqMap.set(req.id, { ...reqMap.get(req.id), ...req });
    });
    const subMap = new Map();
    [...r.submittedPerformerDescriptions, ...l.submittedPerformerDescriptions].forEach((s) => {
      if (s?.id) subMap.set(s.id, s);
    });
    return {
      v: 2,
      backend: 'd1',
      updatedAt: new Date().toISOString(),
      darkMode: typeof l.darkMode === 'boolean' ? l.darkMode : Boolean(r.darkMode),
      favorites: unionWithTombstones(r.favorites, l.favorites, tombstones.favorites),
      watchLater: unionWithTombstones(r.watchLater, l.watchLater, tombstones.watchLater),
      followedPerformers: unionWithTombstones(r.followedPerformers, l.followedPerformers, tombstones.followedPerformers),
      sceneRatings: mergedRatings,
      sceneReviews: mergedReviews,
      sceneRequests: Array.from(reqMap.values()),
      performerMeta: mergedPerformerMeta,
      submittedPerformerDescriptions: Array.from(subMap.values()),
      deletedTombstones: tombstones,
      customChannelNames: { ...r.customChannelNames, ...l.customChannelNames },
      pinnedChannelIds: Array.from(new Set([...r.pinnedChannelIds, ...l.pinnedChannelIds])),
      savedMultiPresets: l.savedMultiPresets.length > 0 ? l.savedMultiPresets : r.savedMultiPresets
    };
  }, []);

  const applyParsedSyncState = useCallback((raw) => {
    const parsed = normalizeSnapshot(raw);
    setFavorites(parsed.favorites);
    setWatchLater(parsed.watchLater);
    setSceneRatings(parsed.sceneRatings);
    const normalizedReviews = {};
    Object.entries(parsed.sceneReviews).forEach(([k, v]) => {
      if (Array.isArray(v)) normalizedReviews[k] = v.map((s) => String(s).trim()).filter(Boolean);
      else if (typeof v === 'string' && v.trim()) normalizedReviews[k] = [v.trim()];
    });
    setSceneReviews(normalizedReviews);
    setSceneRequests(parsed.sceneRequests.map((r) => ({ ...r, status: r.status || 'new' })));
    setFollowedPerformers(parsed.followedPerformers);
    setPerformerMeta(parsed.performerMeta);
    setSubmittedPerformerDescriptions(parsed.submittedPerformerDescriptions);
    setDeletedTombstones(parsed.deletedTombstones);
    if (typeof raw?.darkMode === 'boolean') setDarkMode(raw.darkMode);
    setCustomChannelNames(parsed.customChannelNames);
    setPinnedChannelIds(parsed.pinnedChannelIds);
    setSavedMultiPresets(parsed.savedMultiPresets);
    lastPushedSnapshotRef.current = JSON.stringify({
      darkMode: Boolean(parsed.darkMode),
      favorites: parsed.favorites,
      watchLater: parsed.watchLater,
      sceneRatings: parsed.sceneRatings,
      sceneReviews: normalizedReviews,
      sceneRequests: parsed.sceneRequests,
      followedPerformers: parsed.followedPerformers,
      performerMeta: parsed.performerMeta,
      submittedPerformerDescriptions: parsed.submittedPerformerDescriptions,
      customChannelNames: parsed.customChannelNames,
      pinnedChannelIds: parsed.pinnedChannelIds,
      savedMultiPresets: parsed.savedMultiPresets
    });
    return true;
  }, []);

  const pushStateToD1 = useCallback(
    async (overridePayload, isManual = false, explicitProfileId) => {
      const targetProfileId = sanitizeSyncKey(explicitProfileId || activeProfileId) || PUBLIC_PROFILE_ID;
      if (!isManual && hydratedProfileRef.current !== targetProfileId) return false;
      const payload = overridePayload || buildCurrentSyncPayload();
      const comparable = JSON.stringify({
        darkMode: payload.darkMode,
        favorites: payload.favorites,
        watchLater: payload.watchLater,
        sceneRatings: payload.sceneRatings,
        sceneReviews: payload.sceneReviews,
        sceneRequests: payload.sceneRequests,
        followedPerformers: payload.followedPerformers,
        performerMeta: payload.performerMeta,
        customChannelNames: payload.customChannelNames,
        pinnedChannelIds: payload.pinnedChannelIds,
        savedMultiPresets: payload.savedMultiPresets
      });
      if (!isManual && comparable === lastPushedSnapshotRef.current) return true;
      if (!isD1Configured()) return false;

      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutId = controller ? setTimeout(() => controller.abort(), CLOUD_FETCH_TIMEOUT_MS) : null;
      try {
        const endpoint = `${D1_API_BASE_URL.replace(/\/+$/, '')}/state/${encodeURIComponent(targetProfileId)}`;
        const res = await fetch(endpoint, {
          method: 'PUT',
          headers: buildD1Headers(),
          credentials: 'omit',
          body: JSON.stringify({ profile_id: targetProfileId, state: payload, updated_at: new Date().toISOString() }),
          signal: controller ? controller.signal : undefined
        });
        if (!res.ok) throw new Error(`D1 write failed (${res.status})`);
        lastPushedSnapshotRef.current = comparable;
        dirtySinceLastPushRef.current = false;
        return true;
      } catch {
        return false;
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
      }
    },
    [activeProfileId, buildCurrentSyncPayload]
  );

  const pullStateFromD1 = useCallback(
    async (explicitProfileId) => {
      const targetProfileId = sanitizeSyncKey(explicitProfileId || activeProfileId) || PUBLIC_PROFILE_ID;
      const idbSnapshot = isPrivateBrowsingRef.current ? null : await loadSnapshotFromIdb(targetProfileId);
      const localProfileSnapshot = idbSnapshot || loadD1MirrorState(targetProfileId, darkMode);

      if (!isD1Configured()) {
        applyParsedSyncState(localProfileSnapshot);
        hydratedProfileRef.current = targetProfileId;
        return false;
      }

      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutId = controller ? setTimeout(() => controller.abort(), CLOUD_FETCH_TIMEOUT_MS) : null;
      try {
        const endpoint = `${D1_API_BASE_URL.replace(/\/+$/, '')}/state/${encodeURIComponent(targetProfileId)}?t=${Date.now()}`;
        const res = await fetch(endpoint, {
          method: 'GET',
          headers: buildD1Headers(),
          cache: 'no-store',
          credentials: 'omit',
          signal: controller ? controller.signal : undefined
        });
        if (!res.ok) throw new Error(`D1 read failed (${res.status})`);
        const data = await res.json();
        const savedState = extractStateFromD1Response(data);

        if (savedState && typeof savedState === 'object') {
          const remoteTs = Date.parse(savedState.updatedAt || data?.updated_at || '') || 0;
          const hasPendingLocalEdit = dirtySinceLastPushRef.current || Date.now() - lastLocalEditAtRef.current < 2500;
          const currentSnapshot = hasPendingLocalEdit ? buildCurrentSyncPayload() : localProfileSnapshot;
          const merged = normalizeSnapshot({
            ...mergeSnapshotsNonDestructively(savedState, currentSnapshot),
            updatedAt: hasPendingLocalEdit || remoteTs === 0 ? new Date().toISOString() : savedState.updatedAt
          });
          remoteUpdatedAtRef.current = Math.max(remoteUpdatedAtRef.current, remoteTs);
          applyParsedSyncState(merged);
          saveD1MirrorState(targetProfileId, merged);
          if (!isPrivateBrowsingRef.current) await saveSnapshotToIdb(targetProfileId, merged);
          if (hasPendingLocalEdit) await pushStateToD1(merged, true, targetProfileId);
        } else if (hydratedProfileRef.current !== targetProfileId) {
          applyParsedSyncState(localProfileSnapshot);
        }
        return true;
      } catch {
        if (hydratedProfileRef.current !== targetProfileId) applyParsedSyncState(localProfileSnapshot);
        return false;
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
        hydratedProfileRef.current = targetProfileId;
      }
    },
    [activeProfileId, applyParsedSyncState, buildCurrentSyncPayload, darkMode, mergeSnapshotsNonDestructively, pushStateToD1]
  );

  const switchSyncProfile = useCallback(
    (targetProfileId) => {
      const nextProfileId = targetProfileId === PRIVATE_PROFILE_ID ? PRIVATE_PROFILE_ID : PUBLIC_PROFILE_ID;
      if (nextProfileId === activeProfileId) return;
      dirtySinceLastPushRef.current = false;
      hydratedProfileRef.current = '';
      setActiveProfileId(nextProfileId);
      safeSetStorage('vxn_d1_mode', nextProfileId === PRIVATE_PROFILE_ID ? 'private' : 'public');
      if (nextProfileId === PUBLIC_PROFILE_ID) setIsPublicListsUnlocked(false);
      setFooterDotOpen(false);
      setFooterPasscodeInput('');
      setSelectedPlaylistIds([]);
      setPlaylistPreviewText('');
      applyParsedSyncState(loadD1MirrorState(nextProfileId, darkMode));
      pullStateFromD1(nextProfileId);
      showToast(nextProfileId === PRIVATE_PROFILE_ID ? 'Switched to Private Vault' : 'Switched to Public Mode');
    },
    [activeProfileId, applyParsedSyncState, darkMode, pullStateFromD1, showToast]
  );

  const handleFooterPasscodeChange = useCallback(
    (rawVal) => {
      setFooterPasscodeInput(rawVal);
      if (rawVal.trim() === PUBLIC_UNLOCK_PASSCODE) {
        setIsPublicListsUnlocked(true);
        setFooterDotOpen(false);
        setFooterPasscodeInput('');
        if (activeProfileId !== PRIVATE_PROFILE_ID) switchSyncProfile(PRIVATE_PROFILE_ID);
        else showToast('Vault unlocked & synced');
      }
    },
    [activeProfileId, switchSyncProfile, showToast]
  );

  useEffect(() => {
    if (initialMountHandledRef.current) return;
    initialMountHandledRef.current = true;
    pullStateFromD1(activeProfileId);
  }, [activeProfileId, pullStateFromD1]);

  useEffect(() => {
    const onFocusOrVisible = () => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        pullStateFromD1(activeProfileId);
      }
    };
    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    const intervalId = setInterval(() => {
      if (document.visibilityState === 'visible') pullStateFromD1(activeProfileId);
    }, 15000);
    return () => {
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
      clearInterval(intervalId);
    };
  }, [activeProfileId, pullStateFromD1]);

  useEffect(() => {
    if (!activeProfileId || hydratedProfileRef.current !== activeProfileId) return;
    const timer = setTimeout(() => pushStateToD1(undefined, false, activeProfileId), 350);
    return () => clearTimeout(timer);
  }, [
    activeProfileId,
    darkMode,
    favorites,
    watchLater,
    sceneRatings,
    sceneReviews,
    sceneRequests,
    followedPerformers,
    performerMeta,
    submittedPerformerDescriptions,
    deletedTombstones,
    customChannelNames,
    pinnedChannelIds,
    savedMultiPresets,
    pushStateToD1
  ]);

  useEffect(() => {
    const flushOnExit = () => {
      if (!activeProfileId || !isD1Configured() || hydratedProfileRef.current !== activeProfileId) return;
      const payload = buildCurrentSyncPayload();
      const endpoint = `${D1_API_BASE_URL.replace(/\/+$/, '')}/state/${encodeURIComponent(activeProfileId)}`;
      try {
        fetch(endpoint, {
          method: 'PUT',
          headers: buildD1Headers(),
          credentials: 'omit',
          body: JSON.stringify({ profile_id: activeProfileId, state: payload, updated_at: new Date().toISOString() }),
          keepalive: true
        }).catch(() => {});
      } catch {
        // Ignore exit flush errors.
      }
    };
    window.addEventListener('pagehide', flushOnExit);
    window.addEventListener('beforeunload', flushOnExit);
    return () => {
      window.removeEventListener('pagehide', flushOnExit);
      window.removeEventListener('beforeunload', flushOnExit);
    };
  }, [activeProfileId, buildCurrentSyncPayload]);

  const copyTextWithFallback = useCallback(
    (text, labelKey, successMsg) => {
      if (!text) return;
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
          navigator.clipboard
            .writeText(text)
            .then(() => {
              setCopiedFlag(labelKey);
              setTimeout(() => setCopiedFlag(''), 2000);
              showToast(successMsg);
            })
            .catch(() => {});
        }
      } catch {
        // Fallback below.
      }
      try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        setCopiedFlag(labelKey);
        setTimeout(() => setCopiedFlag(''), 2000);
        showToast(successMsg);
      } catch {
        showToast('Copy failed — please select and copy manually');
      }
    },
    [showToast]
  );

  useEffect(() => {
    let cancelled = false;
    setIsLoadingData(false);
    (async () => {
      try {
        const res = await fetch(GITHUB_RAW_URL);
        if (res.ok) {
          const text = await res.text();
          if (!cancelled) {
            const parsed = parseCatalogText(text);
            setItemsData(parsed.items);
            setPerformersMap(parsed.performersMap);
          }
        }
      } catch {
        // Fallback to empty catalog on network failure.
      }
      try {
        const embedRes = await fetch(EMBED_TXT_URL);
        if (embedRes.ok) {
          const parsedChannels = parseEmbedText(await embedRes.text());
          if (!cancelled && parsedChannels.length > 0) {
            setLiveChannels(parsedChannels);
            return;
          }
        }
      } catch {
        // Fallback to embedded streams.
      }
      if (!cancelled) setLiveChannels(parseEmbedText(FALLBACK_EMBEDS));
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const switchTab = useCallback((tabId) => {
    setCurrentTab(tabId);
    setMobileMenuOpen(false);
    setStudiosDropdownOpen(false);
    setCommandPaletteOpen(false);
    setQuickSearchOpen(false);
    setQuickSearchExpanded(false);
    setSelectedPerformerFilter(null);
    setSelectedPerformerStudioFilter('all');
    setSelectedCoStarFilter(null);
    setSmartFilterChip('all');
    setListStudioFilter('all');
    setWatchedHeartedOnly(false);
    setWatchedSearchQuery('');
    setStudioYearFilter('all');
    setStudioMonthFilter('all');
    setStudioVisibleCount(PAGE_BATCH_SIZE);
  }, []);

  const handleQuickTopBarSearch = useCallback((rawVal) => {
    setQuickSearchQuery(rawVal);
    setQuickSearchOpen(rawVal.trim().length > 0);
  }, []);

  const syncHomeSearchQuery = useCallback((rawVal) => {
    setSearchInput(rawVal);
    setDebouncedSearch(rawVal.toLowerCase().trim());
    setHomeVisibleCount(PAGE_BATCH_SIZE);
  }, []);

  const selectPerformer = useCallback((perfName) => {
    setCurrentTab('performers');
    setSelectedPerformerFilter(perfName);
    setSelectedPerformerStudioFilter('all');
    setSelectedCoStarFilter(null);
    setQuickSearchOpen(false);
    setQuickSearchExpanded(false);
    setMobileMenuOpen(false);
    setCommandPaletteOpen(false);
    setStudiosDropdownOpen(false);
  }, []);

  const toggleFavorite = useCallback(
    (link) => {
      if (!link) return;
      const exists = favorites.includes(link);
      if (exists && isPublicRemovalLocked) {
        showToast('Watchlist removal is locked in public mode');
        return;
      }
      markLocalEdit();
      if (exists) {
        setDeletedTombstones((prev) => ({ ...prev, favorites: { ...(prev.favorites || {}), [link]: Date.now() } }));
        setFavorites((prev) => prev.filter((l) => l !== link));
        showToast('Removed from Watched');
      } else {
        setDeletedTombstones((prev) => {
          const nextFav = { ...(prev.favorites || {}) };
          delete nextFav[link];
          return { ...prev, favorites: nextFav };
        });
        setFavorites((prev) => [link, ...prev.filter((l) => l !== link)]);
        showToast('Added to Watched');
      }
    },
    [favorites, isPublicRemovalLocked, markLocalEdit, showToast]
  );

  const toggleWatchLater = useCallback(
    (link) => {
      if (!link) return;
      const exists = watchLater.includes(link);
      if (exists && isPublicRemovalLocked) {
        showToast('Watch Later removal is locked in public mode');
        return;
      }
      markLocalEdit();
      if (exists) {
        setDeletedTombstones((prev) => ({ ...prev, watchLater: { ...(prev.watchLater || {}), [link]: Date.now() } }));
        setWatchLater((prev) => prev.filter((l) => l !== link));
        showToast('Removed from Watch Later');
      } else {
        setDeletedTombstones((prev) => {
          const nextWL = { ...(prev.watchLater || {}) };
          delete nextWL[link];
          return { ...prev, watchLater: nextWL };
        });
        setWatchLater((prev) => [link, ...prev.filter((l) => l !== link)]);
        showToast('Added to Watch Later');
      }
    },
    [watchLater, isPublicRemovalLocked, markLocalEdit, showToast]
  );

  const rateScene = useCallback(
    (ratingKey, scoreVal) => {
      if (!ratingKey) return;
      markLocalEdit();
      const clampedScore = Math.max(1, Math.min(10, Number(scoreVal)));
      setSceneRatings((prev) => {
        const next = { ...prev };
        if (next[ratingKey] === clampedScore) {
          delete next[ratingKey];
          setDeletedTombstones((tPrev) => ({ ...tPrev, ratings: { ...(tPrev.ratings || {}), [ratingKey]: Date.now() } }));
          showToast('Cleared scene rating');
        } else {
          next[ratingKey] = clampedScore;
          setDeletedTombstones((tPrev) => {
            const nextRatings = { ...(tPrev.ratings || {}) };
            delete nextRatings[ratingKey];
            return { ...tPrev, ratings: nextRatings };
          });
          showToast(`Rated ${clampedScore} / 10`);
        }
        return next;
      });
    },
    [markLocalEdit, showToast]
  );

  const addSceneReview = useCallback(
    (ratingKey, rawPhrase) => {
      if (!ratingKey) return;
      const cleanPhrase = String(rawPhrase || '').trim();
      if (!cleanPhrase) return;
      markLocalEdit();
      setSceneReviews((prev) => ({
        ...prev,
        [ratingKey]: [...(Array.isArray(prev[ratingKey]) ? prev[ratingKey] : []), cleanPhrase]
      }));
      setReviewDrafts((prev) => ({ ...prev, [ratingKey]: '' }));
      showToast('Added review note');
    },
    [markLocalEdit, showToast]
  );

  const removeSceneReview = useCallback(
    (ratingKey, indexToRemove) => {
      if (!ratingKey) return;
      if (isPublicRemovalLocked) {
        showToast('Removing review notes is locked in public mode');
        return;
      }
      markLocalEdit();
      setSceneReviews((prev) => {
        const existing = Array.isArray(prev[ratingKey]) ? prev[ratingKey] : [];
        const updated = existing.filter((_, idx) => idx !== indexToRemove);
        const next = { ...prev };
        if (updated.length > 0) next[ratingKey] = updated;
        else delete next[ratingKey];
        return next;
      });
      showToast('Removed review note');
    },
    [isPublicRemovalLocked, markLocalEdit, showToast]
  );

  const submitSceneRequest = useCallback(
    async (rawRequest, studioTag) => {
      const text = String(rawRequest || '').trim();
      if (!text) return;
      markLocalEdit();
      const newRequest = {
        id: `req-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        text,
        studio: studioTag || 'any',
        status: 'new',
        createdAt: new Date().toISOString()
      };
      setSceneRequests([newRequest, ...sceneRequests]);
      setSceneRequestDraft('');

      if (isD1Configured()) {
        try {
          const endpoint = `${D1_API_BASE_URL.replace(/\/+$/, '')}/state/${encodeURIComponent(PRIVATE_PROFILE_ID)}`;
          const getRes = await fetch(`${endpoint}?t=${Date.now()}`, { method: 'GET', headers: buildD1Headers(), cache: 'no-store', credentials: 'omit' });
          let existingPrivateState = {};
          if (getRes.ok) {
            const extracted = extractStateFromD1Response(await getRes.json());
            if (extracted && typeof extracted === 'object') existingPrivateState = extracted;
          }
          const existingPrivateRequests = Array.isArray(existingPrivateState.sceneRequests) ? existingPrivateState.sceneRequests : [];
          await fetch(endpoint, {
            method: 'PUT',
            headers: buildD1Headers(),
            credentials: 'omit',
            body: JSON.stringify({
              profile_id: PRIVATE_PROFILE_ID,
              state: { ...existingPrivateState, v: 2, backend: 'd1', updatedAt: new Date().toISOString(), sceneRequests: [newRequest, ...existingPrivateRequests] },
              updated_at: new Date().toISOString()
            })
          });
        } catch {
          // Local state retains the submission if network is offline.
        }
      }
      showToast('Scene suggestion sent to private list!');
    },
    [markLocalEdit, sceneRequests, showToast]
  );

  const updateSceneRequestStatus = useCallback(
    (requestId, nextStatus) => {
      markLocalEdit();
      setSceneRequests((prev) => prev.map((req) => (req.id === requestId ? { ...req, status: nextStatus } : req)));
      showToast(`Marked request as ${nextStatus}`);
    },
    [markLocalEdit, showToast]
  );

  const dismissSceneRequest = useCallback(
    (requestId) => {
      markLocalEdit();
      setSceneRequests((prev) => prev.filter((req) => req.id !== requestId));
      showToast('Removed scene request');
    },
    [markLocalEdit, showToast]
  );

  const submitBrokenLinkReport = useCallback(
    async (rawDetails, issueType, studioTag) => {
      const text = String(rawDetails || '').trim();
      if (!text) return;
      markLocalEdit();
      const kindLabel = issueType === 'wrong_gallery' ? 'Incorrect Gallery Link' : 'Broken Watch Link';
      const newReport = {
        id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        kind: 'broken_link',
        issueType: issueType || 'broken_watch',
        text: `[${kindLabel}] ${text}`,
        studio: studioTag || 'any',
        status: 'new',
        createdAt: new Date().toISOString()
      };
      setSceneRequests([newReport, ...sceneRequests]);
      setBrokenLinkDraft('');

      if (isD1Configured()) {
        try {
          const endpoint = `${D1_API_BASE_URL.replace(/\/+$/, '')}/state/${encodeURIComponent(PRIVATE_PROFILE_ID)}`;
          const getRes = await fetch(`${endpoint}?t=${Date.now()}`, { method: 'GET', headers: buildD1Headers(), cache: 'no-store', credentials: 'omit' });
          let existingPrivateState = {};
          if (getRes.ok) {
            const extracted = extractStateFromD1Response(await getRes.json());
            if (extracted && typeof extracted === 'object') existingPrivateState = extracted;
          }
          const existingPrivateRequests = Array.isArray(existingPrivateState.sceneRequests) ? existingPrivateState.sceneRequests : [];
          await fetch(endpoint, {
            method: 'PUT',
            headers: buildD1Headers(),
            credentials: 'omit',
            body: JSON.stringify({
              profile_id: PRIVATE_PROFILE_ID,
              state: { ...existingPrivateState, v: 2, backend: 'd1', updatedAt: new Date().toISOString(), sceneRequests: [newReport, ...existingPrivateRequests] },
              updated_at: new Date().toISOString()
            })
          });
        } catch {
          // Local state retains the report if network is offline.
        }
      }
      showToast('Link issue report sent to Vault!');
    },
    [markLocalEdit, sceneRequests, showToast]
  );

  const toggleFollowPerformer = useCallback(
    (perfName) => {
      if (!perfName) return;
      markLocalEdit();
      const exists = followedPerformers.includes(perfName);
      if (exists) {
        setDeletedTombstones((prev) => ({ ...prev, followedPerformers: { ...(prev.followedPerformers || {}), [perfName]: Date.now() } }));
        setFollowedPerformers((prev) => prev.filter((p) => p !== perfName));
        showToast(`Unfollowed ${perfName}`);
      } else {
        setDeletedTombstones((prev) => {
          const nextFollowed = { ...(prev.followedPerformers || {}) };
          delete nextFollowed[perfName];
          return { ...prev, followedPerformers: nextFollowed };
        });
        setFollowedPerformers((prev) => [perfName, ...prev]);
        showToast(`Following ${perfName}`);
      }
    },
    [followedPerformers, markLocalEdit, showToast]
  );

  const setPerformerRank = useCallback(
    (perfName, rankValue) => {
      if (!perfName) return;
      markLocalEdit();
      setPerformerMeta((prev) => {
        const current = prev[perfName] || { rank: '', description: '' };
        const nextRank = current.rank === rankValue ? '' : rankValue;
        showToast(nextRank ? `Set ${perfName} tier to ${nextRank}` : `Cleared ${perfName} tier rank`);
        return { ...prev, [perfName]: { ...current, rank: nextRank } };
      });
    },
    [markLocalEdit, showToast]
  );

  const setPerformerDescription = useCallback(
    (perfName, desc) => {
      if (!perfName) return;
      markLocalEdit();
      const cleanDesc = String(desc || '');
      setPerformerMeta((prev) => ({
        ...prev,
        [perfName]: { ...(prev[perfName] || { rank: '', description: '' }), description: cleanDesc }
      }));
      const trimmed = cleanDesc.trim();
      if (!isPrivateTokenActive && trimmed.length > 0) {
        const submissionEntry = {
          id: `desc-${perfName}-${trimmed.toLowerCase().slice(0, 40)}`,
          performer: perfName,
          description: trimmed,
          submittedAt: new Date().toISOString()
        };
        setSubmittedPerformerDescriptions((prev) => [
          submissionEntry,
          ...prev.filter((item) => !(item.performer === perfName && item.description === trimmed))
        ]);
      }
    },
    [isPrivateTokenActive, markLocalEdit]
  );

  const exportAllTiersAsMessageTxt = useCallback(() => {
    const lines = ['VXN CINEMA — PERFORMER TIER LIST', `Generated on ${new Date().toLocaleDateString()}`, ''];
    let anyFound = false;
    PERFORMER_TIER_RANKS.forEach((tier) => {
      const members = Object.keys(performersMap).filter((name) => performerMeta[name]?.rank === tier.id);
      if (members.length > 0) {
        anyFound = true;
        lines.push(`${tier.label.toUpperCase()} (${members.length})`);
        members.forEach((name) => {
          const isFav = followedPerformers.includes(name) ? ' [FAV]' : '';
          const desc = performerMeta[name]?.description?.trim();
          lines.push(`  - ${name}${isFav}${desc ? ` — "${desc}"` : ''}`);
        });
        lines.push('');
      }
    });
    if (!anyFound) {
      showToast('Assign at least one performer rank before exporting tiers');
      return;
    }
    lines.push('— Shared via VXN Cinema');
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vxn-performer-tiers-msg.txt';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported Performer Tier List (.TXT message)');
  }, [performersMap, performerMeta, followedPerformers, showToast]);

  const moveAllWatchLaterToWatchlist = useCallback(() => {
    if (watchLater.length === 0) return;
    markLocalEdit();
    setDeletedTombstones((prev) => {
      const nextFav = { ...(prev.favorites || {}) };
      watchLater.forEach((l) => delete nextFav[l]);
      return { ...prev, favorites: nextFav };
    });
    setFavorites((prev) => Array.from(new Set([...watchLater, ...prev])));
    showToast(`Added ${watchLater.length} Watch Later scenes to Watched`);
  }, [markLocalEdit, watchLater, showToast]);

  const matchesSmartChip = useCallback(
    (item) => {
      if (smartFilterChip === 'all') return true;
      const key = item.link || item.id;
      if (smartFilterChip === 'has_review') return Array.isArray(sceneReviews[key]) && sceneReviews[key].length > 0;
      if (smartFilterChip === 'in_watchlist') return Boolean(item.link && favorites.includes(item.link));
      if (smartFilterChip === 'in_watchlater') return Boolean(item.link && watchLater.includes(item.link));
      if (smartFilterChip === 'rated_8_plus') return (sceneRatings[key] || 0) >= 8;
      if (smartFilterChip === 'followed_perf') return item.performers.some((p) => followedPerformers.includes(p));
      return true;
    },
    [smartFilterChip, sceneReviews, sceneRatings, favorites, watchLater, followedPerformers]
  );

  const rollStudioDice = useCallback(
    (studioId) => {
      const studioPool = itemsData.filter((i) => i.studio === studioId);
      if (studioPool.length === 0) {
        showToast(`No scenes available in ${studioId.toUpperCase()}`);
        return;
      }
      const picks = getRandomSubarray(studioPool, 4);
      setStudioDicePicks((prev) => ({
        ...prev,
        [studioId]: { rollId: (prev[studioId]?.rollId || 0) + 1, uids: picks.map((p) => p.uid) }
      }));
      showToast(`Rolled ${picks.length} random ${studioId.toUpperCase()} scenes!`);
    },
    [itemsData, showToast]
  );

  const clearStudioDice = useCallback((studioId) => {
    setStudioDicePicks((prev) => {
      const next = { ...prev };
      delete next[studioId];
      return next;
    });
  }, []);

  const resetAdvancedFilters = useCallback(() => {
    setAdvStudio('all');
    setAdvPerformer('all');
    setAdvYear('all');
    setAdvMonth('all');
    setAdvSort('date_desc');
    setSmartFilterChip('all');
    setSearchInput('');
    setDebouncedSearch('');
    setHomeVisibleCount(PAGE_BATCH_SIZE);
  }, []);

  const getChannelDisplayName = useCallback(
    (ch) => (!ch ? 'Live Stream' : customChannelNames[ch.id] || ch.defaultName),
    [customChannelNames]
  );

  const saveChannelRename = useCallback(
    (channelId) => {
      markLocalEdit();
      const trimmed = editingChannelDraft.trim();
      setCustomChannelNames((prev) => {
        const next = { ...prev };
        if (trimmed) next[channelId] = trimmed;
        else delete next[channelId];
        return next;
      });
      setEditingChannelId(null);
      setEditingChannelDraft('');
    },
    [editingChannelDraft, markLocalEdit]
  );

  const togglePinChannel = useCallback(
    (channelId) => {
      markLocalEdit();
      setPinnedChannelIds((prev) => (prev.includes(channelId) ? prev.filter((id) => id !== channelId) : [channelId, ...prev]));
    },
    [markLocalEdit]
  );

  const assignStreamToSlot = useCallback((slotIdx, rawVal) => {
    setMultiStreamSlots((prev) => {
      const next = { ...prev };
      if (rawVal === '') delete next[slotIdx];
      else next[slotIdx] = Number(rawVal);
      return next;
    });
  }, []);

  const autoFillMultiGridSlots = useCallback(() => {
    const slotCount = parseInt(activeMultiLayout, 10) || 2;
    const orderedIds = [
      ...pinnedChannelIds.filter((id) => liveChannels.some((c) => c.id === id)),
      ...liveChannels.map((c) => c.id).filter((id) => !pinnedChannelIds.includes(id))
    ];
    const usedIds = new Set(Object.values(multiStreamSlots));
    const remainingPool = orderedIds.filter((id) => !usedIds.has(id));
    let poolIdx = 0;
    setMultiStreamSlots((prev) => {
      const next = { ...prev };
      for (let i = 0; i < slotCount; i += 1) {
        if (next[i] === undefined && poolIdx < remainingPool.length) {
          next[i] = remainingPool[poolIdx];
          poolIdx += 1;
        }
      }
      return next;
    });
    showToast('Auto-filled empty grid slots');
  }, [activeMultiLayout, pinnedChannelIds, liveChannels, multiStreamSlots, showToast]);

  const clearAllMultiGridSlots = useCallback(() => {
    setMultiStreamSlots({});
    setSoloSlotIndex(null);
    showToast('Cleared all grid slots');
  }, [showToast]);

  const swapMultiGridSlots = useCallback((slotA, slotB) => {
    if (slotA === slotB) return;
    setMultiStreamSlots((prev) => {
      const next = { ...prev };
      const valA = next[slotA];
      const valB = next[slotB];
      if (valB === undefined) delete next[slotA];
      else next[slotA] = valB;
      if (valA === undefined) delete next[slotB];
      else next[slotB] = valA;
      return next;
    });
  }, []);

  const reloadMultiStreamSlot = useCallback((slotKey) => {
    setSlotReloadTokens((prev) => ({ ...prev, [slotKey]: (prev[slotKey] || 0) + 1 }));
  }, []);

  const promoteSlotToSinglePlayer = useCallback((channelId) => {
    setCurrentLiveChannelIndex(channelId);
    setIsMultiStreamMode(false);
    setSoloSlotIndex(null);
  }, []);

  const saveCurrentMultiPreset = useCallback(() => {
    markLocalEdit();
    const newPreset = {
      id: `preset-${Date.now()}`,
      name: `Grid ${activeMultiLayout} (${savedMultiPresets.length + 1})`,
      layout: activeMultiLayout,
      slots: { ...multiStreamSlots }
    };
    setSavedMultiPresets((prev) => [...prev, newPreset]);
    showToast(`Saved ${newPreset.name}`);
  }, [activeMultiLayout, markLocalEdit, savedMultiPresets.length, multiStreamSlots, showToast]);

  const exportWatchlist = useCallback(
    (format) => {
      if (favorites.length === 0) {
        showToast('Watched list is empty');
        return;
      }
      const content = format === 'json' ? JSON.stringify(favorites, null, 2) : favorites.join('\n');
      const url = URL.createObjectURL(new Blob([content], { type: format === 'json' ? 'application/json' : 'text/plain' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `vxn-watched.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Exported Watched (.${format.toUpperCase()})`);
    },
    [favorites, showToast]
  );

  const handleImportWatchlist = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const raw = String(reader.result || '').trim();
          let imported = [];
          if (raw.startsWith('[')) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) imported = parsed.filter((x) => typeof x === 'string' && x.trim().length > 0);
          } else {
            imported = raw.split('\n').map((l) => l.trim()).filter(Boolean);
          }
          markLocalEdit();
          setDeletedTombstones((prev) => {
            const nextFav = { ...(prev.favorites || {}) };
            imported.forEach((l) => delete nextFav[l]);
            return { ...prev, favorites: nextFav };
          });
          setFavorites((prev) => Array.from(new Set([...imported, ...prev])));
          showToast(`Imported ${imported.length} items to Watched`);
        } catch {
          showToast('Invalid watchlist file');
        } finally {
          e.target.value = '';
        }
      };
      reader.readAsText(file);
    },
    [markLocalEdit, showToast]
  );

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
        return;
      }

      if (e.key === 'Escape') {
        if (commandPaletteOpen) setCommandPaletteOpen(false);
        else if (studiosDropdownOpen) setStudiosDropdownOpen(false);
        else if (mobileMenuOpen) setMobileMenuOpen(false);
        else if (quickSearchOpen || quickSearchExpanded) {
          setQuickSearchOpen(false);
          setQuickSearchExpanded(false);
        } else if (shortcutsModalOpen) setShortcutsModalOpen(false);
        else if (footerDotOpen) setFooterDotOpen(false);
        else if (isTheaterMode) setIsTheaterMode(false);
        return;
      }

      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'select' || tag === 'textarea') return;

      if (e.key === '/') {
        e.preventDefault();
        if (currentTab === 'home' && !showStickyHomeSearch) {
          searchInputRef.current?.focus();
        } else {
          setQuickSearchExpanded(true);
          setTimeout(() => {
            topBarSearchInputRef.current?.focus();
            if (currentTab !== 'home' && quickSearchQuery.trim().length > 0) setQuickSearchOpen(true);
          }, 20);
        }
      } else if (e.key === '?') {
        e.preventDefault();
        setShortcutsModalOpen((prev) => !prev);
      } else if (e.key.toLowerCase() === 'r' && currentTab === 'lucky') {
        e.preventDefault();
        setLuckySeed((s) => s + 1);
      } else if (e.key.toLowerCase() === 'm' && currentTab === 'live') {
        e.preventDefault();
        setIsMultiStreamMode((prev) => !prev);
      } else if (e.key === '1') switchTab('home');
      else if (e.key === '2') switchTab('live');
      else if (e.key === '3') switchTab('lucky');
      else if (e.key === '4') switchTab('performers');
      else if (e.key === '5' && canAccessBookmarkLists) switchTab('watchlist');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    commandPaletteOpen,
    studiosDropdownOpen,
    mobileMenuOpen,
    quickSearchOpen,
    quickSearchExpanded,
    quickSearchQuery,
    shortcutsModalOpen,
    footerDotOpen,
    isTheaterMode,
    currentTab,
    showStickyHomeSearch,
    canAccessBookmarkLists,
    switchTab
  ]);

  const activeTheme = STUDIO_ACCENTS[currentTab] || STUDIO_ACCENTS.home;
  const displayTitleStyle = useMemo(() => ({ fontFamily: "'Fraunces', Georgia, serif" }), []);

  const sortedPerformersList = useMemo(
    () => Object.keys(performersMap).sort((a, b) => a.localeCompare(b)),
    [performersMap]
  );

  const studioSceneCounts = useMemo(() => {
    const counts = {};
    STUDIO_IDS.forEach((id) => {
      counts[id] = 0;
    });
    itemsData.forEach((item) => {
      if (counts[item.studio] !== undefined) counts[item.studio] += 1;
    });
    return counts;
  }, [itemsData]);

  const quickSearchResults = useMemo(() => {
    const q = quickSearchQuery.trim();
    if (!q) return [];
    const parsedQuery = parsePowerSearchQuery(q);
    return itemsData
      .filter((item) => matchesPowerSearch(item, parsedQuery, sceneRatings[item.link || item.id] || 0))
      .slice(0, 8);
  }, [itemsData, quickSearchQuery, sceneRatings]);

  const onThisDayScenes = useMemo(() => {
    const now = new Date();
    const suffix = `-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    return itemsData.filter((item) => item.dateStr.endsWith(suffix)).slice(0, 8);
  }, [itemsData]);

  const watchedLinksUnion = useMemo(() => {
    const ratedLinks = itemsData
      .filter((item) => (sceneRatings[item.link || item.id] || 0) > 0 && item.link)
      .map((item) => item.link);
    return Array.from(new Set([...favorites, ...ratedLinks]));
  }, [itemsData, favorites, sceneRatings]);

  const watchlistItems = useMemo(() => {
    const byLink = new Map(itemsData.filter((i) => i.link).map((i) => [i.link, i]));
    const q = watchedSearchQuery.trim();
    const parsedQuery = q ? parsePowerSearchQuery(q) : null;
    const mapped = watchedLinksUnion
      .map((link) => byLink.get(link))
      .filter((item) => {
        if (!item) return false;
        if (listStudioFilter !== 'all' && item.studio !== listStudioFilter) return false;
        if (watchedHeartedOnly && !favorites.includes(item.link)) return false;
        if (parsedQuery && !matchesPowerSearch(item, parsedQuery, sceneRatings[item.link || item.id] || 0)) return false;
        return true;
      });
    return sortItemsList(mapped, watchlistSort, watchedLinksUnion);
  }, [itemsData, watchedLinksUnion, favorites, listStudioFilter, watchedHeartedOnly, watchedSearchQuery, sceneRatings, watchlistSort]);

  const watchLaterItems = useMemo(() => {
    const byLink = new Map(itemsData.filter((i) => i.link).map((i) => [i.link, i]));
    return sortItemsList(
      watchLater.map((link) => byLink.get(link)).filter((item) => Boolean(item) && (listStudioFilter === 'all' || item.studio === listStudioFilter)),
      watchLaterSort,
      watchLater
    );
  }, [itemsData, watchLater, listStudioFilter, watchLaterSort]);

  const toggleSelectPlaylistItem = useCallback((itemId) => {
    setSelectedPlaylistIds((prev) => (prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]));
  }, []);

  const handleSelectAllOrClearPlaylist = useCallback(() => {
    const visibleIds = watchlistItems.map((item) => item.id || item.uid);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedPlaylistIds.includes(id));
    if (allSelected) {
      setSelectedPlaylistIds([]);
      showToast('Cleared selection');
    } else {
      setSelectedPlaylistIds(visibleIds);
      showToast(`Selected ${visibleIds.length} watched scenes`);
    }
  }, [watchlistItems, selectedPlaylistIds, showToast]);

  const handleBuildCdnStreamPlaylist = useCallback(() => {
    const selectedItems = watchlistItems.filter((item) => selectedPlaylistIds.includes(item.id || item.uid));
    const cdnLines = (selectedItems.length > 0 ? selectedItems : watchlistItems).map((item) => extractCdnStreamUrl(item)).filter(Boolean);
    if (cdnLines.length === 0) {
      showToast('No CDN stream links found in selection');
      return;
    }
    const playlistText = cdnLines.join('\n');
    setPlaylistPreviewText(playlistText);
    copyTextWithFallback(playlistText, 'cdnPlaylist', `Stream playlist copied (${cdnLines.length} CDN links)`);
  }, [watchlistItems, selectedPlaylistIds, copyTextWithFallback, showToast]);

  const handleDownloadCdnPlaylist = useCallback(() => {
    const text =
      playlistPreviewText ||
      watchlistItems.filter((item) => selectedPlaylistIds.includes(item.id || item.uid)).map((item) => extractCdnStreamUrl(item)).filter(Boolean).join('\n');
    if (!text) {
      showToast('Select scenes and build a CDN playlist first');
      return;
    }
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vxn-cdn-stream-playlist.m3u';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded CDN stream playlist (.M3U)');
  }, [playlistPreviewText, watchlistItems, selectedPlaylistIds, showToast]);

  const homeFilteredItems = useMemo(() => {
    const parsedQuery = parsePowerSearchQuery(debouncedSearch);
    const filtered = itemsData.filter((item) => {
      if (advStudio !== 'all' && item.studio !== advStudio) return false;
      if (advPerformer !== 'all' && !item.performers.includes(advPerformer)) return false;
      if (advYear !== 'all') {
        const yr = item.dateStr.slice(0, 4);
        if (advYear === 'older') {
          if (parseInt(yr, 10) > 2021) return false;
        } else if (yr !== advYear) return false;
      }
      if (advMonth !== 'all' && item.dateStr.slice(5, 7) !== advMonth) return false;
      if (!matchesSmartChip(item)) return false;
      return matchesPowerSearch(item, parsedQuery, sceneRatings[item.link || item.id] || 0);
    });
    return sortItemsList(filtered, advSort);
  }, [itemsData, debouncedSearch, advStudio, advPerformer, advYear, advMonth, advSort, matchesSmartChip, sceneRatings]);

  const luckyScenes = useMemo(() => {
    void luckySeed;
    return getRandomSubarray(itemsData, 12);
  }, [itemsData, luckySeed]);

  const directoryPerformers = useMemo(() => {
    const q = perfSearchQuery.toLowerCase().trim();
    const list = sortedPerformersList
      .map((name) => ({
        name,
        rank: performerMeta[name]?.rank || '',
        followed: followedPerformers.includes(name),
        count: (performersMap[name] || []).length
      }))
      .filter((p) => (!q || p.name.toLowerCase().includes(q)) && (perfTierFilter === 'all' || p.rank === perfTierFilter));

    list.sort((a, b) => {
      if (perfSort === 'followed') {
        if (a.followed !== b.followed) return a.followed ? -1 : 1;
        return b.count - a.count;
      }
      if (perfSort === 'count_desc') return b.count - a.count;
      if (perfSort === 'count_asc') return a.count - b.count;
      return a.name.localeCompare(b.name);
    });
    return list;
  }, [sortedPerformersList, performerMeta, followedPerformers, performersMap, perfSearchQuery, perfTierFilter, perfSort]);

  const studioFilteredItems = useMemo(() => {
    if (!STUDIO_IDS.includes(currentTab)) return [];
    const q = studioSearchQuery.toLowerCase().trim();
    const filtered = itemsData.filter((item) => {
      if (item.studio !== currentTab) return false;
      if (studioYearFilter !== 'all' && item.dateStr.slice(0, 4) !== studioYearFilter) return false;
      if (studioMonthFilter !== 'all' && item.dateStr.slice(5, 7) !== studioMonthFilter) return false;
      if (q && !`${item.filename} ${item.performers.join(' ')} ${item.dateStr}`.toLowerCase().includes(q)) return false;
      return true;
    });
    return sortItemsList(filtered, studioSort);
  }, [itemsData, currentTab, studioSearchQuery, studioYearFilter, studioMonthFilter, studioSort]);

  const studioTimelineStats = useMemo(() => {
    if (!STUDIO_IDS.includes(currentTab)) return { years: [] };
    const counts = {};
    itemsData.forEach((item) => {
      if (item.studio !== currentTab) return;
      const yr = item.dateStr.slice(0, 4);
      if (/^20\d{2}$/.test(yr)) counts[yr] = (counts[yr] || 0) + 1;
    });
    return { years: Object.entries(counts).sort((a, b) => b[0].localeCompare(a[0])).map(([year, count]) => ({ year, count })) };
  }, [itemsData, currentTab]);

  const activeStudioDiceScenes = useMemo(() => {
    const pick = studioDicePicks[currentTab];
    if (!pick || !Array.isArray(pick.uids) || pick.uids.length === 0) return [];
    const byUid = new Map(itemsData.map((i) => [i.uid, i]));
    return pick.uids.map((uid) => byUid.get(uid)).filter(Boolean);
  }, [studioDicePicks, currentTab, itemsData]);

  const STUDIO_VAULT_PALETTES = {
    home: { primaryBg: 'bg-gradient-to-r from-rose-500/95 via-rose-600/95 to-pink-500/95 text-white shadow-sm shadow-rose-500/25 backdrop-blur-md', primaryHoverBg: 'hover:from-rose-400 hover:via-rose-500 hover:to-pink-400', primaryText: 'text-rose-400', primaryHoverText: 'hover:text-rose-300', accentText: 'text-rose-300 hover:text-rose-200', inputFocus: 'focus:ring-rose-400/35 focus:border-rose-300', borderFocus: 'focus:border-rose-400', badgeClass: 'bg-gradient-to-r from-rose-500/20 via-pink-500/15 to-rose-500/20 text-rose-200 border-rose-400/45 backdrop-blur-md', selection: 'selection:bg-rose-500 selection:text-white', pageShell: 'bg-[#050507] text-rose-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(244,63,94,0.16),transparent)]', heroShell: 'bg-[radial-gradient(circle_at_top,rgba(244,63,94,0.18),rgba(12,11,16,0.96)_62%,rgba(5,5,7,1)_100%)] border-rose-400/25', cardSurface: 'bg-gradient-to-b from-[#151014] via-[#0e0b0d] to-[#080607] border-rose-500/30 shadow-2xl shadow-black/75 hover:border-rose-300/80 hover:shadow-rose-500/15', panelSurface: 'bg-gradient-to-b from-[#140f13]/92 to-[#0b090b]/95 border-rose-400/35 shadow-2xl shadow-black/70 ring-1 ring-rose-400/10 backdrop-blur-xl' },
    live: { primaryBg: 'bg-gradient-to-r from-red-500/95 via-red-600/95 to-rose-500/95 text-white shadow-sm shadow-red-500/25 backdrop-blur-md', primaryHoverBg: 'hover:from-red-400 hover:via-red-500 hover:to-rose-400', primaryText: 'text-red-400', primaryHoverText: 'hover:text-red-300', accentText: 'text-red-300 hover:text-red-200', inputFocus: 'focus:ring-red-400/35 focus:border-red-300', borderFocus: 'focus:border-red-400', badgeClass: 'bg-gradient-to-r from-red-500/20 via-rose-500/15 to-red-500/20 text-red-200 border-red-400/45 backdrop-blur-md', selection: 'selection:bg-red-500 selection:text-white', pageShell: 'bg-[#050507] text-red-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(239,68,68,0.16),transparent)]', heroShell: 'bg-[radial-gradient(circle_at_top,rgba(239,68,68,0.18),rgba(12,11,16,0.96)_62%,rgba(5,5,7,1)_100%)] border-red-400/25', cardSurface: 'bg-gradient-to-b from-[#161011] via-[#0e0b0c] to-[#080607] border-red-500/30 shadow-2xl shadow-black/75 hover:border-red-300/80 hover:shadow-red-500/15', panelSurface: 'bg-gradient-to-b from-[#150f10]/92 to-[#0b090a]/95 border-red-400/35 shadow-2xl shadow-black/70 ring-1 ring-red-400/10 backdrop-blur-xl' },
    lucky: { primaryBg: 'bg-gradient-to-r from-emerald-400/95 via-teal-400/95 to-cyan-300/95 text-zinc-950 shadow-sm shadow-emerald-500/25 backdrop-blur-md', primaryHoverBg: 'hover:from-emerald-300 hover:via-teal-300 hover:to-cyan-200', primaryText: 'text-emerald-400', primaryHoverText: 'hover:text-emerald-300', accentText: 'text-emerald-300 hover:text-cyan-200', inputFocus: 'focus:ring-emerald-400/35 focus:border-emerald-300', borderFocus: 'focus:border-emerald-400', badgeClass: 'bg-gradient-to-r from-emerald-500/20 via-teal-500/15 to-emerald-500/20 text-emerald-200 border-emerald-400/45 backdrop-blur-md', selection: 'selection:bg-emerald-400 selection:text-zinc-950', pageShell: 'bg-[#050507] text-emerald-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(16,185,129,0.15),transparent)]', heroShell: 'bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.17),rgba(10,14,15,0.96)_62%,rgba(5,5,7,1)_100%)] border-emerald-400/25', cardSurface: 'bg-gradient-to-b from-[#0e1614] via-[#0a0f0e] to-[#060908] border-emerald-500/30 shadow-2xl shadow-black/75 hover:border-emerald-300/80 hover:shadow-emerald-500/15', panelSurface: 'bg-gradient-to-b from-[#0d1513]/92 to-[#080c0b]/95 border-emerald-400/35 shadow-2xl shadow-black/70 ring-1 ring-emerald-400/10 backdrop-blur-xl' },
    vixen: { primaryBg: 'bg-gradient-to-r from-fuchsia-500/95 via-pink-500/95 to-rose-400/95 text-white shadow-sm shadow-fuchsia-500/25 backdrop-blur-md', primaryHoverBg: 'hover:from-fuchsia-400 hover:via-pink-400 hover:to-rose-300', primaryText: 'text-fuchsia-400', primaryHoverText: 'hover:text-fuchsia-300', accentText: 'text-fuchsia-300 hover:text-pink-200', inputFocus: 'focus:ring-fuchsia-400/35 focus:border-fuchsia-300', borderFocus: 'focus:border-fuchsia-400', badgeClass: 'bg-gradient-to-r from-fuchsia-500/20 via-pink-500/15 to-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/45 backdrop-blur-md', selection: 'selection:bg-fuchsia-500 selection:text-white', pageShell: 'bg-[#050507] text-fuchsia-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(217,70,239,0.16),transparent)]', heroShell: 'bg-[radial-gradient(circle_at_top,rgba(217,70,239,0.18),rgba(13,10,16,0.96)_62%,rgba(5,5,7,1)_100%)] border-fuchsia-400/25', cardSurface: 'bg-gradient-to-b from-[#160f17] via-[#0e0a0f] to-[#080609] border-fuchsia-500/30 shadow-2xl shadow-black/75 hover:border-fuchsia-300/80 hover:shadow-fuchsia-500/15', panelSurface: 'bg-gradient-to-b from-[#150e16]/92 to-[#0b080c]/95 border-fuchsia-400/35 shadow-2xl shadow-black/70 ring-1 ring-fuchsia-400/10 backdrop-blur-xl' },
    tushy: { primaryBg: 'bg-gradient-to-r from-cyan-400/95 via-sky-500/95 to-blue-500/95 text-zinc-950 shadow-sm shadow-cyan-500/25 backdrop-blur-md', primaryHoverBg: 'hover:from-cyan-300 hover:via-sky-400 hover:to-blue-400', primaryText: 'text-cyan-400', primaryHoverText: 'hover:text-cyan-300', accentText: 'text-cyan-300 hover:text-sky-200', inputFocus: 'focus:ring-cyan-400/35 focus:border-cyan-300', borderFocus: 'focus:border-cyan-400', badgeClass: 'bg-gradient-to-r from-cyan-500/20 via-sky-500/15 to-cyan-500/20 text-cyan-200 border-cyan-400/45 backdrop-blur-md', selection: 'selection:bg-cyan-400 selection:text-zinc-950', pageShell: 'bg-[#050507] text-cyan-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(6,182,212,0.16),transparent)]', heroShell: 'bg-[radial-gradient(circle_at_top,rgba(6,182,212,0.18),rgba(10,13,17,0.96)_62%,rgba(5,5,7,1)_100%)] border-cyan-400/25', cardSurface: 'bg-gradient-to-b from-[#0d151a] via-[#090e12] to-[#06080a] border-cyan-500/30 shadow-2xl shadow-black/75 hover:border-cyan-300/80 hover:shadow-cyan-500/15', panelSurface: 'bg-gradient-to-b from-[#0c1418]/92 to-[#080c0f]/95 border-cyan-400/35 shadow-2xl shadow-black/70 ring-1 ring-cyan-400/10 backdrop-blur-xl' },
    tushyraw: { primaryBg: 'bg-gradient-to-r from-orange-500/95 via-red-500/95 to-rose-500/95 text-white shadow-sm shadow-orange-500/25 backdrop-blur-md', primaryHoverBg: 'hover:from-orange-400 hover:via-red-400 hover:to-rose-400', primaryText: 'text-orange-400', primaryHoverText: 'hover:text-orange-300', accentText: 'text-orange-300 hover:text-red-200', inputFocus: 'focus:ring-orange-400/35 focus:border-orange-300', borderFocus: 'focus:border-orange-400', badgeClass: 'bg-gradient-to-r from-orange-500/20 via-red-500/15 to-orange-500/20 text-orange-200 border-orange-400/45 backdrop-blur-md', selection: 'selection:bg-orange-500 selection:text-white', pageShell: 'bg-[#050507] text-orange-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(249,115,22,0.16),transparent)]', heroShell: 'bg-[radial-gradient(circle_at_top,rgba(249,115,22,0.18),rgba(14,11,10,0.96)_62%,rgba(5,5,7,1)_100%)] border-orange-400/25', cardSurface: 'bg-gradient-to-b from-[#17120d] via-[#0f0c09] to-[#080706] border-orange-500/30 shadow-2xl shadow-black/75 hover:border-orange-300/80 hover:shadow-orange-500/15', panelSurface: 'bg-gradient-to-b from-[#16110c]/92 to-[#0c0907]/95 border-orange-400/35 shadow-2xl shadow-black/70 ring-1 ring-orange-400/10 backdrop-blur-xl' },
    blacked: { primaryBg: 'bg-gradient-to-r from-violet-500/95 via-purple-600/95 to-indigo-500/95 text-white shadow-sm shadow-violet-500/25 backdrop-blur-md', primaryHoverBg: 'hover:from-violet-400 hover:via-purple-500 hover:to-indigo-400', primaryText: 'text-violet-400', primaryHoverText: 'hover:text-violet-300', accentText: 'text-violet-300 hover:text-purple-200', inputFocus: 'focus:ring-violet-400/35 focus:border-violet-300', borderFocus: 'focus:border-violet-400', badgeClass: 'bg-gradient-to-r from-violet-500/20 via-purple-500/15 to-violet-500/20 text-violet-200 border-violet-400/45 backdrop-blur-md', selection: 'selection:bg-violet-500 selection:text-white', pageShell: 'bg-[#050507] text-violet-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(139,92,246,0.17),transparent)]', heroShell: 'bg-[radial-gradient(circle_at_top,rgba(139,92,246,0.19),rgba(11,10,17,0.96)_62%,rgba(5,5,7,1)_100%)] border-violet-400/25', cardSurface: 'bg-gradient-to-b from-[#120f1a] via-[#0c0a12] to-[#07060a] border-violet-500/30 shadow-2xl shadow-black/75 hover:border-violet-300/80 hover:shadow-violet-500/15', panelSurface: 'bg-gradient-to-b from-[#110e18]/92 to-[#09080e]/95 border-violet-400/35 shadow-2xl shadow-black/70 ring-1 ring-violet-400/10 backdrop-blur-xl' },
    blackedraw: { primaryBg: 'bg-gradient-to-r from-indigo-500/95 via-blue-600/95 to-sky-500/95 text-white shadow-sm shadow-indigo-500/25 backdrop-blur-md', primaryHoverBg: 'hover:from-indigo-400 hover:via-blue-500 hover:to-sky-400', primaryText: 'text-indigo-400', primaryHoverText: 'hover:text-indigo-300', accentText: 'text-indigo-300 hover:text-sky-200', inputFocus: 'focus:ring-indigo-400/35 focus:border-indigo-300', borderFocus: 'focus:border-indigo-400', badgeClass: 'bg-gradient-to-r from-indigo-500/20 via-blue-500/15 to-indigo-500/20 text-indigo-200 border-indigo-400/45 backdrop-blur-md', selection: 'selection:bg-indigo-500 selection:text-white', pageShell: 'bg-[#050507] text-indigo-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(99,102,241,0.17),transparent)]', heroShell: 'bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.19),rgba(10,12,19,0.96)_62%,rgba(5,5,7,1)_100%)] border-indigo-400/25', cardSurface: 'bg-gradient-to-b from-[#0e121c] via-[#090c13] to-[#06070b] border-indigo-500/30 shadow-2xl shadow-black/75 hover:border-indigo-300/80 hover:shadow-indigo-500/15', panelSurface: 'bg-gradient-to-b from-[#0d111a]/92 to-[#080a10]/95 border-indigo-400/35 shadow-2xl shadow-black/70 ring-1 ring-indigo-400/10 backdrop-blur-xl' },
    performers: { primaryBg: 'bg-gradient-to-r from-rose-500/95 via-fuchsia-500/95 to-pink-500/95 text-white shadow-sm shadow-rose-500/25 backdrop-blur-md', primaryHoverBg: 'hover:from-rose-400 hover:via-fuchsia-400 hover:to-pink-400', primaryText: 'text-rose-400', primaryHoverText: 'hover:text-rose-300', accentText: 'text-rose-300 hover:text-fuchsia-200', inputFocus: 'focus:ring-rose-400/35 focus:border-rose-300', borderFocus: 'focus:border-rose-400', badgeClass: 'bg-gradient-to-r from-rose-500/20 via-fuchsia-500/15 to-rose-500/20 text-rose-200 border-rose-400/45 backdrop-blur-md', selection: 'selection:bg-rose-500 selection:text-white', pageShell: 'bg-[#050507] text-rose-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(244,63,94,0.15),transparent)]', heroShell: 'bg-[radial-gradient(circle_at_top,rgba(244,63,94,0.17),rgba(13,10,16,0.96)_62%,rgba(5,5,7,1)_100%)] border-rose-400/25', cardSurface: 'bg-gradient-to-b from-[#161015] via-[#0e0a0d] to-[#080608] border-rose-500/30 shadow-2xl shadow-black/75 hover:border-rose-300/80 hover:shadow-rose-500/15', panelSurface: 'bg-gradient-to-b from-[#150f14]/92 to-[#0b080b]/95 border-rose-400/35 shadow-2xl shadow-black/70 ring-1 ring-rose-400/10 backdrop-blur-xl' },
    watchlist: { primaryBg: 'bg-gradient-to-r from-rose-500/95 via-pink-500/95 to-fuchsia-500/95 text-white shadow-sm shadow-rose-500/25 backdrop-blur-md', primaryHoverBg: 'hover:from-rose-400 hover:via-pink-400 hover:to-fuchsia-400', primaryText: 'text-rose-400', primaryHoverText: 'hover:text-rose-300', accentText: 'text-rose-300 hover:text-pink-200', inputFocus: 'focus:ring-rose-400/35 focus:border-rose-300', borderFocus: 'focus:border-rose-400', badgeClass: 'bg-gradient-to-r from-rose-500/20 via-pink-500/15 to-rose-500/20 text-rose-200 border-rose-400/45 backdrop-blur-md', selection: 'selection:bg-rose-500 selection:text-white', pageShell: 'bg-[#050507] text-rose-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(244,63,94,0.16),transparent)]', heroShell: 'bg-[radial-gradient(circle_at_top,rgba(244,63,94,0.18),rgba(13,10,16,0.96)_62%,rgba(5,5,7,1)_100%)] border-rose-400/25', cardSurface: 'bg-gradient-to-b from-[#161015] via-[#0e0a0d] to-[#080608] border-rose-500/30 shadow-2xl shadow-black/75 hover:border-rose-300/80 hover:shadow-rose-500/15', panelSurface: 'bg-gradient-to-b from-[#150f14]/92 to-[#0b080b]/95 border-rose-400/35 shadow-2xl shadow-black/70 ring-1 ring-rose-400/10 backdrop-blur-xl' },
    watchlater: { primaryBg: 'bg-gradient-to-r from-sky-500/95 via-cyan-500/95 to-blue-500/95 text-zinc-950 shadow-sm shadow-sky-500/25 backdrop-blur-md', primaryHoverBg: 'hover:from-sky-400 hover:via-cyan-400 hover:to-blue-400', primaryText: 'text-sky-400', primaryHoverText: 'hover:text-sky-300', accentText: 'text-sky-300 hover:text-cyan-200', inputFocus: 'focus:ring-sky-400/35 focus:border-sky-300', borderFocus: 'focus:border-sky-400', badgeClass: 'bg-gradient-to-r from-sky-500/20 via-cyan-500/15 to-sky-500/20 text-sky-200 border-sky-400/45 backdrop-blur-md', selection: 'selection:bg-sky-400 selection:text-zinc-950', pageShell: 'bg-[#050507] text-sky-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(14,165,233,0.16),transparent)]', heroShell: 'bg-[radial-gradient(circle_at_top,rgba(14,165,233,0.18),rgba(10,13,18,0.96)_62%,rgba(5,5,7,1)_100%)] border-sky-400/25', cardSurface: 'bg-gradient-to-b from-[#0d141c] via-[#090d13] to-[#06080b] border-sky-500/30 shadow-2xl shadow-black/75 hover:border-sky-300/80 hover:shadow-sky-500/15', panelSurface: 'bg-gradient-to-b from-[#0c131a]/92 to-[#080b10]/95 border-sky-400/35 shadow-2xl shadow-black/70 ring-1 ring-sky-400/10 backdrop-blur-xl' }
  };

  const publicPalette = STUDIO_VAULT_PALETTES[currentTab] || STUDIO_VAULT_PALETTES.home;
  const isLightMode = !isPrivateTokenActive && !darkMode;

  const brandPrimaryBg = isPrivateTokenActive ? 'bg-gradient-to-r from-amber-400/95 via-amber-500/95 to-yellow-400/95 text-zinc-950 shadow-sm shadow-amber-500/25 backdrop-blur-md' : publicPalette.primaryBg;
  const brandPrimaryHoverBg = isPrivateTokenActive ? 'hover:from-amber-300 hover:via-amber-400 hover:to-yellow-300' : publicPalette.primaryHoverBg;
  const brandPrimaryText = isPrivateTokenActive ? 'text-amber-400' : isLightMode ? 'text-rose-700' : publicPalette.primaryText;
  const brandPrimaryHoverText = isPrivateTokenActive ? 'hover:text-amber-300' : isLightMode ? 'hover:text-rose-800' : publicPalette.primaryHoverText;
  const brandAccentText = isPrivateTokenActive ? 'text-amber-300 hover:text-yellow-200' : isLightMode ? 'text-rose-700 hover:text-rose-900' : publicPalette.accentText;
  const brandInputFocus = isPrivateTokenActive ? 'focus:ring-amber-400/35 focus:border-amber-300' : publicPalette.inputFocus;
  const brandBorderFocus = isPrivateTokenActive ? 'focus:border-amber-400' : publicPalette.borderFocus;
  const brandBadgeClass = isPrivateTokenActive ? 'bg-gradient-to-r from-amber-500/20 via-yellow-500/15 to-amber-500/20 text-amber-200 border-amber-400/45 shadow-inner shadow-amber-400/10 backdrop-blur-md' : isLightMode ? 'bg-white/70 text-slate-900 border-slate-300/80 backdrop-blur-md' : publicPalette.badgeClass;
  const brandSelectionClass = isPrivateTokenActive ? 'selection:bg-amber-400 selection:text-zinc-950' : publicPalette.selection;
  const pageShellSurface = isPrivateTokenActive ? 'bg-[#050507] text-amber-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(245,158,11,0.16),transparent)]' : isLightMode ? 'bg-[#e6eaf0] text-slate-950' : publicPalette.pageShell;
  const headerShellSurface = isPrivateTokenActive ? 'bg-[#07070b]/78 border-amber-400/30 shadow-xl shadow-amber-950/35 ring-1 ring-amber-400/10' : isLightMode ? 'bg-[#eef1f6]/78 border-slate-300/85 shadow-sm ring-1 ring-white/60' : 'bg-[#07070b]/78 border-white/15 shadow-xl shadow-black/50 ring-1 ring-white/10';
  const heroShellSurface = isPrivateTokenActive ? 'bg-[radial-gradient(circle_at_top,rgba(251,191,36,0.18),rgba(12,11,16,0.96)_62%,rgba(5,5,7,1)_100%)] border-amber-400/25' : isLightMode ? 'bg-gradient-to-b from-[#dde3ec] via-[#e2e7ef] to-[#e6eaf0] border-slate-300/90' : publicPalette.heroShell;
  const cardSurfaceDefault = isPrivateTokenActive ? 'bg-gradient-to-b from-[#15120d] via-[#0e0c09] to-[#080706] border-amber-500/30 shadow-2xl shadow-black/75 hover:border-amber-300/80 hover:shadow-amber-500/15' : isLightMode ? 'bg-[#f4f6fa] border-slate-300/90 shadow-sm hover:border-slate-400 hover:shadow-md' : publicPalette.cardSurface;
  const panelSurface = isPrivateTokenActive ? 'bg-gradient-to-b from-[#14110c]/92 to-[#0b0a08]/95 border-amber-400/35 shadow-2xl shadow-black/70 ring-1 ring-amber-400/10 backdrop-blur-xl' : isLightMode ? 'bg-[#f1f4f9]/90 border-slate-300/90 shadow-sm ring-1 ring-white/60 backdrop-blur-xl' : publicPalette.panelSurface;
  const lightInputSurface = 'bg-white/75 border-slate-300/90 text-slate-950 placeholder-slate-500 focus:bg-white/95 backdrop-blur-md';
  const lightDividerBorder = isLightMode ? 'border-slate-300/90' : 'border-slate-800';
  const headingTextClass = isPrivateTokenActive ? 'text-amber-100' : isLightMode ? 'text-slate-950' : 'text-white';
  const secondaryButtonClass = isLightMode
    ? 'bg-white/72 border-slate-300/85 text-slate-900 hover:bg-white/92 backdrop-blur-md shadow-2xs ring-1 ring-white/60'
    : 'bg-white/8 border-white/15 text-slate-200 hover:bg-white/14 backdrop-blur-md shadow-2xs';
  const headerGroupSurface = isPrivateTokenActive
    ? 'bg-zinc-900/65 border border-amber-500/25 backdrop-blur-md ring-1 ring-white/5'
    : isLightMode
    ? 'bg-white/65 border border-slate-300/80 backdrop-blur-md ring-1 ring-white/60'
    : 'bg-white/8 border border-white/15 backdrop-blur-md ring-1 ring-white/5';

  const performerRecapSummary = useMemo(() => {
    const groups = [
      { id: 'favourites', label: 'Favourites', captionPhrase: 'my favourites are', stars: followedPerformers },
      ...PERFORMER_TIER_RANKS.map((tier) => ({
        id: tier.id,
        label: tier.label,
        captionPhrase: tier.id === 'GOAT' ? 'my GOATs are' : tier.id === 'Generational' ? 'my generational stars are' : tier.id === 'Personal Favourite' ? 'my personal favourites are' : 'my underrated picks are',
        stars: sortedPerformersList.filter((name) => performerMeta[name]?.rank === tier.id)
      }))
    ];
    const selectedGroups = groups.filter((g) => recapSelectedAttributes.includes(g.id));
    const combinedNames = Array.from(new Set(selectedGroups.flatMap((g) => g.stars)));
    const captionLines = selectedGroups.filter((g) => g.stars.length > 0).map((g) => `${g.captionPhrase} ${g.stars.join(', ')}`);
    const captionText = captionLines.length > 0 ? captionLines.join(' • ') : combinedNames.length > 0 ? `my picks are ${combinedNames.join(', ')}` : '';
    return { groups, selectedGroups, combinedNames, captionText };
  }, [sortedPerformersList, followedPerformers, performerMeta, recapSelectedAttributes]);

  const groupedSceneRequests = useMemo(() => {
    const filtered = sceneRequests.filter((req) => {
      const studioMatches = sceneRequestListFilter === 'all' || (req.studio || 'any') === sceneRequestListFilter;
      const isBrokenReport = req.kind === 'broken_link' || /^\[(Broken Link|Incorrect Gallery Link)\]/i.test(req.text || '');
      const kindMatches = sceneRequestKindFilter === 'all' || (sceneRequestKindFilter === 'reports' && isBrokenReport) || (sceneRequestKindFilter === 'suggestions' && !isBrokenReport);
      return studioMatches && kindMatches;
    });
    const groups = {};
    filtered.forEach((req) => {
      const key = req.studio || 'any';
      if (!groups[key]) groups[key] = [];
      groups[key].push(req);
    });
    return groups;
  }, [sceneRequests, sceneRequestListFilter, sceneRequestKindFilter]);

  const vaultReportCount = useMemo(
    () => sceneRequests.filter((req) => req.kind === 'broken_link' || /^\[(Broken Link|Incorrect Gallery Link)\]/i.test(req.text || '')).length,
    [sceneRequests]
  );

  const performerInsights = useMemo(() => {
    if (!selectedPerformerFilter) return null;
    const scenes = performersMap[selectedPerformerFilter] || [];
    const studioCounts = {};
    const coStarCounts = {};
    const years = [];
    scenes.forEach((scene) => {
      studioCounts[scene.studio] = (studioCounts[scene.studio] || 0) + 1;
      const yr = parseInt(scene.dateStr.substring(0, 4), 10);
      if (yr >= 2000) years.push(yr);
      scene.performers.forEach((coStar) => {
        if (coStar !== selectedPerformerFilter) coStarCounts[coStar] = (coStarCounts[coStar] || 0) + 1;
      });
    });
    const coStars = Object.entries(coStarCounts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([name, count]) => ({ name, count }));
    const activeYears = years.length > 0 ? (Math.min(...years) === Math.max(...years) ? `${Math.min(...years)}` : `${Math.min(...years)} – ${Math.max(...years)}`) : null;
    let filteredScenes = scenes;
    if (selectedPerformerStudioFilter !== 'all') filteredScenes = filteredScenes.filter((s) => s.studio === selectedPerformerStudioFilter);
    if (selectedCoStarFilter) filteredScenes = filteredScenes.filter((s) => s.performers.includes(selectedCoStarFilter));
    return { scenes: sortItemsList(filteredScenes, 'date_desc'), totalCount: scenes.length, studioCounts, coStars, activeYears };
  }, [selectedPerformerFilter, selectedPerformerStudioFilter, selectedCoStarFilter, performersMap]);

  const filteredLiveChannels = useMemo(() => {
    let list = [...liveChannels];
    if (liveSearchQuery.trim().length > 0) {
      const q = liveSearchQuery.toLowerCase().trim();
      list = list.filter((c) => getChannelDisplayName(c).toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      const aPinned = pinnedChannelIds.includes(a.id) ? 0 : 1;
      const bPinned = pinnedChannelIds.includes(b.id) ? 0 : 1;
      return aPinned !== bPinned ? aPinned - bPinned : a.id - b.id;
    });
    return list;
  }, [liveChannels, liveSearchQuery, getChannelDisplayName, pinnedChannelIds]);

  const activeLiveChannel = liveChannels[currentLiveChannelIndex] || liveChannels[0] || null;

  const commandPaletteItems = useMemo(() => {
    const q = commandQuery.toLowerCase().trim();
    const actions = [
      { id: 'nav-home', group: 'Navigate', label: 'Home & Catalog', icon: <Home className="w-4 h-4" />, run: () => switchTab('home'), shortcut: '1' },
      { id: 'nav-live', group: 'Navigate', label: 'Live TV & Multi-Grid', icon: <Radio className="w-4 h-4 text-red-500" />, run: () => switchTab('live'), shortcut: '2' },
      { id: 'nav-lucky', group: 'Navigate', label: 'Feeling Lucky Shuffle', icon: <Dices className="w-4 h-4 text-amber-500" />, run: () => switchTab('lucky'), shortcut: '3' },
      { id: 'nav-perf', group: 'Navigate', label: 'Performers Directory', icon: <Users className="w-4 h-4" />, run: () => switchTab('performers'), shortcut: '4' },
      ...(canAccessBookmarkLists
        ? [
            { id: 'nav-watchlist', group: 'Library', label: `Watched Scenes (${watchedLinksUnion.length})`, icon: <Heart className="w-4 h-4 text-rose-500" />, run: () => switchTab('watchlist'), shortcut: '5' },
            { id: 'nav-watchlater', group: 'Library', label: `Watch Later (${watchLater.length})`, icon: <Clock className="w-4 h-4 text-sky-500" />, run: () => switchTab('watchlater') }
          ]
        : []),
      ...STUDIO_IDS.map((st) => ({
        id: `studio-${st}`,
        group: 'Studios',
        label: `${st.toUpperCase()} Archive`,
        meta: `${studioSceneCounts[st] || 0} scenes`,
        icon: <span className={`w-2.5 h-2.5 rounded-full ${STUDIO_FILTER_COLORS[st]?.dot || 'bg-slate-400'}`} />,
        run: () => switchTab(st)
      })),
      {
        id: 'pref-nav',
        group: 'Preferences',
        label: bottomNavMode ? 'Switch to Top Bar Navigation' : 'Switch to Bottom Bar Navigation',
        icon: bottomNavMode ? <PanelTop className="w-4 h-4" /> : <PanelBottom className="w-4 h-4" />,
        run: () => {
          setBottomNavMode((prev) => !prev);
          setCommandPaletteOpen(false);
          showToast(!bottomNavMode ? 'Bottom Bar Navigation enabled' : 'Top Bar Navigation enabled');
        }
      },
      ...(!isPrivateTokenActive
        ? [
            {
              id: 'pref-theme',
              group: 'Preferences',
              label: darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode',
              icon: darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />,
              run: () => {
                setDarkMode((prev) => !prev);
                setCommandPaletteOpen(false);
              }
            }
          ]
        : []),
      {
        id: 'pref-shortcuts',
        group: 'Preferences',
        label: 'View Keyboard Shortcuts',
        icon: <Keyboard className="w-4 h-4" />,
        run: () => {
          setCommandPaletteOpen(false);
          setShortcutsModalOpen(true);
        },
        shortcut: '?'
      }
    ];

    const matchedActions = q
      ? actions.filter((a) => a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q))
      : actions;

    const matchedPerformers = q
      ? sortedPerformersList
          .filter((name) => name.toLowerCase().includes(q))
          .slice(0, 6)
          .map((name) => ({
            id: `perf-${name}`,
            group: 'Performers',
            label: name,
            meta: `${(performersMap[name] || []).length} scenes`,
            icon: <Users className="w-3.5 h-3.5" />,
            run: () => selectPerformer(name)
          }))
      : [];

    return [...matchedActions, ...matchedPerformers];
  }, [
    commandQuery,
    canAccessBookmarkLists,
    watchedLinksUnion.length,
    watchLater.length,
    studioSceneCounts,
    bottomNavMode,
    isPrivateTokenActive,
    darkMode,
    sortedPerformersList,
    performersMap,
    switchTab,
    selectPerformer,
    showToast
  ]);

  const renderCompactSceneRow = (item, options = {}) => {
    const ratingKey = item.link || item.id;
    const currentRating = sceneRatings[ratingKey] || 0;
    const isFav = favorites.includes(item.link);
    const isWatchLater = watchLater.includes(item.link);
    const isWatchLaterLocked = isWatchLater && isPublicRemovalLocked;
    const isFavLocked = isFav && isPublicRemovalLocked;
    const galleryHref = item.galleryLink || buildGalleryUrl(item);
    const cleanTitle = cleanTrailingHyphens(item.sceneTitle);
    const studioColors = STUDIO_FILTER_COLORS[item.studio];
    const itemSelectId = item.id || item.uid;
    const isSelected = Boolean(options.selectable && options.selectedIds?.includes(itemSelectId));

    return (
      <div
        key={item.uid}
        className={`px-3 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition ${
          isSelected
            ? 'bg-amber-500/12'
            : isPrivateTokenActive
            ? 'hover:bg-amber-500/10'
            : darkMode
            ? 'hover:bg-white/6'
            : 'hover:bg-white/65'
        }`}
      >
        <div className="min-w-0 flex-1 flex items-start sm:items-center gap-2">
          {options.selectable && (
            <button
              type="button"
              onClick={() => options.onToggleSelect?.(itemSelectId)}
              className="shrink-0 mt-0.5 sm:mt-0 text-amber-300 hover:text-amber-200"
              title={isSelected ? 'Deselect' : 'Select for playlist'}
            >
              {isSelected ? <CheckSquare className="w-4 h-4 text-amber-400" /> : <Square className="w-4 h-4 opacity-60" />}
            </button>
          )}
          <div className="min-w-0 flex-1">
            <p
              style={displayTitleStyle}
              className={`text-xs font-extrabold truncate ${isPrivateTokenActive ? 'text-amber-50' : darkMode ? 'text-white' : 'text-slate-950'}`}
              title={cleanTitle}
            >
              {cleanTitle}
            </p>
            <p className={`text-[11px] sm:text-[10px] mt-0.5 leading-snug break-words ${isPrivateTokenActive ? 'text-amber-200/60' : darkMode ? 'text-slate-400' : 'text-slate-700'}`}>
              <span
                className={`uppercase font-extrabold px-1.5 py-0.5 rounded border mr-1 text-[9px] ${
                  isLightMode ? studioColors?.inactiveLight || 'bg-slate-200 text-slate-800 border-slate-300' : studioColors?.inactiveDark || 'bg-slate-800 text-slate-300 border-slate-700'
                }`}
              >
                {item.studio}
              </span>
              {item.performers.length > 0
                ? item.performers.map((perf, idx) => (
                    <React.Fragment key={perf + idx}>
                      {idx > 0 && ', '}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          selectPerformer(perf);
                        }}
                        className={`hover:underline cursor-pointer font-bold ${brandAccentText}`}
                      >
                        {perf}
                      </button>
                    </React.Fragment>
                  ))
                : item.dateStr}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-1.5 shrink-0">
          {canAccessBookmarkLists && (
            <>
              <button
                type="button"
                onClick={() => toggleWatchLater(item.link)}
                aria-disabled={isWatchLaterLocked}
                className={`p-1.5 rounded-lg border transition backdrop-blur-sm ${isWatchLaterLocked ? 'text-sky-500/80 border-sky-500/20 cursor-not-allowed' : isWatchLater ? 'text-sky-500 bg-sky-500/12 border-sky-500/30' : darkMode ? 'text-slate-300 border-white/10 hover:bg-white/10 hover:text-sky-400' : 'text-slate-700 border-slate-300/70 bg-white/60 hover:bg-white hover:text-sky-700'}`}
                title={isWatchLater ? 'In Watch Later' : 'Add to Watch Later'}
              >
                <Clock className={`w-3.5 h-3.5 ${isWatchLater ? 'fill-sky-500/20' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => toggleFavorite(item.link)}
                aria-disabled={isFavLocked}
                className={`p-1.5 rounded-lg border transition backdrop-blur-sm ${isFavLocked ? 'text-rose-500/80 border-rose-500/20 cursor-not-allowed' : isFav ? 'text-rose-500 bg-rose-500/12 border-rose-500/30' : darkMode ? 'text-slate-300 border-white/10 hover:bg-white/10 hover:text-rose-400' : 'text-slate-700 border-slate-300/70 bg-white/60 hover:bg-white hover:text-rose-700'}`}
                title={isFav ? 'Hearted in Watched' : 'Heart scene'}
              >
                <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-rose-500' : ''}`} />
              </button>
            </>
          )}
          <select
            value={currentRating > 0 ? String(currentRating) : ''}
            onChange={(e) => {
              if (e.target.value) rateScene(ratingKey, Number(e.target.value));
            }}
            aria-label={`Rate ${cleanTitle}`}
            className={`px-1.5 py-1 rounded-lg border text-[10px] font-extrabold focus:outline-none backdrop-blur-md ${isPrivateTokenActive || darkMode ? 'bg-white/10 border-white/15 text-amber-300' : 'bg-amber-100/80 border-amber-300/80 text-amber-950'}`}
          >
            <option value="">Rate</option>
            {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={String(n)}>
                {n}/10
              </option>
            ))}
          </select>
          <a
            href={item.link || '#'}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => options.closeQuickSearch && setQuickSearchOpen(false)}
            className={`p-1.5 rounded-lg border transition backdrop-blur-sm ${isPrivateTokenActive || darkMode ? 'bg-white/10 hover:bg-white/18 text-slate-200 border-white/15' : 'bg-white/75 hover:bg-white text-slate-900 border-slate-300/80'}`}
            title="Watch Scene"
          >
            <Play className="w-3.5 h-3.5" />
          </a>
          <a
            href={galleryHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => options.closeQuickSearch && setQuickSearchOpen(false)}
            className={`p-1.5 rounded-lg border transition backdrop-blur-sm ${isPrivateTokenActive || darkMode ? 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-500/35' : 'bg-amber-100/80 hover:bg-amber-200/90 text-amber-950 border-amber-300/80'}`}
            title="Open Gallery"
          >
            <Images className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    );
  };

  const renderSceneCard = (item, isSpotlight = false, adaptToStudio = false, selectionOptions = null) => {
    const ratingKey = item.link || item.id;
    const currentRating = sceneRatings[ratingKey] || 0;
    const currentReviews = Array.isArray(sceneReviews[ratingKey]) ? sceneReviews[ratingKey] : [];
    const draftText = reviewDrafts[ratingKey] || '';
    const isFav = favorites.includes(item.link);
    const isWatchLater = watchLater.includes(item.link);
    const isWatchLaterLocked = isWatchLater && isPublicRemovalLocked;
    const isFavLocked = isFav && isPublicRemovalLocked;
    const studioColors = STUDIO_FILTER_COLORS[item.studio];
    const galleryHref = item.galleryLink || buildGalleryUrl(item);
    const cleanTitle = cleanTrailingHyphens(item.sceneTitle);
    const itemSelectId = item.id || item.uid;
    const isSelectedForPlaylist = Boolean(selectionOptions?.enabled && selectionOptions.selectedIds?.includes(itemSelectId));

    const cardSurfaceClass = isSpotlight
      ? isPrivateTokenActive || darkMode
        ? 'bg-gradient-to-b from-[#1a243b] to-[#131c2e] border-amber-400/60 shadow-lg shadow-amber-500/10 hover:border-amber-400'
        : 'bg-gradient-to-b from-amber-100/90 to-[#f4f6fa] border-amber-400 shadow-sm hover:border-amber-500'
      : adaptToStudio && !isPrivateTokenActive && studioColors
      ? isLightMode
        ? studioColors.cardLight
        : studioColors.cardDark
      : cardSurfaceDefault;

    const titleHoverClass = isPrivateTokenActive
      ? 'text-amber-50 group-hover:text-amber-300'
      : adaptToStudio && studioColors
      ? isLightMode
        ? `text-slate-950 ${studioColors.titleHoverLight}`
        : `text-white ${studioColors.titleHoverDark}`
      : darkMode
      ? 'text-white group-hover:text-rose-400'
      : 'text-slate-950 group-hover:text-rose-700';

    const performerLinkClass = isPrivateTokenActive
      ? 'text-amber-300 hover:text-yellow-200'
      : adaptToStudio && studioColors
      ? isLightMode
        ? studioColors.perfTextLight
        : studioColors.perfTextDark
      : brandAccentText;

    return (
      <div
        key={item.uid}
        className={`relative border rounded-2xl overflow-hidden transition duration-300 flex flex-col justify-between group ${cardSurfaceClass} ${isSelectedForPlaylist ? 'ring-2 ring-amber-400 border-amber-400' : ''}`}
      >
        <div>
          <SceneCardThumbnail
            galleryUrl={galleryHref}
            title={cleanTitle}
            studio={item.studio}
            isPrivateTokenActive={isPrivateTokenActive}
            isLightMode={isLightMode}
            studioColors={studioColors}
          />
          <div className="p-4 sm:p-5 space-y-2.5 sm:space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                {selectionOptions?.enabled && (
                  <button
                    type="button"
                    onClick={() => selectionOptions.onToggle(itemSelectId)}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold border transition backdrop-blur-md ${
                      isSelectedForPlaylist
                        ? 'bg-amber-400/95 text-zinc-950 border-amber-300'
                        : isLightMode
                        ? 'bg-white/75 text-slate-800 border-slate-300/80 hover:border-amber-500'
                        : 'bg-white/10 text-amber-200 border-amber-500/35 hover:border-amber-400'
                    }`}
                  >
                    {isSelectedForPlaylist ? <CheckSquare className="w-3 h-3" /> : <Square className="w-3 h-3" />}
                    <span>{isSelectedForPlaylist ? 'Selected' : 'Select'}</span>
                  </button>
                )}
                <span
                  className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border tracking-wider backdrop-blur-sm ${
                    isPrivateTokenActive
                      ? 'bg-amber-500/12 text-amber-300 border-amber-500/35'
                      : isLightMode
                      ? studioColors?.inactiveLight || 'bg-slate-200 text-slate-800 border-slate-300'
                      : studioColors?.inactiveDark || 'bg-slate-800 text-slate-200 border-slate-700'
                  }`}
                >
                  {item.studio.toUpperCase()}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    const performerPrefix = item.performers.length > 0 ? `${item.performers.join(', ')} - ` : '';
                    copyTextWithFallback(`${performerPrefix}${cleanTitle}`, `copy-${item.uid}`, 'Copied performer & scene title');
                  }}
                  className={`transition p-1.5 rounded-lg border backdrop-blur-sm ${isPrivateTokenActive || darkMode ? 'text-slate-300 border-white/10 bg-white/5 hover:bg-white/12 hover:text-amber-300' : 'text-slate-700 border-slate-300/70 bg-white/60 hover:bg-white hover:text-emerald-700'}`}
                  title="Copy performer & title"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                {canAccessBookmarkLists && (
                  <>
                    <button
                      type="button"
                      onClick={() => toggleWatchLater(item.link)}
                      aria-disabled={isWatchLaterLocked}
                      className={`transition p-1.5 rounded-lg border backdrop-blur-sm ${isWatchLaterLocked ? 'text-sky-500/80 border-sky-500/20 cursor-not-allowed opacity-85' : isWatchLater ? 'text-sky-500 bg-sky-500/15 border-sky-500/35' : isPrivateTokenActive || darkMode ? 'text-slate-300 border-white/10 bg-white/5 hover:bg-white/12 hover:text-sky-400' : 'text-slate-700 border-slate-300/70 bg-white/60 hover:bg-white hover:text-sky-700'}`}
                      title={isWatchLaterLocked ? 'Locked in Watch Later (public mode)' : isWatchLater ? 'Remove from Watch Later' : 'Save for Watch Later'}
                    >
                      <Clock className={`w-3.5 h-3.5 ${isWatchLater ? 'fill-sky-500/20' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(item.link)}
                      aria-disabled={isFavLocked}
                      className={`transition p-1.5 rounded-lg border backdrop-blur-sm ${isFavLocked ? 'text-rose-500/80 border-rose-500/20 cursor-not-allowed opacity-85' : isFav ? 'text-rose-500 bg-rose-500/15 border-rose-500/35' : isPrivateTokenActive || darkMode ? 'text-slate-300 border-white/10 bg-white/5 hover:bg-white/12 hover:text-rose-400' : 'text-slate-700 border-slate-300/70 bg-white/60 hover:bg-white hover:text-rose-700'}`}
                      title={isFavLocked ? 'Locked in Watched (public mode)' : isFav ? 'Remove heart from Watched' : 'Heart scene in Watched'}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="space-y-1 pt-0.5">
              <h4 style={displayTitleStyle} className={`text-sm sm:text-[15px] font-extrabold transition leading-snug break-words ${titleHoverClass}`}>
                {cleanTitle}
              </h4>
              <p className={`text-[11px] sm:text-xs font-medium ${isPrivateTokenActive ? 'text-amber-200/60' : darkMode ? 'text-slate-400' : 'text-slate-700'}`}>
                <span className={isPrivateTokenActive ? 'text-amber-100/90' : darkMode ? 'text-slate-300' : 'text-slate-900 font-semibold'}>
                  {item.dateStr}
                </span>{' '}
                &bull;{' '}
                <span>
                  {item.performers.length > 0
                    ? item.performers.map((perf, idx) => (
                        <React.Fragment key={perf + idx}>
                          {idx > 0 && ', '}
                          <span onClick={() => selectPerformer(perf)} className={`hover:underline cursor-pointer transition font-semibold ${performerLinkClass}`}>
                            {perf}
                          </span>
                        </React.Fragment>
                      ))
                    : 'Solo / Unknown'}
                </span>
              </p>
            </div>

            <div className={`flex items-center justify-between gap-2 pt-2 border-t ${isPrivateTokenActive ? 'border-amber-500/20' : isLightMode ? 'border-slate-300/80' : 'border-slate-800/70'}`}>
              <div className="flex items-center gap-1 flex-wrap" role="group" aria-label={`Rate ${cleanTitle} from 1 to 10`}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((scoreVal) => {
                  const isSelected = scoreVal === currentRating;
                  const isFilled = currentRating > 0 && scoreVal <= currentRating;
                  return (
                    <button
                      key={scoreVal}
                      type="button"
                      onClick={() => rateScene(ratingKey, scoreVal)}
                      className={`w-5 h-5 rounded-md text-[10px] font-extrabold transition flex items-center justify-center backdrop-blur-xs ${
                        isSelected
                          ? 'bg-amber-400/95 text-slate-950 shadow-2xs scale-105 ring-1 ring-amber-500'
                          : isFilled
                          ? isPrivateTokenActive || darkMode
                            ? 'bg-amber-400/22 text-amber-300 hover:bg-amber-400/35'
                            : 'bg-amber-200/90 text-amber-950 hover:bg-amber-300/90'
                          : isPrivateTokenActive
                          ? 'bg-white/8 text-amber-200/60 hover:bg-white/15 hover:text-amber-300'
                          : darkMode
                          ? 'bg-white/8 text-slate-400 hover:bg-white/15 hover:text-amber-300'
                          : 'bg-white/70 text-slate-700 hover:bg-amber-100 hover:text-amber-900 border border-slate-300/60'
                      }`}
                      title={`Rate ${scoreVal} out of 10`}
                    >
                      {scoreVal}
                    </button>
                  );
                })}
              </div>
              <span
                className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full shrink-0 backdrop-blur-sm ${
                  currentRating > 0
                    ? isLightMode
                      ? 'bg-amber-100/90 text-amber-900 border border-amber-300'
                      : 'bg-amber-400/18 text-amber-400 border border-amber-400/35'
                    : 'text-slate-500'
                }`}
              >
                {currentRating > 0 ? `${currentRating}/10` : '—/10'}
              </span>
            </div>

            <div className="pt-2 border-t border-violet-500/20 space-y-2">
              <span className={`text-[10px] font-extrabold uppercase tracking-wider ${isPrivateTokenActive ? 'text-amber-300/75' : darkMode ? 'text-violet-300/80' : 'text-violet-900'}`}>
                Notes ({currentReviews.length})
              </span>
              {currentReviews.length > 0 && (
                <div className="space-y-1.5">
                  {currentReviews.map((phrase, idx) => (
                    <div
                      key={`${ratingKey}-rev-${idx}`}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium flex items-start justify-between gap-2 border backdrop-blur-sm ${
                        isPrivateTokenActive
                          ? 'bg-amber-950/35 border-amber-500/30 text-amber-100'
                          : darkMode
                          ? 'bg-violet-950/45 border-violet-500/30 text-violet-100'
                          : 'bg-violet-100/80 border-violet-300 text-violet-950'
                      }`}
                    >
                      <span className="break-words whitespace-pre-wrap leading-relaxed">{phrase}</span>
                      {!isPublicRemovalLocked && (
                        <button
                          type="button"
                          onClick={() => removeSceneReview(ratingKey, idx)}
                          className={`shrink-0 transition pt-0.5 ${isPrivateTokenActive ? 'text-amber-300/70 hover:text-rose-400' : darkMode ? 'text-violet-300/70 hover:text-fuchsia-300' : 'text-violet-700 hover:text-fuchsia-800'}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
              <div className="flex items-end gap-1.5">
                <textarea
                  rows={Math.min(5, Math.max(1, draftText.split('\n').length + Math.floor(draftText.length / 42)))}
                  value={draftText}
                  onChange={(e) => setReviewDrafts((prev) => ({ ...prev, [ratingKey]: e.target.value }))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      addSceneReview(ratingKey, draftText);
                    }
                  }}
                  placeholder="Write a review or note (Enter to post)..."
                  className={`flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium resize-y focus:outline-none focus:ring-2 backdrop-blur-sm ${
                    isPrivateTokenActive
                      ? 'bg-zinc-900/80 border-amber-500/25 text-amber-50 placeholder-amber-200/35 focus:ring-amber-500/25 focus:border-amber-400'
                      : darkMode
                      ? 'bg-violet-950/35 border-violet-500/30 text-violet-50 placeholder-violet-300/45 focus:ring-violet-500/30 focus:border-violet-400'
                      : 'bg-white/75 border-violet-300 text-violet-950 placeholder-violet-600/75 focus:ring-violet-500/20 focus:border-violet-500 focus:bg-white'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => addSceneReview(ratingKey, draftText)}
                  className={`px-2.5 py-1.5 rounded-lg text-[10px] font-extrabold border transition shrink-0 backdrop-blur-md ${
                    isPrivateTokenActive
                      ? 'bg-amber-500/22 hover:bg-amber-500/35 text-amber-200 border-amber-500/40'
                      : darkMode
                      ? 'bg-violet-600/32 hover:bg-violet-600/48 text-violet-100 border-violet-400/40'
                      : 'bg-violet-200/85 hover:bg-violet-300 text-violet-950 border-violet-400'
                  }`}
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="p-3 sm:p-4 pt-0 grid grid-cols-2 gap-2">
          <a
            href={item.link || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className={`w-full py-2.5 px-3 rounded-xl border transition flex items-center justify-center gap-1.5 text-xs font-semibold backdrop-blur-md ${
              isPrivateTokenActive
                ? 'bg-white/8 hover:bg-white/15 text-amber-100 border-amber-500/25'
                : darkMode
                ? 'bg-white/8 hover:bg-white/15 text-slate-200 border-white/15'
                : 'bg-white/75 hover:bg-white text-slate-900 border-slate-300/85 ring-1 ring-white/60'
            }`}
          >
            <Play className="w-3.5 h-3.5 shrink-0" />
            <span>Watch Scene</span>
          </a>
          <a
            href={galleryHref}
            target="_blank"
            rel="noopener noreferrer"
            className={`w-full py-2.5 px-3 rounded-xl border transition flex items-center justify-center gap-1.5 text-xs font-semibold backdrop-blur-md ${
              isPrivateTokenActive
                ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-500/45'
                : darkMode
                ? 'bg-amber-500/14 hover:bg-amber-500/24 text-amber-300 border-amber-500/35'
                : 'bg-amber-100/85 hover:bg-amber-200/95 text-amber-950 border-amber-300/90 ring-1 ring-white/50'
            }`}
          >
            <Images className="w-3.5 h-3.5 shrink-0" />
            <span>Open Gallery</span>
          </a>
        </div>
      </div>
    );
  };

  const primaryDesktopTabs = [
    { id: 'home', label: 'Home', icon: <Home className="w-3.5 h-3.5" /> },
    { id: 'live', label: 'Live TV', icon: <Radio className="w-3.5 h-3.5 text-red-500 animate-pulse" /> },
    { id: 'lucky', label: 'Lucky', icon: <Dices className="w-3.5 h-3.5 text-amber-500" /> },
    { id: 'performers', label: 'Performers', icon: <Users className={`w-3.5 h-3.5 ${isPrivateTokenActive ? 'text-amber-400' : isLightMode ? 'text-rose-700' : publicPalette.primaryText}`} /> }
  ];

  const bottomBarTabs = [
    { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
    { id: 'live', label: 'Live', icon: <Radio className="w-4 h-4" /> },
    { id: 'lucky', label: 'Lucky', icon: <Dices className="w-4 h-4" /> },
    { id: 'performers', label: 'Cast', icon: <Users className="w-4 h-4" /> },
    ...(canAccessBookmarkLists ? [{ id: 'watchlist', label: 'Watched', icon: <Heart className="w-4 h-4" /> }] : [])
  ];

  const hasActiveHomeFilter =
    debouncedSearch.length > 0 || advStudio !== 'all' || advPerformer !== 'all' || advYear !== 'all' || advMonth !== 'all' || smartFilterChip !== 'all';

  const shouldShowHeaderSearch = currentTab !== 'home' || showStickyHomeSearch;
  const isStudioTabActive = STUDIO_IDS.includes(currentTab);

  return (
    <div className={`min-h-screen flex flex-col justify-between ${pageShellSurface} ${brandSelectionClass} transition-colors duration-300`}>
      {/* --- Frosted Sticky Header --- */}
      <header className={`sticky top-0 z-50 backdrop-blur-2xl border-b transition-all duration-300 ${headerShellSurface}`}>
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => switchTab('home')}
              style={displayTitleStyle}
              className={`text-base sm:text-xl font-extrabold tracking-tight ${brandPrimaryText} flex items-center gap-1.5 shrink-0`}
            >
              {isPrivateTokenActive ? <Crown className="w-5 h-5 text-amber-400" /> : <Clapperboard className="w-5 h-5" />}
              <span>{isPrivateTokenActive ? 'VXN VAULT' : 'VXN'}</span>
            </button>

            {!bottomNavMode && (
              <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1 text-xs font-semibold">
                {primaryDesktopTabs.map((tab) => {
                  const isActive = currentTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => switchTab(tab.id)}
                      className={`px-2.5 py-1.5 rounded-xl transition flex items-center gap-1.5 whitespace-nowrap ${
                        isActive
                          ? `${brandPrimaryBg} shadow-2xs font-extrabold ring-1 ring-white/25`
                          : isPrivateTokenActive
                          ? 'text-amber-100/80 hover:bg-amber-500/15 hover:text-amber-200'
                          : darkMode
                          ? 'text-slate-300 hover:bg-white/10 hover:text-white'
                          : 'text-slate-800 hover:bg-white/70 hover:text-slate-950'
                      }`}
                    >
                      {tab.icon}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}

                {/* Studios Dropdown Menu (Frosted Popover) */}
                <div ref={studiosDropdownRef} className="relative">
                  <button
                    type="button"
                    aria-expanded={studiosDropdownOpen}
                    onClick={() => setStudiosDropdownOpen((prev) => !prev)}
                    className={`px-2.5 py-1.5 rounded-xl transition flex items-center gap-1 whitespace-nowrap ${
                      isStudioTabActive
                        ? `${brandPrimaryBg} shadow-2xs font-extrabold ring-1 ring-white/25`
                        : isPrivateTokenActive
                        ? 'text-amber-100/80 hover:bg-amber-500/15 hover:text-amber-200'
                        : darkMode
                        ? 'text-slate-300 hover:bg-white/10 hover:text-white'
                        : 'text-slate-800 hover:bg-white/70 hover:text-slate-950'
                    }`}
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>{isStudioTabActive ? currentTab.toUpperCase() : 'Studios'}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${studiosDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {studiosDropdownOpen && (
                    <div
                      className={`absolute left-0 mt-2 w-60 rounded-2xl border p-2 shadow-2xl z-50 backdrop-blur-2xl ring-1 ${
                        isPrivateTokenActive
                          ? 'bg-[#111016]/88 border-amber-500/35 text-amber-50 ring-amber-400/15'
                          : isLightMode
                          ? 'bg-[#f4f6fa]/88 border-slate-300/90 text-slate-900 ring-white/70'
                          : 'bg-[#0e131f]/88 border-white/15 text-slate-100 ring-white/10'
                      }`}
                    >
                      <p className={`px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${isLightMode ? 'text-slate-500' : 'text-slate-400'}`}>
                        Studio Archives
                      </p>
                      <div className="space-y-0.5 mt-1">
                        {STUDIO_IDS.map((st) => {
                          const isCurrent = currentTab === st;
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => switchTab(st)}
                              className={`w-full px-2.5 py-2 rounded-xl text-xs font-bold flex items-center justify-between transition ${
                                isCurrent
                                  ? `${STUDIO_FILTER_COLORS[st].active}`
                                  : isLightMode
                                  ? 'hover:bg-white/80 text-slate-800'
                                  : 'hover:bg-white/12 text-slate-200'
                              }`}
                            >
                              <span className="flex items-center gap-2 uppercase tracking-wide">
                                <span className={`w-2 h-2 rounded-full ${isCurrent ? 'bg-white' : STUDIO_FILTER_COLORS[st].dot}`} />
                                {st}
                              </span>
                              <span className={`text-[10px] font-semibold ${isCurrent ? 'opacity-90' : 'opacity-60'}`}>
                                {studioSceneCounts[st] || 0}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </nav>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Command Palette Trigger */}
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              className={`hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition backdrop-blur-md ${
                isPrivateTokenActive
                  ? 'bg-zinc-900/70 border-amber-500/25 text-amber-200/85 hover:border-amber-400/60 hover:bg-zinc-900/90'
                  : isLightMode
                  ? 'bg-white/70 border-slate-300/85 text-slate-700 hover:bg-white/95 ring-1 ring-white/60'
                  : 'bg-white/8 border-white/15 text-slate-300 hover:border-white/30 hover:bg-white/14 hover:text-white'
              }`}
              title="Open Command Palette (Cmd/Ctrl + K)"
            >
              <Command className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Jump</span>
              <kbd className={`px-1 py-0.5 rounded text-[9px] font-mono ${isLightMode ? 'bg-white/90 text-slate-600 border border-slate-300' : 'bg-black/40 text-slate-300 border border-white/10'}`}>
                ⌘K
              </kbd>
            </button>

            <div className={`flex items-center gap-0.5 p-0.5 rounded-xl ${headerGroupSurface}`}>
              {shouldShowHeaderSearch && (
                <div ref={topBarSearchContainerRef} className="relative flex items-center">
                  {!quickSearchExpanded && !(currentTab === 'home' && showStickyHomeSearch) ? (
                    <button
                      type="button"
                      onClick={() => {
                        setQuickSearchExpanded(true);
                        setTimeout(() => {
                          topBarSearchInputRef.current?.focus();
                          if (currentTab !== 'home' && quickSearchQuery.trim().length > 0) setQuickSearchOpen(true);
                        }, 20);
                      }}
                      className={`p-1.5 rounded-lg transition ${isPrivateTokenActive ? 'text-amber-300 hover:bg-amber-500/15' : darkMode ? 'text-slate-300 hover:bg-white/10 hover:text-white' : 'text-slate-800 hover:bg-white/75'}`}
                      title="Smart Quick Search (Press /)"
                      aria-label="Open smart quick catalog search"
                    >
                      <Search className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <div className="relative flex items-center">
                      <Search className="w-3.5 h-3.5 absolute left-2 text-slate-500 pointer-events-none" />
                      <input
                        ref={topBarSearchInputRef}
                        type="text"
                        value={currentTab === 'home' ? searchInput : quickSearchQuery}
                        onFocus={() => {
                          if (currentTab !== 'home' && quickSearchQuery.trim().length > 0) setQuickSearchOpen(true);
                        }}
                        onChange={(e) => {
                          if (currentTab === 'home') syncHomeSearchQuery(e.target.value);
                          else handleQuickTopBarSearch(e.target.value);
                        }}
                        placeholder={currentTab === 'home' ? 'Search scenes...' : 'Smart search...'}
                        aria-label="Compact catalog search"
                        className={`w-32 sm:w-52 pl-7 pr-6 py-1 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 ${brandInputFocus} transition-all duration-200 backdrop-blur-md ${
                          isPrivateTokenActive ? 'bg-zinc-950/85 text-amber-50 placeholder-amber-200/40' : darkMode ? 'bg-[#131c2e]/85 text-white placeholder-slate-400' : 'bg-white/85 text-slate-950 placeholder-slate-500'
                        }`}
                      />
                      {(currentTab === 'home' ? searchInput.length > 0 : true) && (
                        <button
                          type="button"
                          onClick={() => {
                            if (currentTab === 'home') syncHomeSearchQuery('');
                            else {
                              setQuickSearchQuery('');
                              setQuickSearchOpen(false);
                              setQuickSearchExpanded(false);
                            }
                          }}
                          className={`absolute right-1.5 text-slate-500 ${brandPrimaryHoverText} transition`}
                          title="Clear / Close Search"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}

                  {currentTab !== 'home' && quickSearchOpen && quickSearchQuery.trim().length > 0 && (
                    <div
                      className={`fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-14 sm:top-full sm:mt-2 sm:w-[28rem] max-h-[70vh] overflow-y-auto rounded-2xl border shadow-2xl z-50 backdrop-blur-2xl ring-1 ${
                        isPrivateTokenActive ? 'bg-[#111016]/90 border-amber-500/40 text-amber-50 ring-amber-400/15' : darkMode ? 'bg-[#131c2e]/90 border-white/15 text-slate-100 ring-white/10' : 'bg-[#f4f6fa]/90 border-slate-300/90 text-slate-950 ring-white/70'
                      }`}
                    >
                      {quickSearchResults.length === 0 ? (
                        <div className="px-4 py-5 text-center text-xs text-slate-500 font-medium">No matching scenes found.</div>
                      ) : (
                        <div className={`divide-y ${isLightMode ? 'divide-slate-300/70' : 'divide-white/10'}`}>
                          {quickSearchResults.map((item) => renderCompactSceneRow(item, { closeQuickSearch: true }))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setBottomNavMode((prev) => !prev);
                  showToast(!bottomNavMode ? 'Bottom Bar Navigation enabled' : 'Top Bar Navigation enabled');
                }}
                className={`p-1.5 rounded-lg transition ${bottomNavMode ? `${brandPrimaryBg} ring-1 ring-white/25` : isPrivateTokenActive ? 'text-amber-300 hover:bg-amber-500/15' : darkMode ? 'text-slate-300 hover:bg-white/10' : 'text-slate-800 hover:bg-white/75'}`}
                title={bottomNavMode ? 'Switch to Top Bar Navigation' : 'Switch to Bottom Bar Navigation'}
                aria-label="Toggle bottom bar navigation"
              >
                {bottomNavMode ? <PanelBottom className="w-3.5 h-3.5" /> : <PanelTop className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className={`flex items-center gap-0.5 p-0.5 rounded-xl ${headerGroupSurface}`}>
              <a
                href="https://vxngallery.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2 py-1 rounded-lg text-[11px] font-extrabold text-white bg-gradient-to-r from-rose-500/95 via-amber-500/95 to-indigo-500/95 hover:opacity-95 transition flex items-center gap-1 backdrop-blur-md ring-1 ring-white/25 shadow-xs"
                title="Open VXN Gallery"
              >
                <Images className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Gallery</span>
              </a>

              {canAccessBookmarkLists && (
                <>
                  <button
                    type="button"
                    onClick={() => switchTab('watchlater')}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold transition flex items-center gap-1 ${currentTab === 'watchlater' ? 'bg-sky-600/95 text-white ring-1 ring-white/25' : isPrivateTokenActive ? 'text-amber-100 hover:bg-amber-500/15' : darkMode ? 'text-slate-200 hover:bg-white/10' : 'text-sky-900 hover:bg-white/75'}`}
                    title="Watch Later"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>{watchLater.length}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTab('watchlist')}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold transition flex items-center gap-1 ${currentTab === 'watchlist' ? `${brandPrimaryBg} ring-1 ring-white/25` : isPrivateTokenActive ? 'text-amber-300 hover:bg-amber-500/20' : darkMode ? 'text-slate-200 hover:bg-white/10' : 'text-rose-700 hover:bg-white/75'}`}
                    title="Watched Scenes"
                  >
                    <Heart className="w-3.5 h-3.5" />
                    <span>{watchedLinksUnion.length}</span>
                  </button>
                </>
              )}
            </div>

            {/* Admin / Vault dot between Gallery pill and Dark Mode pill */}
            <div className="flex items-center px-0.5">
              {footerDotOpen ? (
                <div className="flex items-center gap-1">
                  <input
                    type="password"
                    value={footerPasscodeInput}
                    onChange={(e) => handleFooterPasscodeChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') setFooterDotOpen(false);
                    }}
                    placeholder="Code"
                    autoFocus
                    className={`w-16 px-2 py-1 rounded-lg border text-[11px] font-medium focus:outline-none backdrop-blur-md ${
                      isLightMode
                        ? lightInputSurface
                        : 'bg-zinc-900/80 border-amber-500/30 text-amber-100 placeholder-amber-200/40'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setFooterDotOpen(false)}
                    className="p-0.5 opacity-70 hover:opacity-100"
                    aria-label="Close passcode input"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    isPrivateTokenActive
                      ? switchSyncProfile(PUBLIC_PROFILE_ID)
                      : setFooterDotOpen(true)
                  }
                  className={`w-2.5 h-2.5 rounded-full transition ${
                    isPrivateTokenActive
                      ? 'bg-amber-400 hover:bg-amber-300 shadow-sm shadow-amber-400/50'
                      : 'bg-slate-400/55 hover:bg-slate-400'
                  }`}
                  title={isPrivateTokenActive ? 'Return to Public Mode' : 'Access'}
                  aria-label="Vault toggle"
                />
              )}
            </div>

            <div className={`flex items-center gap-0.5 p-0.5 rounded-xl ${headerGroupSurface}`}>
              {!isPrivateTokenActive && (
                <button
                  type="button"
                  onClick={() => setDarkMode((prev) => !prev)}
                  className={`p-1.5 rounded-lg transition ${darkMode ? 'text-amber-400 hover:bg-white/10' : 'text-slate-800 hover:bg-white/75'}`}
                  title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                  aria-label="Toggle Dark or Light Mode"
                >
                  {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                </button>
              )}

              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className={`${bottomNavMode ? '' : 'lg:hidden'} p-1.5 rounded-lg transition ${isPrivateTokenActive ? 'text-amber-200 hover:bg-amber-500/15' : darkMode ? 'text-slate-200 hover:bg-white/10' : 'text-slate-900 hover:bg-white/75'}`}
                aria-label="Open Navigation Drawer"
              >
                <Menu className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* --- Frosted Slide-Over Navigation Drawer --- */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside
            aria-label="Navigation menu"
            className={`relative z-10 w-80 max-w-[88vw] h-full border-l shadow-2xl flex flex-col justify-between overflow-y-auto backdrop-blur-2xl ring-1 ${
              isPrivateTokenActive
                ? 'bg-[#0b0a0f]/90 border-amber-500/30 text-amber-50 ring-amber-400/15'
                : isLightMode
                ? 'bg-[#f4f6fa]/88 border-slate-300/90 text-slate-950 ring-white/70'
                : 'bg-[#0b0f19]/88 border-white/15 text-slate-100 ring-white/10'
            }`}
          >
            <div className="p-4 space-y-6">
              <div className={`flex items-center justify-between border-b pb-3 ${lightDividerBorder}`}>
                <span style={displayTitleStyle} className={`text-lg font-extrabold flex items-center gap-2 ${brandPrimaryText}`}>
                  {isPrivateTokenActive ? <Crown className="w-5 h-5 text-amber-400" /> : <Clapperboard className="w-5 h-5" />}
                  <span>{isPrivateTokenActive ? 'VXN VAULT' : 'VXN Menu'}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`p-1.5 rounded-xl border transition backdrop-blur-sm ${isLightMode ? 'bg-white/70 border-slate-300/70 hover:bg-white' : 'bg-white/8 border-white/15 hover:bg-white/15'}`}
                  aria-label="Close Menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setCommandPaletteOpen(true);
                }}
                className={`w-full px-3 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-between transition backdrop-blur-md ${
                  isLightMode ? 'bg-white/75 border-slate-300/85 text-slate-700 hover:bg-white/95' : 'bg-white/8 border-white/15 text-slate-200 hover:bg-white/14'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Search className="w-3.5 h-3.5" /> Quick jump / search...
                </span>
                <kbd className="text-[10px] font-mono opacity-70">⌘K</kbd>
              </button>

              <div className="space-y-1.5">
                <p className={`px-2 text-[10px] font-extrabold uppercase tracking-wider ${isLightMode ? 'text-slate-500' : 'text-slate-400'}`}>
                  Browse
                </p>
                {primaryDesktopTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => switchTab(tab.id)}
                    className={`w-full py-2.5 px-3 rounded-xl text-left text-xs font-bold flex items-center gap-2.5 transition ${
                      currentTab === tab.id ? `${brandPrimaryBg} font-extrabold ring-1 ring-white/25` : isLightMode ? 'hover:bg-white/75 text-slate-900' : 'hover:bg-white/10 text-slate-200'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              <div className="space-y-1.5">
                <p className={`px-2 text-[10px] font-extrabold uppercase tracking-wider ${isLightMode ? 'text-slate-500' : 'text-slate-400'}`}>
                  Studios
                </p>
                <div className="grid grid-cols-1 gap-1">
                  {STUDIO_IDS.map((st) => {
                    const active = currentTab === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => switchTab(st)}
                        className={`w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-between transition ${
                          active ? STUDIO_FILTER_COLORS[st].active : isLightMode ? 'hover:bg-white/75 text-slate-800' : 'hover:bg-white/10 text-slate-200'
                        }`}
                      >
                        <span className="flex items-center gap-2 uppercase tracking-wide">
                          <span className={`w-2 h-2 rounded-full ${active ? 'bg-white' : STUDIO_FILTER_COLORS[st].dot}`} />
                          {st}
                        </span>
                        <span className={`text-[10px] ${active ? 'opacity-90' : 'opacity-60'}`}>{studioSceneCounts[st] || 0}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {canAccessBookmarkLists && (
                <div className="space-y-1.5">
                  <p className={`px-2 text-[10px] font-extrabold uppercase tracking-wider ${isLightMode ? 'text-slate-500' : 'text-slate-400'}`}>
                    Your Library
                  </p>
                  <button
                    type="button"
                    onClick={() => switchTab('watchlist')}
                    className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-between transition ${
                      currentTab === 'watchlist' ? `${brandPrimaryBg} ring-1 ring-white/25` : isLightMode ? 'hover:bg-white/75 text-slate-900' : 'hover:bg-white/10 text-slate-200'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Heart className="w-3.5 h-3.5 text-rose-500" /> Watched Scenes
                    </span>
                    <span className="text-[11px] opacity-80">{watchedLinksUnion.length}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTab('watchlater')}
                    className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-between transition ${
                      currentTab === 'watchlater' ? 'bg-sky-600/95 text-white ring-1 ring-white/25' : isLightMode ? 'hover:bg-white/75 text-slate-900' : 'hover:bg-white/10 text-slate-200'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-sky-500" /> Watch Later
                    </span>
                    <span className="text-[11px] opacity-80">{watchLater.length}</span>
                  </button>
                </div>
              )}
            </div>

            <div className={`p-4 border-t space-y-2 backdrop-blur-md ${lightDividerBorder}`}>
              <button
                type="button"
                onClick={() => {
                  setBottomNavMode((prev) => !prev);
                  showToast(!bottomNavMode ? 'Bottom Bar Navigation enabled' : 'Top Bar Navigation enabled');
                }}
                className={`w-full py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-between ${secondaryButtonClass}`}
              >
                <span className="flex items-center gap-2">
                  {bottomNavMode ? <PanelBottom className="w-3.5 h-3.5" /> : <PanelTop className="w-3.5 h-3.5" />}
                  Navigation Layout
                </span>
                <span className="text-[10px] opacity-75">{bottomNavMode ? 'Bottom' : 'Top'}</span>
              </button>
              {!isPrivateTokenActive && (
                <button
                  type="button"
                  onClick={() => setDarkMode((prev) => !prev)}
                  className={`w-full py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-between ${secondaryButtonClass}`}
                >
                  <span className="flex items-center gap-2">
                    {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
                    Appearance
                  </span>
                  <span className="text-[10px] opacity-75">{darkMode ? 'Dark' : 'Light'}</span>
                </button>
              )}
            </div>
          </aside>
        </div>
      )}

      <main className={`flex-grow ${bottomNavMode ? 'pb-24' : 'pb-20'}`}>
        <section className={`relative border-b pt-9 pb-9 px-4 sm:px-6 overflow-hidden ${heroShellSurface}`}>
          <div className="max-w-4xl mx-auto text-center space-y-5">
            <div className="space-y-2">
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase border ${brandBadgeClass}`}>
                {isPrivateTokenActive && <Crown className="w-3.5 h-3.5 text-amber-400" />}
                <span>{isPrivateTokenActive ? `Private Vault • ${activeTheme.heroText}` : activeTheme.heroText}</span>
              </div>
              <h2
                style={displayTitleStyle}
                className={`text-3xl sm:text-5xl font-extrabold tracking-tight ${
                  isPrivateTokenActive ? 'text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-200' : darkMode ? 'text-white' : 'text-slate-950'
                }`}
              >
                {isPrivateTokenActive ? 'Private Archive & Vault' : 'Find Your Next Scene'}
              </h2>
            </div>

            {currentTab === 'home' && (
              <div ref={homeHeroSearchAnchorRef} className="space-y-4">
                <div className="relative max-w-2xl mx-auto">
                  <div className="relative flex items-center">
                    <Search className="w-4 h-4 sm:w-5 sm:h-5 absolute left-4 text-slate-500 pointer-events-none" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchInput}
                      onChange={(e) => syncHomeSearchQuery(e.target.value)}
                      placeholder="Search performer, studio, title, or studio:vixen rating:>=8... (Press /)"
                      className={`w-full pl-11 pr-24 py-3.5 rounded-2xl text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 ${brandInputFocus} transition shadow-2xs border backdrop-blur-xl ${
                        isPrivateTokenActive
                          ? 'bg-zinc-900/75 border-amber-500/30 text-amber-50 placeholder-amber-200/40'
                          : darkMode
                          ? 'bg-[#131c2e]/78 border-white/15 text-white placeholder-slate-400'
                          : 'bg-[#f4f6fa]/82 border-slate-300/90 text-slate-950 placeholder-slate-500 focus:bg-white/95 ring-1 ring-white/60'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setAdvancedOpen((prev) => !prev)}
                      className={`absolute right-3 p-2 rounded-xl transition flex items-center gap-1 text-xs font-bold backdrop-blur-md ${
                        advancedOpen
                          ? `${brandPrimaryBg} ring-1 ring-white/25`
                          : isPrivateTokenActive
                          ? 'bg-white/10 text-amber-200 border border-amber-500/30 hover:bg-white/18'
                          : isLightMode
                          ? 'bg-white/80 text-slate-900 border border-slate-300/85 hover:bg-white'
                          : darkMode
                          ? 'bg-white/10 text-slate-200 border border-white/15 hover:bg-white/18'
                          : 'bg-white/80 text-slate-700 border border-slate-200 hover:bg-white'
                      }`}
                      title="Toggle Granular Filters"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Filters</span>
                    </button>
                    {searchInput.length > 0 && (
                      <button
                        type="button"
                        onClick={() => syncHomeSearchQuery('')}
                        className={`absolute right-20 sm:right-24 text-slate-500 ${brandPrimaryHoverText} transition`}
                        title="Clear Search"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-center gap-1.5 flex-wrap pt-1">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'has_review', label: 'Has Note' },
                    { id: 'rated_8_plus', label: 'Rated 8+' },
                    { id: 'in_watchlist', label: 'Watched' },
                    { id: 'in_watchlater', label: 'Watch Later' },
                    { id: 'followed_perf', label: `Favourites (${followedPerformers.length})` }
                  ].map((chip) => {
                    const active = smartFilterChip === chip.id;
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => {
                          setSmartFilterChip(chip.id);
                          setHomeVisibleCount(PAGE_BATCH_SIZE);
                        }}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold border transition backdrop-blur-md ${
                          active
                            ? `${brandPrimaryBg} border-white/25 shadow-2xs`
                            : isPrivateTokenActive
                            ? 'bg-white/6 text-amber-100/85 border-amber-500/25 hover:border-amber-400/60 hover:bg-white/12'
                            : isLightMode
                            ? 'bg-white/70 text-slate-800 border-slate-300/85 hover:bg-white/95 hover:text-slate-950 ring-1 ring-white/50'
                            : darkMode
                            ? 'bg-white/7 text-slate-300 border-white/12 hover:border-white/25 hover:bg-white/12'
                            : 'bg-white/75 text-slate-700 border-slate-200 hover:bg-white'
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>

                {advancedOpen && (
                  <div className={`max-w-3xl mx-auto border rounded-2xl p-4 sm:p-5 text-left space-y-4 shadow-lg ${panelSurface}`}>
                    <div className={`flex items-center justify-between border-b pb-3 ${lightDividerBorder}`}>
                      <span className={`text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${isPrivateTokenActive ? 'text-amber-200' : darkMode ? 'text-slate-300' : 'text-slate-900'}`}>
                        <SlidersHorizontal className={`w-3.5 h-3.5 ${brandPrimaryText}`} /> Granular Search &amp; Filters
                      </span>
                      <button type="button" onClick={resetAdvancedFilters} className={`text-xs ${brandPrimaryText} hover:underline font-semibold`}>
                        Reset All
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                      <div>
                        <label className={`block text-[11px] font-semibold uppercase tracking-wider mb-1.5 ${isLightMode ? 'text-slate-700' : 'text-slate-400'}`}>Studio</label>
                        <select
                          value={advStudio}
                          onChange={(e) => {
                            setAdvStudio(e.target.value);
                            setHomeVisibleCount(PAGE_BATCH_SIZE);
                          }}
                          className={`w-full px-3 py-2 border rounded-xl text-xs font-medium focus:outline-none backdrop-blur-md ${brandBorderFocus} ${isPrivateTokenActive || darkMode ? 'bg-white/8 border-white/15 text-slate-200' : lightInputSurface}`}
                        >
                          <option value="all">All Studios</option>
                          <option value="vixen">Vixen</option>
                          <option value="tushy">Tushy</option>
                          <option value="tushyraw">TushyRaw</option>
                          <option value="blacked">Blacked</option>
                          <option value="blackedraw">BlackedRaw</option>
                        </select>
                      </div>
                      <div>
                        <label className={`block text-[11px] font-semibold uppercase tracking-wider mb-1.5 ${isLightMode ? 'text-slate-700' : 'text-slate-400'}`}>Performer</label>
                        <select
                          value={advPerformer}
                          onChange={(e) => {
                            setAdvPerformer(e.target.value);
                            setHomeVisibleCount(PAGE_BATCH_SIZE);
                          }}
                          className={`w-full px-3 py-2 border rounded-xl text-xs font-medium focus:outline-none backdrop-blur-md ${brandBorderFocus} ${isPrivateTokenActive || darkMode ? 'bg-white/8 border-white/15 text-slate-200' : lightInputSurface}`}
                        >
                          <option value="all">All Performers</option>
                          {sortedPerformersList.map((p) => (
                            <option key={p} value={p}>
                              {p} ({performersMap[p].length})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className={`block text-[11px] font-semibold uppercase tracking-wider mb-1.5 ${isLightMode ? 'text-slate-700' : 'text-slate-400'}`}>Release Year</label>
                        <select
                          value={advYear}
                          onChange={(e) => {
                            setAdvYear(e.target.value);
                            setAdvMonth('all');
                            setHomeVisibleCount(PAGE_BATCH_SIZE);
                          }}
                          className={`w-full px-3 py-2 border rounded-xl text-xs font-medium focus:outline-none backdrop-blur-md ${brandBorderFocus} ${isPrivateTokenActive || darkMode ? 'bg-white/8 border-white/15 text-slate-200' : lightInputSurface}`}
                        >
                          <option value="all">All Years</option>
                          <option value="2026">2026</option>
                          <option value="2025">2025</option>
                          <option value="2024">2024</option>
                          <option value="2023">2023</option>
                          <option value="2022">2022</option>
                          <option value="older">2021 &amp; Older</option>
                        </select>
                      </div>
                    </div>
                    <div className={`grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pt-3 border-t ${lightDividerBorder}`}>
                      <div>
                        <label className={`block text-[11px] font-semibold uppercase tracking-wider mb-1.5 ${isLightMode ? 'text-slate-700' : 'text-slate-400'}`}>Sort By</label>
                        <select
                          value={advSort}
                          onChange={(e) => setAdvSort(e.target.value)}
                          className={`w-full px-3 py-2 border rounded-xl text-xs font-medium focus:outline-none backdrop-blur-md ${brandBorderFocus} ${isPrivateTokenActive || darkMode ? 'bg-white/8 border-white/15 text-slate-200' : lightInputSurface}`}
                        >
                          <option value="date_desc">Date: Newest First</option>
                          <option value="date_asc">Date: Oldest First</option>
                          <option value="title_asc">Title: A to Z</option>
                        </select>
                      </div>
                      <div className="flex items-end justify-end">
                        <div className={`text-xs font-medium py-1.5 flex items-center gap-1.5 ${isLightMode ? 'text-slate-700' : 'text-slate-400'}`}>
                          <Info className={`w-3.5 h-3.5 ${brandPrimaryText} shrink-0`} />
                          <span>{itemsData.length} scenes</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-10">
          {isLoadingData && currentTab !== 'live' ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500 gap-3">
              <div className="w-9 h-9 border-4 border-slate-300 border-t-rose-600 rounded-full animate-spin" />
              <p className="text-xs font-bold">Loading catalog...</p>
            </div>
          ) : currentTab === 'home' ? (
            !hasActiveHomeFilter ? (
              <>
                {onThisDayScenes.length > 0 && (
                  <div className="space-y-4">
                    <h3 style={displayTitleStyle} className={`text-lg sm:text-xl font-extrabold tracking-tight flex items-center gap-2 ${headingTextClass}`}>
                      <span className={`w-7 h-7 rounded-lg flex items-center justify-center backdrop-blur-sm ${isPrivateTokenActive || darkMode ? 'bg-amber-500/15 text-amber-300 border border-amber-500/25' : 'bg-amber-100/85 text-amber-900 border border-amber-300'}`}>
                        <Calendar className="w-4 h-4" />
                      </span>
                      <span>On This Day</span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                      {onThisDayScenes.map((scene) => renderSceneCard(scene, false, true))}
                    </div>
                  </div>
                )}

                {watchlistItems.length > 0 && canAccessBookmarkLists && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 style={displayTitleStyle} className={`text-lg sm:text-xl font-extrabold tracking-tight flex items-center gap-2 ${headingTextClass}`}>
                        <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
                        <span>Recent Watched</span>
                      </h3>
                      <button type="button" onClick={() => switchTab('watchlist')} className={`text-xs font-bold hover:underline ${brandAccentText}`}>
                        View All ({watchlistItems.length})
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                      {watchlistItems.slice(0, 8).map((scene) => renderSceneCard(scene, false, true))}
                    </div>
                  </div>
                )}

                {isPublicTokenMode ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className={`border rounded-2xl p-4 sm:p-5 space-y-3 ${panelSurface}`}>
                      <div className="flex items-center justify-between gap-2">
                        <h3 style={displayTitleStyle} className={`text-base sm:text-lg font-extrabold flex items-center gap-2 ${brandAccentText}`}>
                          <Sparkles className={`w-4 h-4 ${brandPrimaryText}`} />
                          <span>Suggest a Scene</span>
                        </h3>
                        <span className={`text-[11px] font-semibold ${isLightMode ? 'text-slate-600' : 'text-slate-400'}`}>Sent privately to the owner</span>
                      </div>
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <select
                          value={sceneRequestStudioDraft}
                          onChange={(e) => setSceneRequestStudioDraft(e.target.value)}
                          className={`px-3 py-2.5 rounded-xl border text-xs font-bold focus:outline-none focus:ring-2 backdrop-blur-md ${isLightMode ? lightInputSurface : 'bg-white/8 border-white/15 text-white'} ${brandInputFocus}`}
                        >
                          <option value="vixen">Vixen</option>
                          <option value="tushy">Tushy</option>
                          <option value="tushyraw">TushyRaw</option>
                          <option value="blacked">Blacked</option>
                          <option value="blackedraw">BlackedRaw</option>
                          <option value="any">Any Studio</option>
                        </select>
                        <input
                          type="text"
                          value={sceneRequestDraft}
                          onChange={(e) => setSceneRequestDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              submitSceneRequest(sceneRequestDraft, sceneRequestStudioDraft);
                            }
                          }}
                          placeholder="Describe the scene, performer, or title..."
                          className={`flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 backdrop-blur-md ${isLightMode ? lightInputSurface : 'bg-white/8 border-white/15 text-white placeholder-slate-400'} ${brandInputFocus}`}
                        />
                        <button
                          type="button"
                          onClick={() => submitSceneRequest(sceneRequestDraft, sceneRequestStudioDraft)}
                          disabled={!sceneRequestDraft.trim()}
                          className={`px-5 py-2.5 rounded-xl text-xs font-extrabold transition shrink-0 ${sceneRequestDraft.trim() ? `${brandPrimaryBg} ${brandPrimaryHoverBg} ring-1 ring-white/25` : isLightMode ? 'bg-white/50 text-slate-500 border border-slate-300/80 backdrop-blur-sm cursor-not-allowed' : 'bg-white/5 text-slate-500 border border-white/10 backdrop-blur-sm cursor-not-allowed'}`}
                        >
                          Send
                        </button>
                      </div>
                    </div>

                    <div className={`border rounded-2xl p-4 sm:p-5 space-y-3 ${panelSurface}`}>
                      <div className="flex items-center justify-between gap-2">
                        <h3 style={displayTitleStyle} className={`text-base sm:text-lg font-extrabold flex items-center gap-2 ${brandAccentText}`}>
                          <ExternalLink className={`w-4 h-4 ${brandPrimaryText}`} />
                          <span>Report Broken / Incorrect Gallery Link</span>
                        </h3>
                        <span className={`text-[11px] font-semibold ${isLightMode ? 'text-slate-600' : 'text-slate-400'}`}>Flag a fix</span>
                      </div>
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <select
                          value={brokenLinkTypeDraft}
                          onChange={(e) => setBrokenLinkTypeDraft(e.target.value)}
                          className={`px-2.5 py-2.5 rounded-xl border text-xs font-bold focus:outline-none focus:ring-2 backdrop-blur-md ${isLightMode ? lightInputSurface : 'bg-white/8 border-white/15 text-white'} ${brandInputFocus}`}
                        >
                          <option value="broken_watch">Broken Link</option>
                          <option value="wrong_gallery">Wrong Gallery</option>
                        </select>
                        <select
                          value={brokenLinkStudioDraft}
                          onChange={(e) => setBrokenLinkStudioDraft(e.target.value)}
                          className={`px-2.5 py-2.5 rounded-xl border text-xs font-bold focus:outline-none focus:ring-2 backdrop-blur-md ${isLightMode ? lightInputSurface : 'bg-white/8 border-white/15 text-white'} ${brandInputFocus}`}
                        >
                          <option value="vixen">Vixen</option>
                          <option value="tushy">Tushy</option>
                          <option value="tushyraw">TushyRaw</option>
                          <option value="blacked">Blacked</option>
                          <option value="blackedraw">BlackedRaw</option>
                          <option value="any">Any</option>
                        </select>
                        <input
                          type="text"
                          value={brokenLinkDraft}
                          onChange={(e) => setBrokenLinkDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              submitBrokenLinkReport(brokenLinkDraft, brokenLinkTypeDraft, brokenLinkStudioDraft);
                            }
                          }}
                          placeholder="Scene title or URL with issue..."
                          className={`flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 backdrop-blur-md ${isLightMode ? lightInputSurface : 'bg-white/8 border-white/15 text-white placeholder-slate-400'} ${brandInputFocus}`}
                        />
                        <button
                          type="button"
                          onClick={() => submitBrokenLinkReport(brokenLinkDraft, brokenLinkTypeDraft, brokenLinkStudioDraft)}
                          disabled={!brokenLinkDraft.trim()}
                          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition shrink-0 ${brokenLinkDraft.trim() ? `${brandPrimaryBg} ${brandPrimaryHoverBg} ring-1 ring-white/25` : isLightMode ? 'bg-white/50 text-slate-500 border border-slate-300/80 backdrop-blur-sm cursor-not-allowed' : 'bg-white/5 text-slate-500 border border-white/10 backdrop-blur-sm cursor-not-allowed'}`}
                        >
                          Report
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className={`border rounded-2xl p-4 sm:p-5 space-y-4 ${panelSurface}`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 style={displayTitleStyle} className="text-base sm:text-lg font-extrabold flex items-center gap-2 text-amber-100">
                          <Sparkles className="w-4 h-4 text-amber-400" />
                          <span>Scene Suggestions &amp; Link Reports</span>
                          <span className="text-xs font-semibold text-amber-200/60">({sceneRequests.length})</span>
                        </h3>
                        {vaultReportCount > 0 && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse backdrop-blur-sm">
                            <ExternalLink className="w-3 h-3" />
                            {vaultReportCount} Link Report{vaultReportCount === 1 ? '' : 's'}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <select
                          value={sceneRequestKindFilter}
                          onChange={(e) => setSceneRequestKindFilter(e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg border text-[11px] font-bold bg-white/8 border-amber-500/30 text-amber-100 backdrop-blur-md"
                        >
                          <option value="all">All ({sceneRequests.length})</option>
                          <option value="reports">Link Reports ({vaultReportCount})</option>
                          <option value="suggestions">Suggestions ({sceneRequests.length - vaultReportCount})</option>
                        </select>
                        <select
                          value={sceneRequestListFilter}
                          onChange={(e) => setSceneRequestListFilter(e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg border text-[11px] font-bold bg-white/8 border-amber-500/30 text-amber-100 backdrop-blur-md"
                        >
                          <option value="all">All Lists</option>
                          <option value="vixen">Vixen</option>
                          <option value="tushy">Tushy</option>
                          <option value="tushyraw">TushyRaw</option>
                          <option value="blacked">Blacked</option>
                          <option value="blackedraw">BlackedRaw</option>
                          <option value="any">Any Studio</option>
                        </select>
                      </div>
                    </div>

                    {sceneRequests.length === 0 ? (
                      <p className="text-xs text-amber-200/55">No scene suggestions or link reports yet. Submissions from public mode will appear here.</p>
                    ) : Object.keys(groupedSceneRequests).length === 0 ? (
                      <p className="text-xs text-amber-200/55">No items match the current filter.</p>
                    ) : (
                      <div className="space-y-4">
                        {Object.entries(groupedSceneRequests).map(([studioKey, reqList]) => (
                          <div key={studioKey} className="rounded-xl border border-amber-500/25 bg-black/40 backdrop-blur-md p-3 space-y-2">
                            <div className="flex items-center justify-between border-b border-amber-500/20 pb-2">
                              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">{studioKey === 'any' ? 'General Inbox' : `${studioKey} List`}</span>
                              <span className="text-[11px] font-bold text-amber-200/70">{reqList.length} item{reqList.length === 1 ? '' : 's'}</span>
                            </div>
                            <ol className="space-y-2 list-decimal list-inside">
                              {reqList.map((req) => {
                                const reqStatus = req.status || 'new';
                                const isBrokenReport = req.kind === 'broken_link' || /^\[(Broken Link|Incorrect Gallery Link)\]/i.test(req.text || '');
                                return (
                                  <li
                                    key={req.id}
                                    className={`p-2.5 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-2 backdrop-blur-sm ${
                                      isBrokenReport ? 'bg-rose-950/40 border-rose-500/40 text-rose-50' : 'bg-white/6 border-amber-500/20 text-amber-50'
                                    }`}
                                  >
                                    <div className="min-w-0 flex-1 space-y-1">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${isBrokenReport ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' : 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30'}`}>
                                          {isBrokenReport ? 'Link Report' : 'Suggestion'}
                                        </span>
                                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                          {reqStatus}
                                        </span>
                                      </div>
                                      <p className="text-xs sm:text-sm font-semibold break-words">{req.text}</p>
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                                      {['added', 'queued', 'unavailable'].map((st) => (
                                        <button
                                          key={st}
                                          type="button"
                                          onClick={() => updateSceneRequestStatus(req.id, st)}
                                          className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase border transition backdrop-blur-sm ${reqStatus === st ? 'bg-amber-400/95 text-zinc-950 border-amber-300' : 'bg-white/6 border-amber-500/30 text-amber-100 hover:bg-white/14'}`}
                                        >
                                          {st}
                                        </button>
                                      ))}
                                      <button type="button" onClick={() => dismissSceneRequest(req.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 transition" title="Remove request">
                                        <X className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </li>
                                );
                              })}
                            </ol>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-6">
                <div className={`flex flex-col sm:flex-row sm:items-center justify-between border-b pb-4 gap-2 ${isPrivateTokenActive ? 'border-amber-500/25' : lightDividerBorder}`}>
                  <h3 style={displayTitleStyle} className={`text-lg sm:text-xl font-extrabold ${headingTextClass}`}>
                    Matching Scenes <span className={`text-xs sm:text-sm font-semibold ${isLightMode ? 'text-slate-600' : 'text-slate-400'}`}>({homeFilteredItems.length})</span>
                  </h3>
                </div>
                {homeFilteredItems.length === 0 ? (
                  <div className={`text-center py-20 border rounded-2xl px-4 ${panelSurface} ${isLightMode ? 'text-slate-600' : 'text-slate-400'}`}>
                    <Film className="w-10 h-10 mx-auto mb-3 opacity-70" />
                    <p className="text-sm font-semibold">No titles match your filter criteria.</p>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                      {homeFilteredItems.slice(0, homeVisibleCount).map((scene) => renderSceneCard(scene, false, true))}
                    </div>
                    {homeVisibleCount < homeFilteredItems.length && (
                      <div className="flex justify-center pt-4">
                        <button type="button" onClick={() => setHomeVisibleCount((c) => c + PAGE_BATCH_SIZE)} className={`px-6 py-2.5 border rounded-xl text-xs font-extrabold flex items-center gap-2 transition ${secondaryButtonClass}`}>
                          <ChevronDown className={`w-4 h-4 ${brandPrimaryText}`} />
                          <span>Show More ({homeFilteredItems.length - homeVisibleCount} remaining)</span>
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )
          ) : currentTab === 'live' ? (
            <div className="space-y-6">
              <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between border-b pb-4 gap-3 ${isPrivateTokenActive ? 'border-amber-500/25' : lightDividerBorder}`}>
                <h3 style={displayTitleStyle} className={`text-lg sm:text-xl font-extrabold flex items-center gap-2 ${headingTextClass}`}>
                  <Radio className="w-5 h-5 text-red-600 animate-pulse" /> Live Broadcast Hub
                </h3>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMultiStreamMode((prev) => !prev);
                      setSoloSlotIndex(null);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 border backdrop-blur-md ${isMultiStreamMode ? 'bg-red-600/95 text-white border-red-400/60 ring-1 ring-white/25' : isPrivateTokenActive || darkMode ? 'bg-white/8 text-red-400 border-white/15 hover:bg-white/14' : 'bg-white/75 text-red-800 border-red-300/80 hover:bg-white'}`}
                  >
                    <Grid className="w-3.5 h-3.5" />
                    <span>{isMultiStreamMode ? 'Exit Grid' : 'Multi-Grid (M)'}</span>
                  </button>
                  <button type="button" onClick={() => setIsTheaterMode(true)} className={`px-3.5 py-2 border rounded-xl text-xs font-bold transition flex items-center gap-2 ${secondaryButtonClass}`}>
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Theater Mode</span>
                  </button>
                </div>
              </div>

              {isMultiStreamMode ? (
                <div className="space-y-6">
                  <div className={`border rounded-2xl p-4 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 ${panelSurface}`}>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Grid className="w-4 h-4 text-red-600" />
                      <span className="text-xs font-extrabold mr-1">Grid:</span>
                      {['2', '3', '4', '6'].map((layout) => (
                        <button
                          key={layout}
                          type="button"
                          onClick={() => {
                            setActiveMultiLayout(layout);
                            setSoloSlotIndex(null);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border ${activeMultiLayout === layout ? 'bg-red-600/95 text-white border-red-400/60 ring-1 ring-white/25 backdrop-blur-md' : secondaryButtonClass}`}
                        >
                          {layout} Streams
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button type="button" onClick={autoFillMultiGridSlots} className="px-3 py-1.5 bg-emerald-600/95 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition backdrop-blur-md ring-1 ring-white/20">
                        <Sparkles className="w-3.5 h-3.5" /> Auto-Fill
                      </button>
                      <button type="button" onClick={clearAllMultiGridSlots} className="px-3 py-1.5 bg-rose-600/18 hover:bg-rose-600/28 text-rose-500 border border-rose-500/35 rounded-xl text-xs font-bold flex items-center gap-1.5 transition backdrop-blur-md">
                        <X className="w-3.5 h-3.5" /> Clear Grid
                      </button>
                      <button type="button" onClick={saveCurrentMultiPreset} className="px-3 py-1.5 bg-white/10 hover:bg-white/18 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition border border-white/15 backdrop-blur-md">
                        <Star className="w-3.5 h-3.5 text-amber-400" /> Save Preset
                      </button>
                    </div>
                  </div>
                  <div className={`grid gap-4 ${soloSlotIndex !== null ? 'grid-cols-1' : parseInt(activeMultiLayout, 10) === 3 || parseInt(activeMultiLayout, 10) === 6 ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 md:grid-cols-2'}`}>
                    {Array.from({ length: parseInt(activeMultiLayout, 10) }).map((_, slotIdx) => {
                      if (soloSlotIndex !== null && soloSlotIndex !== slotIdx) return null;
                      const assignedId = multiStreamSlots[slotIdx];
                      const slotChannel = liveChannels.find((c) => c.id === assignedId);
                      const reloadCount = slotReloadTokens[slotIdx] || 0;
                      const isSoloed = soloSlotIndex === slotIdx;
                      return (
                        <div key={slotIdx} className={`border rounded-2xl p-3 sm:p-4 flex flex-col space-y-3 ${panelSurface}`}>
                          <div className={`flex items-center justify-between border-b pb-2.5 gap-2 flex-wrap ${lightDividerBorder}`}>
                            <span className="text-xs font-extrabold flex items-center gap-1.5 truncate">
                              <Tv className="w-3.5 h-3.5 text-red-600 shrink-0" />
                              <span>Slot #{slotIdx + 1}</span>
                            </span>
                            <div className="flex items-center gap-1.5">
                              {slotChannel && (
                                <>
                                  {slotIdx > 0 && (
                                    <button type="button" onClick={() => swapMultiGridSlots(slotIdx, slotIdx - 1)} className={`p-1.5 border rounded-lg text-[10px] font-bold backdrop-blur-sm ${isLightMode ? 'bg-white/70 border-slate-300' : 'bg-white/8 border-white/15'}`}>⇄</button>
                                  )}
                                  <button type="button" onClick={() => reloadMultiStreamSlot(slotIdx)} className={`p-1.5 border rounded-lg backdrop-blur-sm ${isLightMode ? 'bg-white/70 border-slate-300' : 'bg-white/8 border-white/15'}`}><RotateCw className="w-3.5 h-3.5" /></button>
                                  <button type="button" onClick={() => setSoloSlotIndex(isSoloed ? null : slotIdx)} className={`p-1.5 border rounded-lg backdrop-blur-sm ${isLightMode ? 'bg-white/70 border-slate-300' : 'bg-white/8 border-white/15'}`}>{isSoloed ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}</button>
                                  <button type="button" onClick={() => promoteSlotToSinglePlayer(slotChannel.id)} className={`p-1.5 border rounded-lg backdrop-blur-sm ${isLightMode ? 'bg-white/70 border-slate-300' : 'bg-white/8 border-white/15'}`}><Maximize2 className="w-3.5 h-3.5" /></button>
                                </>
                              )}
                              <select
                                value={assignedId !== undefined ? String(assignedId) : ''}
                                onChange={(e) => assignStreamToSlot(slotIdx, e.target.value)}
                                className={`border text-xs font-semibold px-2.5 py-1 rounded-xl backdrop-blur-md ${isLightMode ? lightInputSurface : 'bg-white/8 text-slate-200 border-white/15'}`}
                              >
                                <option value="">+ Choose Stream</option>
                                {liveChannels.map((ch) => (
                                  <option key={ch.id} value={String(ch.id)}>{getChannelDisplayName(ch)}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <div className="relative w-full aspect-video bg-slate-900 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
                            {slotChannel ? (
                              <iframe key={`${slotChannel.id}-${reloadCount}`} src={slotChannel.url} title={`${getChannelDisplayName(slotChannel)} Slot ${slotIdx + 1}`} className="w-full h-full border-0" allowFullScreen />
                            ) : (
                              <p className="text-xs font-medium text-slate-400">Select a stream from the dropdown</p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                  <div className={`lg:col-span-1 border rounded-2xl p-4 flex flex-col space-y-3 max-h-[600px] overflow-hidden ${panelSurface}`}>
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
                      <input type="text" value={liveSearchQuery} onChange={(e) => setLiveSearchQuery(e.target.value)} placeholder="Search channel..." className={`w-full pl-8 pr-3 py-1.5 border rounded-xl text-xs font-semibold backdrop-blur-md ${isLightMode ? lightInputSurface : 'bg-white/8 border-white/15 text-slate-200'}`} />
                    </div>
                    <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
                      {filteredLiveChannels.map((ch) => {
                        const isActive = activeLiveChannel && activeLiveChannel.id === ch.id;
                        const isPinned = pinnedChannelIds.includes(ch.id);
                        const isEditing = editingChannelId === ch.id;
                        const label = getChannelDisplayName(ch);
                        return (
                          <div key={ch.id} className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold border transition flex items-center justify-between gap-1.5 backdrop-blur-sm ${isActive ? 'bg-red-600/95 text-white border-red-400/60 ring-1 ring-white/20' : isLightMode ? 'bg-white/70 hover:bg-white text-slate-900 border-slate-300/80' : 'bg-white/6 hover:bg-white/12 text-slate-200 border-white/10'}`}>
                            {isEditing ? (
                              <div className="flex items-center gap-1 w-full">
                                <input type="text" value={editingChannelDraft} onChange={(e) => setEditingChannelDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') saveChannelRename(ch.id); if (e.key === 'Escape') setEditingChannelId(null); }} autoFocus className="w-full px-2 py-1 bg-white text-slate-900 rounded text-xs" />
                                <button type="button" onClick={() => saveChannelRename(ch.id)}><Check className="w-3.5 h-3.5" /></button>
                              </div>
                            ) : (
                              <>
                                <button type="button" onClick={() => setCurrentLiveChannelIndex(ch.id)} className="flex items-center gap-2 truncate flex-1 text-left">
                                  <Tv className="w-3.5 h-3.5 shrink-0" />
                                  <span className="truncate">{label}</span>
                                </button>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button type="button" onClick={() => { setEditingChannelId(ch.id); setEditingChannelDraft(label); }} className="p-1"><Pencil className="w-3 h-3" /></button>
                                  <button type="button" onClick={() => togglePinChannel(ch.id)} className={`p-1 ${isPinned ? 'text-amber-500' : ''}`}><Pin className="w-3 h-3" /></button>
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className={`lg:col-span-3 border rounded-2xl p-4 sm:p-5 flex flex-col space-y-4 ${panelSurface}`}>
                    {activeLiveChannel ? (
                      <>
                        <div className={`flex items-center justify-between border-b pb-3 gap-2 ${lightDividerBorder}`}>
                          <h4 style={displayTitleStyle} className={`text-sm sm:text-base font-extrabold truncate ${headingTextClass}`}>
                            Now Playing: <span className="text-red-600">{getChannelDisplayName(activeLiveChannel)}</span>
                          </h4>
                          <div className="flex items-center gap-2 shrink-0">
                            <button type="button" onClick={() => reloadMultiStreamSlot('main')} className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1 ${secondaryButtonClass}`}><RotateCw className="w-3.5 h-3.5" /> Reload</button>
                            <a href={activeLiveChannel.url} target="_blank" rel="noopener noreferrer" className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1 ${secondaryButtonClass}`}><ExternalLink className="w-3.5 h-3.5" /> External</a>
                          </div>
                        </div>
                        <div className="relative w-full aspect-video bg-slate-900 rounded-xl overflow-hidden border border-slate-800">
                          <iframe key={`main-${activeLiveChannel.id}-${slotReloadTokens.main || 0}`} src={activeLiveChannel.url} title={getChannelDisplayName(activeLiveChannel)} className="w-full h-full border-0" allowFullScreen />
                        </div>
                      </>
                    ) : (
                      <div className="aspect-video bg-slate-900 rounded-xl flex items-center justify-center text-slate-400 text-sm">No stream selected.</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : currentTab === 'lucky' ? (
            <div className="space-y-6">
              <div className={`flex flex-col sm:flex-row sm:items-center justify-between border-b pb-4 gap-3 ${isPrivateTokenActive ? 'border-amber-500/25' : lightDividerBorder}`}>
                <h3 style={displayTitleStyle} className={`text-lg sm:text-xl font-extrabold flex items-center gap-2 ${headingTextClass}`}>
                  <Dices className="w-5 h-5 text-amber-500" /> Feeling Lucky Picks
                </h3>
                <button type="button" onClick={() => setLuckySeed((s) => s + 1)} className={`px-4 py-2 rounded-xl text-xs font-extrabold transition flex items-center gap-2 ring-1 ring-white/25 ${brandPrimaryBg} ${brandPrimaryHoverBg}`}>
                  <Shuffle className="w-4 h-4" /> Roll Again (R)
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {luckyScenes.map((scene) => renderSceneCard(scene, true, false))}
              </div>
            </div>
          ) : currentTab === 'performers' ? (
            selectedPerformerFilter ? (
              <div className="space-y-6">
                <div className={`flex items-center justify-between border-b pb-4 gap-3 flex-wrap ${isPrivateTokenActive ? 'border-amber-500/25' : lightDividerBorder}`}>
                  <button type="button" onClick={() => { setSelectedPerformerFilter(null); setSelectedPerformerStudioFilter('all'); setSelectedCoStarFilter(null); }} className={`px-4 py-2 border rounded-xl text-xs font-bold flex items-center gap-2 transition ${secondaryButtonClass}`}>
                    <ArrowLeft className="w-4 h-4" /> Back to Performers
                  </button>
                  <button type="button" onClick={() => toggleFollowPerformer(selectedPerformerFilter)} className={`px-4 py-2 rounded-xl text-xs font-bold border transition backdrop-blur-md ${followedPerformers.includes(selectedPerformerFilter) ? 'bg-rose-600/95 text-white border-rose-400/60 ring-1 ring-white/20' : secondaryButtonClass}`}>
                    {followedPerformers.includes(selectedPerformerFilter) ? 'Following ★' : '+ Follow Performer'}
                  </button>
                </div>

                {performerInsights && (
                  <div className={`border rounded-2xl p-5 sm:p-6 space-y-5 ${panelSurface}`}>
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h3 style={displayTitleStyle} className={`text-2xl sm:text-3xl font-extrabold ${headingTextClass}`}>{selectedPerformerFilter}</h3>
                          <span className={`px-3 py-1 rounded-full text-xs font-extrabold border ${brandBadgeClass}`}>{performerInsights.totalCount} Scenes</span>
                          {performerInsights.activeYears && <span className={`px-3 py-1 rounded-full text-xs font-bold border ${secondaryButtonClass}`}>{performerInsights.activeYears}</span>}
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap pt-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mr-1">Tier:</span>
                          {PERFORMER_TIER_RANKS.map((tier) => {
                            const isRankActive = performerMeta[selectedPerformerFilter]?.rank === tier.id;
                            return (
                              <button key={tier.id} type="button" onClick={() => setPerformerRank(selectedPerformerFilter, tier.id)} className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border transition backdrop-blur-sm ${isRankActive ? tier.badge : secondaryButtonClass}`}>
                                {tier.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button type="button" onClick={() => setSelectedPerformerStudioFilter('all')} className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition backdrop-blur-md ${selectedPerformerStudioFilter === 'all' ? `${brandPrimaryBg} ring-1 ring-white/25` : secondaryButtonClass}`}>All ({performerInsights.totalCount})</button>
                        {Object.entries(performerInsights.studioCounts).map(([st, cnt]) => (
                          <button key={st} type="button" onClick={() => setSelectedPerformerStudioFilter(st)} className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase border transition backdrop-blur-md ${selectedPerformerStudioFilter === st ? `${brandPrimaryBg} ring-1 ring-white/25` : secondaryButtonClass}`}>{st} ({cnt})</button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">Performer Notes</label>
                      <textarea rows={2} value={performerMeta[selectedPerformerFilter]?.description || ''} onChange={(e) => setPerformerDescription(selectedPerformerFilter, e.target.value)} placeholder={`Write notes about ${selectedPerformerFilter}...`} className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 backdrop-blur-md ${isLightMode ? lightInputSurface : 'bg-white/8 border-white/15 text-white placeholder-slate-400'} ${brandInputFocus}`} />
                    </div>

                    {performerInsights.coStars.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Frequent Co-Stars</span>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {selectedCoStarFilter && (
                            <button type="button" onClick={() => setSelectedCoStarFilter(null)} className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-600/95 text-white backdrop-blur-sm">Clear: {selectedCoStarFilter} ✕</button>
                          )}
                          {performerInsights.coStars.slice(0, 14).map((cs) => (
                            <button key={cs.name} type="button" onClick={() => setSelectedCoStarFilter(selectedCoStarFilter === cs.name ? null : cs.name)} className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition backdrop-blur-sm ${selectedCoStarFilter === cs.name ? `${brandPrimaryBg} ring-1 ring-white/25` : secondaryButtonClass}`}>
                              {cs.name} ({cs.count})
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                  {(performerInsights?.scenes || []).map((scene) => renderSceneCard(scene, false, true))}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className={`border rounded-2xl p-4 sm:p-5 space-y-4 ${panelSurface}`}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                      <h3 style={displayTitleStyle} className={`text-xl font-extrabold ${headingTextClass}`}>Performers Directory</h3>
                      <p className={`text-xs ${isLightMode ? 'text-slate-600' : 'text-slate-400'}`}>{directoryPerformers.length} performers &bull; {followedPerformers.length} followed</p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button type="button" onClick={() => setRecapViewOpen((prev) => !prev)} className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition ring-1 ring-white/25 ${brandPrimaryBg} ${brandPrimaryHoverBg}`}>
                        <Sparkles className="w-3.5 h-3.5" /> {recapViewOpen ? 'Hide Recap' : 'Recap Card'}
                      </button>
                      <button type="button" onClick={exportAllTiersAsMessageTxt} className={`px-3.5 py-2 border rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${secondaryButtonClass}`}>
                        <Download className="w-3.5 h-3.5" /> Export Tiers
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-500" />
                      <input type="text" value={perfSearchQuery} onChange={(e) => setPerfSearchQuery(e.target.value)} placeholder="Search performer..." className={`w-full pl-10 pr-4 py-2 border rounded-xl text-xs sm:text-sm font-medium backdrop-blur-md ${isLightMode ? lightInputSurface : 'bg-white/8 border-white/15 text-white placeholder-slate-400'}`} />
                    </div>
                    <select value={perfSort} onChange={(e) => setPerfSort(e.target.value)} className={`px-3.5 py-2 border rounded-xl text-xs sm:text-sm font-semibold backdrop-blur-md ${isLightMode ? lightInputSurface : 'bg-white/8 border-white/15 text-white'}`}>
                      <option value="followed">Followed &amp; Most Scenes</option>
                      <option value="count_desc">Most Scenes</option>
                      <option value="count_asc">Fewest Scenes</option>
                      <option value="name_asc">Name (A–Z)</option>
                    </select>
                  </div>
                </div>

                {recapViewOpen && (
                  <div className={`border rounded-2xl p-5 space-y-4 ${panelSurface}`}>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h4 style={displayTitleStyle} className={`text-lg font-extrabold ${headingTextClass}`}>Performer Recap</h4>
                      <button type="button" onClick={() => copyTextWithFallback(performerRecapSummary.captionText, 'recap', 'Copied recap caption')} className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 ring-1 ring-white/25 ${brandPrimaryBg}`}>
                        <Copy className="w-3.5 h-3.5" /> {copiedFlag === 'recap' ? 'Copied!' : 'Copy Caption'}
                      </button>
                    </div>
                    <p className={`text-xs sm:text-sm font-medium leading-relaxed ${isLightMode ? 'text-slate-800' : 'text-slate-200'}`}>
                      {performerRecapSummary.captionText || 'Follow performers or assign tier ranks to build your recap.'}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                  {directoryPerformers.map((perf) => {
                    const tierObj = PERFORMER_TIER_RANKS.find((t) => t.id === perf.rank);
                    return (
                      <div key={perf.name} onClick={() => selectPerformer(perf.name)} className={`border rounded-2xl p-4 cursor-pointer transition flex flex-col justify-between gap-3 ${cardSurfaceDefault}`}>
                        <div className="space-y-1.5">
                          <div className="flex items-start justify-between gap-1.5">
                            <h4 style={displayTitleStyle} className={`text-sm font-extrabold leading-snug ${headingTextClass}`}>{perf.name}</h4>
                            <button type="button" onClick={(e) => { e.stopPropagation(); toggleFollowPerformer(perf.name); }} className={`p-1 rounded-lg backdrop-blur-xs ${perf.followed ? 'text-rose-500 bg-rose-500/10' : 'text-slate-400 hover:text-rose-500'}`}>
                              <Star className={`w-4 h-4 ${perf.followed ? 'fill-rose-500' : ''}`} />
                            </button>
                          </div>
                          <p className={`text-xs font-semibold ${isLightMode ? 'text-slate-600' : 'text-slate-400'}`}>{perf.count} scene{perf.count === 1 ? '' : 's'}</p>
                        </div>
                        {tierObj && <span className={`self-start px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${tierObj.badge}`}>{tierObj.label}</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )
          ) : currentTab === 'watchlist' || currentTab === 'watchlater' ? (
            !canAccessBookmarkLists ? (
              <div className={`text-center py-20 border rounded-2xl px-4 space-y-3 ${panelSurface}`}>
                <Heart className="w-10 h-10 mx-auto text-rose-500 opacity-75" />
                <p className="text-sm font-bold">Unlock via the top vault dot to view saved lists.</p>
              </div>
            ) : currentTab === 'watchlist' ? (
              <div className="space-y-6">
                <div className={`border rounded-2xl p-4 sm:p-5 space-y-4 ${panelSurface}`}>
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div>
                      <h3 style={displayTitleStyle} className={`text-xl font-extrabold flex items-center gap-2 ${headingTextClass}`}>
                        <Heart className="w-5 h-5 text-rose-500 fill-rose-500" /> Watched Scenes <span className="text-sm font-semibold opacity-70">({watchlistItems.length})</span>
                      </h3>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className={`inline-flex rounded-xl border p-0.5 backdrop-blur-md ${secondaryButtonClass}`}>
                        <button type="button" onClick={() => setWatchedViewMode('cards')} className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${watchedViewMode === 'cards' ? `${brandPrimaryBg} ring-1 ring-white/25` : ''}`}><LayoutGrid className="w-3.5 h-3.5" /> Cards</button>
                        <button type="button" onClick={() => setWatchedViewMode('compact')} className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${watchedViewMode === 'compact' ? `${brandPrimaryBg} ring-1 ring-white/25` : ''}`}><List className="w-3.5 h-3.5" /> List</button>
                      </div>
                      <button type="button" onClick={() => setWatchedHeartedOnly((prev) => !prev)} className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 backdrop-blur-md ${watchedHeartedOnly ? 'bg-rose-600/95 text-white border-rose-400/60 ring-1 ring-white/20' : secondaryButtonClass}`}>
                        <Heart className={`w-3.5 h-3.5 ${watchedHeartedOnly ? 'fill-white' : ''}`} /> Hearted ({favorites.length})
                      </button>
                      <button type="button" onClick={() => exportWatchlist('txt')} className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${secondaryButtonClass}`}><Download className="w-3.5 h-3.5" /> TXT</button>
                      <button type="button" onClick={() => exportWatchlist('json')} className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${secondaryButtonClass}`}><Download className="w-3.5 h-3.5" /> JSON</button>
                      <button type="button" onClick={() => importFileInputRef.current?.click()} className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${secondaryButtonClass}`}><Upload className="w-3.5 h-3.5" /> Import</button>
                      <input ref={importFileInputRef} type="file" accept=".txt,.json,text/plain,application/json" onChange={handleImportWatchlist} className="hidden" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input type="text" value={watchedSearchQuery} onChange={(e) => setWatchedSearchQuery(e.target.value)} placeholder="Filter watched scenes..." className={`px-3.5 py-2 rounded-xl border text-xs font-medium backdrop-blur-md ${isLightMode ? lightInputSurface : 'bg-white/8 border-white/15 text-white placeholder-slate-400'}`} />
                    <select value={listStudioFilter} onChange={(e) => setListStudioFilter(e.target.value)} className={`px-3.5 py-2 rounded-xl border text-xs font-bold backdrop-blur-md ${isLightMode ? lightInputSurface : 'bg-white/8 border-white/15 text-white'}`}>
                      <option value="all">All Studios</option>
                      {STUDIO_IDS.map((st) => <option key={st} value={st}>{st.toUpperCase()}</option>)}
                    </select>
                    <select value={watchlistSort} onChange={(e) => setWatchlistSort(e.target.value)} className={`px-3.5 py-2 rounded-xl border text-xs font-bold backdrop-blur-md ${isLightMode ? lightInputSurface : 'bg-white/8 border-white/15 text-white'}`}>
                      <option value="recent_added">Recently Added</option>
                      <option value="date_desc">Release Date (Newest)</option>
                      <option value="title_asc">Title (A–Z)</option>
                    </select>
                  </div>

                  <div className={`pt-3 border-t flex flex-wrap items-center justify-between gap-2 ${lightDividerBorder}`}>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button type="button" onClick={handleSelectAllOrClearPlaylist} className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 ${secondaryButtonClass}`}><CheckSquare className="w-3.5 h-3.5" /> {selectedPlaylistIds.length > 0 ? `Selected (${selectedPlaylistIds.length})` : 'Select All'}</button>
                      <button type="button" onClick={handleBuildCdnStreamPlaylist} className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 ring-1 ring-white/25 ${brandPrimaryBg}`}><ListVideo className="w-3.5 h-3.5" /> Copy CDN Playlist</button>
                      <button type="button" onClick={handleDownloadCdnPlaylist} className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 ${secondaryButtonClass}`}><Download className="w-3.5 h-3.5" /> Download .M3U</button>
                    </div>
                  </div>
                  {playlistPreviewText && (
                    <textarea readOnly rows={4} value={playlistPreviewText} className={`w-full px-3 py-2 rounded-xl border text-[11px] font-mono backdrop-blur-md ${isLightMode ? lightInputSurface : 'bg-black/50 border-white/15 text-amber-100'}`} />
                  )}
                </div>

                {watchlistItems.length === 0 ? (
                  <div className={`text-center py-16 border rounded-2xl ${panelSurface} ${isLightMode ? 'text-slate-600' : 'text-slate-400'}`}>No watched scenes match your filters.</div>
                ) : watchedViewMode === 'compact' ? (
                  <div className={`border rounded-2xl overflow-hidden divide-y ${panelSurface} ${isLightMode ? 'divide-slate-300/70' : 'divide-white/10'}`}>
                    {watchlistItems.map((scene) => renderCompactSceneRow(scene, { selectable: true, selectedIds: selectedPlaylistIds, onToggleSelect: toggleSelectPlaylistItem }))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                    {watchlistItems.map((scene) => renderSceneCard(scene, false, true, { enabled: true, selectedIds: selectedPlaylistIds, onToggle: toggleSelectPlaylistItem }))}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                <div className={`border rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${panelSurface}`}>
                  <h3 style={displayTitleStyle} className={`text-xl font-extrabold flex items-center gap-2 ${headingTextClass}`}>
                    <Clock className="w-5 h-5 text-sky-500" /> Watch Later <span className="text-sm font-semibold opacity-70">({watchLaterItems.length})</span>
                  </h3>
                  <div className="flex items-center gap-2 flex-wrap">
                    <select value={listStudioFilter} onChange={(e) => setListStudioFilter(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs font-bold backdrop-blur-md ${isLightMode ? lightInputSurface : 'bg-white/8 border-white/15 text-white'}`}>
                      <option value="all">All Studios</option>
                      {STUDIO_IDS.map((st) => <option key={st} value={st}>{st.toUpperCase()}</option>)}
                    </select>
                    <select value={watchLaterSort} onChange={(e) => setWatchLaterSort(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs font-bold backdrop-blur-md ${isLightMode ? lightInputSurface : 'bg-white/8 border-white/15 text-white'}`}>
                      <option value="recent_added">Recently Added</option>
                      <option value="date_desc">Release Date (Newest)</option>
                      <option value="title_asc">Title (A–Z)</option>
                    </select>
                    {watchLater.length > 0 && (
                      <button type="button" onClick={moveAllWatchLaterToWatchlist} className="px-3.5 py-1.5 rounded-xl bg-sky-600/95 hover:bg-sky-500 text-white text-xs font-extrabold flex items-center gap-1.5 backdrop-blur-md ring-1 ring-white/25">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Mark All Watched
                      </button>
                    )}
                  </div>
                </div>
                {watchLaterItems.length === 0 ? (
                  <div className={`text-center py-16 border rounded-2xl ${panelSurface} ${isLightMode ? 'text-slate-600' : 'text-slate-400'}`}>Your Watch Later queue is empty.</div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                    {watchLaterItems.map((scene) => renderSceneCard(scene, false, true))}
                  </div>
                )}
              </div>
            )
          ) : (
            <div className="space-y-6">
              <div className={`border rounded-2xl p-4 sm:p-5 space-y-4 ${panelSurface}`}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <h3 style={displayTitleStyle} className={`text-xl font-extrabold uppercase tracking-wide ${headingTextClass}`}>
                      {currentTab} Archive <span className="text-sm font-semibold opacity-70">({studioFilteredItems.length})</span>
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button type="button" onClick={() => rollStudioDice(currentTab)} className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 ring-1 ring-white/25 ${brandPrimaryBg} ${brandPrimaryHoverBg}`}>
                      <Dices className="w-4 h-4" /> Roll 4 Random
                    </button>
                    {activeStudioDiceScenes.length > 0 && (
                      <button type="button" onClick={() => clearStudioDice(currentTab)} className={`px-3 py-2 rounded-xl border text-xs font-bold ${secondaryButtonClass}`}>Clear Picks</button>
                    )}
                  </div>
                </div>

                {studioTimelineStats.years.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button type="button" onClick={() => { setStudioYearFilter('all'); setStudioVisibleCount(PAGE_BATCH_SIZE); }} className={`px-3 py-1 rounded-full text-xs font-bold border transition backdrop-blur-md ${studioYearFilter === 'all' ? `${brandPrimaryBg} ring-1 ring-white/25` : secondaryButtonClass}`}>All Years</button>
                    {studioTimelineStats.years.map(({ year, count }) => (
                      <button key={year} type="button" onClick={() => { setStudioYearFilter(year); setStudioVisibleCount(PAGE_BATCH_SIZE); }} className={`px-3 py-1 rounded-full text-xs font-bold border transition backdrop-blur-md ${studioYearFilter === year ? `${brandPrimaryBg} ring-1 ring-white/25` : secondaryButtonClass}`}>{year} ({count})</button>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-500" />
                    <input type="text" value={studioSearchQuery} onChange={(e) => { setStudioSearchQuery(e.target.value); setStudioVisibleCount(PAGE_BATCH_SIZE); }} placeholder={`Search ${currentTab.toUpperCase()} scenes...`} className={`w-full pl-10 pr-4 py-2 border rounded-xl text-xs sm:text-sm font-medium backdrop-blur-md ${isLightMode ? lightInputSurface : 'bg-white/8 border-white/15 text-white placeholder-slate-400'}`} />
                  </div>
                  <select value={studioSort} onChange={(e) => setStudioSort(e.target.value)} className={`px-3.5 py-2 border rounded-xl text-xs sm:text-sm font-semibold backdrop-blur-md ${isLightMode ? lightInputSurface : 'bg-white/8 border-white/15 text-white'}`}>
                    <option value="date_desc">Date: Newest First</option>
                    <option value="date_asc">Date: Oldest First</option>
                    <option value="title_asc">Title: A to Z</option>
                  </select>
                </div>
              </div>

              {activeStudioDiceScenes.length > 0 && (
                <div className="space-y-3">
                  <h4 style={displayTitleStyle} className={`text-base font-extrabold flex items-center gap-2 ${headingTextClass}`}><Sparkles className="w-4 h-4 text-amber-400" /> Random Picks</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {activeStudioDiceScenes.map((scene) => renderSceneCard(scene, true, true))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {studioFilteredItems.slice(0, studioVisibleCount).map((scene) => renderSceneCard(scene, false, true))}
              </div>
              {studioVisibleCount < studioFilteredItems.length && (
                <div className="flex justify-center pt-4">
                  <button type="button" onClick={() => setStudioVisibleCount((c) => c + PAGE_BATCH_SIZE)} className={`px-6 py-2.5 border rounded-xl text-xs font-extrabold flex items-center gap-2 transition ${secondaryButtonClass}`}>
                    <ChevronDown className={`w-4 h-4 ${brandPrimaryText}`} />
                    <span>Show More ({studioFilteredItems.length - studioVisibleCount} remaining)</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* --- Frosted Command Palette (Cmd/Ctrl + K) --- */}
      {commandPaletteOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
          <div className="fixed inset-0 bg-black/55 backdrop-blur-sm" onClick={() => setCommandPaletteOpen(false)} />
          <div
            role="dialog"
            aria-label="Command palette"
            className={`relative z-10 w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden backdrop-blur-2xl ring-1 ${
              isPrivateTokenActive
                ? 'bg-[#111016]/90 border-amber-500/35 text-amber-50 ring-amber-400/15'
                : isLightMode
                ? 'bg-[#f4f6fa]/90 border-slate-300/90 text-slate-950 ring-white/75'
                : 'bg-[#0e131f]/90 border-white/15 text-slate-100 ring-white/10'
            }`}
          >
            <div className={`flex items-center gap-2.5 px-4 py-3 border-b ${lightDividerBorder}`}>
              <Search className={`w-4 h-4 ${brandPrimaryText}`} />
              <input
                ref={commandInputRef}
                type="text"
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && commandPaletteItems[0]) {
                    commandPaletteItems[0].run();
                  }
                }}
                placeholder="Jump to studio, performer, list, or setting..."
                className="flex-1 bg-transparent text-sm font-medium focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCommandPaletteOpen(false)}
                className={`p-1 rounded-lg text-xs font-bold border backdrop-blur-xs ${isLightMode ? 'bg-white/70 border-slate-300/80 hover:bg-white' : 'bg-white/8 border-white/15 hover:bg-white/15'}`}
              >
                ESC
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 space-y-0.5">
              {commandPaletteItems.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500 font-medium">No matching commands or performers.</div>
              ) : (
                commandPaletteItems.map((cmd) => (
                  <button
                    key={cmd.id}
                    type="button"
                    onClick={cmd.run}
                    className={`w-full px-3 py-2.5 rounded-xl text-left text-xs font-bold flex items-center justify-between gap-3 transition ${
                      isLightMode ? 'hover:bg-white/85 text-slate-900' : 'hover:bg-white/12 text-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="shrink-0">{cmd.icon}</span>
                      <span className="truncate">{cmd.label}</span>
                      <span className={`text-[10px] font-semibold opacity-60 ${cmd.group ? '' : 'hidden'}`}>{cmd.group}</span>
                    </span>
                    <span className="flex items-center gap-2 shrink-0">
                      {cmd.meta && <span className="text-[10px] opacity-65">{cmd.meta}</span>}
                      {cmd.shortcut ? (
                        <kbd className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${isLightMode ? 'bg-white/90 text-slate-600 border border-slate-300' : 'bg-black/40 text-slate-300 border border-white/10'}`}>
                          {cmd.shortcut}
                        </kbd>
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5 opacity-50" />
                      )}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- Frosted Floating Bottom Navigation Dock --- */}
      {bottomNavMode && (
        <nav
          aria-label="Bottom navigation"
          className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 w-[min(94vw,34rem)]"
        >
          <div
            className={`flex items-center justify-around px-2 py-1.5 rounded-2xl border shadow-2xl backdrop-blur-2xl ring-1 ${
              isPrivateTokenActive
                ? 'bg-[#0b0a0f]/82 border-amber-500/35 text-amber-100 ring-amber-400/15'
                : isLightMode
                ? 'bg-[#f4f6fa]/82 border-slate-300/90 text-slate-900 ring-white/75'
                : 'bg-[#0b0f19]/82 border-white/15 text-slate-100 ring-white/10'
            }`}
          >
            {bottomBarTabs.map((tab) => {
              const isActive = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchTab(tab.id)}
                  className={`flex-1 py-2 px-2 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition ${
                    isActive
                      ? `${brandPrimaryBg} shadow-2xs ring-1 ring-white/25`
                      : isLightMode
                      ? 'text-slate-700 hover:bg-white/70 hover:text-slate-950'
                      : 'text-slate-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* --- Frosted Theater Mode Overlay --- */}
      {isTheaterMode && activeLiveChannel && (
        <div className="fixed inset-0 z-50 bg-black/92 backdrop-blur-2xl flex flex-col justify-between p-4 sm:p-6">
          <div className="flex items-center justify-between text-white border-b border-white/15 pb-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-600/90 text-xs font-extrabold backdrop-blur-md ring-1 ring-white/20">
                <Radio className="w-3.5 h-3.5 animate-pulse" /> LIVE
              </span>
              <h4 style={displayTitleStyle} className="text-sm sm:text-lg font-extrabold">{getChannelDisplayName(activeLiveChannel)}</h4>
            </div>
            <button type="button" onClick={() => setIsTheaterMode(false)} className="px-4 py-2 rounded-xl bg-white/12 hover:bg-white/22 text-xs font-bold flex items-center gap-1.5 backdrop-blur-md border border-white/15 transition">
              <X className="w-4 h-4" /> Exit Theater (ESC)
            </button>
          </div>
          <div className="flex-1 my-4 rounded-2xl overflow-hidden border border-white/15 bg-black">
            <iframe src={activeLiveChannel.url} title={getChannelDisplayName(activeLiveChannel)} className="w-full h-full border-0" allowFullScreen />
          </div>
          <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1">
            {liveChannels.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => setCurrentLiveChannelIndex(ch.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border backdrop-blur-md transition ${
                  activeLiveChannel.id === ch.id
                    ? 'bg-red-600/95 text-white border-red-400/60 ring-1 ring-white/25'
                    : 'bg-white/8 text-slate-300 border-white/15 hover:bg-white/16'
                }`}
              >
                {getChannelDisplayName(ch)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* --- Frosted Keyboard Shortcuts Modal --- */}
      {shortcutsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/55 backdrop-blur-sm" onClick={() => setShortcutsModalOpen(false)} />
          <div className={`relative z-10 w-full max-w-md rounded-2xl border p-5 space-y-4 shadow-2xl backdrop-blur-2xl ring-1 ${panelSurface}`}>
            <div className={`flex items-center justify-between border-b pb-3 ${lightDividerBorder}`}>
              <h4 style={displayTitleStyle} className={`text-base font-extrabold flex items-center gap-2 ${headingTextClass}`}>
                <Keyboard className={`w-4 h-4 ${brandPrimaryText}`} /> Keyboard Shortcuts
              </h4>
              <button type="button" onClick={() => setShortcutsModalOpen(false)} className={`p-1.5 rounded-lg border backdrop-blur-xs ${isLightMode ? 'bg-white/70 border-slate-300/80 hover:bg-white' : 'bg-white/8 border-white/15 hover:bg-white/15'}`}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              {[
                ['⌘K / Ctrl+K', 'Open Command Palette'],
                ['/', 'Focus Search'],
                ['1 – 5', 'Switch Primary Tabs'],
                ['R', 'Re-roll Lucky Picks'],
                ['M', 'Toggle Live Multi-Grid'],
                ['ESC', 'Close Menus / Modals']
              ].map(([keyCombo, desc]) => (
                <div key={keyCombo} className="flex items-center justify-between py-1">
                  <span className={isLightMode ? 'text-slate-700 font-medium' : 'text-slate-300'}>{desc}</span>
                  <kbd className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-bold ${isLightMode ? 'bg-white/90 text-slate-900 border border-slate-300' : 'bg-black/45 text-amber-200 border border-white/15'}`}>
                    {keyCombo}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- Frosted Floating Scroll-to-Top Button --- */}
      {showScrollTopBtn && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className={`fixed right-4 ${bottomNavMode ? 'bottom-20' : 'bottom-6'} z-40 p-3 rounded-full border shadow-xl transition backdrop-blur-xl ring-1 ${
            isPrivateTokenActive
              ? 'bg-amber-400/90 text-zinc-950 border-amber-200/70 hover:bg-amber-300 ring-white/30'
              : isLightMode
              ? 'bg-white/80 text-slate-900 border-slate-300/90 hover:bg-white ring-white/75'
              : 'bg-white/12 text-white border-white/20 hover:bg-white/22 ring-white/15'
          }`}
        >
          <ChevronDown className="w-4 h-4 rotate-180" />
        </button>
      )}

      {/* --- Frosted Toast Notification --- */}
      {toastMessage && (
        <div className={`fixed ${bottomNavMode ? 'bottom-20' : 'bottom-6'} left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full text-xs font-extrabold shadow-2xl flex items-center gap-2 backdrop-blur-2xl border ring-1 ${
          isPrivateTokenActive
            ? 'bg-amber-400/92 text-zinc-950 border-amber-200/70 ring-white/30'
            : isLightMode
            ? 'bg-slate-900/88 text-white border-white/20 ring-white/15'
            : 'bg-white/16 text-white border-white/25 ring-white/15'
        }`}>
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* --- Minimal Footer --- */}
      <footer className={`border-t py-6 px-4 sm:px-6 text-center text-xs ${lightDividerBorder} ${isLightMode ? 'text-slate-600' : 'text-slate-400'}`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="font-semibold">{isPrivateTokenActive ? 'VXN Private Vault' : 'VXN Cinema Archive'}</span>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setCommandPaletteOpen(true)} className="hover:underline font-semibold">Command Palette (⌘K)</button>
            <span>&bull;</span>
            <button type="button" onClick={() => setShortcutsModalOpen(true)} className="hover:underline font-semibold">Shortcuts (?)</button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default CinemaApp;

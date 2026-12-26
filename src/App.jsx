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
  CheckCheck,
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
  Home
} from 'lucide-react';

// --- Global Configuration ---
// Source catalog URL, fallback embed streams, and Cloudflare D1 Worker sync configuration.
const GITHUB_RAW_URL = 'https://raw.githubusercontent.com/sujxxx/vv/refs/heads/main/thumbs';
const EMBED_TXT_URL = 'embed.txt';
const DEFAULT_SEED_WATCH_LATER = [];
const STUDIO_IDS = ['vixen', 'tushy', 'tushyraw', 'blacked', 'blackedraw'];

// Distinct per-studio color tokens used for filter pills, badges, and homepage scene cards.
const STUDIO_FILTER_COLORS = {
  vixen: {
    active: 'bg-fuchsia-600 text-white border-fuchsia-500 shadow-sm shadow-fuchsia-500/25',
    inactiveDark: 'bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-500/35 hover:bg-fuchsia-500/20',
    inactiveLight: 'bg-fuchsia-50 text-fuchsia-800 border-fuchsia-300 hover:bg-fuchsia-100',
    cardDark: 'bg-gradient-to-b from-[#1a0f1c] via-[#110b13] to-[#0a070b] border-fuchsia-500/35 shadow-2xl shadow-black/75 hover:border-fuchsia-300/80 hover:shadow-fuchsia-500/15',
    cardLight: 'bg-gradient-to-b from-fuchsia-50/95 to-[#f4f6fa] border-fuchsia-300/90 shadow-sm hover:border-fuchsia-500/80 hover:shadow-md',
    titleHoverDark: 'group-hover:text-fuchsia-300',
    titleHoverLight: 'group-hover:text-fuchsia-700',
    perfTextDark: 'text-fuchsia-300 hover:text-fuchsia-200',
    perfTextLight: 'text-fuchsia-700 hover:text-fuchsia-900',
    thumbBorderDark: 'border-fuchsia-500/25',
    thumbBorderLight: 'border-fuchsia-200'
  },
  tushy: {
    active: 'bg-cyan-600 text-white border-cyan-500 shadow-sm shadow-cyan-500/25',
    inactiveDark: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/35 hover:bg-cyan-500/20',
    inactiveLight: 'bg-cyan-50 text-cyan-900 border-cyan-300 hover:bg-cyan-100',
    cardDark: 'bg-gradient-to-b from-[#0e1920] via-[#091116] to-[#06090c] border-cyan-500/35 shadow-2xl shadow-black/75 hover:border-cyan-300/80 hover:shadow-cyan-500/15',
    cardLight: 'bg-gradient-to-b from-cyan-50/95 to-[#f4f6fa] border-cyan-300/90 shadow-sm hover:border-cyan-500/80 hover:shadow-md',
    titleHoverDark: 'group-hover:text-cyan-300',
    titleHoverLight: 'group-hover:text-cyan-800',
    perfTextDark: 'text-cyan-300 hover:text-cyan-200',
    perfTextLight: 'text-cyan-800 hover:text-cyan-950',
    thumbBorderDark: 'border-cyan-500/25',
    thumbBorderLight: 'border-cyan-200'
  },
  tushyraw: {
    active: 'bg-orange-600 text-white border-orange-500 shadow-sm shadow-orange-500/25',
    inactiveDark: 'bg-orange-500/10 text-orange-300 border-orange-500/35 hover:bg-orange-500/20',
    inactiveLight: 'bg-orange-50 text-orange-900 border-orange-300 hover:bg-orange-100',
    cardDark: 'bg-gradient-to-b from-[#1d140e] via-[#120d0a] to-[#0a0705] border-orange-500/35 shadow-2xl shadow-black/75 hover:border-orange-300/80 hover:shadow-orange-500/15',
    cardLight: 'bg-gradient-to-b from-orange-50/95 to-[#f4f6fa] border-orange-300/90 shadow-sm hover:border-orange-500/80 hover:shadow-md',
    titleHoverDark: 'group-hover:text-orange-300',
    titleHoverLight: 'group-hover:text-orange-800',
    perfTextDark: 'text-orange-300 hover:text-orange-200',
    perfTextLight: 'text-orange-800 hover:text-orange-950',
    thumbBorderDark: 'border-orange-500/25',
    thumbBorderLight: 'border-orange-200'
  },
  blacked: {
    active: 'bg-violet-600 text-white border-violet-500 shadow-sm shadow-violet-500/25',
    inactiveDark: 'bg-violet-500/10 text-violet-300 border-violet-500/35 hover:bg-violet-500/20',
    inactiveLight: 'bg-violet-50 text-violet-900 border-violet-300 hover:bg-violet-100',
    cardDark: 'bg-gradient-to-b from-[#161121] via-[#0e0b16] to-[#08060c] border-violet-500/35 shadow-2xl shadow-black/75 hover:border-violet-300/80 hover:shadow-violet-500/15',
    cardLight: 'bg-gradient-to-b from-violet-50/95 to-[#f4f6fa] border-violet-300/90 shadow-sm hover:border-violet-500/80 hover:shadow-md',
    titleHoverDark: 'group-hover:text-violet-300',
    titleHoverLight: 'group-hover:text-violet-800',
    perfTextDark: 'text-violet-300 hover:text-violet-200',
    perfTextLight: 'text-violet-800 hover:text-violet-950',
    thumbBorderDark: 'border-violet-500/25',
    thumbBorderLight: 'border-violet-200'
  },
  blackedraw: {
    active: 'bg-indigo-600 text-white border-indigo-500 shadow-sm shadow-indigo-500/25',
    inactiveDark: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/35 hover:bg-indigo-500/20',
    inactiveLight: 'bg-indigo-50 text-indigo-900 border-indigo-300 hover:bg-indigo-100',
    cardDark: 'bg-gradient-to-b from-[#101524] via-[#0b0e18] to-[#06080e] border-indigo-500/35 shadow-2xl shadow-black/75 hover:border-indigo-300/80 hover:shadow-indigo-500/15',
    cardLight: 'bg-gradient-to-b from-indigo-50/95 to-[#f4f6fa] border-indigo-300/90 shadow-sm hover:border-indigo-500/80 hover:shadow-md',
    titleHoverDark: 'group-hover:text-indigo-300',
    titleHoverLight: 'group-hover:text-indigo-800',
    perfTextDark: 'text-indigo-300 hover:text-indigo-200',
    perfTextLight: 'text-indigo-800 hover:text-indigo-950',
    thumbBorderDark: 'border-indigo-500/25',
    thumbBorderLight: 'border-indigo-200'
  }
};

// Performer tier ranks available on performer profiles and exportable as a formatted message.
const PERFORMER_TIER_RANKS = [
  { id: 'GOAT', label: 'GOAT', badge: 'bg-amber-500/20 text-amber-400 border-amber-500/40' },
  { id: 'Generational', label: 'Generational', badge: 'bg-purple-500/20 text-purple-300 border-purple-500/40' },
  { id: 'Personal Favourite', label: 'Personal Favourite', badge: 'bg-rose-500/20 text-rose-400 border-rose-500/40' },
  { id: 'Underrated', label: 'Underrated', badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' }
];

// Cloudflare Worker backed by D1 database (sole bookmarking/sync mechanism; no Supabase).
const D1_API_BASE_URL = 'https://vxn-watchlater-api.v-620.workers.dev';

// Pixhost thumbnail cache configuration (persisted in memory + localStorage).
const PIXHOST_THUMB_CACHE_KEY = 'vxn_pixhost_thumb_cache_v1';
const pixhostThumbMemoryCache = new Map();
const pixhostInFlightRequests = new Map();

// Two distinct profile IDs in D1 sync:
const PUBLIC_PROFILE_ID = 'public';
const PRIVATE_PROFILE_ID = 'private';

const PUBLIC_UNLOCK_PASSCODE = '300486';
const CLOUD_FETCH_TIMEOUT_MS = 6500;

// IndexedDB constants for durable local mirror across browser storage hiccups.
const IDB_DB_NAME = 'vxn_cinema_vault_db';
const IDB_STORE_NAME = 'profiles';

// In-memory storage fallback used when localStorage is blocked or throws in incognito.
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

// Hydrate Pixhost thumbnail cache from localStorage once on load.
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
  return /https?:\/\/(?:www\.)?pixhost\.to\/(gallery|show)\//i.test(rawUrl.trim());
}

async function fetchPixhostThumbnailFromWorker(galleryUrl) {
  const cleanGalleryUrl = String(galleryUrl || '').trim();
  if (!isPixhostUrl(cleanGalleryUrl)) return null;

  if (pixhostThumbMemoryCache.has(cleanGalleryUrl)) {
    return pixhostThumbMemoryCache.get(cleanGalleryUrl);
  }

  if (pixhostInFlightRequests.has(cleanGalleryUrl)) {
    return pixhostInFlightRequests.get(cleanGalleryUrl);
  }

  const reqPromise = (async () => {
    try {
      const cleanBase = String(D1_API_BASE_URL || '').replace(/\/+$/, '');
      if (!cleanBase.startsWith('https://')) return null;

      const endpoint = `${cleanBase}/thumb?url=${encodeURIComponent(cleanGalleryUrl)}`;
      const res = await fetch(endpoint, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        credentials: 'omit'
      });

      if (!res.ok) return null;

      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        const thumbUrl = data?.thumbnail || data?.thumb || data?.image || data?.url || null;
        if (typeof thumbUrl === 'string' && thumbUrl.startsWith('http')) {
          pixhostThumbMemoryCache.set(cleanGalleryUrl, thumbUrl);
          persistPixhostThumbCache();
          return thumbUrl;
        }
        return null;
      }

      if (contentType.startsWith('image/')) {
        pixhostThumbMemoryCache.set(cleanGalleryUrl, endpoint);
        persistPixhostThumbCache();
        return endpoint;
      }

      return null;
    } catch {
      return null;
    } finally {
      pixhostInFlightRequests.delete(cleanGalleryUrl);
    }
  })();

  pixhostInFlightRequests.set(cleanGalleryUrl, reqPromise);
  return reqPromise;
}

/**
 * Extracts a direct CDN stream URL when present on a scene item.
 * Falls back to the scene link only if it points to a media/stream asset.
 */
function extractCdnStreamUrl(item) {
  if (!item) return '';
  const candidates = [
    item.cdnLink,
    item.streamUrl,
    item.videoUrl,
    item.link,
    item.galleryLink
  ];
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

/**
 * Larger scene preview container that renders a Pixhost thumbnail at native crisp quality
 * using object-contain (never stretched/upscaled past quality), and always falls back to a
 * clean layout-preserving placeholder with the scene title.
 */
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
  const [thumbUrl, setThumbUrl] = useState(() =>
    canTryPixhost ? pixhostThumbMemoryCache.get(galleryUrl) || null : null
  );
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
    setThumbUrl(canTryPixhost ? pixhostThumbMemoryCache.get(galleryUrl) || null : null);
  }, [canTryPixhost, galleryUrl]);

  useEffect(() => {
    if (!canTryPixhost || thumbUrl || hasError) return;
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
      { rootMargin: '240px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [canTryPixhost, thumbUrl, hasError]);

  useEffect(() => {
    if (!isVisible || !canTryPixhost || thumbUrl || hasError) return;
    let cancelled = false;
    setIsLoading(true);

    fetchPixhostThumbnailFromWorker(galleryUrl).then((resolved) => {
      if (cancelled) return;
      if (resolved) {
        setThumbUrl(resolved);
      } else {
        setHasError(true);
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [isVisible, canTryPixhost, galleryUrl, thumbUrl, hasError]);

  const borderAccent = isPrivateTokenActive
    ? 'bg-zinc-950/95 border-amber-500/25'
    : isLightMode
    ? `bg-slate-200/80 ${studioColors?.thumbBorderLight || 'border-slate-300/80'}`
    : `bg-slate-950/95 ${studioColors?.thumbBorderDark || 'border-slate-800/80'}`;

  const showImage = canTryPixhost && Boolean(thumbUrl) && !hasError;

  return (
    <a
      ref={containerRef}
      href={galleryUrl}
      target="_blank"
      rel="noopener noreferrer"
      title={`Open ${title} gallery`}
      className={`relative flex items-center justify-center w-full h-52 sm:h-60 overflow-hidden border-b group/thumb p-1.5 sm:p-2 ${borderAccent}`}
    >
      {showImage ? (
        <>
          <img
            src={thumbUrl}
            alt={title}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className="max-w-full max-h-full w-auto h-auto object-contain rounded-lg shadow-sm transition-transform duration-300 group-hover/thumb:scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 group-hover/thumb:opacity-100 transition-opacity duration-300 flex items-end justify-end p-2.5 pointer-events-none">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/75 text-white text-[10px] font-bold backdrop-blur-xs">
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
            {isLoading ? 'Loading preview…' : `${studio}`}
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
    deletedTombstones: {
      favorites: {},
      watchLater: {},
      followedPerformers: {},
      ratings: {}
    },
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
    // Non-fatal fallback; localStorage & memory map remain active.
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
    if (typeof window === 'undefined' || !window.location || !window.location.search) {
      return '';
    }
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
  return {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  };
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
  const tokens = String(rawQuery || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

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
      if (match) {
        parsed.ratingFilter = {
          op: match[1] || '=',
          val: parseFloat(match[2])
        };
      } else {
        parsed.freeTerms.push(lower);
      }
    } else {
      parsed.freeTerms.push(lower);
    }
  }

  return parsed;
}

function matchesPowerSearch(item, parsedQuery, ratingScore) {
  if (parsedQuery.includeStudios.length > 0 && !parsedQuery.includeStudios.includes(item.studio)) {
    return false;
  }
  if (parsedQuery.excludeStudios.includes(item.studio)) {
    return false;
  }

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
    if (!parsedQuery.freeTerms.every((t) => fullText.includes(t))) {
      return false;
    }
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
  home: {
    heroText: 'Catalog & Discovery',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    accentText: 'text-rose-600',
    selection: 'selection:bg-rose-600 selection:text-white'
  },
  live: {
    heroText: 'Live Broadcast & Multi-Grid',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    accentText: 'text-red-600',
    selection: 'selection:bg-red-600 selection:text-white'
  },
  lucky: {
    heroText: 'Random Reel Shuffle',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    accentText: 'text-amber-600',
    selection: 'selection:bg-amber-500 selection:text-slate-950'
  },
  vixen: {
    heroText: 'Vixen Studio Archive',
    badgeClass: 'bg-pink-50 text-pink-700 border-pink-200',
    accentText: 'text-pink-600',
    selection: 'selection:bg-pink-600 selection:text-white'
  },
  tushy: {
    heroText: 'Tushy Studio Archive',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    accentText: 'text-amber-600',
    selection: 'selection:bg-amber-600 selection:text-white'
  },
  tushyraw: {
    heroText: 'TushyRaw Studio Archive',
    badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
    accentText: 'text-orange-600',
    selection: 'selection:bg-orange-600 selection:text-white'
  },
  blacked: {
    heroText: 'Blacked Studio Archive',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
    accentText: 'text-purple-600',
    selection: 'selection:bg-purple-600 selection:text-white'
  },
  blackedraw: {
    heroText: 'BlackedRaw Studio Archive',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    accentText: 'text-indigo-600',
    selection: 'selection:bg-indigo-600 selection:text-white'
  },
  performers: {
    heroText: 'Performers Directory & Granular Controls',
    badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    accentText: 'text-rose-500',
    selection: 'selection:bg-rose-600'
  },
  watchlist: {
    heroText: 'Watched Scenes',
    badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    accentText: 'text-rose-500',
    selection: 'selection:bg-rose-600'
  },
  watchlater: {
    heroText: 'Watch Later Queue',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    accentText: 'text-sky-600',
    selection: 'selection:bg-sky-600 selection:text-white'
  }
};

const PAGE_BATCH_SIZE = 36;

function parseEmbedText(rawText) {
  const channels = [];
  const lines = String(rawText || '')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  lines.forEach((line, idx) => {
    let srcUrl = '';
    const match = line.match(/src=["']([^"']+)["']/i);
    if (match && match[1]) {
      srcUrl = match[1];
    } else if (line.startsWith('http://') || line.startsWith('https://')) {
      srcUrl = line;
    }

    if (srcUrl) {
      let channelNum = `Live Channel ${idx + 1}`;
      const streamMatch = srcUrl.match(/stream-(\d+)/i);
      if (streamMatch) {
        channelNum = `Stream #${streamMatch[1]}`;
      }
      channels.push({
        id: idx,
        defaultName: channelNum,
        url: srcUrl,
        rawTag: line
      });
    }
  });

  return channels;
}

function buildGalleryUrl(item) {
  if (!item) return '#';
  const rawLink = String(item.link || '').trim();
  if (rawLink) {
    if (rawLink.includes('/gallery')) return rawLink;
    if (/\/video[s]?\/?/i.test(rawLink)) {
      return rawLink.replace(/\/video[s]?\/?/i, '/gallery/');
    }
    const cleanBase = rawLink.replace(/\/+$/, '');
    return `${cleanBase}/gallery`;
  }
  return 'https://www.vixen.com/gallery';
}

function parseCatalogText(rawText) {
  const lines = String(rawText || '')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  const parsedItems = [];
  const perfMap = {};

  for (const line of lines) {
    const urlMatches = line.match(/https?:\/\/[^\s]+/g);
    let link = '';
    let galleryLink = '';
    let textPart = line;

    if (urlMatches && urlMatches.length > 0) {
      link = urlMatches[0];
      if (urlMatches.length > 1) {
        galleryLink = urlMatches[1];
      }
      for (const u of urlMatches) {
        textPart = textPart.replace(u, '');
      }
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
        if (segments[0]) {
          performers = segments[0]
            .split(',')
            .map((p) => p.trim())
            .filter(Boolean);
        }
        if (segments.length > 1) {
          sceneTitle = segments.slice(1).join(' - ').trim();
        }
      } else if (cleanMiddle.includes(' — ')) {
        const segments = cleanMiddle.split(' — ');
        if (segments[0]) {
          performers = segments[0]
            .split(',')
            .map((p) => p.trim())
            .filter(Boolean);
        }
        if (segments.length > 1) {
          sceneTitle = segments.slice(1).join(' — ').trim();
        }
      } else if (cleanMiddle.includes(' ')) {
        const firstSpace = cleanMiddle.indexOf(' ');
        if (firstSpace !== -1) {
          const rawPerformers = cleanMiddle.substring(0, firstSpace);
          performers = rawPerformers
            .split(',')
            .map((p) => p.trim())
            .filter(Boolean);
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
    if (sortOrder === 'date_desc') {
      return new Date(b.dateStr) - new Date(a.dateStr);
    }
    if (sortOrder === 'date_asc') {
      return new Date(a.dateStr) - new Date(b.dateStr);
    }
    if (sortOrder === 'title_asc') {
      return a.sceneTitle.localeCompare(b.sceneTitle);
    }
    if (sortOrder === 'title_desc') {
      return b.sceneTitle.localeCompare(a.sceneTitle);
    }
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

  // Navigation placement toggle: top bar vs Apple-style bottom bar with larger buttons.
  const [bottomNavMode, setBottomNavMode] = useState(() => {
    return safeGetStorage('vxn_bottom_nav', 'false') === 'true';
  });

  // Watched section view mode: regular cards vs compact list (title + performer only).
  const [watchedViewMode, setWatchedViewMode] = useState(() => {
    const saved = safeGetStorage('vxn_watched_view', 'cards');
    return saved === 'compact' ? 'compact' : 'cards';
  });

  // Active D1 profile ID defaults to PUBLIC_PROFILE_ID (or PRIVATE_PROFILE_ID when toggled via footer dot).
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

  // Simplified Watched Scenes controls: heart filter, multi-select for CDN stream playlist
  const [watchedHeartedOnly, setWatchedHeartedOnly] = useState(false);
  const [selectedPlaylistIds, setSelectedPlaylistIds] = useState([]);
  const [playlistPreviewText, setPlaylistPreviewText] = useState('');

  const [itemsData, setItemsData] = useState([]);
  const [performersMap, setPerformersMap] = useState({});
  const [liveChannels, setLiveChannels] = useState([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  const [currentTab, setCurrentTab] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
  }, []);

  const markLocalEdit = useCallback(() => {
    dirtySinceLastPushRef.current = true;
    lastLocalEditAtRef.current = Date.now();
  }, []);

  // Scroll listener for Scroll-to-Top button AND revealing the compact header search bar on homepage scroll.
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
      if (
        topBarSearchContainerRef.current &&
        !topBarSearchContainerRef.current.contains(e.target)
      ) {
        setQuickSearchOpen(false);
        if (!quickSearchQuery.trim() && !searchInput.trim()) setQuickSearchExpanded(false);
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
    if (!activeProfileId) return;
    if (hydratedProfileRef.current !== activeProfileId) return;

    const snapshot = buildCurrentSyncPayload();
    saveD1MirrorState(activeProfileId, snapshot);
    if (!isPrivateBrowsingRef.current) {
      saveSnapshotToIdb(activeProfileId, snapshot);
    }
  }, [activeProfileId, isPrivateMode, darkMode, buildCurrentSyncPayload]);

  const mergeSnapshotsNonDestructively = useCallback((remote, local) => {
    const r = normalizeSnapshot(remote);
    const l = normalizeSnapshot(local);

    const mergeTombMap = (key) => ({
      ...(r.deletedTombstones[key] || {}),
      ...(l.deletedTombstones[key] || {})
    });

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
      const combined = Array.from(
        new Set([...remoteList, ...localList].map((s) => String(s).trim()).filter(Boolean))
      );
      if (combined.length > 0) mergedReviews[k] = combined;
    });

    const mergedPerformerMeta = { ...r.performerMeta };
    Object.entries(l.performerMeta).forEach(([perf, meta]) => {
      const prev = mergedPerformerMeta[perf] || { rank: '', description: '' };
      mergedPerformerMeta[perf] = {
        rank: meta?.rank || prev.rank || '',
        description:
          meta?.description && meta.description.trim().length > 0
            ? meta.description
            : prev.description || ''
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
      followedPerformers: unionWithTombstones(
        r.followedPerformers,
        l.followedPerformers,
        tombstones.followedPerformers
      ),
      sceneRatings: mergedRatings,
      sceneReviews: mergedReviews,
      sceneRequests: Array.from(reqMap.values()),
      performerMeta: mergedPerformerMeta,
      submittedPerformerDescriptions: Array.from(subMap.values()),
      deletedTombstones: tombstones,
      customChannelNames: { ...r.customChannelNames, ...l.customChannelNames },
      pinnedChannelIds: Array.from(new Set([...r.pinnedChannelIds, ...l.pinnedChannelIds])),
      savedMultiPresets:
        l.savedMultiPresets.length > 0 ? l.savedMultiPresets : r.savedMultiPresets
    };
  }, []);

  const applyParsedSyncState = useCallback((raw) => {
    const parsed = normalizeSnapshot(raw);
    setFavorites(parsed.favorites);
    setWatchLater(parsed.watchLater);
    setSceneRatings(parsed.sceneRatings);

    const normalizedReviews = {};
    Object.entries(parsed.sceneReviews).forEach(([k, v]) => {
      if (Array.isArray(v)) {
        normalizedReviews[k] = v.map((s) => String(s).trim()).filter(Boolean);
      } else if (typeof v === 'string' && v.trim()) {
        normalizedReviews[k] = [v.trim()];
      }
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
      const targetProfileId =
        sanitizeSyncKey(explicitProfileId || activeProfileId) || PUBLIC_PROFILE_ID;
      if (!isManual && hydratedProfileRef.current !== targetProfileId) {
        return false;
      }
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

      if (!isManual && comparable === lastPushedSnapshotRef.current) {
        return true;
      }

      if (!isD1Configured()) {
        return false;
      }

      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutId = controller
        ? setTimeout(() => controller.abort(), CLOUD_FETCH_TIMEOUT_MS)
        : null;

      try {
        const cleanUrl = D1_API_BASE_URL.replace(/\/+$/, '');
        const endpoint = `${cleanUrl}/state/${encodeURIComponent(targetProfileId)}`;
        const res = await fetch(endpoint, {
          method: 'PUT',
          headers: buildD1Headers(),
          credentials: 'omit',
          body: JSON.stringify({
            profile_id: targetProfileId,
            state: payload,
            updated_at: new Date().toISOString()
          }),
          signal: controller ? controller.signal : undefined
        });

        if (!res.ok) {
          throw new Error(`D1 write failed (${res.status})`);
        }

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
      const targetProfileId =
        sanitizeSyncKey(explicitProfileId || activeProfileId) || PUBLIC_PROFILE_ID;
      const idbSnapshot = isPrivateBrowsingRef.current
        ? null
        : await loadSnapshotFromIdb(targetProfileId);
      const localProfileSnapshot = idbSnapshot || loadD1MirrorState(targetProfileId, darkMode);

      if (!isD1Configured()) {
        applyParsedSyncState(localProfileSnapshot);
        hydratedProfileRef.current = targetProfileId;
        return false;
      }

      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutId = controller
        ? setTimeout(() => controller.abort(), CLOUD_FETCH_TIMEOUT_MS)
        : null;

      try {
        const cleanUrl = D1_API_BASE_URL.replace(/\/+$/, '');
        const endpoint = `${cleanUrl}/state/${encodeURIComponent(targetProfileId)}?t=${Date.now()}`;
        const res = await fetch(endpoint, {
          method: 'GET',
          headers: buildD1Headers(),
          cache: 'no-store',
          credentials: 'omit',
          signal: controller ? controller.signal : undefined
        });

        if (!res.ok) {
          throw new Error(`D1 read failed (${res.status})`);
        }

        const data = await res.json();
        const savedState = extractStateFromD1Response(data);

        if (savedState && typeof savedState === 'object') {
          const remoteTs = Date.parse(savedState.updatedAt || data?.updated_at || '') || 0;
          const hasPendingLocalEdit =
            dirtySinceLastPushRef.current || Date.now() - lastLocalEditAtRef.current < 2500;

          const currentSnapshot = hasPendingLocalEdit
            ? buildCurrentSyncPayload()
            : localProfileSnapshot;

          const merged = normalizeSnapshot({
            ...mergeSnapshotsNonDestructively(savedState, currentSnapshot),
            updatedAt:
              hasPendingLocalEdit || remoteTs === 0
                ? new Date().toISOString()
                : savedState.updatedAt
          });

          remoteUpdatedAtRef.current = Math.max(remoteUpdatedAtRef.current, remoteTs);
          applyParsedSyncState(merged);
          saveD1MirrorState(targetProfileId, merged);
          if (!isPrivateBrowsingRef.current) {
            await saveSnapshotToIdb(targetProfileId, merged);
          }

          if (hasPendingLocalEdit) {
            await pushStateToD1(merged, true, targetProfileId);
          }
        } else if (hydratedProfileRef.current !== targetProfileId) {
          applyParsedSyncState(localProfileSnapshot);
        }
        return true;
      } catch {
        if (hydratedProfileRef.current !== targetProfileId) {
          applyParsedSyncState(localProfileSnapshot);
        }
        return false;
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
        hydratedProfileRef.current = targetProfileId;
      }
    },
    [
      activeProfileId,
      applyParsedSyncState,
      buildCurrentSyncPayload,
      darkMode,
      mergeSnapshotsNonDestructively,
      pushStateToD1
    ]
  );

  const switchSyncProfile = useCallback(
    (targetProfileId) => {
      const nextProfileId =
        targetProfileId === PRIVATE_PROFILE_ID ? PRIVATE_PROFILE_ID : PUBLIC_PROFILE_ID;
      if (nextProfileId === activeProfileId) return;

      dirtySinceLastPushRef.current = false;
      hydratedProfileRef.current = '';
      setActiveProfileId(nextProfileId);
      safeSetStorage('vxn_d1_mode', nextProfileId === PRIVATE_PROFILE_ID ? 'private' : 'public');
      if (nextProfileId === PUBLIC_PROFILE_ID) {
        setIsPublicListsUnlocked(false);
      }
      setFooterDotOpen(false);
      setFooterPasscodeInput('');
      setSelectedPlaylistIds([]);
      setPlaylistPreviewText('');

      const immediateLocal = loadD1MirrorState(nextProfileId, darkMode);
      applyParsedSyncState(immediateLocal);
      pullStateFromD1(nextProfileId);

      showToast(
        nextProfileId === PRIVATE_PROFILE_ID ? 'Switched to Private Vault' : 'Switched to Public Mode'
      );
    },
    [activeProfileId, applyParsedSyncState, darkMode, pullStateFromD1, showToast]
  );

  const toggleSyncProfile = useCallback(() => {
    const nextProfileId =
      activeProfileId === PRIVATE_PROFILE_ID ? PUBLIC_PROFILE_ID : PRIVATE_PROFILE_ID;
    switchSyncProfile(nextProfileId);
  }, [activeProfileId, switchSyncProfile]);

  const handleFooterPasscodeChange = useCallback(
    (rawVal) => {
      setFooterPasscodeInput(rawVal);
      if (rawVal.trim() === PUBLIC_UNLOCK_PASSCODE) {
        setIsPublicListsUnlocked(true);
        setFooterDotOpen(false);
        setFooterPasscodeInput('');
        if (activeProfileId !== PRIVATE_PROFILE_ID) {
          switchSyncProfile(PRIVATE_PROFILE_ID);
        } else {
          showToast('Vault unlocked & synced');
        }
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
      if (document.visibilityState === 'visible') {
        pullStateFromD1(activeProfileId);
      }
    }, 15000);
    return () => {
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
      clearInterval(intervalId);
    };
  }, [activeProfileId, pullStateFromD1]);

  useEffect(() => {
    if (!activeProfileId || hydratedProfileRef.current !== activeProfileId) return;
    const timer = setTimeout(() => {
      pushStateToD1(undefined, false, activeProfileId);
    }, 350);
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
      if (!activeProfileId || !isD1Configured()) return;
      if (hydratedProfileRef.current !== activeProfileId) return;
      const payload = buildCurrentSyncPayload();
      const cleanUrl = D1_API_BASE_URL.replace(/\/+$/, '');
      const endpoint = `${cleanUrl}/state/${encodeURIComponent(activeProfileId)}`;
      try {
        fetch(endpoint, {
          method: 'PUT',
          headers: buildD1Headers(),
          credentials: 'omit',
          body: JSON.stringify({
            profile_id: activeProfileId,
            state: payload,
            updated_at: new Date().toISOString()
          }),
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
        if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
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
          const embedText = await embedRes.text();
          const parsedChannels = parseEmbedText(embedText);
          if (!cancelled && parsedChannels.length > 0) {
            setLiveChannels(parsedChannels);
            return;
          }
        }
      } catch {
        // Fallback to embedded streams.
      }

      if (!cancelled) {
        setLiveChannels(parseEmbedText(FALLBACK_EMBEDS));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const switchTab = useCallback((tabId) => {
    setCurrentTab(tabId);
    setMobileMenuOpen(false);
    setQuickSearchOpen(false);
    setQuickSearchExpanded(false);
    setSelectedPerformerFilter(null);
    setSelectedPerformerStudioFilter('all');
    setSelectedCoStarFilter(null);
    setSmartFilterChip('all');
    setListStudioFilter('all');
    setWatchedHeartedOnly(false);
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
        setDeletedTombstones((prev) => ({
          ...prev,
          favorites: { ...(prev.favorites || {}), [link]: Date.now() }
        }));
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
        setDeletedTombstones((prev) => ({
          ...prev,
          watchLater: { ...(prev.watchLater || {}), [link]: Date.now() }
        }));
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
          setDeletedTombstones((tPrev) => ({
            ...tPrev,
            ratings: { ...(tPrev.ratings || {}), [ratingKey]: Date.now() }
          }));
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
      setSceneReviews((prev) => {
        const existing = Array.isArray(prev[ratingKey]) ? prev[ratingKey] : [];
        return {
          ...prev,
          [ratingKey]: [...existing, cleanPhrase]
        };
      });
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

      const nextRequests = [newRequest, ...sceneRequests];
      setSceneRequests(nextRequests);
      setSceneRequestDraft('');

      if (isD1Configured()) {
        try {
          const cleanUrl = D1_API_BASE_URL.replace(/\/+$/, '');
          const endpoint = `${cleanUrl}/state/${encodeURIComponent(PRIVATE_PROFILE_ID)}`;
          const getRes = await fetch(`${endpoint}?t=${Date.now()}`, {
            method: 'GET',
            headers: buildD1Headers(),
            cache: 'no-store',
            credentials: 'omit'
          });
          let existingPrivateState = {};
          if (getRes.ok) {
            const data = await getRes.json();
            const extracted = extractStateFromD1Response(data);
            if (extracted && typeof extracted === 'object') {
              existingPrivateState = extracted;
            }
          }
          const existingPrivateRequests = Array.isArray(existingPrivateState.sceneRequests)
            ? existingPrivateState.sceneRequests
            : [];
          const mergedPrivatePayload = {
            ...existingPrivateState,
            v: 2,
            backend: 'd1',
            updatedAt: new Date().toISOString(),
            sceneRequests: [newRequest, ...existingPrivateRequests]
          };
          await fetch(endpoint, {
            method: 'PUT',
            headers: buildD1Headers(),
            credentials: 'omit',
            body: JSON.stringify({
              profile_id: PRIVATE_PROFILE_ID,
              state: mergedPrivatePayload,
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
      setSceneRequests((prev) =>
        prev.map((req) => (req.id === requestId ? { ...req, status: nextStatus } : req))
      );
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

      const kindLabel =
        issueType === 'wrong_gallery' ? 'Incorrect Gallery Link' : 'Broken Watch Link';

      const newReport = {
        id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        kind: 'broken_link',
        issueType: issueType || 'broken_watch',
        text: `[${kindLabel}] ${text}`,
        studio: studioTag || 'any',
        status: 'new',
        createdAt: new Date().toISOString()
      };

      const nextRequests = [newReport, ...sceneRequests];
      setSceneRequests(nextRequests);
      setBrokenLinkDraft('');

      if (isD1Configured()) {
        try {
          const cleanUrl = D1_API_BASE_URL.replace(/\/+$/, '');
          const endpoint = `${cleanUrl}/state/${encodeURIComponent(PRIVATE_PROFILE_ID)}`;
          const getRes = await fetch(`${endpoint}?t=${Date.now()}`, {
            method: 'GET',
            headers: buildD1Headers(),
            cache: 'no-store',
            credentials: 'omit'
          });
          let existingPrivateState = {};
          if (getRes.ok) {
            const data = await getRes.json();
            const extracted = extractStateFromD1Response(data);
            if (extracted && typeof extracted === 'object') {
              existingPrivateState = extracted;
            }
          }
          const existingPrivateRequests = Array.isArray(existingPrivateState.sceneRequests)
            ? existingPrivateState.sceneRequests
            : [];
          const mergedPrivatePayload = {
            ...existingPrivateState,
            v: 2,
            backend: 'd1',
            updatedAt: new Date().toISOString(),
            sceneRequests: [newReport, ...existingPrivateRequests]
          };
          await fetch(endpoint, {
            method: 'PUT',
            headers: buildD1Headers(),
            credentials: 'omit',
            body: JSON.stringify({
              profile_id: PRIVATE_PROFILE_ID,
              state: mergedPrivatePayload,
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
        setDeletedTombstones((prev) => ({
          ...prev,
          followedPerformers: { ...(prev.followedPerformers || {}), [perfName]: Date.now() }
        }));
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
        showToast(
          nextRank ? `Set ${perfName} tier to ${nextRank}` : `Cleared ${perfName} tier rank`
        );
        return {
          ...prev,
          [perfName]: { ...current, rank: nextRank }
        };
      });
    },
    [markLocalEdit, showToast]
  );

  const setPerformerDescription = useCallback(
    (perfName, desc) => {
      if (!perfName) return;
      markLocalEdit();
      const cleanDesc = String(desc || '');
      setPerformerMeta((prev) => {
        const current = prev[perfName] || { rank: '', description: '' };
        return {
          ...prev,
          [perfName]: { ...current, description: cleanDesc }
        };
      });

      const trimmed = cleanDesc.trim();
      if (!isPrivateTokenActive && trimmed.length > 0) {
        const submissionEntry = {
          id: `desc-${perfName}-${trimmed.toLowerCase().slice(0, 40)}`,
          performer: perfName,
          description: trimmed,
          submittedAt: new Date().toISOString()
        };
        setSubmittedPerformerDescriptions((prev) => {
          const filtered = prev.filter(
            (item) => !(item.performer === perfName && item.description === trimmed)
          );
          return [submissionEntry, ...filtered];
        });
      }
    },
    [isPrivateTokenActive, markLocalEdit]
  );

  const exportAllTiersAsMessageTxt = useCallback(() => {
    const lines = [
      'VXN CINEMA — PERFORMER TIER LIST',
      `Generated on ${new Date().toLocaleDateString()}`,
      ''
    ];
    let anyFound = false;
    PERFORMER_TIER_RANKS.forEach((tier) => {
      const members = Object.keys(performersMap).filter(
        (name) => performerMeta[name]?.rank === tier.id
      );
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
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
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
      const reviews = sceneReviews[key];
      const hasRev = Array.isArray(reviews) && reviews.length > 0;
      const ratingVal = sceneRatings[key] || 0;
      const inFav = Boolean(item.link && favorites.includes(item.link));
      const inWL = Boolean(item.link && watchLater.includes(item.link));
      const hasFollowed = item.performers.some((p) => followedPerformers.includes(p));

      if (smartFilterChip === 'has_review') return hasRev;
      if (smartFilterChip === 'in_watchlist') return inFav;
      if (smartFilterChip === 'in_watchlater') return inWL;
      if (smartFilterChip === 'rated_8_plus') return ratingVal >= 8;
      if (smartFilterChip === 'followed_perf') return hasFollowed;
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
        [studioId]: {
          rollId: (prev[studioId]?.rollId || 0) + 1,
          uids: picks.map((p) => p.uid)
        }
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
      setPinnedChannelIds((prev) =>
        prev.includes(channelId) ? prev.filter((id) => id !== channelId) : [channelId, ...prev]
      );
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
    setSlotReloadTokens((prev) => ({
      ...prev,
      [slotKey]: (prev[slotKey] || 0) + 1
    }));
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
      const mime = format === 'json' ? 'application/json' : 'text/plain';
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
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
            if (Array.isArray(parsed)) {
              imported = parsed.filter((x) => typeof x === 'string' && x.trim().length > 0);
            }
          } else {
            imported = raw
              .split('\n')
              .map((l) => l.trim())
              .filter(Boolean);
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
      if (e.key === 'Escape') {
        if (quickSearchOpen || quickSearchExpanded) {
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
            if (currentTab !== 'home' && quickSearchQuery.trim().length > 0) {
              setQuickSearchOpen(true);
            }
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
      else if (e.key === '5') switchTab('watchlist');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    quickSearchOpen,
    quickSearchExpanded,
    quickSearchQuery,
    shortcutsModalOpen,
    footerDotOpen,
    isTheaterMode,
    currentTab,
    showStickyHomeSearch,
    switchTab
  ]);

  const activeTheme = STUDIO_ACCENTS[currentTab] || STUDIO_ACCENTS.home;

  const displayTitleStyle = useMemo(
    () => ({
      fontFamily: "'Fraunces', Georgia, serif"
    }),
    []
  );

  const sortedPerformersList = useMemo(
    () => Object.keys(performersMap).sort((a, b) => a.localeCompare(b)),
    [performersMap]
  );

  // Smart quick search in the top bar: supports studio:/performer:/rating:/solo: power syntax + free text.
  const quickSearchResults = useMemo(() => {
    const q = quickSearchQuery.trim();
    if (!q) return [];
    const parsedQuery = parsePowerSearchQuery(q);
    return itemsData
      .filter((item) => {
        const ratingScore = sceneRatings[item.link || item.id] || 0;
        return matchesPowerSearch(item, parsedQuery, ratingScore);
      })
      .slice(0, 8);
  }, [itemsData, quickSearchQuery, sceneRatings]);

  const onThisDayScenes = useMemo(() => {
    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const suffix = `-${mm}-${dd}`;
    return itemsData.filter((item) => item.dateStr.endsWith(suffix)).slice(0, 8);
  }, [itemsData]);

  // Watched scenes include both hearted/watchlist items AND scenes that were rated (former leaderboard).
  const watchedLinksUnion = useMemo(() => {
    const ratedLinks = itemsData
      .filter((item) => (sceneRatings[item.link || item.id] || 0) > 0 && item.link)
      .map((item) => item.link);
    return Array.from(new Set([...favorites, ...ratedLinks]));
  }, [itemsData, favorites, sceneRatings]);

  const watchlistItems = useMemo(() => {
    const byLink = new Map(itemsData.filter((i) => i.link).map((i) => [i.link, i]));
    const mapped = watchedLinksUnion
      .map((link) => byLink.get(link))
      .filter((item) => {
        if (!item) return false;
        if (listStudioFilter !== 'all' && item.studio !== listStudioFilter) return false;
        if (watchedHeartedOnly && !favorites.includes(item.link)) return false;
        return true;
      });
    return sortItemsList(mapped, watchlistSort, watchedLinksUnion);
  }, [itemsData, watchedLinksUnion, favorites, listStudioFilter, watchedHeartedOnly, watchlistSort]);

  const watchLaterItems = useMemo(() => {
    const byLink = new Map(itemsData.filter((i) => i.link).map((i) => [i.link, i]));
    const mapped = watchLater
      .map((link) => byLink.get(link))
      .filter((item) => Boolean(item) && (listStudioFilter === 'all' || item.studio === listStudioFilter));
    return sortItemsList(mapped, watchLaterSort, watchLater);
  }, [itemsData, watchLater, listStudioFilter, watchLaterSort]);

  const toggleSelectPlaylistItem = useCallback((itemId) => {
    setSelectedPlaylistIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  }, []);

  const handleSelectAllOrClearPlaylist = useCallback(() => {
    const visibleIds = watchlistItems.map((item) => item.id || item.uid);
    const allSelected =
      visibleIds.length > 0 && visibleIds.every((id) => selectedPlaylistIds.includes(id));
    if (allSelected) {
      setSelectedPlaylistIds([]);
      showToast('Cleared selection');
    } else {
      setSelectedPlaylistIds(visibleIds);
      showToast(`Selected ${visibleIds.length} watched scenes`);
    }
  }, [watchlistItems, selectedPlaylistIds, showToast]);

  const handleBuildCdnStreamPlaylist = useCallback(() => {
    const selectedItems = watchlistItems.filter((item) =>
      selectedPlaylistIds.includes(item.id || item.uid)
    );
    const targetList = selectedItems.length > 0 ? selectedItems : watchlistItems;
    const cdnLines = targetList
      .map((item) => extractCdnStreamUrl(item))
      .filter((url) => Boolean(url));

    if (cdnLines.length === 0) {
      showToast('No CDN stream links found in selection');
      return;
    }

    const playlistText = cdnLines.join('\n');
    setPlaylistPreviewText(playlistText);
    copyTextWithFallback(
      playlistText,
      'cdnPlaylist',
      `Stream playlist copied (${cdnLines.length} CDN links)`
    );
  }, [watchlistItems, selectedPlaylistIds, copyTextWithFallback, showToast]);

  const handleDownloadCdnPlaylist = useCallback(() => {
    const text =
      playlistPreviewText ||
      watchlistItems
        .filter((item) => selectedPlaylistIds.includes(item.id || item.uid))
        .map((item) => extractCdnStreamUrl(item))
        .filter(Boolean)
        .join('\n');
    if (!text) {
      showToast('Select scenes and build a CDN playlist first');
      return;
    }
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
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
        } else if (yr !== advYear) {
          return false;
        }
      }
      if (advMonth !== 'all' && item.dateStr.slice(5, 7) !== advMonth) return false;
      if (!matchesSmartChip(item)) return false;
      const ratingScore = sceneRatings[item.link || item.id] || 0;
      return matchesPowerSearch(item, parsedQuery, ratingScore);
    });
    return sortItemsList(filtered, advSort);
  }, [
    itemsData,
    debouncedSearch,
    advStudio,
    advPerformer,
    advYear,
    advMonth,
    advSort,
    matchesSmartChip,
    sceneRatings
  ]);

  const luckyScenes = useMemo(() => {
    void luckySeed;
    return getRandomSubarray(itemsData, 12);
  }, [itemsData, luckySeed]);

  const directoryPerformers = useMemo(() => {
    const q = perfSearchQuery.toLowerCase().trim();
    const list = sortedPerformersList
      .map((name) => {
        const meta = performerMeta[name] || {};
        const rank = meta.rank || '';
        const followed = followedPerformers.includes(name);
        const count = (performersMap[name] || []).length;
        return { name, rank, followed, count };
      })
      .filter((p) => {
        if (q && !p.name.toLowerCase().includes(q)) return false;
        if (perfTierFilter !== 'all' && p.rank !== perfTierFilter) return false;
        return true;
      });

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
      if (q) {
        const hay = `${item.filename} ${item.performers.join(' ')} ${item.dateStr}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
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
      if (/^20\d{2}$/.test(yr)) {
        counts[yr] = (counts[yr] || 0) + 1;
      }
    });
    const years = Object.entries(counts)
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([year, count]) => ({ year, count }));
    return { years };
  }, [itemsData, currentTab]);

  const activeStudioDiceScenes = useMemo(() => {
    const pick = studioDicePicks[currentTab];
    if (!pick || !Array.isArray(pick.uids) || pick.uids.length === 0) return [];
    const byUid = new Map(itemsData.map((i) => [i.uid, i]));
    return pick.uids.map((uid) => byUid.get(uid)).filter(Boolean);
  }, [studioDicePicks, currentTab, itemsData]);

  const STUDIO_VAULT_PALETTES = {
    home: {
      gradient: 'from-rose-400 via-rose-500 to-pink-400',
      primaryBg: 'bg-gradient-to-r from-rose-500 via-rose-600 to-pink-500 text-white shadow-sm shadow-rose-500/25',
      primaryHoverBg: 'hover:from-rose-400 hover:via-rose-500 hover:to-pink-400',
      primaryText: 'text-rose-400',
      primaryHoverText: 'hover:text-rose-300',
      accentText: 'text-rose-300 hover:text-rose-200',
      inputFocus: 'focus:ring-rose-400/35 focus:border-rose-300',
      borderFocus: 'focus:border-rose-400',
      badgeClass: 'bg-gradient-to-r from-rose-500/20 via-pink-500/15 to-rose-500/20 text-rose-200 border-rose-400/45',
      selection: 'selection:bg-rose-500 selection:text-white',
      pageShell: 'bg-[#050507] text-rose-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(244,63,94,0.16),transparent)]',
      heroShell: 'bg-[radial-gradient(circle_at_top,rgba(244,63,94,0.18),rgba(12,11,16,0.96)_62%,rgba(5,5,7,1)_100%)] border-rose-400/25',
      cardSurface: 'bg-gradient-to-b from-[#151014] via-[#0e0b0d] to-[#080607] border-rose-500/30 shadow-2xl shadow-black/75 hover:border-rose-300/80 hover:shadow-rose-500/15',
      panelSurface: 'bg-gradient-to-b from-[#140f13] to-[#0b090b] border-rose-400/35 shadow-2xl shadow-black/70 ring-1 ring-rose-400/10',
      chipTag: 'bg-rose-500/10 text-rose-300 border-rose-500/35',
      accentHex: '#fb7185'
    },
    live: {
      gradient: 'from-red-400 via-red-500 to-rose-400',
      primaryBg: 'bg-gradient-to-r from-red-500 via-red-600 to-rose-500 text-white shadow-sm shadow-red-500/25',
      primaryHoverBg: 'hover:from-red-400 hover:via-red-500 hover:to-rose-400',
      primaryText: 'text-red-400',
      primaryHoverText: 'hover:text-red-300',
      accentText: 'text-red-300 hover:text-red-200',
      inputFocus: 'focus:ring-red-400/35 focus:border-red-300',
      borderFocus: 'focus:border-red-400',
      badgeClass: 'bg-gradient-to-r from-red-500/20 via-rose-500/15 to-red-500/20 text-red-200 border-red-400/45',
      selection: 'selection:bg-red-500 selection:text-white',
      pageShell: 'bg-[#050507] text-red-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(239,68,68,0.16),transparent)]',
      heroShell: 'bg-[radial-gradient(circle_at_top,rgba(239,68,68,0.18),rgba(12,11,16,0.96)_62%,rgba(5,5,7,1)_100%)] border-red-400/25',
      cardSurface: 'bg-gradient-to-b from-[#161011] via-[#0e0b0c] to-[#080607] border-red-500/30 shadow-2xl shadow-black/75 hover:border-red-300/80 hover:shadow-red-500/15',
      panelSurface: 'bg-gradient-to-b from-[#150f10] to-[#0b090a] border-red-400/35 shadow-2xl shadow-black/70 ring-1 ring-red-400/10',
      chipTag: 'bg-red-500/10 text-red-300 border-red-500/35',
      accentHex: '#f87171'
    },
    lucky: {
      gradient: 'from-emerald-400 via-teal-400 to-cyan-300',
      primaryBg: 'bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-300 text-zinc-950 shadow-sm shadow-emerald-500/25',
      primaryHoverBg: 'hover:from-emerald-300 hover:via-teal-300 hover:to-cyan-200',
      primaryText: 'text-emerald-400',
      primaryHoverText: 'hover:text-emerald-300',
      accentText: 'text-emerald-300 hover:text-cyan-200',
      inputFocus: 'focus:ring-emerald-400/35 focus:border-emerald-300',
      borderFocus: 'focus:border-emerald-400',
      badgeClass: 'bg-gradient-to-r from-emerald-500/20 via-teal-500/15 to-emerald-500/20 text-emerald-200 border-emerald-400/45',
      selection: 'selection:bg-emerald-400 selection:text-zinc-950',
      pageShell: 'bg-[#050507] text-emerald-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(16,185,129,0.15),transparent)]',
      heroShell: 'bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.17),rgba(10,14,15,0.96)_62%,rgba(5,5,7,1)_100%)] border-emerald-400/25',
      cardSurface: 'bg-gradient-to-b from-[#0e1614] via-[#0a0f0e] to-[#060908] border-emerald-500/30 shadow-2xl shadow-black/75 hover:border-emerald-300/80 hover:shadow-emerald-500/15',
      panelSurface: 'bg-gradient-to-b from-[#0d1513] to-[#080c0b] border-emerald-400/35 shadow-2xl shadow-black/70 ring-1 ring-emerald-400/10',
      chipTag: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/35',
      accentHex: '#34d399'
    },
    vixen: {
      gradient: 'from-fuchsia-400 via-pink-500 to-rose-400',
      primaryBg: 'bg-gradient-to-r from-fuchsia-500 via-pink-500 to-rose-400 text-white shadow-sm shadow-fuchsia-500/25',
      primaryHoverBg: 'hover:from-fuchsia-400 hover:via-pink-400 hover:to-rose-300',
      primaryText: 'text-fuchsia-400',
      primaryHoverText: 'hover:text-fuchsia-300',
      accentText: 'text-fuchsia-300 hover:text-pink-200',
      inputFocus: 'focus:ring-fuchsia-400/35 focus:border-fuchsia-300',
      borderFocus: 'focus:border-fuchsia-400',
      badgeClass: 'bg-gradient-to-r from-fuchsia-500/20 via-pink-500/15 to-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/45',
      selection: 'selection:bg-fuchsia-500 selection:text-white',
      pageShell: 'bg-[#050507] text-fuchsia-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(217,70,239,0.16),transparent)]',
      heroShell: 'bg-[radial-gradient(circle_at_top,rgba(217,70,239,0.18),rgba(13,10,16,0.96)_62%,rgba(5,5,7,1)_100%)] border-fuchsia-400/25',
      cardSurface: 'bg-gradient-to-b from-[#160f17] via-[#0e0a0f] to-[#080609] border-fuchsia-500/30 shadow-2xl shadow-black/75 hover:border-fuchsia-300/80 hover:shadow-fuchsia-500/15',
      panelSurface: 'bg-gradient-to-b from-[#150e16] to-[#0b080c] border-fuchsia-400/35 shadow-2xl shadow-black/70 ring-1 ring-fuchsia-400/10',
      chipTag: 'bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-500/35',
      accentHex: '#e879f9'
    },
    tushy: {
      gradient: 'from-cyan-400 via-sky-400 to-blue-400',
      primaryBg: 'bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-500 text-zinc-950 shadow-sm shadow-cyan-500/25',
      primaryHoverBg: 'hover:from-cyan-300 hover:via-sky-400 hover:to-blue-400',
      primaryText: 'text-cyan-400',
      primaryHoverText: 'hover:text-cyan-300',
      accentText: 'text-cyan-300 hover:text-sky-200',
      inputFocus: 'focus:ring-cyan-400/35 focus:border-cyan-300',
      borderFocus: 'focus:border-cyan-400',
      badgeClass: 'bg-gradient-to-r from-cyan-500/20 via-sky-500/15 to-cyan-500/20 text-cyan-200 border-cyan-400/45',
      selection: 'selection:bg-cyan-400 selection:text-zinc-950',
      pageShell: 'bg-[#050507] text-cyan-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(6,182,212,0.16),transparent)]',
      heroShell: 'bg-[radial-gradient(circle_at_top,rgba(6,182,212,0.18),rgba(10,13,17,0.96)_62%,rgba(5,5,7,1)_100%)] border-cyan-400/25',
      cardSurface: 'bg-gradient-to-b from-[#0d151a] via-[#090e12] to-[#06080a] border-cyan-500/30 shadow-2xl shadow-black/75 hover:border-cyan-300/80 hover:shadow-cyan-500/15',
      panelSurface: 'bg-gradient-to-b from-[#0c1418] to-[#080c0f] border-cyan-400/35 shadow-2xl shadow-black/70 ring-1 ring-cyan-400/10',
      chipTag: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/35',
      accentHex: '#22d3ee'
    },
    tushyraw: {
      gradient: 'from-orange-400 via-red-400 to-rose-400',
      primaryBg: 'bg-gradient-to-r from-orange-500 via-red-500 to-rose-500 text-white shadow-sm shadow-orange-500/25',
      primaryHoverBg: 'hover:from-orange-400 hover:via-red-400 hover:to-rose-400',
      primaryText: 'text-orange-400',
      primaryHoverText: 'hover:text-orange-300',
      accentText: 'text-orange-300 hover:text-red-200',
      inputFocus: 'focus:ring-orange-400/35 focus:border-orange-300',
      borderFocus: 'focus:border-orange-400',
      badgeClass: 'bg-gradient-to-r from-orange-500/20 via-red-500/15 to-orange-500/20 text-orange-200 border-orange-400/45',
      selection: 'selection:bg-orange-500 selection:text-white',
      pageShell: 'bg-[#050507] text-orange-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(249,115,22,0.16),transparent)]',
      heroShell: 'bg-[radial-gradient(circle_at_top,rgba(249,115,22,0.18),rgba(14,11,10,0.96)_62%,rgba(5,5,7,1)_100%)] border-orange-400/25',
      cardSurface: 'bg-gradient-to-b from-[#17120d] via-[#0f0c09] to-[#080706] border-orange-500/30 shadow-2xl shadow-black/75 hover:border-orange-300/80 hover:shadow-orange-500/15',
      panelSurface: 'bg-gradient-to-b from-[#16110c] to-[#0c0907] border-orange-400/35 shadow-2xl shadow-black/70 ring-1 ring-orange-400/10',
      chipTag: 'bg-orange-500/10 text-orange-300 border-orange-500/35',
      accentHex: '#fb923c'
    },
    blacked: {
      gradient: 'from-violet-400 via-purple-500 to-indigo-400',
      primaryBg: 'bg-gradient-to-r from-violet-500 via-purple-600 to-indigo-500 text-white shadow-sm shadow-violet-500/25',
      primaryHoverBg: 'hover:from-violet-400 hover:via-purple-500 hover:to-indigo-400',
      primaryText: 'text-violet-400',
      primaryHoverText: 'hover:text-violet-300',
      accentText: 'text-violet-300 hover:text-purple-200',
      inputFocus: 'focus:ring-violet-400/35 focus:border-violet-300',
      borderFocus: 'focus:border-violet-400',
      badgeClass: 'bg-gradient-to-r from-violet-500/20 via-purple-500/15 to-violet-500/20 text-violet-200 border-violet-400/45',
      selection: 'selection:bg-violet-500 selection:text-white',
      pageShell: 'bg-[#050507] text-violet-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(139,92,246,0.17),transparent)]',
      heroShell: 'bg-[radial-gradient(circle_at_top,rgba(139,92,246,0.19),rgba(11,10,17,0.96)_62%,rgba(5,5,7,1)_100%)] border-violet-400/25',
      cardSurface: 'bg-gradient-to-b from-[#120f1a] via-[#0c0a12] to-[#07060a] border-violet-500/30 shadow-2xl shadow-black/75 hover:border-violet-300/80 hover:shadow-violet-500/15',
      panelSurface: 'bg-gradient-to-b from-[#110e18] to-[#09080e] border-violet-400/35 shadow-2xl shadow-black/70 ring-1 ring-violet-400/10',
      chipTag: 'bg-violet-500/10 text-violet-300 border-violet-500/35',
      accentHex: '#a78bfa'
    },
    blackedraw: {
      gradient: 'from-indigo-400 via-blue-500 to-sky-400',
      primaryBg: 'bg-gradient-to-r from-indigo-500 via-blue-600 to-sky-500 text-white shadow-sm shadow-indigo-500/25',
      primaryHoverBg: 'hover:from-indigo-400 hover:via-blue-500 hover:to-sky-400',
      primaryText: 'text-indigo-400',
      primaryHoverText: 'hover:text-indigo-300',
      accentText: 'text-indigo-300 hover:text-sky-200',
      inputFocus: 'focus:ring-indigo-400/35 focus:border-indigo-300',
      borderFocus: 'focus:border-indigo-400',
      badgeClass: 'bg-gradient-to-r from-indigo-500/20 via-blue-500/15 to-indigo-500/20 text-indigo-200 border-indigo-400/45',
      selection: 'selection:bg-indigo-500 selection:text-white',
      pageShell: 'bg-[#050507] text-indigo-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(99,102,241,0.17),transparent)]',
      heroShell: 'bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.19),rgba(10,12,19,0.96)_62%,rgba(5,5,7,1)_100%)] border-indigo-400/25',
      cardSurface: 'bg-gradient-to-b from-[#0e121c] via-[#090c13] to-[#06070b] border-indigo-500/30 shadow-2xl shadow-black/75 hover:border-indigo-300/80 hover:shadow-indigo-500/15',
      panelSurface: 'bg-gradient-to-b from-[#0d111a] to-[#080a10] border-indigo-400/35 shadow-2xl shadow-black/70 ring-1 ring-indigo-400/10',
      chipTag: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/35',
      accentHex: '#818cf8'
    },
    performers: {
      gradient: 'from-rose-400 via-fuchsia-400 to-pink-400',
      primaryBg: 'bg-gradient-to-r from-rose-500 via-fuchsia-500 to-pink-500 text-white shadow-sm shadow-rose-500/25',
      primaryHoverBg: 'hover:from-rose-400 hover:via-fuchsia-400 hover:to-pink-400',
      primaryText: 'text-rose-400',
      primaryHoverText: 'hover:text-rose-300',
      accentText: 'text-rose-300 hover:text-fuchsia-200',
      inputFocus: 'focus:ring-rose-400/35 focus:border-rose-300',
      borderFocus: 'focus:border-rose-400',
      badgeClass: 'bg-gradient-to-r from-rose-500/20 via-fuchsia-500/15 to-rose-500/20 text-rose-200 border-rose-400/45',
      selection: 'selection:bg-rose-500 selection:text-white',
      pageShell: 'bg-[#050507] text-rose-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(244,63,94,0.15),transparent)]',
      heroShell: 'bg-[radial-gradient(circle_at_top,rgba(244,63,94,0.17),rgba(13,10,16,0.96)_62%,rgba(5,5,7,1)_100%)] border-rose-400/25',
      cardSurface: 'bg-gradient-to-b from-[#161015] via-[#0e0a0d] to-[#080608] border-rose-500/30 shadow-2xl shadow-black/75 hover:border-rose-300/80 hover:shadow-rose-500/15',
      panelSurface: 'bg-gradient-to-b from-[#150f14] to-[#0b080b] border-rose-400/35 shadow-2xl shadow-black/70 ring-1 ring-rose-400/10',
      chipTag: 'bg-rose-500/10 text-rose-300 border-rose-500/35',
      accentHex: '#fb7185'
    },
    watchlist: {
      gradient: 'from-rose-400 via-pink-500 to-fuchsia-400',
      primaryBg: 'bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-500 text-white shadow-sm shadow-rose-500/25',
      primaryHoverBg: 'hover:from-rose-400 hover:via-pink-400 hover:to-fuchsia-400',
      primaryText: 'text-rose-400',
      primaryHoverText: 'hover:text-rose-300',
      accentText: 'text-rose-300 hover:text-pink-200',
      inputFocus: 'focus:ring-rose-400/35 focus:border-rose-300',
      borderFocus: 'focus:border-rose-400',
      badgeClass: 'bg-gradient-to-r from-rose-500/20 via-pink-500/15 to-rose-500/20 text-rose-200 border-rose-400/45',
      selection: 'selection:bg-rose-500 selection:text-white',
      pageShell: 'bg-[#050507] text-rose-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(244,63,94,0.16),transparent)]',
      heroShell: 'bg-[radial-gradient(circle_at_top,rgba(244,63,94,0.18),rgba(13,10,16,0.96)_62%,rgba(5,5,7,1)_100%)] border-rose-400/25',
      cardSurface: 'bg-gradient-to-b from-[#161015] via-[#0e0a0d] to-[#080608] border-rose-500/30 shadow-2xl shadow-black/75 hover:border-rose-300/80 hover:shadow-rose-500/15',
      panelSurface: 'bg-gradient-to-b from-[#150f14] to-[#0b080b] border-rose-400/35 shadow-2xl shadow-black/70 ring-1 ring-rose-400/10',
      chipTag: 'bg-rose-500/10 text-rose-300 border-rose-500/35',
      accentHex: '#fb7185'
    },
    watchlater: {
      gradient: 'from-sky-400 via-cyan-400 to-blue-400',
      primaryBg: 'bg-gradient-to-r from-sky-500 via-cyan-500 to-blue-500 text-zinc-950 shadow-sm shadow-sky-500/25',
      primaryHoverBg: 'hover:from-sky-400 hover:via-cyan-400 hover:to-blue-400',
      primaryText: 'text-sky-400',
      primaryHoverText: 'hover:text-sky-300',
      accentText: 'text-sky-300 hover:text-cyan-200',
      inputFocus: 'focus:ring-sky-400/35 focus:border-sky-300',
      borderFocus: 'focus:border-sky-400',
      badgeClass: 'bg-gradient-to-r from-sky-500/20 via-cyan-500/15 to-sky-500/20 text-sky-200 border-sky-400/45',
      selection: 'selection:bg-sky-400 selection:text-zinc-950',
      pageShell: 'bg-[#050507] text-sky-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(14,165,233,0.16),transparent)]',
      heroShell: 'bg-[radial-gradient(circle_at_top,rgba(14,165,233,0.18),rgba(10,13,18,0.96)_62%,rgba(5,5,7,1)_100%)] border-sky-400/25',
      cardSurface: 'bg-gradient-to-b from-[#0d141c] via-[#090d13] to-[#06080b] border-sky-500/30 shadow-2xl shadow-black/75 hover:border-sky-300/80 hover:shadow-sky-500/15',
      panelSurface: 'bg-gradient-to-b from-[#0c131a] to-[#080b10] border-sky-400/35 shadow-2xl shadow-black/70 ring-1 ring-sky-400/10',
      chipTag: 'bg-sky-500/10 text-sky-300 border-sky-500/35',
      accentHex: '#38bdf8'
    }
  };

  const publicPalette = STUDIO_VAULT_PALETTES[currentTab] || STUDIO_VAULT_PALETTES.home;
  const isLightMode = !isPrivateTokenActive && !darkMode;

  const brandPrimaryBg = isPrivateTokenActive
    ? 'bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-400 text-zinc-950 shadow-sm shadow-amber-500/25'
    : publicPalette.primaryBg;
  const brandPrimaryHoverBg = isPrivateTokenActive
    ? 'hover:from-amber-300 hover:via-amber-400 hover:to-yellow-300'
    : publicPalette.primaryHoverBg;
  const brandPrimaryText = isPrivateTokenActive
    ? 'text-amber-400'
    : isLightMode
    ? 'text-rose-700'
    : publicPalette.primaryText;
  const brandPrimaryHoverText = isPrivateTokenActive
    ? 'hover:text-amber-300'
    : isLightMode
    ? 'hover:text-rose-800'
    : publicPalette.primaryHoverText;
  const brandAccentText = isPrivateTokenActive
    ? 'text-amber-300 hover:text-yellow-200'
    : isLightMode
    ? 'text-rose-700 hover:text-rose-900'
    : publicPalette.accentText;
  const brandInputFocus = isPrivateTokenActive
    ? 'focus:ring-amber-400/35 focus:border-amber-300'
    : publicPalette.inputFocus;
  const brandBorderFocus = isPrivateTokenActive
    ? 'focus:border-amber-400'
    : publicPalette.borderFocus;
  const brandBadgeClass = isPrivateTokenActive
    ? 'bg-gradient-to-r from-amber-500/20 via-yellow-500/15 to-amber-500/20 text-amber-200 border-amber-400/45 shadow-inner shadow-amber-400/10'
    : isLightMode
    ? 'bg-slate-200/80 text-slate-900 border-slate-300/90'
    : publicPalette.badgeClass;
  const brandSelectionClass = isPrivateTokenActive
    ? 'selection:bg-amber-400 selection:text-zinc-950'
    : publicPalette.selection;

  const pageShellSurface = isPrivateTokenActive
    ? 'bg-[#050507] text-amber-50 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(245,158,11,0.16),transparent)]'
    : isLightMode
    ? 'bg-[#e6eaf0] text-slate-950'
    : publicPalette.pageShell;

  const headerShellSurface = isPrivateTokenActive
    ? 'bg-[#07070b]/95 border-amber-400/30 shadow-xl shadow-amber-950/35 ring-1 ring-amber-400/10'
    : isLightMode
    ? 'bg-[#eef1f6]/95 border-slate-300/90 shadow-sm ring-1 ring-slate-900/5'
    : 'bg-[#07070b]/95 border-white/15 shadow-xl shadow-black/50 ring-1 ring-white/5';

  const heroShellSurface = isPrivateTokenActive
    ? 'bg-[radial-gradient(circle_at_top,rgba(251,191,36,0.18),rgba(12,11,16,0.96)_62%,rgba(5,5,7,1)_100%)] border-amber-400/25'
    : isLightMode
    ? 'bg-gradient-to-b from-[#dde3ec] via-[#e2e7ef] to-[#e6eaf0] border-slate-300/90'
    : publicPalette.heroShell;

  const cardSurfaceDefault = isPrivateTokenActive
    ? 'bg-gradient-to-b from-[#15120d] via-[#0e0c09] to-[#080706] border-amber-500/30 shadow-2xl shadow-black/75 hover:border-amber-300/80 hover:shadow-amber-500/15'
    : isLightMode
    ? 'bg-[#f4f6fa] border-slate-300/90 shadow-sm hover:border-slate-400 hover:shadow-md'
    : publicPalette.cardSurface;

  const panelSurface = isPrivateTokenActive
    ? 'bg-gradient-to-b from-[#14110c] to-[#0b0a08] border-amber-400/35 shadow-2xl shadow-black/70 ring-1 ring-amber-400/10'
    : isLightMode
    ? 'bg-[#f1f4f9] border-slate-300/90 shadow-sm ring-1 ring-slate-900/5'
    : publicPalette.panelSurface;

  const lightInputSurface =
    'bg-[#e9edf4] border-slate-300 text-slate-950 placeholder-slate-500 focus:bg-white';

  const lightDividerBorder = isLightMode ? 'border-slate-300/90' : 'border-slate-800';
  const headingTextClass = isPrivateTokenActive
    ? 'text-amber-100'
    : isLightMode
    ? 'text-slate-950'
    : 'text-white';
  const secondaryButtonClass = isLightMode
    ? 'bg-[#f4f6fa] border-slate-300 text-slate-900 hover:bg-slate-200/80 shadow-2xs'
    : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800';

  const performerRecapSummary = useMemo(() => {
    const allPerformers = sortedPerformersList;
    const groups = [
      {
        id: 'favourites',
        label: 'Favourites',
        captionPhrase: 'my favourites are',
        stars: followedPerformers
      },
      ...PERFORMER_TIER_RANKS.map((tier) => ({
        id: tier.id,
        label: tier.label,
        captionPhrase:
          tier.id === 'GOAT'
            ? 'my GOATs are'
            : tier.id === 'Generational'
            ? 'my generational stars are'
            : tier.id === 'Personal Favourite'
            ? 'my personal favourites are'
            : 'my underrated picks are',
        stars: allPerformers.filter((name) => performerMeta[name]?.rank === tier.id)
      }))
    ];

    const selectedGroups = groups.filter((g) => recapSelectedAttributes.includes(g.id));
    const combinedNames = Array.from(new Set(selectedGroups.flatMap((g) => g.stars)));
    const captionLines = selectedGroups
      .filter((g) => g.stars.length > 0)
      .map((g) => `${g.captionPhrase} ${g.stars.join(', ')}`);

    const captionText =
      captionLines.length > 0
        ? captionLines.join(' • ')
        : combinedNames.length > 0
        ? `my picks are ${combinedNames.join(', ')}`
        : '';

    return { groups, selectedGroups, combinedNames, captionText };
  }, [sortedPerformersList, followedPerformers, performerMeta, recapSelectedAttributes]);

  const groupedSceneRequests = useMemo(() => {
    const filtered = sceneRequests.filter((req) => {
      const studioMatches =
        sceneRequestListFilter === 'all' || (req.studio || 'any') === sceneRequestListFilter;
      const isBrokenReport =
        req.kind === 'broken_link' || /^\[(Broken Link|Incorrect Gallery Link)\]/i.test(req.text || '');
      const kindMatches =
        sceneRequestKindFilter === 'all' ||
        (sceneRequestKindFilter === 'reports' && isBrokenReport) ||
        (sceneRequestKindFilter === 'suggestions' && !isBrokenReport);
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
    () =>
      sceneRequests.filter(
        (req) =>
          req.kind === 'broken_link' ||
          /^\[(Broken Link|Incorrect Gallery Link)\]/i.test(req.text || '')
      ).length,
    [sceneRequests]
  );

  // Performer profile insights, studio counts, active years, and co-stars list.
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
        if (coStar !== selectedPerformerFilter) {
          coStarCounts[coStar] = (coStarCounts[coStar] || 0) + 1;
        }
      });
    });

    const coStars = Object.entries(coStarCounts)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, count }));

    const activeYears =
      years.length > 0
        ? Math.min(...years) === Math.max(...years)
          ? `${Math.min(...years)}`
          : `${Math.min(...years)} – ${Math.max(...years)}`
        : null;

    let filteredScenes = scenes;
    if (selectedPerformerStudioFilter !== 'all') {
      filteredScenes = filteredScenes.filter((s) => s.studio === selectedPerformerStudioFilter);
    }
    if (selectedCoStarFilter) {
      filteredScenes = filteredScenes.filter((s) => s.performers.includes(selectedCoStarFilter));
    }

    return {
      scenes: sortItemsList(filteredScenes, 'date_desc'),
      totalCount: scenes.length,
      studioCounts,
      coStars,
      activeYears
    };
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
      if (aPinned !== bPinned) return aPinned - bPinned;
      return a.id - b.id;
    });
    return list;
  }, [liveChannels, liveSearchQuery, getChannelDisplayName, pinnedChannelIds]);

  const activeLiveChannel = liveChannels[currentLiveChannelIndex] || liveChannels[0] || null;

  const renderSceneCard = (
    item,
    isSpotlight = false,
    adaptToStudio = false,
    selectionOptions = null
  ) => {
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
    const isSelectedForPlaylist = Boolean(
      selectionOptions?.enabled && selectionOptions.selectedIds?.includes(itemSelectId)
    );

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
        className={`relative border rounded-2xl overflow-hidden transition duration-300 flex flex-col justify-between group ${cardSurfaceClass} ${
          isSelectedForPlaylist ? 'ring-2 ring-amber-400 border-amber-400' : ''
        }`}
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
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold border transition ${
                      isSelectedForPlaylist
                        ? 'bg-amber-400 text-zinc-950 border-amber-400'
                        : isLightMode
                        ? 'bg-white text-slate-800 border-slate-300 hover:border-amber-500'
                        : 'bg-zinc-900 text-amber-200 border-amber-500/35 hover:border-amber-400'
                    }`}
                    title={isSelectedForPlaylist ? 'Deselect for CDN playlist' : 'Select for CDN playlist'}
                  >
                    {isSelectedForPlaylist ? (
                      <CheckSquare className="w-3 h-3" />
                    ) : (
                      <Square className="w-3 h-3" />
                    )}
                    <span>{isSelectedForPlaylist ? 'Selected' : 'Select'}</span>
                  </button>
                )}
                <span
                  className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border tracking-wider ${
                    isPrivateTokenActive
                      ? 'bg-amber-500/10 text-amber-300 border-amber-500/35'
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
                    const performerPrefix =
                      item.performers.length > 0 ? `${item.performers.join(', ')} - ` : '';
                    copyTextWithFallback(
                      `${performerPrefix}${cleanTitle}`,
                      `copy-${item.uid}`,
                      'Copied performer & scene title'
                    );
                  }}
                  className={`transition p-1 rounded-lg ${
                    isPrivateTokenActive || darkMode
                      ? 'text-slate-400 hover:text-amber-400'
                      : 'text-slate-600 hover:text-emerald-700'
                  }`}
                  title="Copy performer & title"
                  aria-label={`Copy performer and title for ${cleanTitle}`}
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                {canAccessBookmarkLists && (
                  <>
                    <button
                      type="button"
                      onClick={() => toggleWatchLater(item.link)}
                      aria-disabled={isWatchLaterLocked}
                      className={`transition p-1 relative flex items-center gap-0.5 ${
                        isWatchLaterLocked
                          ? 'text-sky-500/80 cursor-not-allowed opacity-85'
                          : isWatchLater
                          ? 'text-sky-600'
                          : isPrivateTokenActive || darkMode
                          ? 'text-slate-400 hover:text-sky-400'
                          : 'text-slate-600 hover:text-sky-700'
                      }`}
                      title={
                        isWatchLaterLocked
                          ? 'Locked in Watch Later (public mode)'
                          : isWatchLater
                          ? 'Remove from Watch Later'
                          : 'Save for Watch Later'
                      }
                    >
                      <Clock className={`w-4 h-4 ${isWatchLater ? 'fill-sky-500/20' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(item.link)}
                      aria-disabled={isFavLocked}
                      className={`transition p-1 relative flex items-center gap-0.5 ${
                        isFavLocked
                          ? 'text-rose-500/80 cursor-not-allowed opacity-85'
                          : isFav
                          ? 'text-rose-600'
                          : isPrivateTokenActive || darkMode
                          ? 'text-slate-400 hover:text-rose-500'
                          : 'text-slate-600 hover:text-rose-700'
                      }`}
                      title={
                        isFavLocked
                          ? 'Locked in Watched (public mode)'
                          : isFav
                          ? 'Remove heart from Watched'
                          : 'Heart scene in Watched'
                      }
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="space-y-1 pt-0.5">
              <h4
                style={displayTitleStyle}
                className={`text-sm sm:text-[15px] font-extrabold transition leading-snug break-words ${titleHoverClass}`}
              >
                {cleanTitle}
              </h4>
              <p
                className={`text-[11px] sm:text-xs font-medium ${
                  isPrivateTokenActive
                    ? 'text-amber-200/60'
                    : darkMode
                    ? 'text-slate-400'
                    : 'text-slate-700'
                }`}
              >
                <span
                  className={
                    isPrivateTokenActive
                      ? 'text-amber-100/90'
                      : darkMode
                      ? 'text-slate-300'
                      : 'text-slate-900 font-semibold'
                  }
                >
                  {item.dateStr}
                </span>{' '}
                &bull;{' '}
                <span>
                  {item.performers.length > 0
                    ? item.performers.map((perf, idx) => (
                        <React.Fragment key={perf + idx}>
                          {idx > 0 && ', '}
                          <span
                            onClick={() => selectPerformer(perf)}
                            className={`hover:underline cursor-pointer transition font-semibold ${performerLinkClass}`}
                          >
                            {perf}
                          </span>
                        </React.Fragment>
                      ))
                    : 'Solo / Unknown'}
                </span>
              </p>
            </div>

            <div
              className={`flex items-center justify-between gap-2 pt-2 border-t ${
                isPrivateTokenActive
                  ? 'border-amber-500/20'
                  : isLightMode
                  ? 'border-slate-300/80'
                  : 'border-slate-800/70'
              }`}
            >
              <div
                className="flex items-center gap-1 flex-wrap"
                role="group"
                aria-label={`Rate ${cleanTitle} from 1 to 10`}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((scoreVal) => {
                  const isSelected = scoreVal === currentRating;
                  const isFilled = currentRating > 0 && scoreVal <= currentRating;
                  return (
                    <button
                      key={scoreVal}
                      type="button"
                      onClick={() => rateScene(ratingKey, scoreVal)}
                      className={`w-5 h-5 rounded-md text-[10px] font-extrabold transition flex items-center justify-center ${
                        isSelected
                          ? 'bg-amber-400 text-slate-950 shadow-2xs scale-105 ring-1 ring-amber-500'
                          : isFilled
                          ? isPrivateTokenActive || darkMode
                            ? 'bg-amber-400/20 text-amber-300 hover:bg-amber-400/35'
                            : 'bg-amber-200 text-amber-950 hover:bg-amber-300/80'
                          : isPrivateTokenActive
                          ? 'bg-zinc-900 text-amber-200/50 hover:bg-zinc-800 hover:text-amber-300'
                          : darkMode
                          ? 'bg-slate-800/90 text-slate-400 hover:bg-slate-700 hover:text-amber-300'
                          : 'bg-slate-200/85 text-slate-700 hover:bg-amber-100 hover:text-amber-900'
                      }`}
                      title={`Rate ${scoreVal} out of 10`}
                      aria-pressed={isSelected}
                    >
                      {scoreVal}
                    </button>
                  );
                })}
              </div>
              <span
                className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                  currentRating > 0
                    ? isLightMode
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-amber-400/15 text-amber-400 border border-amber-400/30'
                    : isPrivateTokenActive || darkMode
                    ? 'text-slate-500'
                    : 'text-slate-500'
                }`}
              >
                {currentRating > 0 ? `${currentRating}/10` : '—/10'}
              </span>
            </div>

            <div className="pt-2 border-t border-violet-500/20 space-y-2">
              <div className="flex items-center justify-between">
                <span
                  className={`text-[10px] font-extrabold uppercase tracking-wider ${
                    isPrivateTokenActive
                      ? 'text-amber-300/75'
                      : darkMode
                      ? 'text-violet-300/80'
                      : 'text-violet-900'
                  }`}
                >
                  Notes ({currentReviews.length})
                </span>
              </div>

              {currentReviews.length > 0 && (
                <div className="space-y-1.5">
                  {currentReviews.map((phrase, idx) => (
                    <div
                      key={`${ratingKey}-rev-${idx}`}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium flex items-start justify-between gap-2 border ${
                        isPrivateTokenActive
                          ? 'bg-amber-950/30 border-amber-500/30 text-amber-100'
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
                          className={`shrink-0 transition pt-0.5 ${
                            isPrivateTokenActive
                              ? 'text-amber-300/70 hover:text-rose-400'
                              : darkMode
                              ? 'text-violet-300/70 hover:text-fuchsia-300'
                              : 'text-violet-700 hover:text-fuchsia-800'
                          }`}
                          title="Remove note"
                          aria-label={`Remove review note ${idx + 1}`}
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
                  rows={Math.min(
                    5,
                    Math.max(1, draftText.split('\n').length + Math.floor(draftText.length / 42))
                  )}
                  value={draftText}
                  onChange={(e) =>
                    setReviewDrafts((prev) => ({
                      ...prev,
                      [ratingKey]: e.target.value
                    }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      addSceneReview(ratingKey, draftText);
                    }
                  }}
                  placeholder="Write a review or note (Enter to post, Shift+Enter for newline)..."
                  aria-label={`Add review note for ${cleanTitle}`}
                  className={`flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium resize-y focus:outline-none focus:ring-2 ${
                    isPrivateTokenActive
                      ? 'bg-zinc-900/90 border-amber-500/25 text-amber-50 placeholder-amber-200/35 focus:ring-amber-500/25 focus:border-amber-400'
                      : darkMode
                      ? 'bg-violet-950/35 border-violet-500/30 text-violet-50 placeholder-violet-300/45 focus:ring-violet-500/30 focus:border-violet-400'
                      : 'bg-[#e9edf4] border-violet-300 text-violet-950 placeholder-violet-600/75 focus:ring-violet-500/20 focus:border-violet-500 focus:bg-white'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => addSceneReview(ratingKey, draftText)}
                  className={`px-2.5 py-1.5 rounded-lg text-[10px] font-extrabold border transition shrink-0 ${
                    isPrivateTokenActive
                      ? 'bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 border-amber-500/40'
                      : darkMode
                      ? 'bg-violet-600/30 hover:bg-violet-600/45 text-violet-100 border-violet-400/40'
                      : 'bg-violet-200/80 hover:bg-violet-300 text-violet-950 border-violet-400'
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
            className={`w-full py-2.5 px-3 rounded-xl border transition flex items-center justify-center gap-1.5 text-xs font-semibold ${
              isPrivateTokenActive
                ? 'bg-zinc-900 hover:bg-zinc-800 text-amber-100 border-amber-500/25'
                : darkMode
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                : 'bg-slate-200/90 hover:bg-slate-300 text-slate-900 border-slate-300'
            }`}
            title="Watch Scene"
          >
            <Play className="w-3.5 h-3.5 shrink-0" />
            <span>Watch Scene</span>
          </a>

          <a
            href={galleryHref}
            target="_blank"
            rel="noopener noreferrer"
            className={`w-full py-2.5 px-3 rounded-xl border transition flex items-center justify-center gap-1.5 text-xs font-semibold ${
              isPrivateTokenActive
                ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-500/45'
                : darkMode
                ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border-amber-500/30'
                : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-300'
            }`}
            title="Open Gallery"
          >
            <Images className="w-3.5 h-3.5 shrink-0" />
            <span>Open Gallery</span>
          </a>
        </div>
      </div>
    );
  };

  // Core navigation tabs
  const navTabs = [
    { id: 'home', label: 'Home', icon: <Home className="w-3.5 h-3.5" /> },
    { id: 'live', label: 'Live TV', icon: <Radio className="w-3.5 h-3.5 text-red-500 animate-pulse" /> },
    { id: 'lucky', label: 'Lucky', icon: <Dices className="w-3.5 h-3.5 text-amber-500" /> },
    { id: 'vixen', label: 'Vixen' },
    { id: 'tushy', label: 'Tushy' },
    { id: 'tushyraw', label: 'TushyRaw' },
    { id: 'blacked', label: 'Blacked' },
    { id: 'blackedraw', label: 'BlackedRaw' },
    {
      id: 'performers',
      label: 'Performers',
      icon: (
        <Users
          className={`w-3.5 h-3.5 ${isPrivateTokenActive ? 'text-amber-400' : isLightMode ? 'text-rose-700' : publicPalette.primaryText}`}
        />
      )
    }
  ];

  // Primary Apple-style bottom bar tabs (big, touch-friendly)
  const bottomBarTabs = [
    { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
    { id: 'live', label: 'Live', icon: <Radio className="w-5 h-5" /> },
    { id: 'lucky', label: 'Lucky', icon: <Dices className="w-5 h-5" /> },
    { id: 'performers', label: 'Cast', icon: <Users className="w-5 h-5" /> },
    ...(canAccessBookmarkLists
      ? [{ id: 'watchlist', label: 'Watched', icon: <Heart className="w-5 h-5" /> }]
      : [])
  ];

  const hasActiveHomeFilter =
    debouncedSearch.length > 0 ||
    advStudio !== 'all' ||
    advPerformer !== 'all' ||
    advYear !== 'all' ||
    advMonth !== 'all' ||
    smartFilterChip !== 'all';

  const shouldShowHeaderSearch = currentTab !== 'home' || showStickyHomeSearch;

  return (
    <div
      className={`min-h-screen flex flex-col justify-between ${pageShellSurface} ${brandSelectionClass} transition-colors duration-300`}
    >
      <header
        className={`sticky top-0 z-50 backdrop-blur-md border-b transition-all duration-300 ${headerShellSurface}`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => switchTab('home')}
              style={displayTitleStyle}
              className={`text-base sm:text-xl font-extrabold tracking-tight ${brandPrimaryText} flex items-center gap-1.5 shrink-0`}
            >
              {isPrivateTokenActive ? (
                <Crown className="w-5 h-5 text-amber-400" />
              ) : (
                <Clapperboard className="w-5 h-5" />
              )}
              <span>{isPrivateTokenActive ? 'VXN VAULT' : 'VXN'}</span>
            </button>

            {!bottomNavMode && (
              <nav className="hidden lg:flex items-center gap-0.5 text-xs font-semibold overflow-x-auto no-scrollbar">
                {navTabs.map((tab) => {
                  const isActive = currentTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => switchTab(tab.id)}
                      className={`px-2 py-1.5 rounded-lg transition flex items-center gap-1 whitespace-nowrap ${
                        isActive
                          ? `${brandPrimaryBg} shadow-2xs font-extrabold`
                          : isPrivateTokenActive
                          ? 'text-amber-100/75 hover:bg-amber-500/15 hover:text-amber-200'
                          : darkMode
                          ? 'text-slate-300 hover:bg-slate-800 hover:text-white'
                          : 'text-slate-800 hover:bg-slate-200/80 hover:text-slate-950'
                      }`}
                    >
                      {tab.id !== 'home' && tab.icon}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Compact header search bar: shown on non-home tabs AND on homepage when scrolled down */}
            {shouldShowHeaderSearch && (
              <div ref={topBarSearchContainerRef} className="relative flex items-center">
                {!quickSearchExpanded && !(currentTab === 'home' && showStickyHomeSearch) ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuickSearchExpanded(true);
                      setTimeout(() => {
                        topBarSearchInputRef.current?.focus();
                        if (currentTab !== 'home' && quickSearchQuery.trim().length > 0) {
                          setQuickSearchOpen(true);
                        }
                      }, 20);
                    }}
                    className={`p-1.5 rounded-lg border transition ${
                      isPrivateTokenActive
                        ? 'bg-zinc-900 border-amber-500/30 text-amber-300 hover:bg-zinc-800'
                        : darkMode
                        ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white'
                        : 'bg-[#e9edf4] border-slate-300 text-slate-800 hover:bg-slate-200'
                    }`}
                    title="Smart Quick Search (Press /)"
                    aria-label="Open smart quick catalog search"
                  >
                    <Search className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="relative flex items-center">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 text-slate-500 pointer-events-none" />
                    <input
                      ref={topBarSearchInputRef}
                      type="text"
                      value={currentTab === 'home' ? searchInput : quickSearchQuery}
                      onFocus={() => {
                        if (currentTab !== 'home' && quickSearchQuery.trim().length > 0) {
                          setQuickSearchOpen(true);
                        }
                      }}
                      onChange={(e) => {
                        if (currentTab === 'home') {
                          syncHomeSearchQuery(e.target.value);
                        } else {
                          handleQuickTopBarSearch(e.target.value);
                        }
                      }}
                      placeholder={
                        currentTab === 'home'
                          ? 'Search scenes...'
                          : 'Smart search (studio:, rating:>=8)...'
                      }
                      aria-label="Compact catalog search"
                      className={`w-36 sm:w-56 pl-7 pr-6 py-1.5 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 ${brandInputFocus} transition-all duration-200 border ${
                        isPrivateTokenActive
                          ? 'bg-zinc-900 border-amber-500/35 text-amber-50 placeholder-amber-200/40'
                          : darkMode
                          ? 'bg-[#131c2e] border-slate-700/80 text-white placeholder-slate-400'
                          : 'bg-[#e9edf4] border-slate-300 text-slate-950 placeholder-slate-500 focus:bg-white'
                      }`}
                    />
                    {(currentTab === 'home' ? searchInput.length > 0 : true) && (
                      <button
                        type="button"
                        onClick={() => {
                          if (currentTab === 'home') {
                            syncHomeSearchQuery('');
                          } else {
                            setQuickSearchQuery('');
                            setQuickSearchOpen(false);
                            setQuickSearchExpanded(false);
                          }
                        }}
                        className={`absolute right-1.5 text-slate-500 ${brandPrimaryHoverText} transition`}
                        title="Clear / Close Search"
                        aria-label="Clear or close compact search"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}

                {currentTab !== 'home' && quickSearchOpen && quickSearchQuery.trim().length > 0 && (
                  <div
                    className={`fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-14 sm:top-full sm:mt-2 sm:w-[28rem] max-h-[70vh] overflow-y-auto rounded-2xl border shadow-2xl z-50 ${
                      isPrivateTokenActive
                        ? 'bg-[#111016] border-amber-500/40 text-amber-50'
                        : darkMode
                        ? 'bg-[#131c2e] border-slate-700/90 text-slate-100'
                        : 'bg-[#f4f6fa] border-slate-300 text-slate-950'
                    }`}
                  >
                    {quickSearchResults.length === 0 ? (
                      <div className="px-4 py-5 text-center text-xs text-slate-500 font-medium">
                        No matching scenes found.
                      </div>
                    ) : (
                      <div
                        className={`divide-y ${
                          isLightMode ? 'divide-slate-300/80' : 'divide-slate-800'
                        }`}
                      >
                        {quickSearchResults.map((item) => {
                          const ratingKey = item.link || item.id;
                          const currentRating = sceneRatings[ratingKey] || 0;
                          const isFav = favorites.includes(item.link);
                          const isWatchLater = watchLater.includes(item.link);
                          const isWatchLaterLocked = isWatchLater && isPublicRemovalLocked;
                          const isFavLocked = isFav && isPublicRemovalLocked;
                          const galleryHref = item.galleryLink || buildGalleryUrl(item);
                          const cleanTitle = cleanTrailingHyphens(item.sceneTitle);
                          const studioColors = STUDIO_FILTER_COLORS[item.studio];

                          return (
                            <div
                              key={item.uid}
                              className={`px-3 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition ${
                                isPrivateTokenActive
                                  ? 'hover:bg-amber-500/10'
                                  : darkMode
                                  ? 'hover:bg-slate-800/70'
                                  : 'hover:bg-slate-200/60'
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <p
                                  style={displayTitleStyle}
                                  className={`text-xs font-extrabold truncate ${
                                    isPrivateTokenActive
                                      ? 'text-amber-50'
                                      : darkMode
                                      ? 'text-white'
                                      : 'text-slate-950'
                                  }`}
                                  title={cleanTitle}
                                >
                                  {cleanTitle}
                                </p>
                                <p
                                  className={`text-[11px] sm:text-[10px] mt-0.5 leading-snug break-words ${
                                    isPrivateTokenActive
                                      ? 'text-amber-200/60'
                                      : darkMode
                                      ? 'text-slate-400'
                                      : 'text-slate-700'
                                  }`}
                                >
                                  <span
                                    className={`uppercase font-extrabold px-1.5 py-0.5 rounded border mr-1 text-[9px] ${
                                      isLightMode
                                        ? studioColors?.inactiveLight || 'bg-slate-200 text-slate-800 border-slate-300'
                                        : studioColors?.inactiveDark || 'bg-slate-800 text-slate-300 border-slate-700'
                                    }`}
                                  >
                                    {item.studio}
                                  </span>
                                  {item.performers.length > 0 ? (
                                    item.performers.map((perf, idx) => (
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
                                  ) : (
                                    <span>{item.dateStr}</span>
                                  )}
                                </p>
                              </div>

                              <div className="flex items-center justify-end gap-1.5 shrink-0">
                                {canAccessBookmarkLists && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => toggleWatchLater(item.link)}
                                      aria-disabled={isWatchLaterLocked}
                                      className={`p-1.5 rounded-md transition ${
                                        isWatchLaterLocked
                                          ? 'text-sky-500/80 cursor-not-allowed'
                                          : isWatchLater
                                          ? 'text-sky-600'
                                          : darkMode
                                          ? 'text-slate-400 hover:text-sky-400'
                                          : 'text-slate-600 hover:text-sky-700'
                                      }`}
                                      title={isWatchLater ? 'In Watch Later' : 'Add to Watch Later'}
                                    >
                                      <Clock
                                        className={`w-3.5 h-3.5 ${isWatchLater ? 'fill-sky-500/20' : ''}`}
                                      />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => toggleFavorite(item.link)}
                                      aria-disabled={isFavLocked}
                                      className={`p-1.5 rounded-md transition ${
                                        isFavLocked
                                          ? 'text-rose-500/80 cursor-not-allowed'
                                          : isFav
                                          ? 'text-rose-600'
                                          : darkMode
                                          ? 'text-slate-400 hover:text-rose-500'
                                          : 'text-slate-600 hover:text-rose-700'
                                      }`}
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
                                  className={`px-1.5 py-1 rounded-md border text-[10px] font-extrabold focus:outline-none ${
                                    isPrivateTokenActive || darkMode
                                      ? 'bg-slate-900 border-slate-700 text-amber-400'
                                      : 'bg-amber-100 border-amber-300 text-amber-950'
                                  }`}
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
                                  onClick={() => setQuickSearchOpen(false)}
                                  className={`p-1.5 rounded-lg border transition ${
                                    isPrivateTokenActive || darkMode
                                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                                      : 'bg-slate-200 hover:bg-slate-300 text-slate-900 border-slate-300'
                                  }`}
                                  title="Watch Scene"
                                >
                                  <Play className="w-3.5 h-3.5" />
                                </a>
                                <a
                                  href={galleryHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => setQuickSearchOpen(false)}
                                  className={`p-1.5 rounded-lg border transition ${
                                    isPrivateTokenActive || darkMode
                                      ? 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-500/30'
                                      : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-300'
                                  }`}
                                  title="Open Gallery"
                                >
                                  <Images className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Toggle between Top Bar Navigation and Apple-style Bottom Bar Navigation */}
            <button
              type="button"
              onClick={() => {
                setBottomNavMode((prev) => !prev);
                showToast(
                  !bottomNavMode ? 'Bottom Bar Navigation enabled' : 'Top Bar Navigation enabled'
                );
              }}
              className={`p-1.5 rounded-lg border transition ${
                bottomNavMode
                  ? `${brandPrimaryBg} border-transparent`
                  : isPrivateTokenActive
                  ? 'bg-zinc-900 border-amber-500/30 text-amber-300 hover:bg-zinc-800'
                  : darkMode
                  ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                  : 'bg-[#e9edf4] border-slate-300 text-slate-800 hover:bg-slate-200'
              }`}
              title={
                bottomNavMode
                  ? 'Switch to Top Bar Navigation'
                  : 'Switch to Bottom Bar Navigation (Apple-style)'
              }
              aria-label="Toggle bottom bar navigation"
            >
              {bottomNavMode ? (
                <PanelBottom className="w-4 h-4" />
              ) : (
                <PanelTop className="w-4 h-4" />
              )}
            </button>

            <a
              href="https://vxngallery.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 rounded-lg text-xs font-extrabold text-white bg-gradient-to-r from-rose-500 via-amber-500 to-indigo-500 hover:opacity-90 transition shadow-2xs flex items-center gap-1"
              title="Open VXN Gallery"
            >
              <Images className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">VXN Gallery</span>
            </a>

            {canAccessBookmarkLists && (
              <>
                <button
                  type="button"
                  onClick={() => switchTab('watchlater')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                    currentTab === 'watchlater'
                      ? 'bg-sky-600 text-white'
                      : isPrivateTokenActive
                      ? 'bg-zinc-900 hover:bg-zinc-800 text-amber-100 border border-amber-500/25'
                      : darkMode
                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                      : 'bg-sky-100 hover:bg-sky-200 text-sky-900 border border-sky-300'
                  }`}
                  title="Watch Later"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>({watchLater.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => switchTab('watchlist')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                    currentTab === 'watchlist'
                      ? `${brandPrimaryBg}`
                      : isPrivateTokenActive
                      ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/35'
                      : darkMode
                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                      : `${brandPrimaryBg} ${brandPrimaryHoverBg}`
                  }`}
                  title="Watched Scenes (includes rated scenes)"
                >
                  <Heart className="w-3.5 h-3.5" />
                  <span>({watchedLinksUnion.length})</span>
                </button>
              </>
            )}

            {!isPrivateTokenActive && (
              <button
                type="button"
                onClick={() => setDarkMode((prev) => !prev)}
                className={`p-1.5 rounded-lg border transition ${
                  darkMode
                    ? 'bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700'
                    : 'bg-[#e9edf4] border-slate-300 text-slate-800 hover:bg-slate-200'
                }`}
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label="Toggle Dark or Light Mode"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className={`${bottomNavMode ? '' : 'lg:hidden'} p-1.5 rounded-lg transition ${
                isPrivateTokenActive
                  ? 'bg-zinc-900 hover:bg-zinc-800 text-amber-200 border border-amber-500/25'
                  : darkMode
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                  : 'bg-[#e9edf4] hover:bg-slate-200 text-slate-900 border border-slate-300'
              }`}
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            className={`${bottomNavMode ? '' : 'lg:hidden'} px-3 pb-3 pt-2 border-t grid grid-cols-2 sm:grid-cols-3 gap-1.5 ${
              isLightMode ? 'border-slate-300/90 bg-[#eef1f6]' : 'border-slate-800 bg-[#07070b]'
            }`}
          >
            {navTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                className={`py-2.5 px-3 rounded-xl text-left text-xs font-bold flex items-center gap-2 transition ${
                  currentTab === tab.id
                    ? `${brandPrimaryBg} font-extrabold`
                    : isPrivateTokenActive
                    ? 'text-amber-100 hover:bg-amber-500/15'
                    : darkMode
                    ? 'text-slate-200 hover:bg-slate-800/70'
                    : 'text-slate-900 hover:bg-slate-200/80'
                }`}
              >
                {tab.icon}
                <span className="truncate">{tab.label}</span>
              </button>
            ))}
          </div>
        )}
      </header>

      <main className={`flex-grow ${bottomNavMode ? 'pb-32' : 'pb-20'}`}>
        <section className={`relative border-b pt-9 pb-9 px-4 sm:px-6 overflow-hidden ${heroShellSurface}`}>
          <div className="max-w-4xl mx-auto text-center space-y-5">
            <div className="space-y-2">
              <div
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase border ${brandBadgeClass}`}
              >
                {isPrivateTokenActive && <Crown className="w-3.5 h-3.5 text-amber-400" />}
                <span>
                  {isPrivateTokenActive ? `Private Vault • ${activeTheme.heroText}` : activeTheme.heroText}
                </span>
              </div>
              <h2
                style={displayTitleStyle}
                className={`text-3xl sm:text-5xl font-extrabold tracking-tight ${
                  isPrivateTokenActive
                    ? 'text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-200'
                    : darkMode
                    ? 'text-white'
                    : 'text-slate-950'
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
                      className={`w-full pl-11 pr-24 py-3.5 rounded-2xl text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 ${brandInputFocus} transition shadow-2xs border ${
                        isPrivateTokenActive
                          ? 'bg-zinc-900/90 border-amber-500/30 text-amber-50 placeholder-amber-200/40'
                          : darkMode
                          ? 'bg-[#131c2e] border-slate-700/80 text-white placeholder-slate-400'
                          : 'bg-[#f4f6fa] border-slate-300 text-slate-950 placeholder-slate-500 focus:bg-white'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setAdvancedOpen((prev) => !prev)}
                      className={`absolute right-3 p-2 rounded-xl transition flex items-center gap-1 text-xs font-bold ${
                        advancedOpen
                          ? `${brandPrimaryBg}`
                          : isPrivateTokenActive
                          ? 'bg-zinc-900 text-amber-200 border border-amber-500/30 hover:bg-zinc-800'
                          : isLightMode
                          ? 'bg-[#e6eaf0] text-slate-900 border border-slate-300 hover:bg-slate-300/80'
                          : darkMode
                          ? 'bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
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
                        className={`px-3 py-1 rounded-full text-[11px] font-bold border transition ${
                          active
                            ? `${brandPrimaryBg} border-transparent shadow-2xs`
                            : isPrivateTokenActive
                            ? 'bg-zinc-900 text-amber-100/80 border-amber-500/25 hover:border-amber-400/60'
                            : isLightMode
                            ? 'bg-[#f4f6fa] text-slate-800 border-slate-300 hover:bg-slate-200 hover:text-slate-950'
                            : darkMode
                            ? 'bg-[#131c2e] text-slate-300 border-slate-800 hover:border-slate-600'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>

                {advancedOpen && (
                  <div
                    className={`max-w-3xl mx-auto border rounded-2xl p-4 sm:p-5 text-left space-y-4 shadow-lg ${panelSurface}`}
                  >
                    <div className={`flex items-center justify-between border-b pb-3 ${lightDividerBorder}`}>
                      <span
                        className={`text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${
                          isPrivateTokenActive
                            ? 'text-amber-200'
                            : darkMode
                            ? 'text-slate-300'
                            : 'text-slate-900'
                        }`}
                      >
                        <SlidersHorizontal className={`w-3.5 h-3.5 ${brandPrimaryText}`} /> Granular
                        Search &amp; Filters
                      </span>
                      <button
                        type="button"
                        onClick={resetAdvancedFilters}
                        className={`text-xs ${brandPrimaryText} hover:underline font-semibold`}
                      >
                        Reset All
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                      <div>
                        <label className={`block text-[11px] font-semibold uppercase tracking-wider mb-1.5 ${isLightMode ? 'text-slate-700' : 'text-slate-400'}`}>
                          Studio
                        </label>
                        <select
                          value={advStudio}
                          onChange={(e) => {
                            setAdvStudio(e.target.value);
                            setHomeVisibleCount(PAGE_BATCH_SIZE);
                          }}
                          className={`w-full px-3 py-2 border rounded-xl text-xs font-medium focus:outline-none ${brandBorderFocus} ${
                            isPrivateTokenActive || darkMode
                              ? 'bg-slate-900 border-slate-700 text-slate-200'
                              : lightInputSurface
                          }`}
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
                        <label className={`block text-[11px] font-semibold uppercase tracking-wider mb-1.5 ${isLightMode ? 'text-slate-700' : 'text-slate-400'}`}>
                          Performer
                        </label>
                        <select
                          value={advPerformer}
                          onChange={(e) => {
                            setAdvPerformer(e.target.value);
                            setHomeVisibleCount(PAGE_BATCH_SIZE);
                          }}
                          className={`w-full px-3 py-2 border rounded-xl text-xs font-medium focus:outline-none ${brandBorderFocus} ${
                            isPrivateTokenActive || darkMode
                              ? 'bg-slate-900 border-slate-700 text-slate-200'
                              : lightInputSurface
                          }`}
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
                        <label className={`block text-[11px] font-semibold uppercase tracking-wider mb-1.5 ${isLightMode ? 'text-slate-700' : 'text-slate-400'}`}>
                          Release Year
                        </label>
                        <select
                          value={advYear}
                          onChange={(e) => {
                            setAdvYear(e.target.value);
                            setAdvMonth('all');
                            setHomeVisibleCount(PAGE_BATCH_SIZE);
                          }}
                          className={`w-full px-3 py-2 border rounded-xl text-xs font-medium focus:outline-none ${brandBorderFocus} ${
                            isPrivateTokenActive || darkMode
                              ? 'bg-slate-900 border-slate-700 text-slate-200'
                              : lightInputSurface
                          }`}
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
                        <label className={`block text-[11px] font-semibold uppercase tracking-wider mb-1.5 ${isLightMode ? 'text-slate-700' : 'text-slate-400'}`}>
                          Sort By
                        </label>
                        <select
                          value={advSort}
                          onChange={(e) => setAdvSort(e.target.value)}
                          className={`w-full px-3 py-2 border rounded-xl text-xs font-medium focus:outline-none ${brandBorderFocus} ${
                            isPrivateTokenActive || darkMode
                              ? 'bg-slate-900 border-slate-700 text-slate-200'
                              : lightInputSurface
                          }`}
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
                    <div className="flex items-center justify-between">
                      <h3
                        style={displayTitleStyle}
                        className={`text-lg sm:text-xl font-extrabold tracking-tight flex items-center gap-2 ${headingTextClass}`}
                      >
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                            isPrivateTokenActive || darkMode
                              ? 'bg-amber-500/15 text-amber-300'
                              : 'bg-amber-100 text-amber-900 border border-amber-300'
                          }`}
                        >
                          <Calendar className="w-4 h-4" />
                        </span>
                        <span>On This Day</span>
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                      {onThisDayScenes.map((scene) => renderSceneCard(scene, false, true))}
                    </div>
                  </div>
                )}

                {watchlistItems.length > 0 && canAccessBookmarkLists && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3
                        style={displayTitleStyle}
                        className={`text-lg sm:text-xl font-extrabold tracking-tight flex items-center gap-2 ${headingTextClass}`}
                      >
                        <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
                        <span>Recent Watched</span>
                      </h3>
                      <button
                        type="button"
                        onClick={() => switchTab('watchlist')}
                        className={`text-xs font-bold hover:underline ${brandAccentText}`}
                      >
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
                        <h3
                          style={displayTitleStyle}
                          className={`text-base sm:text-lg font-extrabold flex items-center gap-2 ${brandAccentText}`}
                        >
                          <Sparkles className={`w-4 h-4 ${brandPrimaryText}`} />
                          <span>Suggest a Scene</span>
                        </h3>
                        <span className={`text-[11px] font-semibold ${isLightMode ? 'text-slate-600' : 'text-slate-400'}`}>
                          Sent privately to the owner
                        </span>
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <select
                          value={sceneRequestStudioDraft}
                          onChange={(e) => setSceneRequestStudioDraft(e.target.value)}
                          className={`px-3 py-2.5 rounded-xl border text-xs font-bold focus:outline-none focus:ring-2 ${
                            isLightMode ? lightInputSurface : 'bg-zinc-950/90 border-white/15 text-white'
                          } ${brandInputFocus}`}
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
                          className={`flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 ${
                            isLightMode
                              ? lightInputSurface
                              : 'bg-zinc-950/80 border-white/15 text-white placeholder-slate-400'
                          } ${brandInputFocus}`}
                        />

                        <button
                          type="button"
                          onClick={() => submitSceneRequest(sceneRequestDraft, sceneRequestStudioDraft)}
                          disabled={!sceneRequestDraft.trim()}
                          className={`px-5 py-2.5 rounded-xl text-xs font-extrabold transition shrink-0 ${
                            sceneRequestDraft.trim()
                              ? `${brandPrimaryBg} ${brandPrimaryHoverBg}`
                              : isLightMode
                              ? 'bg-slate-200 text-slate-500 border border-slate-300 cursor-not-allowed'
                              : 'bg-zinc-900 text-slate-500 border border-white/10 cursor-not-allowed'
                          }`}
                        >
                          Send
                        </button>
                      </div>
                    </div>

                    <div className={`border rounded-2xl p-4 sm:p-5 space-y-3 ${panelSurface}`}>
                      <div className="flex items-center justify-between gap-2">
                        <h3
                          style={displayTitleStyle}
                          className={`text-base sm:text-lg font-extrabold flex items-center gap-2 ${brandAccentText}`}
                        >
                          <ExternalLink className={`w-4 h-4 ${brandPrimaryText}`} />
                          <span>Report Broken / Incorrect Gallery Link</span>
                        </h3>
                        <span className={`text-[11px] font-semibold ${isLightMode ? 'text-slate-600' : 'text-slate-400'}`}>
                          Flag a fix
                        </span>
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <select
                          value={brokenLinkTypeDraft}
                          onChange={(e) => setBrokenLinkTypeDraft(e.target.value)}
                          className={`px-2.5 py-2.5 rounded-xl border text-xs font-bold focus:outline-none focus:ring-2 ${
                            isLightMode ? lightInputSurface : 'bg-zinc-950/90 border-white/15 text-white'
                          } ${brandInputFocus}`}
                        >
                          <option value="broken_watch">Broken Link</option>
                          <option value="wrong_gallery">Wrong Gallery</option>
                        </select>

                        <select
                          value={brokenLinkStudioDraft}
                          onChange={(e) => setBrokenLinkStudioDraft(e.target.value)}
                          className={`px-2.5 py-2.5 rounded-xl border text-xs font-bold focus:outline-none focus:ring-2 ${
                            isLightMode ? lightInputSurface : 'bg-zinc-950/90 border-white/15 text-white'
                          } ${brandInputFocus}`}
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
                              submitBrokenLinkReport(
                                brokenLinkDraft,
                                brokenLinkTypeDraft,
                                brokenLinkStudioDraft
                              );
                            }
                          }}
                          placeholder="Scene title or URL with issue..."
                          className={`flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 ${
                            isLightMode
                              ? lightInputSurface
                              : 'bg-zinc-950/80 border-white/15 text-white placeholder-slate-400'
                          } ${brandInputFocus}`}
                        />

                        <button
                          type="button"
                          onClick={() =>
                            submitBrokenLinkReport(
                              brokenLinkDraft,
                              brokenLinkTypeDraft,
                              brokenLinkStudioDraft
                            )
                          }
                          disabled={!brokenLinkDraft.trim()}
                          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition shrink-0 ${
                            brokenLinkDraft.trim()
                              ? `${brandPrimaryBg} ${brandPrimaryHoverBg}`
                              : isLightMode
                              ? 'bg-slate-200 text-slate-500 border border-slate-300 cursor-not-allowed'
                              : 'bg-zinc-900 text-slate-500 border border-white/10 cursor-not-allowed'
                          }`}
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
                        <h3
                          style={displayTitleStyle}
                          className="text-base sm:text-lg font-extrabold flex items-center gap-2 text-amber-100"
                        >
                          <Sparkles className="w-4 h-4 text-amber-400" />
                          <span>Scene Suggestions &amp; Link Reports</span>
                          <span className="text-xs font-semibold text-amber-200/60">
                            ({sceneRequests.length})
                          </span>
                        </h3>
                        {vaultReportCount > 0 && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse">
                            <ExternalLink className="w-3 h-3" />
                            {vaultReportCount} Link Report{vaultReportCount === 1 ? '' : 's'}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <select
                          value={sceneRequestKindFilter}
                          onChange={(e) => setSceneRequestKindFilter(e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg border text-[11px] font-bold bg-zinc-900 border-amber-500/30 text-amber-100"
                        >
                          <option value="all">All ({sceneRequests.length})</option>
                          <option value="reports">Link Reports ({vaultReportCount})</option>
                          <option value="suggestions">
                            Suggestions ({sceneRequests.length - vaultReportCount})
                          </option>
                        </select>
                        <select
                          value={sceneRequestListFilter}
                          onChange={(e) => setSceneRequestListFilter(e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg border text-[11px] font-bold bg-zinc-900 border-amber-500/30 text-amber-100"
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
                      <p className="text-xs text-amber-200/55">
                        No scene suggestions or link reports yet. Submissions from public mode will appear here as studio lists.
                      </p>
                    ) : Object.keys(groupedSceneRequests).length === 0 ? (
                      <p className="text-xs text-amber-200/55">No items match the current filter.</p>
                    ) : (
                      <div className="space-y-4">
                        {Object.entries(groupedSceneRequests).map(([studioKey, reqList]) => (
                          <div
                            key={studioKey}
                            className="rounded-xl border border-amber-500/25 bg-zinc-950/60 p-3 space-y-2"
                          >
                            <div className="flex items-center justify-between border-b border-amber-500/20 pb-2">
                              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                                {studioKey === 'any' ? 'General Inbox' : `${studioKey} List`}
                              </span>
                              <span className="text-[11px] font-bold text-amber-200/70">
                                {reqList.length} item{reqList.length === 1 ? '' : 's'}
                              </span>
                            </div>
                            <ol className="space-y-2 list-decimal list-inside">
                              {reqList.map((req) => {
                                const reqStatus = req.status || 'new';
                                const isBrokenReport =
                                  req.kind === 'broken_link' ||
                                  /^\[(Broken Link|Incorrect Gallery Link)\]/i.test(req.text || '');
                                return (
                                  <li
                                    key={req.id}
                                    className={`p-2.5 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                                      isBrokenReport
                                        ? 'bg-rose-950/35 border-rose-500/40 text-rose-50'
                                        : 'bg-zinc-900/90 border-amber-500/20 text-amber-50'
                                    }`}
                                  >
                                    <div className="min-w-0 flex-1 space-y-1">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span
                                          className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                                            isBrokenReport
                                              ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                                              : 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30'
                                          }`}
                                        >
                                          {isBrokenReport ? 'Link Report' : 'Suggestion'}
                                        </span>
                                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                          {reqStatus}
                                        </span>
                                      </div>
                                      <p className="text-xs sm:text-sm font-semibold break-words">
                                        {req.text}
                                      </p>
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                                      {['added', 'queued', 'unavailable'].map((st) => (
                                        <button
                                          key={st}
                                          type="button"
                                          onClick={() => updateSceneRequestStatus(req.id, st)}
                                          className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase border transition ${
                                            reqStatus === st
                                              ? 'bg-amber-400 text-zinc-950 border-amber-400'
                                              : 'bg-zinc-950 border-amber-500/30 text-amber-100 hover:bg-zinc-800'
                                          }`}
                                        >
                                          {st}
                                        </button>
                                      ))}
                                      <button
                                        type="button"
                                        onClick={() => dismissSceneRequest(req.id)}
                                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 transition"
                                        title="Remove request"
                                      >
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
                <div
                  className={`flex flex-col sm:flex-row sm:items-center justify-between border-b pb-4 gap-2 ${
                    isPrivateTokenActive ? 'border-amber-500/25' : lightDividerBorder
                  }`}
                >
                  <h3
                    style={displayTitleStyle}
                    className={`text-lg sm:text-xl font-extrabold ${headingTextClass}`}
                  >
                    Matching Scenes{' '}
                    <span className={`text-xs sm:text-sm font-semibold ${isLightMode ? 'text-slate-600' : 'text-slate-400'}`}>
                      ({homeFilteredItems.length})
                    </span>
                  </h3>
                </div>
                {homeFilteredItems.length === 0 ? (
                  <div
                    className={`text-center py-20 border rounded-2xl px-4 ${panelSurface} ${isLightMode ? 'text-slate-600' : 'text-slate-400'}`}
                  >
                    <Film className="w-10 h-10 mx-auto mb-3 opacity-70" />
                    <p className="text-sm font-semibold">No titles match your filter criteria.</p>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                      {homeFilteredItems
                        .slice(0, homeVisibleCount)
                        .map((scene) => renderSceneCard(scene, false, true))}
                    </div>
                    {homeVisibleCount < homeFilteredItems.length && (
                      <div className="flex justify-center pt-4">
                        <button
                          type="button"
                          onClick={() => setHomeVisibleCount((c) => c + PAGE_BATCH_SIZE)}
                          className={`px-6 py-2.5 border rounded-xl text-xs font-extrabold flex items-center gap-2 transition ${secondaryButtonClass}`}
                        >
                          <ChevronDown className={`w-4 h-4 ${brandPrimaryText}`} />
                          <span>
                            Show More ({homeFilteredItems.length - homeVisibleCount} remaining)
                          </span>
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )
          ) : currentTab === 'live' ? (
            <div className="space-y-6">
              <div
                className={`flex flex-col sm:flex-row items-start sm:items-center justify-between border-b pb-4 gap-3 ${
                  isPrivateTokenActive ? 'border-amber-500/25' : lightDividerBorder
                }`}
              >
                <h3
                  style={displayTitleStyle}
                  className={`text-lg sm:text-xl font-extrabold flex items-center gap-2 ${headingTextClass}`}
                >
                  <Radio className="w-5 h-5 text-red-600 animate-pulse" /> Live Broadcast Hub
                </h3>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMultiStreamMode((prev) => !prev);
                      setSoloSlotIndex(null);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 border ${
                      isMultiStreamMode
                        ? 'bg-red-600 text-white border-red-600'
                        : isPrivateTokenActive || darkMode
                        ? 'bg-[#131c2e] text-red-400 border-slate-800 hover:bg-slate-800'
                        : 'bg-[#f4f6fa] text-red-800 border-red-300 hover:bg-red-100'
                    }`}
                  >
                    <Grid className="w-3.5 h-3.5" />
                    <span>{isMultiStreamMode ? 'Exit Grid' : 'Multi-Grid (M)'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsTheaterMode(true)}
                    className={`px-3.5 py-2 border rounded-xl text-xs font-bold transition flex items-center gap-2 ${secondaryButtonClass}`}
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Theater Mode</span>
                  </button>
                </div>
              </div>

              {isMultiStreamMode ? (
                <div className="space-y-6">
                  <div
                    className={`border rounded-2xl p-4 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 ${panelSurface}`}
                  >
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
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
                            activeMultiLayout === layout
                              ? 'bg-red-600 text-white border-red-600'
                              : secondaryButtonClass
                          }`}
                        >
                          {layout} Streams
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={autoFillMultiGridSlots}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
                      >
                        <Sparkles className="w-3.5 h-3.5" /> Auto-Fill
                      </button>
                      <button
                        type="button"
                        onClick={clearAllMultiGridSlots}
                        className="px-3 py-1.5 bg-rose-600/15 hover:bg-rose-600/25 text-rose-600 border border-rose-500/30 rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
                      >
                        <X className="w-3.5 h-3.5" /> Clear Grid
                      </button>
                      <button
                        type="button"
                        onClick={saveCurrentMultiPreset}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition border border-slate-700"
                      >
                        <Star className="w-3.5 h-3.5 text-amber-400" /> Save Preset
                      </button>
                    </div>
                  </div>

                  <div
                    className={`grid gap-4 ${
                      soloSlotIndex !== null
                        ? 'grid-cols-1'
                        : parseInt(activeMultiLayout, 10) === 3 ||
                          parseInt(activeMultiLayout, 10) === 6
                        ? 'grid-cols-1 md:grid-cols-3'
                        : 'grid-cols-1 md:grid-cols-2'
                    }`}
                  >
                    {Array.from({ length: parseInt(activeMultiLayout, 10) }).map((_, slotIdx) => {
                      if (soloSlotIndex !== null && soloSlotIndex !== slotIdx) return null;
                      const assignedId = multiStreamSlots[slotIdx];
                      const slotChannel = liveChannels.find((c) => c.id === assignedId);
                      const reloadCount = slotReloadTokens[slotIdx] || 0;
                      const isSoloed = soloSlotIndex === slotIdx;

                      return (
                        <div
                          key={slotIdx}
                          className={`border rounded-2xl p-3 sm:p-4 flex flex-col space-y-3 ${panelSurface}`}
                        >
                          <div className={`flex items-center justify-between border-b pb-2.5 gap-2 flex-wrap ${lightDividerBorder}`}>
                            <span className="text-xs font-extrabold flex items-center gap-1.5 truncate">
                              <Tv className="w-3.5 h-3.5 text-red-600 shrink-0" />
                              <span>Slot #{slotIdx + 1}</span>
                            </span>
                            <div className="flex items-center gap-1.5">
                              {slotChannel && (
                                <>
                                  {slotIdx > 0 && (
                                    <button
                                      type="button"
                                      onClick={() => swapMultiGridSlots(slotIdx, slotIdx - 1)}
                                      className={`p-1.5 border rounded-lg text-[10px] font-bold ${isLightMode ? 'border-slate-300' : 'border-slate-700'}`}
                                    >
                                      ⇄
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => reloadMultiStreamSlot(slotIdx)}
                                    className={`p-1.5 border rounded-lg ${isLightMode ? 'border-slate-300' : 'border-slate-700'}`}
                                  >
                                    <RotateCw className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setSoloSlotIndex(isSoloed ? null : slotIdx)}
                                    className={`p-1.5 border rounded-lg ${isLightMode ? 'border-slate-300' : 'border-slate-700'}`}
                                  >
                                    {isSoloed ? (
                                      <VolumeX className="w-3.5 h-3.5" />
                                    ) : (
                                      <Volume2 className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => promoteSlotToSinglePlayer(slotChannel.id)}
                                    className={`p-1.5 border rounded-lg ${isLightMode ? 'border-slate-300' : 'border-slate-700'}`}
                                  >
                                    <Maximize2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                              <select
                                value={assignedId !== undefined ? String(assignedId) : ''}
                                onChange={(e) => assignStreamToSlot(slotIdx, e.target.value)}
                                className={`border text-xs font-semibold px-2.5 py-1 rounded-xl ${
                                  isLightMode ? lightInputSurface : 'bg-slate-900 text-slate-200 border-slate-700'
                                }`}
                              >
                                <option value="">+ Choose Stream</option>
                                {liveChannels.map((ch) => (
                                  <option key={ch.id} value={String(ch.id)}>
                                    {getChannelDisplayName(ch)}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <div className="relative w-full aspect-video bg-slate-900 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
                            {slotChannel ? (
                              <iframe
                                key={`${slotChannel.id}-${reloadCount}`}
                                src={slotChannel.url}
                                title={`${getChannelDisplayName(slotChannel)} Slot ${slotIdx + 1}`}
                                className="w-full h-full border-0"
                                allowFullScreen
                              />
                            ) : (
                              <p className="text-xs font-medium text-slate-400">
                                Select a stream from the dropdown
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                  <div
                    className={`lg:col-span-1 border rounded-2xl p-4 flex flex-col space-y-3 max-h-[600px] overflow-hidden ${panelSurface}`}
                  >
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
                      <input
                        type="text"
                        value={liveSearchQuery}
                        onChange={(e) => setLiveSearchQuery(e.target.value)}
                        placeholder="Search channel..."
                        className={`w-full pl-8 pr-3 py-1.5 border rounded-xl text-xs font-semibold ${
                          isLightMode ? lightInputSurface : 'bg-slate-900 border-slate-700 text-slate-200'
                        }`}
                      />
                    </div>
                    <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
                      {filteredLiveChannels.map((ch) => {
                        const isActive = activeLiveChannel && activeLiveChannel.id === ch.id;
                        const isPinned = pinnedChannelIds.includes(ch.id);
                        const isEditing = editingChannelId === ch.id;
                        const label = getChannelDisplayName(ch);

                        return (
                          <div
                            key={ch.id}
                            className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold border transition flex items-center justify-between gap-1.5 ${
                              isActive
                                ? 'bg-red-600 text-white border-red-600'
                                : isLightMode
                                ? 'bg-[#e9edf4] hover:bg-slate-300/70 text-slate-900 border-slate-300'
                                : 'bg-slate-900/80 hover:bg-slate-800 text-slate-200 border-slate-800'
                            }`}
                          >
                            {isEditing ? (
                              <div className="flex items-center gap-1 w-full">
                                <input
                                  type="text"
                                  value={editingChannelDraft}
                                  onChange={(e) => setEditingChannelDraft(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') saveChannelRename(ch.id);
                                    if (e.key === 'Escape') setEditingChannelId(null);
                                  }}
                                  autoFocus
                                  className="w-full px-2 py-1 bg-white text-slate-900 rounded text-xs"
                                />
                                <button type="button" onClick={() => saveChannelRename(ch.id)}>
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setCurrentLiveChannelIndex(ch.id)}
                                  className="flex items-center gap-2 truncate flex-1 text-left"
                                >
                                  <Tv className="w-3.5 h-3.5 shrink-0" />
                                  <span className="truncate">{label}</span>
                                </button>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingChannelId(ch.id);
                                      setEditingChannelDraft(label);
                                    }}
                                    className="p-1"
                                  >
                                    <Pencil className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => togglePinChannel(ch.id)}
                                    className={`p-1 ${isPinned ? 'text-amber-500' : ''}`}
                                  >
                                    <Pin className="w-3 h-3" />
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div
                    className={`lg:col-span-3 border rounded-2xl p-4 sm:p-5 flex flex-col space-y-4 ${panelSurface}`}
                  >
                    {activeLiveChannel ? (
                      <>
                        <div
                          className={`flex items-center justify-between border-b pb-3 gap-2 ${lightDividerBorder}`}
                        >
                          <h4
                            style={displayTitleStyle}
                            className={`text-sm sm:text-base font-extrabold truncate ${headingTextClass}`}
                          >
                            Now Playing:{' '}
                            <span className="text-red-600">
                              {getChannelDisplayName(activeLiveChannel)}
                            </span>
                          </h4>
                          <div className="flex items-center gap-3 shrink-0">
                            <button
                              type="button"
                              onClick={() => reloadMultiStreamSlot('main')}
                              className="text-xs font-bold flex items-center gap-1"
                            >
                              <RotateCw className="w-3.5 h-3.5" /> Reload
                            </button>
                            <a
                              href={activeLiveChannel.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-bold flex items-center gap-1"
                            >
                              <ExternalLink className="w-3.5 h-3.5" /> Source
                            </a>
                          </div>
                        </div>
                        <div className="relative w-full aspect-video bg-slate-950 rounded-xl overflow-hidden border border-slate-800">
                          <iframe
                            key={`${activeLiveChannel.id}-${slotReloadTokens['main'] || 0}`}
                            src={activeLiveChannel.url}
                            title={getChannelDisplayName(activeLiveChannel)}
                            className="w-full h-full border-0"
                            allowFullScreen
                          />
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-24 text-slate-500">
                        <Tv className="w-12 h-12 mb-3 opacity-60" />
                        <p className="text-sm font-medium">Choose a broadcast stream to begin.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : currentTab === 'lucky' ? (
            <div className="space-y-6">
              <div
                className={`flex items-center justify-between border-b pb-4 gap-3 ${lightDividerBorder}`}
              >
                <h3
                  style={displayTitleStyle}
                  className={`text-lg sm:text-xl font-extrabold flex items-center gap-2 ${headingTextClass}`}
                >
                  <Dices className="w-5 h-5 text-amber-500" /> Feeling Lucky Mix
                </h3>
                <button
                  type="button"
                  onClick={() => setLuckySeed((s) => s + 1)}
                  className="px-4 py-2.5 bg-amber-400 hover:bg-amber-500 text-slate-950 font-extrabold text-xs rounded-xl flex items-center gap-2 shadow-2xs"
                >
                  <Shuffle className="w-3.5 h-3.5" /> Shuffle Again (R)
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {luckyScenes.map((scene) => renderSceneCard(scene, false, false))}
              </div>
            </div>
          ) : currentTab === 'performers' ? (
            selectedPerformerFilter && performerInsights ? (
              <div className="space-y-6">
                <div className={`border rounded-2xl p-4 sm:p-6 flex flex-col gap-4 ${panelSurface}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-wrap">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPerformerFilter(null);
                          setSelectedPerformerStudioFilter('all');
                          setSelectedCoStarFilter(null);
                        }}
                        className={`${brandPrimaryText} hover:underline text-xs sm:text-sm font-bold flex items-center gap-1.5`}
                      >
                        <ArrowLeft className="w-3.5 h-3.5" /> Back to Cast
                      </button>
                      <h3 style={displayTitleStyle} className={`text-xl sm:text-2xl font-extrabold ${headingTextClass}`}>
                        {selectedPerformerFilter}
                      </h3>
                      <button
                        type="button"
                        onClick={() => toggleFollowPerformer(selectedPerformerFilter)}
                        className={`p-1.5 rounded-full border transition ${
                          followedPerformers.includes(selectedPerformerFilter)
                            ? 'bg-rose-600/20 border-rose-500 text-rose-500'
                            : isLightMode
                            ? 'border-slate-300 text-slate-600 hover:text-rose-600'
                            : 'border-slate-700 text-slate-400 hover:text-rose-500'
                        }`}
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            followedPerformers.includes(selectedPerformerFilter)
                              ? 'fill-rose-500'
                              : ''
                          }`}
                        />
                      </button>
                    </div>
                    {performerInsights.activeYears && (
                      <span
                        className={`text-xs font-bold border px-3 py-1 rounded-full ${
                          isLightMode
                            ? 'border-slate-300 bg-[#e9edf4] text-slate-800'
                            : 'border-slate-700 text-slate-200'
                        }`}
                      >
                        {performerInsights.activeYears}
                      </span>
                    )}
                  </div>

                  <div className={`flex items-center gap-1.5 flex-wrap pt-2 border-t ${lightDividerBorder}`}>
                    <span className={`text-[11px] font-bold uppercase tracking-wider mr-1 ${isLightMode ? 'text-slate-700' : 'text-slate-400'}`}>
                      Studio:
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedPerformerStudioFilter('all')}
                      className={`px-3 py-1 rounded-full text-xs font-bold border transition ${
                        selectedPerformerStudioFilter === 'all'
                          ? `${brandPrimaryBg} border-transparent`
                          : isLightMode
                          ? 'bg-[#e9edf4] border-slate-300 text-slate-800 hover:bg-slate-300/70'
                          : 'border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      All ({performerInsights.totalCount})
                    </button>
                    {STUDIO_IDS.map((st) => {
                      const count = performerInsights.studioCounts?.[st] || 0;
                      if (count === 0) return null;
                      const active = selectedPerformerStudioFilter === st;
                      const stColor = STUDIO_FILTER_COLORS[st];
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setSelectedPerformerStudioFilter(active ? 'all' : st)}
                          className={`px-3 py-1 rounded-full text-xs font-bold uppercase border transition ${
                            active
                              ? stColor.active
                              : isLightMode
                              ? stColor.inactiveLight
                              : stColor.inactiveDark
                          }`}
                        >
                          {st} ({count})
                        </button>
                      );
                    })}
                  </div>

                  {performerInsights.coStars.length > 0 && (
                    <div className={`flex items-center gap-1.5 flex-wrap pt-2 border-t ${lightDividerBorder}`}>
                      <span className={`text-[11px] font-bold uppercase tracking-wider mr-1 ${isLightMode ? 'text-slate-700' : 'text-slate-400'}`}>
                        Co-Stars:
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedCoStarFilter(null)}
                        className={`px-3 py-1 rounded-full text-xs font-bold border transition ${
                          selectedCoStarFilter === null
                            ? `${brandPrimaryBg} border-transparent`
                            : isLightMode
                            ? 'bg-[#e9edf4] border-slate-300 text-slate-800 hover:bg-slate-300/70'
                            : 'border-slate-700 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        All Co-Stars
                      </button>
                      {performerInsights.coStars.map(({ name, count }) => {
                        const active = selectedCoStarFilter === name;
                        return (
                          <button
                            key={name}
                            type="button"
                            onClick={() => setSelectedCoStarFilter(active ? null : name)}
                            className={`px-3 py-1 rounded-full text-xs font-bold border transition ${
                              active
                                ? `${brandPrimaryBg} border-transparent`
                                : isLightMode
                                ? 'bg-[#e9edf4] border-slate-300 text-slate-800 hover:bg-slate-200'
                                : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white'
                            }`}
                          >
                            {name} ({count})
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex items-center gap-2 flex-wrap">
                    {PERFORMER_TIER_RANKS.map((tier) => {
                      const active = performerMeta[selectedPerformerFilter]?.rank === tier.id;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => setPerformerRank(selectedPerformerFilter, tier.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                            active
                              ? `${tier.badge} ring-2 ring-amber-400/50`
                              : isLightMode
                              ? 'border-slate-300 bg-[#e9edf4] text-slate-800 hover:bg-slate-200'
                              : 'border-slate-700 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          {tier.label}
                        </button>
                      );
                    })}
                  </div>

                  <input
                    type="text"
                    value={performerMeta[selectedPerformerFilter]?.description || ''}
                    onChange={(e) => setPerformerDescription(selectedPerformerFilter, e.target.value)}
                    placeholder="Add custom description or note for this performer..."
                    className={`w-full px-3.5 py-2 rounded-xl border text-xs font-medium focus:outline-none ${
                      isLightMode ? lightInputSurface : 'bg-slate-950 border-slate-700 text-slate-100'
                    } ${brandBorderFocus}`}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <p className={`text-xs font-bold ${isLightMode ? 'text-slate-700' : 'text-slate-400'}`}>
                    Showing {performerInsights.scenes.length} scene
                    {performerInsights.scenes.length === 1 ? '' : 's'}
                    {selectedCoStarFilter ? ` with ${selectedCoStarFilter}` : ''}
                    {selectedPerformerStudioFilter !== 'all'
                      ? ` in ${selectedPerformerStudioFilter.toUpperCase()}`
                      : ''}
                  </p>
                  {(selectedCoStarFilter || selectedPerformerStudioFilter !== 'all') && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCoStarFilter(null);
                        setSelectedPerformerStudioFilter('all');
                      }}
                      className={`text-xs font-bold hover:underline ${brandAccentText}`}
                    >
                      Clear Filters
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                  {performerInsights.scenes.map((scene) => renderSceneCard(scene, false, true))}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className={`border rounded-2xl p-4 sm:p-5 flex flex-col gap-4 ${panelSurface}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 style={displayTitleStyle} className={`text-lg sm:text-xl font-extrabold flex items-center gap-2 ${headingTextClass}`}>
                        <Users className={`w-5 h-5 ${brandPrimaryText}`} /> Performers Directory
                      </h3>
                      <span className={`text-xs font-bold ${isLightMode ? 'text-slate-600' : 'text-slate-400'}`}>
                        ({directoryPerformers.length})
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setRecapViewOpen((prev) => !prev)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border flex items-center gap-1.5 transition ${
                          recapViewOpen
                            ? `${brandPrimaryBg} border-transparent`
                            : secondaryButtonClass
                        }`}
                      >
                        <MessageSquareText className="w-3.5 h-3.5" /> Recap
                      </button>
                      <button
                        type="button"
                        onClick={exportAllTiersAsMessageTxt}
                        className={`px-3 py-1.5 border rounded-xl text-xs font-bold flex items-center gap-1.5 ${secondaryButtonClass}`}
                      >
                        <Download className="w-3.5 h-3.5" /> Export Tiers
                      </button>
                    </div>
                  </div>

                  {recapViewOpen && (
                    <div
                      className={`p-4 rounded-xl border space-y-3 ${
                        isLightMode
                          ? 'bg-[#e6eaf0] border-slate-300'
                          : 'bg-slate-950/60 border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-extrabold uppercase tracking-wider">
                          Quick Recap Message
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            copyTextWithFallback(
                              performerRecapSummary.captionText,
                              'recap',
                              'Copied performer recap!'
                            )
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 ${brandPrimaryBg}`}
                        >
                          {copiedFlag === 'recap' ? (
                            <CheckCheck className="w-3.5 h-3.5" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          Copy
                        </button>
                      </div>
                      <p className={`text-xs font-medium break-words ${isLightMode ? 'text-slate-900' : 'text-slate-200'}`}>
                        {performerRecapSummary.captionText ||
                          'Favourite or rank performers to generate your recap.'}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
                      <input
                        type="text"
                        value={perfSearchQuery}
                        onChange={(e) => setPerfSearchQuery(e.target.value)}
                        placeholder="Search performer name..."
                        className={`w-full pl-8 pr-3 py-2 border rounded-xl text-xs font-semibold ${
                          isLightMode ? lightInputSurface : 'bg-slate-950 border-slate-700 text-slate-100'
                        }`}
                      />
                    </div>
                    <select
                      value={perfSort}
                      onChange={(e) => setPerfSort(e.target.value)}
                      className={`px-3 py-2 border rounded-xl text-xs font-bold ${
                        isLightMode ? lightInputSurface : 'bg-slate-950 border-slate-700 text-slate-100'
                      }`}
                    >
                      <option value="followed">Favourites First</option>
                      <option value="count_desc">Most Scenes</option>
                      <option value="count_asc">Fewest Scenes</option>
                      <option value="name_asc">Name A–Z</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {directoryPerformers.map(({ name, rank, followed, count }) => {
                    const tierObj = PERFORMER_TIER_RANKS.find((t) => t.id === rank);
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => selectPerformer(name)}
                        className={`p-3.5 rounded-2xl border text-left transition flex items-center justify-between gap-2 ${cardSurfaceDefault}`}
                      >
                        <div className="min-w-0">
                          <p
                            style={displayTitleStyle}
                            className={`text-sm font-extrabold truncate flex items-center gap-1.5 ${headingTextClass}`}
                          >
                            {followed && (
                              <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 shrink-0" />
                            )}
                            <span className="truncate">{name}</span>
                          </p>
                          <p className={`text-[11px] font-semibold mt-0.5 ${isLightMode ? 'text-slate-600' : 'text-slate-400'}`}>
                            {count} scene{count === 1 ? '' : 's'}
                          </p>
                        </div>
                        {tierObj && (
                          <span
                            className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full border shrink-0 ${tierObj.badge}`}
                          >
                            {tierObj.label}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )
          ) : currentTab === 'watchlist' ? (
            !canAccessBookmarkLists ? (
              <div className={`text-center py-20 border rounded-2xl px-4 ${panelSurface}`}>
                <Heart className="w-10 h-10 mx-auto mb-3 text-slate-500" />
                <p className="text-sm font-semibold">Watched Scenes is locked in public mode.</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className={`border rounded-2xl p-4 sm:p-5 space-y-4 ${panelSurface}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 style={displayTitleStyle} className={`text-lg sm:text-xl font-extrabold flex items-center gap-2 ${headingTextClass}`}>
                        <Heart className="w-5 h-5 text-rose-500 fill-rose-500" /> Watched Scenes
                      </h3>
                      <span className={`text-xs font-bold ${isLightMode ? 'text-slate-600' : 'text-slate-400'}`}>
                        ({watchlistItems.length})
                      </span>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {/* View Mode Toggle: Regular Cards vs Compact (title + performer only) */}
                      <div
                        className={`inline-flex items-center p-0.5 rounded-xl border ${
                          isPrivateTokenActive
                            ? 'bg-zinc-950 border-amber-500/30'
                            : isLightMode
                            ? 'bg-[#e6eaf0] border-slate-300'
                            : 'bg-slate-950 border-slate-700'
                        }`}
                        role="group"
                        aria-label="Watched view mode"
                      >
                        <button
                          type="button"
                          onClick={() => setWatchedViewMode('cards')}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
                            watchedViewMode === 'cards'
                              ? `${brandPrimaryBg} shadow-2xs`
                              : isLightMode
                              ? 'text-slate-700 hover:text-slate-950'
                              : 'text-slate-400 hover:text-white'
                          }`}
                          title="Regular card view"
                        >
                          <LayoutGrid className="w-3.5 h-3.5" />
                          <span>Cards</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setWatchedViewMode('compact')}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
                            watchedViewMode === 'compact'
                              ? `${brandPrimaryBg} shadow-2xs`
                              : isLightMode
                              ? 'text-slate-700 hover:text-slate-950'
                              : 'text-slate-400 hover:text-white'
                          }`}
                          title="Compact view (titles and performers)"
                        >
                          <List className="w-3.5 h-3.5" />
                          <span>Compact</span>
                        </button>
                      </div>

                      {/* Heart-only filter button */}
                      <button
                        type="button"
                        onClick={() => setWatchedHeartedOnly((prev) => !prev)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition ${
                          watchedHeartedOnly
                            ? 'bg-rose-600 text-white border-rose-500'
                            : secondaryButtonClass
                        }`}
                        title="Show only scenes you hearted"
                      >
                        <Heart className={`w-3.5 h-3.5 ${watchedHeartedOnly ? 'fill-white' : 'text-rose-500'}`} />
                        <span>Hearted ({favorites.length})</span>
                      </button>

                      {/* Sort dropdown */}
                      <select
                        value={watchlistSort}
                        onChange={(e) => setWatchlistSort(e.target.value)}
                        className={`px-3 py-1.5 border rounded-xl text-xs font-bold ${
                          isLightMode ? lightInputSurface : 'bg-slate-950 border-slate-700 text-slate-100'
                        }`}
                      >
                        <option value="recent_added">Recently Added</option>
                        <option value="oldest_added">Oldest Added</option>
                        <option value="date_desc">Release: Newest</option>
                        <option value="date_asc">Release: Oldest</option>
                        <option value="title_asc">Title A–Z</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => exportWatchlist('txt')}
                        className={`px-2.5 py-1.5 border rounded-xl text-xs font-bold flex items-center gap-1 ${secondaryButtonClass}`}
                        title="Export Watched TXT"
                      >
                        <Download className="w-3.5 h-3.5" /> TXT
                      </button>
                      <button
                        type="button"
                        onClick={() => exportWatchlist('json')}
                        className={`px-2.5 py-1.5 border rounded-xl text-xs font-bold flex items-center gap-1 ${secondaryButtonClass}`}
                        title="Export Watched JSON"
                      >
                        <Download className="w-3.5 h-3.5" /> JSON
                      </button>
                      <button
                        type="button"
                        onClick={() => importFileInputRef.current?.click()}
                        className={`px-2.5 py-1.5 border rounded-xl text-xs font-bold flex items-center gap-1 ${secondaryButtonClass}`}
                        title="Import Watched"
                      >
                        <Upload className="w-3.5 h-3.5" /> Import
                      </button>
                      <input
                        ref={importFileInputRef}
                        type="file"
                        accept=".txt,.json"
                        onChange={handleImportWatchlist}
                        className="hidden"
                      />
                    </div>
                  </div>

                  {/* Private Vault CDN Stream Playlist Controls */}
                  {isPrivateTokenActive && (
                    <div className="pt-3 border-t border-amber-500/20 flex flex-col gap-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                            <ListVideo className="w-4 h-4" />
                            <span>CDN Stream Playlist</span>
                          </span>
                          <span className="text-[11px] font-semibold text-amber-200/70">
                            ({selectedPlaylistIds.length} selected)
                          </span>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={handleSelectAllOrClearPlaylist}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold border border-amber-500/35 bg-zinc-900 text-amber-200 hover:bg-zinc-800 transition"
                          >
                            {watchlistItems.length > 0 &&
                            watchlistItems.every((item) =>
                              selectedPlaylistIds.includes(item.id || item.uid)
                            )
                              ? 'Clear Selection'
                              : 'Select All'}
                          </button>
                          <button
                            type="button"
                            onClick={handleBuildCdnStreamPlaylist}
                            className="px-3.5 py-1.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-amber-400 to-yellow-400 text-zinc-950 hover:opacity-90 transition flex items-center gap-1.5"
                          >
                            {copiedFlag === 'cdnPlaylist' ? (
                              <CheckCheck className="w-3.5 h-3.5" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>Build CDN Playlist</span>
                          </button>
                          {playlistPreviewText && (
                            <button
                              type="button"
                              onClick={handleDownloadCdnPlaylist}
                              className="px-3 py-1.5 rounded-xl text-xs font-bold border border-amber-500/35 bg-zinc-900 text-amber-200 hover:bg-zinc-800 transition flex items-center gap-1.5"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>.M3U</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {playlistPreviewText && (
                        <textarea
                          readOnly
                          value={playlistPreviewText}
                          rows={4}
                          aria-label="Generated CDN stream playlist preview"
                          className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-amber-500/30 text-amber-100 text-[11px] font-mono focus:outline-none"
                        />
                      )}
                    </div>
                  )}

                  {/* Studio Filter Pills */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setListStudioFilter('all')}
                      className={`px-3 py-1 rounded-full text-xs font-bold border transition ${
                        listStudioFilter === 'all'
                          ? `${brandPrimaryBg} border-transparent`
                          : secondaryButtonClass
                      }`}
                    >
                      All
                    </button>
                    {STUDIO_IDS.map((st) => {
                      const active = listStudioFilter === st;
                      const stColor = STUDIO_FILTER_COLORS[st];
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setListStudioFilter(active ? 'all' : st)}
                          className={`px-3 py-1 rounded-full text-xs font-bold uppercase border transition ${
                            active
                              ? stColor.active
                              : isLightMode
                              ? stColor.inactiveLight
                              : stColor.inactiveDark
                          }`}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {watchlistItems.length === 0 ? (
                  <div className={`text-center py-20 border rounded-2xl px-4 ${panelSurface}`}>
                    <Heart className="w-10 h-10 mx-auto mb-3 text-slate-500" />
                    <p className="text-sm font-semibold">
                      {watchedHeartedOnly
                        ? 'No hearted scenes match this filter.'
                        : 'No watched scenes yet.'}
                    </p>
                  </div>
                ) : watchedViewMode === 'compact' ? (
                  /* Compact view: strictly just scene title and performer(s) */
                  <div
                    className={`border rounded-2xl overflow-hidden divide-y ${
                      isPrivateTokenActive
                        ? 'border-amber-500/30 bg-[#0d0c09] divide-amber-500/15'
                        : isLightMode
                        ? 'border-slate-300/90 bg-[#f4f6fa] divide-slate-300/75'
                        : 'border-slate-800 bg-[#0e0b10] divide-slate-800/80'
                    }`}
                  >
                    {watchlistItems.map((scene) => {
                      const cleanTitle = cleanTrailingHyphens(scene.sceneTitle);
                      const itemSelectId = scene.id || scene.uid;
                      const isSelected =
                        isPrivateTokenActive && selectedPlaylistIds.includes(itemSelectId);
                      return (
                        <div
                          key={scene.uid}
                          className={`px-4 py-3 flex items-center justify-between gap-4 transition ${
                            isSelected
                              ? 'bg-amber-500/10'
                              : isLightMode
                              ? 'hover:bg-slate-200/60'
                              : 'hover:bg-white/5'
                          }`}
                        >
                          <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-baseline sm:gap-3 gap-0.5">
                            {isPrivateTokenActive && (
                              <button
                                type="button"
                                onClick={() => toggleSelectPlaylistItem(itemSelectId)}
                                className="shrink-0 self-center sm:self-auto text-amber-300 hover:text-amber-200"
                                title={isSelected ? 'Deselect' : 'Select for playlist'}
                              >
                                {isSelected ? (
                                  <CheckSquare className="w-4 h-4 text-amber-400" />
                                ) : (
                                  <Square className="w-4 h-4 opacity-60" />
                                )}
                              </button>
                            )}
                            <a
                              href={scene.link || '#'}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={displayTitleStyle}
                              className={`text-sm font-extrabold truncate hover:underline ${
                                isPrivateTokenActive
                                  ? 'text-amber-50 hover:text-amber-300'
                                  : isLightMode
                                  ? 'text-slate-950 hover:text-rose-700'
                                  : 'text-white hover:text-rose-300'
                              }`}
                              title={cleanTitle}
                            >
                              {cleanTitle}
                            </a>
                            <span
                              className={`text-xs font-medium truncate sm:shrink-0 ${
                                isPrivateTokenActive
                                  ? 'text-amber-200/75'
                                  : isLightMode
                                  ? 'text-slate-600'
                                  : 'text-slate-400'
                              }`}
                            >
                              {scene.performers.length > 0
                                ? scene.performers.map((perf, idx) => (
                                    <React.Fragment key={perf + idx}>
                                      {idx > 0 && ', '}
                                      <button
                                        type="button"
                                        onClick={() => selectPerformer(perf)}
                                        className={`hover:underline cursor-pointer font-semibold ${brandAccentText}`}
                                      >
                                        {perf}
                                      </button>
                                    </React.Fragment>
                                  ))
                                : 'Solo / Unknown'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                    {watchlistItems.map((scene) =>
                      renderSceneCard(scene, false, true, {
                        enabled: isPrivateTokenActive,
                        selectedIds: selectedPlaylistIds,
                        onToggle: toggleSelectPlaylistItem
                      })
                    )}
                  </div>
                )}
              </div>
            )
          ) : currentTab === 'watchlater' ? (
            !canAccessBookmarkLists ? (
              <div className={`text-center py-20 border rounded-2xl px-4 ${panelSurface}`}>
                <Clock className="w-10 h-10 mx-auto mb-3 text-slate-500" />
                <p className="text-sm font-semibold">Watch Later is locked in public mode.</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className={`border rounded-2xl p-4 sm:p-5 flex flex-col gap-3 ${panelSurface}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <h3 style={displayTitleStyle} className={`text-lg sm:text-xl font-extrabold flex items-center gap-2 ${headingTextClass}`}>
                        <Clock className="w-5 h-5 text-sky-500" /> Watch Later Queue
                      </h3>
                      <span className={`text-xs font-bold ${isLightMode ? 'text-slate-600' : 'text-slate-400'}`}>
                        ({watchLaterItems.length})
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <select
                        value={watchLaterSort}
                        onChange={(e) => setWatchLaterSort(e.target.value)}
                        className={`px-3 py-1.5 border rounded-xl text-xs font-bold ${
                          isLightMode ? lightInputSurface : 'bg-slate-950 border-slate-700 text-slate-100'
                        }`}
                      >
                        <option value="recent_added">Recently Added</option>
                        <option value="oldest_added">Oldest Added</option>
                        <option value="date_desc">Release: Newest</option>
                        <option value="date_asc">Release: Oldest</option>
                      </select>
                      {watchLater.length > 0 && (
                        <button
                          type="button"
                          onClick={moveAllWatchLaterToWatchlist}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white"
                        >
                          Move All to Watched
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {watchLaterItems.length === 0 ? (
                  <div className={`text-center py-20 border rounded-2xl px-4 ${panelSurface}`}>
                    <Clock className="w-10 h-10 mx-auto mb-3 text-slate-500" />
                    <p className="text-sm font-semibold">Your Watch Later queue is empty.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                    {watchLaterItems.map((scene) => renderSceneCard(scene, false, true))}
                  </div>
                )}
              </div>
            )
          ) : STUDIO_IDS.includes(currentTab) ? (
            <div className="space-y-6">
              <div className={`border rounded-2xl p-4 sm:p-5 flex flex-col gap-4 ${panelSurface}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 style={displayTitleStyle} className={`text-lg sm:text-xl font-extrabold uppercase ${headingTextClass}`}>
                      {currentTab} Archive
                    </h3>
                    <span className={`text-xs font-bold ${isLightMode ? 'text-slate-600' : 'text-slate-400'}`}>
                      ({studioFilteredItems.length})
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => rollStudioDice(currentTab)}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-extrabold bg-amber-400 hover:bg-amber-500 text-slate-950 flex items-center gap-1.5 shadow-2xs"
                    >
                      <Dices className="w-3.5 h-3.5" /> Roll 4 Random
                    </button>
                    {activeStudioDiceScenes.length > 0 && (
                      <button
                        type="button"
                        onClick={() => clearStudioDice(currentTab)}
                        className={`px-3 py-1.5 border rounded-xl text-xs font-bold ${secondaryButtonClass}`}
                      >
                        Clear Picks
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <div className="relative sm:col-span-2">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
                    <input
                      type="text"
                      value={studioSearchQuery}
                      onChange={(e) => {
                        setStudioSearchQuery(e.target.value);
                        setStudioVisibleCount(PAGE_BATCH_SIZE);
                      }}
                      placeholder={`Search ${currentTab.toUpperCase()} scenes...`}
                      className={`w-full pl-8 pr-3 py-2 border rounded-xl text-xs font-semibold ${
                        isLightMode ? lightInputSurface : 'bg-slate-950 border-slate-700 text-slate-100'
                      }`}
                    />
                  </div>
                  <select
                    value={studioYearFilter}
                    onChange={(e) => {
                      setStudioYearFilter(e.target.value);
                      setStudioMonthFilter('all');
                      setStudioVisibleCount(PAGE_BATCH_SIZE);
                    }}
                    className={`px-3 py-2 border rounded-xl text-xs font-bold ${
                      isLightMode ? lightInputSurface : 'bg-slate-950 border-slate-700 text-slate-100'
                    }`}
                  >
                    <option value="all">All Years</option>
                    {studioTimelineStats.years.map(({ year, count }) => (
                      <option key={year} value={year}>
                        {year} ({count})
                      </option>
                    ))}
                  </select>
                  <select
                    value={studioSort}
                    onChange={(e) => setStudioSort(e.target.value)}
                    className={`px-3 py-2 border rounded-xl text-xs font-bold ${
                      isLightMode ? lightInputSurface : 'bg-slate-950 border-slate-700 text-slate-100'
                    }`}
                  >
                    <option value="date_desc">Date: Newest First</option>
                    <option value="date_asc">Date: Oldest First</option>
                    <option value="title_asc">Title A–Z</option>
                  </select>
                </div>
              </div>

              {activeStudioDiceScenes.length > 0 && (
                <div className="space-y-3">
                  <h4 style={displayTitleStyle} className="text-sm font-extrabold text-amber-500 flex items-center gap-1.5">
                    <Dices className="w-4 h-4" /> Random Spotlight Picks
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                    {activeStudioDiceScenes.map((scene) => renderSceneCard(scene, true, false))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {studioFilteredItems
                  .slice(0, studioVisibleCount)
                  .map((scene) => renderSceneCard(scene, false, true))}
              </div>

              {studioVisibleCount < studioFilteredItems.length && (
                <div className="flex justify-center pt-4">
                  <button
                    type="button"
                    onClick={() => setStudioVisibleCount((c) => c + PAGE_BATCH_SIZE)}
                    className={`px-6 py-2.5 border rounded-xl text-xs font-extrabold flex items-center gap-2 transition ${secondaryButtonClass}`}
                  >
                    <ChevronDown className={`w-4 h-4 ${brandPrimaryText}`} />
                    <span>
                      Show More ({studioFilteredItems.length - studioVisibleCount} remaining)
                    </span>
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </main>

      {/* Apple-style Floating Bottom Bar Navigation (when switched ON) */}
      {bottomNavMode && (
        <nav
          aria-label="Bottom navigation"
          className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-lg rounded-[2rem] border backdrop-blur-2xl shadow-2xl px-2 py-2 flex items-center justify-around gap-1 ${
            isPrivateTokenActive
              ? 'bg-[#0e0c09]/85 border-amber-400/35 shadow-black/75'
              : isLightMode
              ? 'bg-white/80 border-slate-300/90 shadow-slate-900/15'
              : 'bg-[#101016]/85 border-white/15 shadow-black/80'
          }`}
        >
          {bottomBarTabs.map((tab) => {
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                className={`flex-1 min-w-0 py-2.5 px-2 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all active:scale-95 ${
                  isActive
                    ? `${brandPrimaryBg} shadow-md`
                    : isPrivateTokenActive
                    ? 'text-amber-100/70 hover:text-amber-200 hover:bg-amber-500/10'
                    : isLightMode
                    ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-200/70'
                    : 'text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {tab.icon}
                <span className="text-[11px] font-extrabold leading-none truncate">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Minimal Footer: VXNWatch, faded dot, and VXN Gallery icon */}
      <footer
        className={`relative border-t py-6 px-4 text-center transition ${
          isPrivateTokenActive
            ? 'bg-[#050507] border-amber-500/20 text-amber-200/70'
            : isLightMode
            ? 'bg-[#e2e6ee] border-slate-300/90 text-slate-700'
            : 'bg-[#050507] border-slate-800/80 text-slate-400'
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-3">
          <span
            style={displayTitleStyle}
            className="text-xs sm:text-sm font-extrabold tracking-wide"
          >
            {isPrivateTokenActive ? 'VXN Vault' : 'VXNWatch'}
          </span>

          <div className="relative inline-flex items-center">
            <button
              type="button"
              onClick={() => setFooterDotOpen((prev) => !prev)}
              aria-label="Toggle vault access"
              className={`w-2.5 h-2.5 rounded-full transition ${
                isPrivateTokenActive
                  ? 'bg-amber-400 opacity-50 hover:opacity-100'
                  : isLightMode
                  ? 'bg-slate-400 opacity-40 hover:opacity-80'
                  : 'bg-slate-600 opacity-40 hover:opacity-80'
              }`}
            />
            {footerDotOpen && (
              <div
                className={`absolute bottom-7 left-1/2 -translate-x-1/2 p-2.5 rounded-xl border shadow-xl z-50 flex items-center gap-2 ${
                  isPrivateTokenActive
                    ? 'bg-zinc-950 border-amber-500/40'
                    : isLightMode
                    ? 'bg-[#f4f6fa] border-slate-300'
                    : 'bg-slate-900 border-slate-700'
                }`}
              >
                {isPrivateTokenActive ? (
                  <button
                    type="button"
                    onClick={toggleSyncProfile}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-400 text-zinc-950 whitespace-nowrap"
                  >
                    Exit Vault
                  </button>
                ) : (
                  <input
                    type="password"
                    value={footerPasscodeInput}
                    onChange={(e) => handleFooterPasscodeChange(e.target.value)}
                    placeholder="Passcode"
                    autoFocus
                    className={`w-24 px-2 py-1 rounded-lg border text-xs focus:outline-none ${
                      isLightMode
                        ? lightInputSurface
                        : 'bg-slate-950 border-slate-700 text-white'
                    }`}
                  />
                )}
              </div>
            )}
          </div>

          <a
            href="https://vxngallery.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            title="Open VXN Gallery"
            aria-label="Open VXN Gallery"
            className={`p-1.5 rounded-lg transition hover:opacity-100 opacity-80 ${
              isPrivateTokenActive
                ? 'text-amber-300 hover:bg-amber-500/15'
                : isLightMode
                ? 'text-slate-700 hover:bg-slate-300/70 hover:text-slate-950'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Images className="w-4 h-4" />
          </a>
        </div>
      </footer>

      {/* Theater Mode Overlay */}
      {isTheaterMode && activeLiveChannel && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
            <span style={displayTitleStyle} className="text-sm font-extrabold text-white">
              {getChannelDisplayName(activeLiveChannel)}
            </span>
            <button
              type="button"
              onClick={() => setIsTheaterMode(false)}
              className="p-1.5 rounded-lg bg-slate-800 text-white hover:bg-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 w-full">
            <iframe
              src={activeLiveChannel.url}
              title={getChannelDisplayName(activeLiveChannel)}
              className="w-full h-full border-0"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Modal */}
      {shortcutsModalOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShortcutsModalOpen(false)}
        >
          <div
            className={`w-full max-w-sm border rounded-2xl p-5 space-y-4 shadow-2xl ${panelSurface}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h4 style={displayTitleStyle} className={`text-base font-extrabold flex items-center gap-2 ${headingTextClass}`}>
                <Keyboard className="w-4 h-4" /> Keyboard Shortcuts
              </h4>
              <button type="button" onClick={() => setShortcutsModalOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs font-medium">
              {[
                ['/', 'Focus search bar'],
                ['1 – 5', 'Switch main tabs'],
                ['R', 'Shuffle Lucky mix'],
                ['M', 'Toggle Live TV multi-grid'],
                ['Esc', 'Close modals & search']
              ].map(([keyLabel, desc]) => (
                <div key={keyLabel} className="flex items-center justify-between">
                  <span className={isLightMode ? 'text-slate-700' : 'text-slate-400'}>{desc}</span>
                  <kbd
                    className={`px-2 py-0.5 rounded border font-bold ${
                      isLightMode
                        ? 'bg-[#e6eaf0] border-slate-300 text-slate-900'
                        : 'bg-slate-800 border-slate-700 text-slate-200'
                    }`}
                  >
                    {keyLabel}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Scroll to Top Button */}
      {showScrollTopBtn && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className={`fixed right-5 z-40 p-3 rounded-full shadow-lg border transition ${
            bottomNavMode ? 'bottom-24' : 'bottom-5'
          } ${brandPrimaryBg} border-transparent`}
          aria-label="Scroll to top"
        >
          <ChevronDown className="w-4 h-4 rotate-180" />
        </button>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed left-1/2 -translate-x-1/2 z-[110] px-4 py-2.5 rounded-xl text-xs font-extrabold shadow-xl flex items-center gap-2 ${
            bottomNavMode ? 'bottom-24' : 'bottom-6'
          } ${
            isPrivateTokenActive
              ? 'bg-amber-400 text-zinc-950'
              : 'bg-slate-900 text-white border border-slate-700'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default CinemaApp;

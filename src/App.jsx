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
  Bookmark,
  ChevronDown,
  Award,
  Keyboard,
  Sun,
  Moon,
  Star,
  Trophy,
  Clock,
  RefreshCw,
  Link2,
  Copy,
  CheckCheck,
  Images,
  Sparkles,
  Feather,
  Crown,
  MessageSquareText
} from 'lucide-react';

// --- Global Configuration ---
// Source catalog URL, fallback embed streams, and Supabase sync configuration.
const GITHUB_RAW_URL = 'https://raw.githubusercontent.com/sujxxx/vv/refs/heads/main/thumbs';
const EMBED_TXT_URL = 'embed.txt';
const DEFAULT_SEED_WATCH_LATER = [];
const STUDIO_IDS = ['vixen', 'tushy', 'tushyraw', 'blacked', 'blackedraw'];

// Performer tier ranks available on performer profiles and exportable as a formatted message.
const PERFORMER_TIER_RANKS = [
  { id: 'GOAT', label: 'GOAT', badge: 'bg-amber-500/20 text-amber-400 border-amber-500/40' },
  { id: 'Generational', label: 'Generational', badge: 'bg-purple-500/20 text-purple-300 border-purple-500/40' },
  { id: 'Personal Favourite', label: 'Personal Favourite', badge: 'bg-rose-500/20 text-rose-400 border-rose-500/40' },
  { id: 'Underrated', label: 'Underrated', badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' }
];

// Replace these with your Supabase project URL and anon/publishable key.
const SUPABASE_URL = 'https://ajowrdejoazvureoqcfb.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_R3RxeNIEJ2GnFz3DdaAUpQ_LznLkbWI';
const SUPABASE_TABLE = 'bookmarks_sync';

// Two distinct profile IDs in `bookmarks_sync`:
const PUBLIC_PROFILE_ID = 'public';
const PRIVATE_PROFILE_ID = 'vxn_vault_839204_k9m2';

const PUBLIC_UNLOCK_PASSCODE = '300486';
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CLOUD_FETCH_TIMEOUT_MS = 6500;

// IndexedDB constants for durable local mirror across browser storage hiccups.
const IDB_DB_NAME = 'vxn_cinema_vault_db';
const IDB_STORE_NAME = 'profiles';

// In-memory storage fallback used when localStorage is blocked or throws in incognito.
const memoryStorageFallback = new Map();

/**
 * Safely reads a value from localStorage, falling back to an in-memory map if restricted or unavailable.
 */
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

/**
 * Safely writes a value to localStorage, falling back to an in-memory map if restricted or unavailable.
 */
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

/**
 * Safely reads and parses JSON from storage with a guaranteed fallback value.
 */
function safeGetJsonStorage(key, fallbackObj) {
  const raw = safeGetStorage(key, null);
  if (raw === null || raw === undefined || raw === '') return fallbackObj;
  try {
    return JSON.parse(raw);
  } catch {
    return fallbackObj;
  }
}

/**
 * Opens the IndexedDB database used to mirror profile snapshots locally.
 */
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

/**
 * Persists a profile snapshot into IndexedDB as a durable local mirror.
 */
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

/**
 * Reads a profile snapshot from IndexedDB if available.
 */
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

/**
 * Safely reads URL search parameters without throwing in restricted environments.
 */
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

/**
 * Safely reads a #vxn= compact sync code from the URL hash if present.
 */
function safeGetUrlHashSyncCode() {
  try {
    if (typeof window === 'undefined' || !window.location || !window.location.hash) {
      return '';
    }
    const hash = window.location.hash.replace(/^#/, '');
    if (!hash) return '';
    const hashParams = new URLSearchParams(hash);
    const code = hashParams.get('vxn');
    if (code) return decodeURIComponent(code).trim();
    if (hash.startsWith('vxn=')) {
      return decodeURIComponent(hash.slice(4)).trim();
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * Safely builds a shareable origin + pathname base string.
 */
function safeGetAppBaseUrl() {
  try {
    if (typeof window !== 'undefined' && window.location) {
      return `${window.location.origin}${window.location.pathname}`;
    }
  } catch {
    // Fallback if location is restricted.
  }
  return '';
}

/**
 * Sanitizes sync keys / profile IDs so only URL-safe identifier characters remain.
 */
function sanitizeSyncKey(raw) {
  return String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '');
}

/**
 * Strips any trailing hyphen/dash markers (e.g. " -", "-", " —") from scene titles.
 */
function cleanTrailingHyphens(rawTitle) {
  return String(rawTitle || '')
    .replace(/[\s\u00A0]*[-–—]+[\s\u00A0]*$/g, '')
    .trim();
}

/**
 * Checks whether Supabase URL and anon key have been configured.
 */
function isSupabaseConfigured() {
  const cleanUrl = String(SUPABASE_URL || '').trim();
  const cleanKey = String(SUPABASE_ANON_KEY || '').trim();
  return (
    cleanUrl.startsWith('https://') &&
    !cleanUrl.includes('REPLACE_WITH_') &&
    cleanKey.length > 0 &&
    !cleanKey.includes('REPLACE_WITH_')
  );
}

/**
 * Builds Supabase PostgREST headers.
 */
function buildSupabaseHeaders(preferHeader = '') {
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
    Accept: 'application/json'
  };
  if (preferHeader) {
    headers.Prefer = preferHeader;
  }
  return headers;
}

/**
 * Parses power-user search tokens alongside free-text keywords.
 */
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

/**
 * Evaluates a parsed power-search query against a scene item and its numeric rating.
 */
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
    const fullText = `${item.filename} ${item.link} ${item.galleryLink || ''}`.toLowerCase();
    if (!parsedQuery.freeTerms.every((t) => fullText.includes(t))) {
      return false;
    }
  }

  return true;
}

/**
 * Encodes state payload into a compact URL-safe string, using deflate-raw when available.
 */
async function encodeCompactSyncCode(payloadObj) {
  const jsonStr = JSON.stringify(payloadObj);
  if (typeof CompressionStream !== 'undefined') {
    try {
      const cs = new CompressionStream('deflate-raw');
      const writer = cs.writable.getWriter();
      writer.write(new TextEncoder().encode(jsonStr));
      writer.close();
      const buf = await new Response(cs.readable).arrayBuffer();
      const bytes = new Uint8Array(buf);
      let bin = '';
      for (let i = 0; i < bytes.length; i += 1) {
        bin += String.fromCharCode(bytes[i]);
      }
      return `VXN1:${btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
    } catch {
      // Fall back to plain VXN0 encoding if stream compression throws.
    }
  }
  const bytes = new TextEncoder().encode(jsonStr);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return `VXN0:${btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}

/**
 * Decodes a VXN1: or VXN0: compact sync code back into a state object.
 */
async function decodeCompactSyncCode(codeStr) {
  const trimmed = String(codeStr || '').trim();
  const isCompressed = trimmed.startsWith('VXN1:');
  const isPlain = trimmed.startsWith('VXN0:');
  if (!isCompressed && !isPlain) {
    throw new Error('Invalid sync code format (expected VXN1: or VXN0:)');
  }
  const b64url = trimmed.slice(5).replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64url + '='.repeat((4 - (b64url.length % 4)) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  if (isCompressed && typeof DecompressionStream !== 'undefined') {
    const ds = new DecompressionStream('deflate-raw');
    const writer = ds.writable.getWriter();
    writer.write(bytes);
    writer.close();
    const buf = await new Response(ds.readable).arrayBuffer();
    return JSON.parse(new TextDecoder().decode(buf));
  }
  return JSON.parse(new TextDecoder().decode(bytes));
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

// Accent metadata per view and studio tab.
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
  leaderboard: {
    heroText: 'Top Rated Scenes & Performer Leaderboard',
    badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    accentText: 'text-amber-500',
    selection: 'selection:bg-amber-600'
  },
  watchlist: {
    heroText: 'My Saved Watchlist',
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

/**
 * Parses raw embed markup or URLs into structured live channel objects.
 */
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

/**
 * Derives a gallery URL from a scene link when available, or constructs a studio gallery fallback.
 */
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

/**
 * Parses the raw catalog text into scene records and a performer-to-scenes lookup map.
 */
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
      const pixhostUrl = urlMatches.find((u) => /pixhost\./i.test(u));
      const filesterUrl = urlMatches.find((u) => /filester|filecrypt/i.test(u));
      const nonPixhostUrl = urlMatches.find((u) => !/pixhost\./i.test(u));

      if (pixhostUrl && (filesterUrl || nonPixhostUrl)) {
        link = filesterUrl || nonPixhostUrl;
        galleryLink = pixhostUrl;
      } else {
        link = urlMatches[0];
        const explicitGallery =
          pixhostUrl || urlMatches.find((u) => /gallery|photos|pics|thumbs/i.test(u));
        if (explicitGallery && explicitGallery !== link) {
          galleryLink = explicitGallery;
        }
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

/**
 * Sorts a list of scene items according to the requested sort mode.
 */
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

/**
 * Returns up to `size` randomly selected items without mutating the source array.
 */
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

/**
 * Main interactive catalog, live broadcast hub, ratings leaderboard, and studio explorer.
 */
function CinemaApp() {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = safeGetStorage('vxn_dark_mode', null);
    return saved === null ? false : saved === 'true';
  });

  // Active Supabase profile ID defaults to PUBLIC_PROFILE_ID (or PRIVATE_PROFILE_ID when toggled).
  const [activeProfileId, setActiveProfileId] = useState(() => {
    const urlKey = safeGetUrlSyncParam();
    if (urlKey === PRIVATE_PROFILE_ID) return PRIVATE_PROFILE_ID;
    if (urlKey === PUBLIC_PROFILE_ID) return PUBLIC_PROFILE_ID;
    const storedMode = safeGetStorage('vxn_supabase_mode', 'public');
    return storedMode === 'private' ? PRIVATE_PROFILE_ID : PUBLIC_PROFILE_ID;
  });

  // Public profile removal lock state (unlocked only when password 300486 is entered).
  const [isPublicListsUnlocked, setIsPublicListsUnlocked] = useState(false);
  const [footerDotOpen, setFooterDotOpen] = useState(false);
  const [footerPasscodeInput, setFooterPasscodeInput] = useState('');

  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [compactCodeOutput, setCompactCodeOutput] = useState('');
  const [compactCodeInput, setCompactCodeInput] = useState('');
  const [copiedFlag, setCopiedFlag] = useState('');

  const [sceneRatings, setSceneRatings] = useState(() => safeGetJsonStorage('vxn_scene_ratings', {}));
  const [sceneReviews, setSceneReviews] = useState(() => safeGetJsonStorage('vxn_scene_reviews', {}));
  const [reviewDrafts, setReviewDrafts] = useState({});
  const [sceneRequests, setSceneRequests] = useState(() => safeGetJsonStorage('vxn_scene_requests', []));
  const [sceneRequestDraft, setSceneRequestDraft] = useState('');
  const [sceneRequestStudioDraft, setSceneRequestStudioDraft] = useState('vixen');
  const [followedPerformers, setFollowedPerformers] = useState(() =>
    safeGetJsonStorage('vxn_followed_performers', [])
  );
  const [performerMeta, setPerformerMeta] = useState(() =>
    safeGetJsonStorage('vxn_performer_meta', {})
  );
  const [submittedPerformerDescriptions, setSubmittedPerformerDescriptions] = useState(() =>
    safeGetJsonStorage('vxn_submitted_performer_descriptions', [])
  );
  // Tombstones prevent intentional removals from resurrecting during cloud/local merges.
  const [deletedTombstones, setDeletedTombstones] = useState(() =>
    safeGetJsonStorage('vxn_deleted_tombstones', {
      favorites: {},
      watchLater: {},
      followedPerformers: {},
      ratings: {}
    })
  );

  const [recapViewOpen, setRecapViewOpen] = useState(false);
  const [recapSelectedAttributes, setRecapSelectedAttributes] = useState([
    'favourites',
    'GOAT',
    'Generational',
    'Personal Favourite',
    'Underrated'
  ]);
  const [smartFilterChip, setSmartFilterChip] = useState('all');
  const [listStudioFilter, setListStudioFilter] = useState('all');
  const [leaderboardTab, setLeaderboardTab] = useState('scenes');
  const [leaderboardSort, setLeaderboardSort] = useState('score_desc');

  const [itemsData, setItemsData] = useState([]);
  const [performersMap, setPerformersMap] = useState({});
  const [liveChannels, setLiveChannels] = useState([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  const [currentTab, setCurrentTab] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedPerformerFilter, setSelectedPerformerFilter] = useState(null);
  const [selectedPerformerStudioFilter, setSelectedPerformerStudioFilter] = useState('all');
  const [selectedCoStarFilter, setSelectedCoStarFilter] = useState(null);

  const [favorites, setFavorites] = useState(() => safeGetJsonStorage('vxn_favorites', []));
  const [watchlistSort, setWatchlistSort] = useState('recent_added');

  const [watchLater, setWatchLater] = useState(() => {
    const saved = safeGetStorage('vxn_watch_later', null);
    if (saved === null) return DEFAULT_SEED_WATCH_LATER;
    return safeGetJsonStorage('vxn_watch_later', DEFAULT_SEED_WATCH_LATER);
  });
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
  const [perfTierFilter, setPerfTierFilter] = useState('all');
  const [liveSearchQuery, setLiveSearchQuery] = useState('');

  const [currentLiveChannelIndex, setCurrentLiveChannelIndex] = useState(0);
  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [isMultiStreamMode, setIsMultiStreamMode] = useState(false);
  const [activeMultiLayout, setActiveMultiLayout] = useState('2');
  const [multiStreamSlots, setMultiStreamSlots] = useState({});
  const [slotReloadTokens, setSlotReloadTokens] = useState({});
  const [soloSlotIndex, setSoloSlotIndex] = useState(null);

  const [customChannelNames, setCustomChannelNames] = useState(() =>
    safeGetJsonStorage('vxn_channel_names', {})
  );
  const [pinnedChannelIds, setPinnedChannelIds] = useState(() =>
    safeGetJsonStorage('vxn_pinned_channels', [])
  );
  const [savedMultiPresets, setSavedMultiPresets] = useState(() =>
    safeGetJsonStorage('vxn_multistream_presets', [])
  );
  const [editingChannelId, setEditingChannelId] = useState(null);
  const [editingChannelDraft, setEditingChannelDraft] = useState('');

  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [luckySeed, setLuckySeed] = useState(0);

  const [toastMessage, setToastMessage] = useState(null);
  const [cloudSyncStatus, setCloudSyncStatus] = useState('local');
  const [lastSyncError, setLastSyncError] = useState('');
  const [showScrollTopBtn, setShowScrollTopBtn] = useState(false);

  const searchInputRef = useRef(null);
  const topBarSearchContainerRef = useRef(null);
  const topBarSearchInputRef = useRef(null);
  const importFileInputRef = useRef(null);
  const fullBackupInputRef = useRef(null);
  const hydratedProfileRef = useRef('');
  const lastPushedSnapshotRef = useRef('');
  const initialMountHandledRef = useRef(false);

  const isPrivateMode = activeProfileId === PRIVATE_PROFILE_ID;
  const isPublicTokenMode = !isPrivateMode;
  const isPublicRemovalLocked = isPublicTokenMode && !isPublicListsUnlocked;
  const isPrivateTokenActive = activeProfileId === PRIVATE_PROFILE_ID;

  // Inject editorial fonts once for display headings.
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

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTopBtn(window.scrollY > 520);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (
        topBarSearchContainerRef.current &&
        !topBarSearchContainerRef.current.contains(e.target)
      ) {
        setQuickSearchOpen(false);
        if (!quickSearchQuery.trim()) {
          setQuickSearchExpanded(false);
        }
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [quickSearchQuery]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const buildCurrentSyncPayload = useCallback(
    () => ({
      v: 2,
      backend: 'supabase',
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

  // Complete localStorage + IndexedDB mirror for every single state slice.
  useEffect(() => {
    safeSetStorage('vxn_dark_mode', String(darkMode));
    safeSetStorage('vxn_supabase_mode', isPrivateMode ? 'private' : 'public');
    safeSetStorage('vxn_scene_ratings', JSON.stringify(sceneRatings));
    safeSetStorage('vxn_scene_reviews', JSON.stringify(sceneReviews));
    safeSetStorage('vxn_scene_requests', JSON.stringify(sceneRequests));
    safeSetStorage('vxn_followed_performers', JSON.stringify(followedPerformers));
    safeSetStorage('vxn_performer_meta', JSON.stringify(performerMeta));
    safeSetStorage(
      'vxn_submitted_performer_descriptions',
      JSON.stringify(submittedPerformerDescriptions)
    );
    safeSetStorage('vxn_deleted_tombstones', JSON.stringify(deletedTombstones));
    safeSetStorage('vxn_favorites', JSON.stringify(favorites));
    safeSetStorage('vxn_watch_later', JSON.stringify(watchLater));
    safeSetStorage('vxn_channel_names', JSON.stringify(customChannelNames));
    safeSetStorage('vxn_pinned_channels', JSON.stringify(pinnedChannelIds));
    safeSetStorage('vxn_multistream_presets', JSON.stringify(savedMultiPresets));

    if (activeProfileId) {
      saveSnapshotToIdb(activeProfileId, buildCurrentSyncPayload());
    }
  }, [
    activeProfileId,
    isPrivateMode,
    darkMode,
    sceneRatings,
    sceneReviews,
    sceneRequests,
    followedPerformers,
    performerMeta,
    submittedPerformerDescriptions,
    deletedTombstones,
    favorites,
    watchLater,
    customChannelNames,
    pinnedChannelIds,
    savedMultiPresets,
    buildCurrentSyncPayload
  ]);

  const mergeSnapshotsNonDestructively = useCallback((remote, local) => {
    const r = remote && typeof remote === 'object' ? remote : {};
    const l = local && typeof local === 'object' ? local : {};

    const rTomb = r.deletedTombstones && typeof r.deletedTombstones === 'object' ? r.deletedTombstones : {};
    const lTomb = l.deletedTombstones && typeof l.deletedTombstones === 'object' ? l.deletedTombstones : {};

    const mergeTombMap = (key) => ({
      ...(rTomb[key] || {}),
      ...(lTomb[key] || {})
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

    const mergedRatings = { ...(r.sceneRatings || {}), ...(l.sceneRatings || {}) };
    Object.keys(tombstones.ratings).forEach((k) => {
      if (!l.sceneRatings?.[k] && !r.sceneRatings?.[k]) {
        delete mergedRatings[k];
      }
    });

    const mergedReviews = { ...(r.sceneReviews || {}) };
    Object.entries(l.sceneReviews || {}).forEach(([k, val]) => {
      const remoteList = Array.isArray(mergedReviews[k]) ? mergedReviews[k] : [];
      const localList = Array.isArray(val) ? val : val ? [String(val)] : [];
      const combined = Array.from(new Set([...remoteList, ...localList].map((s) => String(s).trim()).filter(Boolean)));
      if (combined.length > 0) mergedReviews[k] = combined;
    });

    const mergedPerformerMeta = { ...(r.performerMeta || {}) };
    Object.entries(l.performerMeta || {}).forEach(([perf, meta]) => {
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
    [...(r.sceneRequests || []), ...(l.sceneRequests || [])].forEach((req) => {
      if (req?.id) reqMap.set(req.id, { ...reqMap.get(req.id), ...req });
    });

    const subMap = new Map();
    [...(r.submittedPerformerDescriptions || []), ...(l.submittedPerformerDescriptions || [])].forEach(
      (s) => {
        if (s?.id) subMap.set(s.id, s);
      }
    );

    return {
      v: 2,
      backend: 'supabase',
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
      customChannelNames: { ...(r.customChannelNames || {}), ...(l.customChannelNames || {}) },
      pinnedChannelIds: Array.from(
        new Set([...(r.pinnedChannelIds || []), ...(l.pinnedChannelIds || [])])
      ),
      savedMultiPresets: Array.isArray(l.savedMultiPresets) && l.savedMultiPresets.length > 0
        ? l.savedMultiPresets
        : Array.isArray(r.savedMultiPresets)
          ? r.savedMultiPresets
          : []
    };
  }, []);

  const applyParsedSyncState = useCallback((parsed) => {
    if (!parsed || typeof parsed !== 'object') return false;
    if (Array.isArray(parsed.favorites)) setFavorites(parsed.favorites);
    if (Array.isArray(parsed.watchLater)) setWatchLater(parsed.watchLater);
    if (parsed.sceneRatings && typeof parsed.sceneRatings === 'object') setSceneRatings(parsed.sceneRatings);
    if (parsed.sceneReviews && typeof parsed.sceneReviews === 'object') {
      const normalizedReviews = {};
      Object.entries(parsed.sceneReviews).forEach(([k, v]) => {
        if (Array.isArray(v)) {
          normalizedReviews[k] = v.map((s) => String(s).trim()).filter(Boolean);
        } else if (typeof v === 'string' && v.trim()) {
          normalizedReviews[k] = [v.trim()];
        }
      });
      setSceneReviews(normalizedReviews);
    }
    if (Array.isArray(parsed.sceneRequests)) {
      setSceneRequests(
        parsed.sceneRequests.map((r) => ({
          ...r,
          status: r.status || 'new'
        }))
      );
    }
    if (Array.isArray(parsed.followedPerformers)) {
      setFollowedPerformers(parsed.followedPerformers);
    }
    if (parsed.performerMeta && typeof parsed.performerMeta === 'object') {
      setPerformerMeta(parsed.performerMeta);
    }
    if (Array.isArray(parsed.submittedPerformerDescriptions)) {
      setSubmittedPerformerDescriptions(parsed.submittedPerformerDescriptions);
    }
    if (parsed.deletedTombstones && typeof parsed.deletedTombstones === 'object') {
      setDeletedTombstones({
        favorites: parsed.deletedTombstones.favorites || {},
        watchLater: parsed.deletedTombstones.watchLater || {},
        followedPerformers: parsed.deletedTombstones.followedPerformers || {},
        ratings: parsed.deletedTombstones.ratings || {}
      });
    }
    if (typeof parsed.darkMode === 'boolean') setDarkMode(parsed.darkMode);
    if (parsed.customChannelNames && typeof parsed.customChannelNames === 'object') {
      setCustomChannelNames(parsed.customChannelNames);
    }
    if (Array.isArray(parsed.pinnedChannelIds)) setPinnedChannelIds(parsed.pinnedChannelIds);
    if (Array.isArray(parsed.savedMultiPresets)) setSavedMultiPresets(parsed.savedMultiPresets);

    lastPushedSnapshotRef.current = JSON.stringify({
      darkMode: Boolean(parsed.darkMode),
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      watchLater: Array.isArray(parsed.watchLater) ? parsed.watchLater : [],
      sceneRatings: parsed.sceneRatings && typeof parsed.sceneRatings === 'object' ? parsed.sceneRatings : {},
      sceneReviews: parsed.sceneReviews && typeof parsed.sceneReviews === 'object' ? parsed.sceneReviews : {},
      sceneRequests: Array.isArray(parsed.sceneRequests) ? parsed.sceneRequests : [],
      followedPerformers: Array.isArray(parsed.followedPerformers) ? parsed.followedPerformers : [],
      performerMeta: parsed.performerMeta && typeof parsed.performerMeta === 'object' ? parsed.performerMeta : {},
      submittedPerformerDescriptions: Array.isArray(parsed.submittedPerformerDescriptions)
        ? parsed.submittedPerformerDescriptions
        : [],
      customChannelNames:
        parsed.customChannelNames && typeof parsed.customChannelNames === 'object'
          ? parsed.customChannelNames
          : {},
      pinnedChannelIds: Array.isArray(parsed.pinnedChannelIds) ? parsed.pinnedChannelIds : [],
      savedMultiPresets: Array.isArray(parsed.savedMultiPresets) ? parsed.savedMultiPresets : []
    });
    return true;
  }, []);

  /**
   * Writes bookmarks and app state to Supabase for the active profile.
   */
  const pushStateToCloud = useCallback(
    async (overridePayload, isManual = false, explicitProfileId) => {
      const targetProfileId = sanitizeSyncKey(explicitProfileId || activeProfileId) || PUBLIC_PROFILE_ID;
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

      if (!isSupabaseConfigured()) {
        const msg = 'Configure SUPABASE_URL and SUPABASE_ANON_KEY in App.jsx to sync';
        setLastSyncError(msg);
        setCloudSyncStatus('local');
        if (isManual) showToast(msg);
        return false;
      }

      setCloudSyncStatus('syncing');
      setLastSyncError('');

      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutId = controller
        ? setTimeout(() => controller.abort(), CLOUD_FETCH_TIMEOUT_MS)
        : null;

      try {
        const cleanUrl = SUPABASE_URL.replace(/\/+$/, '');
        const endpoint = `${cleanUrl}/rest/v1/${encodeURIComponent(SUPABASE_TABLE)}?on_conflict=profile_id`;

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: buildSupabaseHeaders('resolution=merge-duplicates,return=minimal'),
          body: JSON.stringify([
            {
              profile_id: targetProfileId,
              state: payload,
              updated_at: new Date().toISOString()
            }
          ]),
          signal: controller ? controller.signal : undefined
        });

        if (!res.ok) {
          const errText = await res.text().catch(() => '');
          throw new Error(
            `Supabase write failed (${res.status})${errText ? `: ${errText.slice(0, 100)}` : ''}`
          );
        }

        lastPushedSnapshotRef.current = comparable;
        setCloudSyncStatus('synced');
        if (isManual) showToast('Saved bookmarks to Supabase!');
        return true;
      } catch (err) {
        const isAbort = err && err.name === 'AbortError';
        const msg = isAbort
          ? 'Supabase write timed out — keeping local bookmarks'
          : err instanceof Error
            ? err.message
            : 'Supabase write failed';
        setLastSyncError(msg);
        setCloudSyncStatus('local');
        if (isManual) showToast(msg);
        return false;
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
      }
    },
    [activeProfileId, buildCurrentSyncPayload, showToast]
  );

  /**
   * Reads bookmarks and app state from Supabase + IndexedDB and merges non-destructively.
   */
  const pullStateFromCloud = useCallback(
    async (isManual = false, explicitProfileId) => {
      const targetProfileId = sanitizeSyncKey(explicitProfileId || activeProfileId) || PUBLIC_PROFILE_ID;
      const idbSnapshot = await loadSnapshotFromIdb(targetProfileId);

      if (!isSupabaseConfigured()) {
        if (idbSnapshot) {
          applyParsedSyncState(idbSnapshot);
        }
        setCloudSyncStatus('local');
        hydratedProfileRef.current = targetProfileId;
        if (isManual) {
          showToast('Configure SUPABASE_URL and SUPABASE_ANON_KEY in App.jsx first');
        }
        return false;
      }

      setCloudSyncStatus('syncing');
      setLastSyncError('');

      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutId = controller
        ? setTimeout(() => controller.abort(), CLOUD_FETCH_TIMEOUT_MS)
        : null;

      try {
        const cleanUrl = SUPABASE_URL.replace(/\/+$/, '');
        const endpoint = `${cleanUrl}/rest/v1/${encodeURIComponent(
          SUPABASE_TABLE
        )}?profile_id=eq.${encodeURIComponent(targetProfileId)}&select=state`;

        const res = await fetch(endpoint, {
          method: 'GET',
          headers: buildSupabaseHeaders(),
          cache: 'no-store',
          signal: controller ? controller.signal : undefined
        });

        if (!res.ok) {
          throw new Error(`Supabase read failed (${res.status})`);
        }

        const rows = await res.json();
        const savedState = Array.isArray(rows) && rows[0]?.state ? rows[0].state : null;
        const localBaseline = idbSnapshot || buildCurrentSyncPayload();

        if (savedState && typeof savedState === 'object') {
          const merged = mergeSnapshotsNonDestructively(savedState, localBaseline);
          applyParsedSyncState(merged);
          await saveSnapshotToIdb(targetProfileId, merged);
          setCloudSyncStatus('synced');
          if (isManual) showToast('Synced & merged with Supabase!');
        } else if (idbSnapshot) {
          applyParsedSyncState(idbSnapshot);
          setCloudSyncStatus('synced');
          if (isManual) showToast('Restored from local vault');
        } else {
          setCloudSyncStatus('synced');
          if (isManual) showToast('Connected to Supabase profile');
        }
        return true;
      } catch (err) {
        if (idbSnapshot) {
          applyParsedSyncState(idbSnapshot);
        }
        const isAbort = err && err.name === 'AbortError';
        const msg = isAbort
          ? 'Supabase read timed out — using local vault'
          : err instanceof Error
            ? err.message
            : 'Supabase read failed';
        setLastSyncError(msg);
        setCloudSyncStatus('local');
        if (isManual) showToast(msg);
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
      mergeSnapshotsNonDestructively,
      showToast
    ]
  );

  // Switches between PUBLIC_PROFILE_ID and PRIVATE_PROFILE_ID without cross-profile push races.
  const toggleSyncToken = useCallback(() => {
    const nextProfileId =
      activeProfileId === PRIVATE_PROFILE_ID ? PUBLIC_PROFILE_ID : PRIVATE_PROFILE_ID;
    hydratedProfileRef.current = '';
    setActiveProfileId(nextProfileId);
    safeSetStorage('vxn_supabase_mode', nextProfileId === PRIVATE_PROFILE_ID ? 'private' : 'public');
    setIsPublicListsUnlocked(false);
    setFooterDotOpen(false);
    setFooterPasscodeInput('');
    pullStateFromCloud(false, nextProfileId);
    showToast(
      nextProfileId === PRIVATE_PROFILE_ID
        ? 'Entered Private Vault Aesthetic'
        : 'Returned to Public Catalog'
    );
  }, [activeProfileId, pullStateFromCloud, showToast]);

  const handleFooterPasscodeChange = useCallback(
    (rawVal) => {
      setFooterPasscodeInput(rawVal);
      if (rawVal.trim() === PUBLIC_UNLOCK_PASSCODE) {
        setIsPublicListsUnlocked(true);
        setFooterDotOpen(false);
        setFooterPasscodeInput('');
        showToast('Watchlist, Watch Later & Note removal unlocked');
      }
    },
    [showToast]
  );

  // Initial non-blocking hydration: supports #vxn= hash snapshots on load and pulls Supabase.
  useEffect(() => {
    if (initialMountHandledRef.current) return;
    initialMountHandledRef.current = true;

    let cancelled = false;
    (async () => {
      const hashCode = safeGetUrlHashSyncCode();
      if (hashCode && (hashCode.startsWith('VXN1:') || hashCode.startsWith('VXN0:'))) {
        try {
          const decoded = await decodeCompactSyncCode(hashCode);
          if (!cancelled && applyParsedSyncState(decoded)) {
            hydratedProfileRef.current = activeProfileId;
            setCloudSyncStatus('synced');
            return;
          }
        } catch {
          // Fall through to Supabase + IndexedDB hydration.
        }
      }
      if (!cancelled) {
        await pullStateFromCloud(false, activeProfileId);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activeProfileId, applyParsedSyncState, pullStateFromCloud]);

  // Debounced auto-push guarded by hydratedProfileRef so switching profiles never clobbers.
  useEffect(() => {
    if (!activeProfileId || hydratedProfileRef.current !== activeProfileId) return;
    if (isSupabaseConfigured()) {
      setCloudSyncStatus('pending');
    }
    const timer = setTimeout(() => {
      pushStateToCloud(undefined, false, activeProfileId);
    }, 800);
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
    pushStateToCloud
  ]);

  // Best-effort flush on tab hide / unload using fetch(..., { keepalive: true }).
  useEffect(() => {
    const flushOnExit = () => {
      if (!activeProfileId || !isSupabaseConfigured()) return;
      const payload = buildCurrentSyncPayload();
      const cleanUrl = SUPABASE_URL.replace(/\/+$/, '');
      const endpoint = `${cleanUrl}/rest/v1/${encodeURIComponent(SUPABASE_TABLE)}?on_conflict=profile_id`;
      try {
        fetch(endpoint, {
          method: 'POST',
          headers: buildSupabaseHeaders('resolution=merge-duplicates,return=minimal'),
          body: JSON.stringify([
            {
              profile_id: activeProfileId,
              state: payload,
              updated_at: new Date().toISOString()
            }
          ]),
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

  useEffect(() => {
    if (!syncModalOpen) return;
    encodeCompactSyncCode(buildCurrentSyncPayload())
      .then((code) => setCompactCodeOutput(code))
      .catch(() => setCompactCodeOutput(''));
  }, [syncModalOpen, buildCurrentSyncPayload]);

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

  const exportFullBackupJson = useCallback(() => {
    const payload = buildCurrentSyncPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vxn-cinema-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded full VXN Cinema backup JSON');
  }, [buildCurrentSyncPayload, showToast]);

  const handleImportFullBackup = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || '{}'));
          const merged = mergeSnapshotsNonDestructively(parsed, buildCurrentSyncPayload());
          if (applyParsedSyncState(merged)) {
            showToast('Restored & merged full backup!');
          } else {
            showToast('Invalid backup file');
          }
        } catch {
          showToast('Failed to parse backup JSON');
        } finally {
          e.target.value = '';
        }
      };
      reader.readAsText(file);
    },
    [applyParsedSyncState, buildCurrentSyncPayload, mergeSnapshotsNonDestructively, showToast]
  );

  // Load catalog and live streams non-blockingly.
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
    setStudioYearFilter('all');
    setStudioMonthFilter('all');
    setStudioVisibleCount(PAGE_BATCH_SIZE);
  }, []);

  const handleQuickTopBarSearch = useCallback((rawVal) => {
    setQuickSearchQuery(rawVal);
    setQuickSearchOpen(rawVal.trim().length > 0);
  }, []);

  const selectPerformer = useCallback((perfName) => {
    setCurrentTab('performers');
    setSelectedPerformerFilter(perfName);
    setSelectedPerformerStudioFilter('all');
    setSelectedCoStarFilter(null);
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
      if (exists) {
        setDeletedTombstones((prev) => ({
          ...prev,
          favorites: { ...(prev.favorites || {}), [link]: Date.now() }
        }));
        setFavorites((prev) => prev.filter((l) => l !== link));
        showToast('Removed from Watchlist');
      } else {
        setDeletedTombstones((prev) => {
          const nextFav = { ...(prev.favorites || {}) };
          delete nextFav[link];
          return { ...prev, favorites: nextFav };
        });
        setFavorites((prev) => [link, ...prev]);
        showToast('Added to Watchlist');
      }
    },
    [favorites, isPublicRemovalLocked, showToast]
  );

  const toggleWatchLater = useCallback(
    (link) => {
      if (!link) return;
      const exists = watchLater.includes(link);
      if (exists && isPublicRemovalLocked) {
        showToast('Watch Later removal is locked in public mode');
        return;
      }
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
        setWatchLater((prev) => [link, ...prev]);
        showToast('Added to Watch Later');
      }
    },
    [watchLater, isPublicRemovalLocked, showToast]
  );

  const rateScene = useCallback(
    (ratingKey, scoreVal) => {
      if (!ratingKey) return;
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
    [showToast]
  );

  const addSceneReview = useCallback(
    (ratingKey, rawPhrase) => {
      if (!ratingKey) return;
      const cleanPhrase = String(rawPhrase || '').trim();
      if (!cleanPhrase) return;
      setSceneReviews((prev) => {
        const existing = Array.isArray(prev[ratingKey]) ? prev[ratingKey] : [];
        return {
          ...prev,
          [ratingKey]: [...existing, cleanPhrase]
        };
      });
      setReviewDrafts((prev) => ({
        ...prev,
        [ratingKey]: ''
      }));
      showToast('Added review note');
    },
    [showToast]
  );

  const removeSceneReview = useCallback(
    (ratingKey, indexToRemove) => {
      if (!ratingKey) return;
      if (isPublicRemovalLocked) {
        showToast('Removing review notes is locked in public mode');
        return;
      }
      setSceneReviews((prev) => {
        const existing = Array.isArray(prev[ratingKey]) ? prev[ratingKey] : [];
        const updated = existing.filter((_, idx) => idx !== indexToRemove);
        const next = { ...prev };
        if (updated.length > 0) {
          next[ratingKey] = updated;
        } else {
          delete next[ratingKey];
        }
        return next;
      });
      showToast('Removed review note');
    },
    [isPublicRemovalLocked, showToast]
  );

  const submitSceneRequest = useCallback(
    async (rawRequest, studioTag) => {
      const text = String(rawRequest || '').trim();
      if (!text) return;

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
      safeSetStorage('vxn_scene_requests', JSON.stringify(nextRequests));

      if (isSupabaseConfigured()) {
        try {
          const cleanUrl = SUPABASE_URL.replace(/\/+$/, '');
          const endpoint = `${cleanUrl}/rest/v1/${encodeURIComponent(SUPABASE_TABLE)}?profile_id=eq.${encodeURIComponent(PRIVATE_PROFILE_ID)}&select=state`;
          const getRes = await fetch(endpoint, {
            method: 'GET',
            headers: buildSupabaseHeaders(),
            cache: 'no-store'
          });
          let existingPrivateState = {};
          if (getRes.ok) {
            const rows = await getRes.json();
            if (Array.isArray(rows) && rows[0]?.state && typeof rows[0].state === 'object') {
              existingPrivateState = rows[0].state;
            }
          }
          const existingPrivateRequests = Array.isArray(existingPrivateState.sceneRequests)
            ? existingPrivateState.sceneRequests
            : [];
          const mergedPrivatePayload = {
            ...existingPrivateState,
            v: 2,
            backend: 'supabase',
            updatedAt: new Date().toISOString(),
            sceneRequests: [newRequest, ...existingPrivateRequests]
          };
          const upsertUrl = `${cleanUrl}/rest/v1/${encodeURIComponent(SUPABASE_TABLE)}?on_conflict=profile_id`;
          await fetch(upsertUrl, {
            method: 'POST',
            headers: buildSupabaseHeaders('resolution=merge-duplicates,return=minimal'),
            body: JSON.stringify([
              {
                profile_id: PRIVATE_PROFILE_ID,
                state: mergedPrivatePayload,
                updated_at: new Date().toISOString()
              }
            ])
          });
        } catch {
          // Local state retains the submission if network is offline.
        }
      }
      showToast('Scene request sent privately!');
    },
    [sceneRequests, showToast]
  );

  const updateSceneRequestStatus = useCallback(
    (requestId, nextStatus) => {
      setSceneRequests((prev) =>
        prev.map((req) => (req.id === requestId ? { ...req, status: nextStatus } : req))
      );
      showToast(`Marked request as ${nextStatus}`);
    },
    [showToast]
  );

  const dismissSceneRequest = useCallback(
    (requestId) => {
      setSceneRequests((prev) => prev.filter((req) => req.id !== requestId));
      showToast('Removed scene request');
    },
    [showToast]
  );

  const toggleFollowPerformer = useCallback(
    (perfName) => {
      if (!perfName) return;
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
    [followedPerformers, showToast]
  );

  const setPerformerRank = useCallback(
    (perfName, rankValue) => {
      if (!perfName) return;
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
    [showToast]
  );

  const setPerformerDescription = useCallback(
    async (perfName, desc) => {
      if (!perfName) return;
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

        if (isSupabaseConfigured()) {
          try {
            const cleanUrl = SUPABASE_URL.replace(/\/+$/, '');
            const endpoint = `${cleanUrl}/rest/v1/${encodeURIComponent(
              SUPABASE_TABLE
            )}?profile_id=eq.${encodeURIComponent(PRIVATE_PROFILE_ID)}&select=state`;
            const getRes = await fetch(endpoint, {
              method: 'GET',
              headers: buildSupabaseHeaders(),
              cache: 'no-store'
            });
            let existingPrivateState = {};
            if (getRes.ok) {
              const rows = await getRes.json();
              if (Array.isArray(rows) && rows[0]?.state && typeof rows[0].state === 'object') {
                existingPrivateState = rows[0].state;
              }
            }
            const existingSubs = Array.isArray(existingPrivateState.submittedPerformerDescriptions)
              ? existingPrivateState.submittedPerformerDescriptions
              : [];
            const dedupedSubs = [
              submissionEntry,
              ...existingSubs.filter(
                (item) => !(item.performer === perfName && item.description === trimmed)
              )
            ];
            const mergedPrivatePayload = {
              ...existingPrivateState,
              v: 2,
              backend: 'supabase',
              updatedAt: new Date().toISOString(),
              submittedPerformerDescriptions: dedupedSubs
            };
            const upsertUrl = `${cleanUrl}/rest/v1/${encodeURIComponent(
              SUPABASE_TABLE
            )}?on_conflict=profile_id`;
            await fetch(upsertUrl, {
              method: 'POST',
              headers: buildSupabaseHeaders('resolution=merge-duplicates,return=minimal'),
              body: JSON.stringify([
                {
                  profile_id: PRIVATE_PROFILE_ID,
                  state: mergedPrivatePayload,
                  updated_at: new Date().toISOString()
                }
              ])
            });
          } catch {
            // Local state retains the submission if network is offline.
          }
        }
      }
    },
    [isPrivateTokenActive]
  );

  const promoteSubmittedDescriptionToDefault = useCallback(
    (entry) => {
      if (!entry || !entry.performer) return;
      setPerformerMeta((prev) => {
        const current = prev[entry.performer] || { rank: '', description: '' };
        return {
          ...prev,
          [entry.performer]: { ...current, description: entry.description }
        };
      });
      setSubmittedPerformerDescriptions((prev) => prev.filter((item) => item.id !== entry.id));
      showToast(`Set default description for ${entry.performer}`);
    },
    [showToast]
  );

  const dismissSubmittedDescription = useCallback(
    (entryId) => {
      setSubmittedPerformerDescriptions((prev) => prev.filter((item) => item.id !== entryId));
      showToast('Dismissed submitted description');
    },
    [showToast]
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
    setDeletedTombstones((prev) => {
      const nextFav = { ...(prev.favorites || {}) };
      watchLater.forEach((l) => delete nextFav[l]);
      return { ...prev, favorites: nextFav };
    });
    setFavorites((prev) => Array.from(new Set([...watchLater, ...prev])));
    showToast(`Added ${watchLater.length} Watch Later scenes to Watchlist`);
  }, [watchLater, showToast]);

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
    (ch) => {
      if (!ch) return 'Live Stream';
      return customChannelNames[ch.id] || ch.defaultName;
    },
    [customChannelNames]
  );

  const saveChannelRename = useCallback(
    (channelId) => {
      const trimmed = editingChannelDraft.trim();
      setCustomChannelNames((prev) => {
        const next = { ...prev };
        if (trimmed) {
          next[channelId] = trimmed;
        } else {
          delete next[channelId];
        }
        return next;
      });
      setEditingChannelId(null);
      setEditingChannelDraft('');
    },
    [editingChannelDraft]
  );

  const togglePinChannel = useCallback((channelId) => {
    setPinnedChannelIds((prev) =>
      prev.includes(channelId) ? prev.filter((id) => id !== channelId) : [channelId, ...prev]
    );
  }, []);

  const assignStreamToSlot = useCallback((slotIdx, rawVal) => {
    setMultiStreamSlots((prev) => {
      const next = { ...prev };
      if (rawVal === '') {
        delete next[slotIdx];
      } else {
        next[slotIdx] = Number(rawVal);
      }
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
    const newPreset = {
      id: `preset-${Date.now()}`,
      name: `Grid ${activeMultiLayout} (${savedMultiPresets.length + 1})`,
      layout: activeMultiLayout,
      slots: { ...multiStreamSlots }
    };
    setSavedMultiPresets((prev) => [...prev, newPreset]);
    showToast(`Saved ${newPreset.name}`);
  }, [activeMultiLayout, savedMultiPresets.length, multiStreamSlots, showToast]);

  const applyMultiPreset = useCallback(
    (preset) => {
      setActiveMultiLayout(preset.layout);
      setMultiStreamSlots({ ...preset.slots });
      setSoloSlotIndex(null);
      showToast(`Loaded ${preset.name}`);
    },
    [showToast]
  );

  const exportWatchlist = useCallback(
    (format) => {
      if (favorites.length === 0) {
        showToast('Watchlist is empty');
        return;
      }
      const content = format === 'json' ? JSON.stringify(favorites, null, 2) : favorites.join('\n');
      const mime = format === 'json' ? 'application/json' : 'text/plain';
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vxn-watchlist.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Exported Watchlist (.${format.toUpperCase()})`);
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
          setDeletedTombstones((prev) => {
            const nextFav = { ...(prev.favorites || {}) };
            imported.forEach((l) => delete nextFav[l]);
            return { ...prev, favorites: nextFav };
          });
          setFavorites((prev) => Array.from(new Set([...imported, ...prev])));
          showToast(`Imported ${imported.length} items to Watchlist`);
        } catch {
          showToast('Invalid watchlist file');
        } finally {
          e.target.value = '';
        }
      };
      reader.readAsText(file);
    },
    [showToast]
  );

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (quickSearchOpen || quickSearchExpanded) {
          setQuickSearchOpen(false);
          setQuickSearchExpanded(false);
        } else if (shortcutsModalOpen) setShortcutsModalOpen(false);
        else if (syncModalOpen) setSyncModalOpen(false);
        else if (footerDotOpen) setFooterDotOpen(false);
        else if (isTheaterMode) setIsTheaterMode(false);
        return;
      }

      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'select' || tag === 'textarea') return;

      if (e.key === '/') {
        e.preventDefault();
        if (currentTab === 'home') {
          searchInputRef.current?.focus();
        } else {
          setQuickSearchExpanded(true);
          setTimeout(() => {
            topBarSearchInputRef.current?.focus();
            if (quickSearchQuery.trim().length > 0) setQuickSearchOpen(true);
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
      } else if (e.key === '1') {
        switchTab('home');
      } else if (e.key === '2') {
        switchTab('live');
      } else if (e.key === '3') {
        switchTab('lucky');
      } else if (e.key === '4') {
        switchTab('performers');
      } else if (e.key === '5') {
        switchTab('watchlist');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    quickSearchOpen,
    quickSearchExpanded,
    quickSearchQuery,
    shortcutsModalOpen,
    syncModalOpen,
    footerDotOpen,
    isTheaterMode,
    currentTab,
    switchTab
  ]);

  const activeTheme = STUDIO_ACCENTS[currentTab] || STUDIO_ACCENTS.home;

  const brandPrimaryBg = isPrivateTokenActive ? 'bg-amber-500 text-zinc-950' : 'bg-rose-600 text-white';
  const brandPrimaryHoverBg = isPrivateTokenActive ? 'hover:bg-amber-400' : 'hover:bg-rose-700';
  const brandPrimaryText = isPrivateTokenActive ? 'text-amber-400' : 'text-rose-600';
  const brandPrimaryHoverText = isPrivateTokenActive
    ? 'hover:text-amber-300'
    : 'hover:text-rose-500';
  const brandAccentText = isPrivateTokenActive
    ? 'text-amber-400 hover:text-amber-300'
    : darkMode
      ? 'text-rose-400/90 hover:text-rose-300'
      : 'text-rose-600 hover:text-rose-700';
  const brandInputFocus = isPrivateTokenActive
    ? 'focus:ring-amber-500/25 focus:border-amber-400'
    : 'focus:ring-rose-500/20 focus:border-rose-500';
  const brandBorderFocus = isPrivateTokenActive
    ? 'focus:border-amber-400'
    : 'focus:border-rose-500';
  const brandBadgeClass = isPrivateTokenActive
    ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
    : activeTheme.badgeClass;
  const brandSelectionClass = isPrivateTokenActive
    ? 'selection:bg-amber-400 selection:text-zinc-950'
    : activeTheme.selection;

  const pageShellSurface = isPrivateTokenActive
    ? 'bg-[#070709] text-amber-50'
    : darkMode
      ? 'bg-[#0b0f19] text-slate-100'
      : 'bg-[#f8fafc] text-slate-900';

  const headerShellSurface = isPrivateTokenActive
    ? 'bg-[#09090d]/95 border-amber-500/25 shadow-lg shadow-amber-950/20'
    : darkMode
      ? 'bg-[#0b0f19]/90 border-slate-800/60'
      : 'bg-white/90 border-slate-200/80 shadow-2xs';

  const heroShellSurface = isPrivateTokenActive
    ? 'bg-gradient-to-b from-[#110e0a] via-[#09090d] to-[#070709] border-amber-500/20'
    : darkMode
      ? 'bg-[#0b0f19] border-slate-800/70'
      : 'bg-white border-slate-200/80';

  const cardSurfaceDefault = isPrivateTokenActive
    ? 'bg-gradient-to-b from-[#121116] to-[#0c0b10] border-amber-500/25 shadow-xl shadow-black/60 hover:border-amber-400/70'
    : darkMode
      ? 'bg-[#131c2e] border-slate-800/80 shadow-lg hover:border-slate-600'
      : 'bg-white border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300';

  const panelSurface = isPrivateTokenActive
    ? 'bg-[#100f14] border-amber-500/25 shadow-xl shadow-black/50'
    : darkMode
      ? 'bg-[#131c2e] border-slate-800'
      : 'bg-white border-slate-200 shadow-2xs';

  const displayTitleStyle = {
    fontFamily: "'Fraunces', 'Plus Jakarta Sans', Georgia, serif",
    fontVariationSettings: "'SOFT' 50, 'WONK' 1",
    letterSpacing: '-0.02em'
  };

  const sortedPerformersList = useMemo(() => {
    return Object.keys(performersMap).sort();
  }, [performersMap]);

  const parsedHomeSearch = useMemo(() => parsePowerSearchQuery(debouncedSearch), [debouncedSearch]);

  const homeTimelineStats = useMemo(() => {
    const yearCounts = {};
    const monthCounts = {};

    itemsData.forEach((item) => {
      const yr = item.dateStr.substring(0, 4);
      if (yr && yr !== '2000') {
        yearCounts[yr] = (yearCounts[yr] || 0) + 1;
        if (advYear !== 'all' && advYear !== 'older' && yr === advYear) {
          const mo = item.dateStr.substring(5, 7);
          if (mo) monthCounts[mo] = (monthCounts[mo] || 0) + 1;
        }
      }
    });

    const years = Object.entries(yearCounts)
      .sort((a, b) => Number(b[0]) - Number(a[0]))
      .map(([year, count]) => ({ year, count }));

    const months = Object.entries(monthCounts)
      .sort((a, b) => Number(a[0]) - Number(b[0]))
      .map(([month, count]) => ({
        month,
        label: MONTH_NAMES[Math.max(0, Math.min(11, parseInt(month, 10) - 1))] || month,
        count
      }));

    return { years, months };
  }, [itemsData, advYear]);

  const onThisDayScenes = useMemo(() => {
    if (itemsData.length === 0) return [];
    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const suffix = `-${mm}-${dd}`;
    const matches = itemsData.filter((item) => item.dateStr.endsWith(suffix));
    return sortItemsList(matches, 'date_desc').slice(0, 8);
  }, [itemsData]);

  const homeFilteredItems = useMemo(() => {
    const filtered = itemsData.filter((item) => {
      if (!matchesSmartChip(item)) return false;
      if (advStudio !== 'all' && item.studio !== advStudio) return false;
      if (advPerformer !== 'all' && !item.performers.includes(advPerformer)) return false;
      if (advYear !== 'all') {
        const itemYear = item.dateStr.substring(0, 4);
        if (advYear === 'older') {
          if (parseInt(itemYear, 10) > 2021) return false;
        } else if (itemYear !== advYear) {
          return false;
        }
      }
      if (advMonth !== 'all' && advYear !== 'all' && advYear !== 'older') {
        if (item.dateStr.substring(5, 7) !== advMonth) return false;
      }
      if (debouncedSearch.length > 0) {
        const ratingScore = sceneRatings[item.link || item.id] || 0;
        if (!matchesPowerSearch(item, parsedHomeSearch, ratingScore)) return false;
      }
      return true;
    });
    return sortItemsList(filtered, advSort);
  }, [
    itemsData,
    matchesSmartChip,
    advStudio,
    advPerformer,
    advYear,
    advMonth,
    debouncedSearch,
    parsedHomeSearch,
    sceneRatings,
    advSort
  ]);

  const quickSearchResults = useMemo(() => {
    const trimmed = quickSearchQuery.trim();
    if (!trimmed) return [];
    const parsedQuick = parsePowerSearchQuery(trimmed);
    const matches = itemsData.filter((item) => {
      const ratingScore = sceneRatings[item.link || item.id] || 0;
      return matchesPowerSearch(item, parsedQuick, ratingScore);
    });
    return sortItemsList(matches, 'date_desc').slice(0, 5);
  }, [itemsData, quickSearchQuery, sceneRatings]);

  const watchlistItems = useMemo(() => {
    const matched = itemsData.filter(
      (i) => favorites.includes(i.link) && (listStudioFilter === 'all' || i.studio === listStudioFilter)
    );
    return sortItemsList(matched, watchlistSort, favorites);
  }, [itemsData, favorites, watchlistSort, listStudioFilter]);

  const watchLaterItems = useMemo(() => {
    const matched = itemsData.filter(
      (i) => watchLater.includes(i.link) && (listStudioFilter === 'all' || i.studio === listStudioFilter)
    );
    return sortItemsList(matched, watchLaterSort, watchLater);
  }, [itemsData, watchLater, watchLaterSort, listStudioFilter]);

  const luckyScenes = useMemo(() => {
    void luckySeed;
    return getRandomSubarray(itemsData, 16);
  }, [itemsData, luckySeed]);

  const studioTimelineStats = useMemo(() => {
    if (!STUDIO_IDS.includes(currentTab)) return { years: [], months: [] };
    const yearCounts = {};
    const monthCounts = {};

    itemsData.forEach((item) => {
      if (item.studio !== currentTab) return;
      const yr = item.dateStr.substring(0, 4);
      if (yr && yr !== '2000') {
        yearCounts[yr] = (yearCounts[yr] || 0) + 1;
        if (studioYearFilter !== 'all' && yr === studioYearFilter) {
          const mo = item.dateStr.substring(5, 7);
          if (mo) monthCounts[mo] = (monthCounts[mo] || 0) + 1;
        }
      }
    });

    const years = Object.entries(yearCounts)
      .sort((a, b) => Number(b[0]) - Number(a[0]))
      .map(([year, count]) => ({ year, count }));

    const months = Object.entries(monthCounts)
      .sort((a, b) => Number(a[0]) - Number(b[0]))
      .map(([month, count]) => ({
        month,
        label: MONTH_NAMES[Math.max(0, Math.min(11, parseInt(month, 10) - 1))] || month,
        count
      }));

    return { years, months };
  }, [itemsData, currentTab, studioYearFilter]);

  const studioFilteredItems = useMemo(() => {
    let workingList = itemsData.filter((i) => i.studio === currentTab && matchesSmartChip(i));
    if (studioYearFilter !== 'all') {
      workingList = workingList.filter((item) => item.dateStr.substring(0, 4) === studioYearFilter);
      if (studioMonthFilter !== 'all') {
        workingList = workingList.filter((item) => item.dateStr.substring(5, 7) === studioMonthFilter);
      }
    }
    if (studioSearchQuery.trim().length > 0) {
      const parsedStudioQuery = parsePowerSearchQuery(studioSearchQuery);
      workingList = workingList.filter((item) => {
        const ratingScore = sceneRatings[item.link || item.id] || 0;
        return matchesPowerSearch(item, parsedStudioQuery, ratingScore);
      });
    }
    return sortItemsList(workingList, studioSort);
  }, [
    itemsData,
    currentTab,
    matchesSmartChip,
    studioYearFilter,
    studioMonthFilter,
    studioSearchQuery,
    sceneRatings,
    studioSort
  ]);

  const activeStudioDiceScenes = useMemo(() => {
    if (!STUDIO_IDS.includes(currentTab)) return [];
    const pickEntry = studioDicePicks[currentTab];
    if (!pickEntry || !Array.isArray(pickEntry.uids) || pickEntry.uids.length === 0) {
      return [];
    }
    const byUid = new Map(itemsData.map((item) => [item.uid, item]));
    return pickEntry.uids.map((uid) => byUid.get(uid)).filter(Boolean);
  }, [currentTab, studioDicePicks, itemsData]);

  const directoryPerformers = useMemo(() => {
    let list = Object.keys(performersMap).map((p) => ({
      name: p,
      count: performersMap[p].length,
      followed: followedPerformers.includes(p),
      rank: performerMeta[p]?.rank || ''
    }));
    if (perfTierFilter !== 'all') {
      if (perfTierFilter === 'favourites') {
        list = list.filter((p) => p.followed);
      } else {
        list = list.filter((p) => p.rank === perfTierFilter);
      }
    }
    if (perfSearchQuery.trim().length > 0) {
      const q = perfSearchQuery.toLowerCase().trim();
      list = list.filter((p) => p.name.toLowerCase().includes(q));
    }
    if (perfSort === 'followed') {
      list.sort(
        (a, b) => Number(b.followed) - Number(a.followed) || b.count - a.count || a.name.localeCompare(b.name)
      );
    } else if (perfSort === 'count_desc') {
      list.sort((a, b) => b.count - a.count);
    } else if (perfSort === 'count_asc') {
      list.sort((a, b) => a.count - b.count);
    } else if (perfSort === 'az') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [performersMap, followedPerformers, performerMeta, perfTierFilter, perfSearchQuery, perfSort]);

  const performerRecapSummary = useMemo(() => {
    const allPerformers = Object.keys(performersMap).sort((a, b) => a.localeCompare(b));
    const groups = [
      {
        id: 'favourites',
        label: 'My Favourites',
        captionPhrase: 'my favourites are',
        stars: allPerformers.filter((name) => followedPerformers.includes(name))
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

    return {
      groups,
      selectedGroups,
      combinedNames,
      captionText
    };
  }, [performersMap, followedPerformers, performerMeta, recapSelectedAttributes]);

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
      scene.performers.forEach((p) => {
        if (p !== selectedPerformerFilter) {
          coStarCounts[p] = (coStarCounts[p] || 0) + 1;
        }
      });
    });

    const topStudios = Object.entries(studioCounts).sort((a, b) => b[1] - a[1]);
    const frequentCoStars = Object.entries(coStarCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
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
      topStudios,
      frequentCoStars,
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

  const leaderboardData = useMemo(() => {
    const ratingKeysOrder = Object.keys(sceneRatings);
    const ratedScenes = itemsData
      .map((item) => {
        const ratingKey = item.link || item.id;
        const rating = sceneRatings[ratingKey] || 0;
        const ratedOrderIdx = ratingKeysOrder.indexOf(ratingKey);
        return { item, rating, ratedOrderIdx };
      })
      .filter((entry) => entry.rating > 0)
      .sort((a, b) => {
        if (leaderboardSort === 'recent_added') {
          return b.ratedOrderIdx - a.ratedOrderIdx;
        }
        if (leaderboardSort === 'title_asc') {
          return a.item.sceneTitle.localeCompare(b.item.sceneTitle);
        }
        if (leaderboardSort === 'date_desc') {
          return new Date(b.item.dateStr) - new Date(a.item.dateStr);
        }
        if (b.rating !== a.rating) return b.rating - a.rating;
        return new Date(b.item.dateStr) - new Date(a.item.dateStr);
      });

    const performerStats = {};
    itemsData.forEach((item) => {
      const ratingKey = item.link || item.id;
      const rating = sceneRatings[ratingKey] || 0;
      const ratedOrderIdx = ratingKeysOrder.indexOf(ratingKey);
      if (rating > 0) {
        item.performers.forEach((perf) => {
          if (!performerStats[perf]) {
            performerStats[perf] = {
              name: perf,
              totalPoints: 0,
              ratedCount: 0,
              totalScenes: (performersMap[perf] || []).length,
              latestRatedIdx: -1
            };
          }
          performerStats[perf].totalPoints += rating;
          performerStats[perf].ratedCount += 1;
          if (ratedOrderIdx > performerStats[perf].latestRatedIdx) {
            performerStats[perf].latestRatedIdx = ratedOrderIdx;
          }
        });
      }
    });

    const topPerformers = Object.values(performerStats)
      .map((p) => ({
        ...p,
        avgRating: Number((p.totalPoints / p.ratedCount).toFixed(2))
      }))
      .sort((a, b) => {
        if (leaderboardSort === 'recent_added') {
          return b.latestRatedIdx - a.latestRatedIdx;
        }
        if (leaderboardSort === 'title_asc') {
          return a.name.localeCompare(b.name);
        }
        if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
        return b.avgRating - a.avgRating;
      });

    return { ratedScenes, topPerformers };
  }, [itemsData, sceneRatings, performersMap, leaderboardSort]);

  const renderSceneCard = (item, isSpotlight = false) => {
    const ratingKey = item.link || item.id;
    const currentRating = sceneRatings[ratingKey] || 0;
    const currentReviews = Array.isArray(sceneReviews[ratingKey]) ? sceneReviews[ratingKey] : [];
    const draftText = reviewDrafts[ratingKey] || '';
    const isFav = favorites.includes(item.link);
    const isWatchLater = watchLater.includes(item.link);
    const isWatchLaterLocked = isWatchLater && isPublicRemovalLocked;
    const isFavLocked = isFav && isPublicRemovalLocked;
    const badgeInfo = STUDIO_ACCENTS[item.studio] || STUDIO_ACCENTS.home;
    const galleryHref = item.galleryLink || buildGalleryUrl(item);
    const cleanTitle = cleanTrailingHyphens(item.sceneTitle);

    return (
      <div
        key={item.uid}
        className={`relative border rounded-2xl overflow-hidden transition duration-300 flex flex-col justify-between group ${
          isSpotlight
            ? isPrivateTokenActive || darkMode
              ? 'bg-gradient-to-b from-[#1a243b] to-[#131c2e] border-amber-400/60 shadow-lg shadow-amber-500/10 hover:border-amber-400'
              : 'bg-gradient-to-b from-amber-50/90 to-white border-amber-300 shadow-sm hover:border-amber-400'
            : cardSurfaceDefault
        }`}
      >
        <div className="p-4 sm:p-5 space-y-2.5 sm:space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border tracking-wider ${
                  isPrivateTokenActive
                    ? 'bg-amber-500/10 text-amber-300 border-amber-500/35'
                    : badgeInfo.badgeClass
                }`}
              >
                {item.studio.toUpperCase()}
              </span>
              {isSpotlight && (
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-400 border border-amber-400/40 flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5" /> Pick
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  copyTextWithFallback(
                    `${cleanTitle}${item.link ? ` - ${item.link}` : ''}`,
                    `copy-${item.uid}`,
                    'Copied scene title & link'
                  )
                }
                className={`transition p-1 rounded-lg ${
                  isPrivateTokenActive || darkMode
                    ? 'text-slate-400 hover:text-amber-400'
                    : 'text-slate-500 hover:text-emerald-600'
                }`}
                title="Copy title & link"
                aria-label={`Copy title and link for ${cleanTitle}`}
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => toggleWatchLater(item.link)}
                aria-disabled={isWatchLaterLocked}
                className={`transition p-1 relative flex items-center gap-0.5 ${
                  isWatchLaterLocked
                    ? 'text-sky-500/80 cursor-not-allowed opacity-85'
                    : isWatchLater
                      ? 'text-sky-500'
                      : isPrivateTokenActive || darkMode
                        ? 'text-slate-400 hover:text-sky-400'
                        : 'text-slate-500 hover:text-sky-600'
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
                      ? 'text-rose-500'
                      : isPrivateTokenActive || darkMode
                        ? 'text-slate-400 hover:text-rose-500'
                        : 'text-slate-500 hover:text-rose-600'
                }`}
                title={
                  isFavLocked
                    ? 'Locked in Watchlist (public mode)'
                    : isFav
                      ? 'Remove from Watchlist'
                      : 'Add to Watchlist'
                }
              >
                <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>
            </div>
          </div>

          <div className="space-y-1 pt-0.5">
            <h4
              style={displayTitleStyle}
              className={`text-sm sm:text-[15px] font-extrabold transition leading-snug break-words ${
                isPrivateTokenActive
                  ? 'text-amber-50 group-hover:text-amber-300'
                  : darkMode
                    ? 'text-white group-hover:text-rose-400'
                    : 'text-slate-900 group-hover:text-rose-600'
              }`}
            >
              {cleanTitle}
            </h4>
            <p
              className={`text-[11px] sm:text-xs font-medium ${
                isPrivateTokenActive
                  ? 'text-amber-200/60'
                  : darkMode
                    ? 'text-slate-400'
                    : 'text-slate-600'
              }`}
            >
              <span
                className={
                  isPrivateTokenActive ? 'text-amber-100/90' : darkMode ? 'text-slate-300' : 'text-slate-800'
                }
              >
                {item.dateStr}
              </span>{' '}
              &bull;{' '}
              <span>
                {item.performers.length > 0 ? (
                  item.performers.map((perf, idx) => (
                    <React.Fragment key={perf + idx}>
                      {idx > 0 && ', '}
                      <span
                        onClick={() => selectPerformer(perf)}
                        className={`hover:underline cursor-pointer transition font-semibold ${brandAccentText}`}
                      >
                        {perf}
                      </span>
                    </React.Fragment>
                  ))
                ) : (
                  'Solo / Unknown'
                )}
              </span>
            </p>
          </div>

          <div
            className={`flex items-center justify-between gap-2 pt-2 border-t ${
              isPrivateTokenActive
                ? 'border-amber-500/20'
                : 'border-slate-200/50 dark:border-slate-800/70'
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
                        ? 'bg-amber-400 text-slate-950 shadow-2xs scale-105 ring-1 ring-amber-300'
                        : isFilled
                          ? isPrivateTokenActive || darkMode
                            ? 'bg-amber-400/20 text-amber-300 hover:bg-amber-400/35'
                            : 'bg-amber-100 text-amber-800 hover:bg-amber-200/80'
                          : isPrivateTokenActive
                            ? 'bg-zinc-900 text-amber-200/50 hover:bg-zinc-800 hover:text-amber-300'
                            : darkMode
                              ? 'bg-slate-800/90 text-slate-400 hover:bg-slate-700 hover:text-amber-300'
                              : 'bg-slate-100 text-slate-500 hover:bg-amber-50 hover:text-amber-700'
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
                  ? 'bg-amber-400/15 text-amber-400 border border-amber-400/30'
                  : isPrivateTokenActive || darkMode
                    ? 'text-slate-500'
                    : 'text-slate-400'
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
                      : 'text-violet-800/80'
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
                          : 'bg-violet-50/90 border-violet-200 text-violet-950'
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
                              : 'text-violet-500 hover:text-fuchsia-700'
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
                rows={Math.min(5, Math.max(1, draftText.split('\n').length + Math.floor(draftText.length / 42)))}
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
                      : 'bg-violet-50/70 border-violet-200 text-violet-950 placeholder-violet-500/65 focus:ring-violet-500/20 focus:border-violet-400'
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
                      : 'bg-violet-100 hover:bg-violet-200 text-violet-900 border-violet-300'
                }`}
              >
                Add
              </button>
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
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200'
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
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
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

  const navTabs = [
    { id: 'home', label: 'Home' },
    { id: 'live', label: 'Live TV', icon: <Radio className="w-3.5 h-3.5 text-red-500 animate-pulse" /> },
    { id: 'lucky', label: 'Lucky', icon: <Dices className="w-3.5 h-3.5 text-amber-400" /> },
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
          className={`w-3.5 h-3.5 ${isPrivateTokenActive ? 'text-amber-400' : activeTheme.accentText}`}
        />
      )
    },
    { id: 'leaderboard', label: 'Leaderboard', icon: <Trophy className="w-3.5 h-3.5 text-amber-500" /> }
  ];

  const hasActiveHomeFilter =
    debouncedSearch.length > 0 ||
    advStudio !== 'all' ||
    advPerformer !== 'all' ||
    advYear !== 'all' ||
    advMonth !== 'all' ||
    smartFilterChip !== 'all';

  return (
    <div
      className={`min-h-screen flex flex-col justify-between ${pageShellSurface} ${brandSelectionClass} transition-colors duration-300`}
    >
      {/* Compact Single-Row Top Bar */}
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
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {currentTab !== 'home' && (
              <div ref={topBarSearchContainerRef} className="relative flex items-center">
                {!quickSearchExpanded ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuickSearchExpanded(true);
                      setTimeout(() => {
                        topBarSearchInputRef.current?.focus();
                        if (quickSearchQuery.trim().length > 0) setQuickSearchOpen(true);
                      }, 20);
                    }}
                    className={`p-1.5 rounded-lg border transition ${
                      isPrivateTokenActive
                        ? 'bg-zinc-900 border-amber-500/30 text-amber-300 hover:bg-zinc-800'
                        : darkMode
                          ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                    title="Quick Search (Press /)"
                    aria-label="Open quick catalog search"
                  >
                    <Search className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="relative flex items-center">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 text-slate-400 pointer-events-none" />
                    <input
                      ref={topBarSearchInputRef}
                      type="text"
                      value={quickSearchQuery}
                      onFocus={() => {
                        if (quickSearchQuery.trim().length > 0) setQuickSearchOpen(true);
                      }}
                      onChange={(e) => handleQuickTopBarSearch(e.target.value)}
                      placeholder="Quick search..."
                      aria-label="Quick global catalog search"
                      className={`w-36 sm:w-48 pl-7 pr-6 py-1.5 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 ${brandInputFocus} transition-all duration-200 border ${
                        isPrivateTokenActive
                          ? 'bg-zinc-900 border-amber-500/35 text-amber-50 placeholder-amber-200/40'
                          : darkMode
                            ? 'bg-[#131c2e] border-slate-700/80 text-white placeholder-slate-400'
                            : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setQuickSearchQuery('');
                        setQuickSearchOpen(false);
                        setQuickSearchExpanded(false);
                      }}
                      className={`absolute right-1.5 text-slate-400 ${brandPrimaryHoverText} transition`}
                      title="Close Quick Search"
                      aria-label="Close quick catalog search"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {quickSearchOpen && quickSearchQuery.trim().length > 0 && (
                  <div
                    className={`absolute right-0 top-full mt-2 w-80 sm:w-[27rem] rounded-2xl border shadow-2xl overflow-hidden z-50 ${
                      isPrivateTokenActive
                        ? 'bg-[#111016] border-amber-500/40 text-amber-50'
                        : darkMode
                          ? 'bg-[#131c2e] border-slate-700/90 text-slate-100'
                          : 'bg-white border-slate-200 text-slate-900'
                    }`}
                  >
                    {quickSearchResults.length === 0 ? (
                      <div className="px-4 py-5 text-center text-xs text-slate-400 font-medium">
                        No matching scenes found.
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-200/60 dark:divide-slate-800">
                        {quickSearchResults.map((item) => {
                          const ratingKey = item.link || item.id;
                          const currentRating = sceneRatings[ratingKey] || 0;
                          const isFav = favorites.includes(item.link);
                          const isWatchLater = watchLater.includes(item.link);
                          const isWatchLaterLocked = isWatchLater && isPublicRemovalLocked;
                          const isFavLocked = isFav && isPublicRemovalLocked;
                          const galleryHref = item.galleryLink || buildGalleryUrl(item);
                          const cleanTitle = cleanTrailingHyphens(item.sceneTitle);

                          return (
                            <div
                              key={item.uid}
                              className={`px-3 py-2 flex items-center justify-between gap-2 transition ${
                                isPrivateTokenActive
                                  ? 'hover:bg-amber-500/10'
                                  : darkMode
                                    ? 'hover:bg-slate-800/70'
                                    : 'hover:bg-slate-50'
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
                                        : 'text-slate-900'
                                  }`}
                                  title={cleanTitle}
                                >
                                  {cleanTitle}
                                </p>
                                <p
                                  className={`text-[10px] truncate mt-0.5 ${
                                    isPrivateTokenActive
                                      ? 'text-amber-200/60'
                                      : darkMode
                                        ? 'text-slate-400'
                                        : 'text-slate-500'
                                  }`}
                                >
                                  <span className="uppercase font-bold">{item.studio}</span> &bull;{' '}
                                  {item.performers.length > 0 ? item.performers.join(', ') : item.dateStr}
                                </p>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => toggleWatchLater(item.link)}
                                  aria-disabled={isWatchLaterLocked}
                                  className={`p-1 rounded-md transition ${
                                    isWatchLaterLocked
                                      ? 'text-sky-500/80 cursor-not-allowed'
                                      : isWatchLater
                                        ? 'text-sky-500'
                                        : darkMode
                                          ? 'text-slate-400 hover:text-sky-400'
                                          : 'text-slate-500 hover:text-sky-600'
                                  }`}
                                  title={isWatchLater ? 'In Watch Later' : 'Add to Watch Later'}
                                >
                                  <Clock className={`w-3.5 h-3.5 ${isWatchLater ? 'fill-sky-500/20' : ''}`} />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => toggleFavorite(item.link)}
                                  aria-disabled={isFavLocked}
                                  className={`p-1 rounded-md transition ${
                                    isFavLocked
                                      ? 'text-rose-500/80 cursor-not-allowed'
                                      : isFav
                                        ? 'text-rose-500'
                                        : darkMode
                                          ? 'text-slate-400 hover:text-rose-500'
                                          : 'text-slate-500 hover:text-rose-600'
                                  }`}
                                  title={isFav ? 'In Watchlist' : 'Add to Watchlist'}
                                >
                                  <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-rose-500' : ''}`} />
                                </button>

                                <select
                                  value={currentRating > 0 ? String(currentRating) : ''}
                                  onChange={(e) => {
                                    if (e.target.value) {
                                      rateScene(ratingKey, Number(e.target.value));
                                    }
                                  }}
                                  aria-label={`Rate ${cleanTitle}`}
                                  className={`px-1.5 py-1 rounded-md border text-[10px] font-extrabold focus:outline-none ${
                                    isPrivateTokenActive || darkMode
                                      ? 'bg-slate-900 border-slate-700 text-amber-400'
                                      : 'bg-amber-50 border-amber-200 text-amber-800'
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
                                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200'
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
                                      : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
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

            <button
              type="button"
              onClick={() => setSyncModalOpen(true)}
              className={`p-1.5 rounded-lg border transition flex items-center gap-1 text-xs font-bold ${
                cloudSyncStatus === 'synced'
                  ? 'border-emerald-500/40 text-emerald-500 bg-emerald-500/10'
                  : isPrivateTokenActive
                    ? 'bg-zinc-900 border-amber-500/30 text-amber-300 hover:bg-zinc-800'
                    : darkMode
                      ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
              title={`Sync & Backup (${cloudSyncStatus})`}
              aria-label="Open Sync & Backup modal"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${cloudSyncStatus === 'syncing' ? 'animate-spin' : ''}`} />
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
                      : 'bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200'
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
              title="Watchlist"
            >
              <Heart className="w-3.5 h-3.5" />
              <span>({favorites.length})</span>
            </button>

            {!isPrivateTokenActive && (
              <button
                type="button"
                onClick={() => setDarkMode((prev) => !prev)}
                className={`p-1.5 rounded-lg border transition ${
                  darkMode
                    ? 'bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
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
              className={`lg:hidden p-1.5 rounded-lg transition ${
                isPrivateTokenActive
                  ? 'bg-zinc-900 hover:bg-zinc-800 text-amber-200 border border-amber-500/25'
                  : darkMode
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
              }`}
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            className={`lg:hidden px-4 pb-3 pt-2 border-t grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-xs font-semibold ${
              isPrivateTokenActive
                ? 'bg-[#09090d] border-amber-500/25 text-amber-100'
                : darkMode
                  ? 'bg-[#0b0f19] border-slate-800/80 text-slate-300'
                  : 'bg-white border-slate-200 text-slate-700'
            }`}
          >
            {navTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                className={`py-2 px-3 rounded-xl text-left flex items-center gap-2 ${
                  currentTab === tab.id
                    ? `${brandPrimaryBg} font-extrabold`
                    : isPrivateTokenActive
                      ? 'hover:bg-amber-500/15'
                      : darkMode
                        ? 'hover:bg-slate-800/60'
                        : 'hover:bg-slate-100'
                }`}
              >
                {tab.icon}
                <span className="truncate">{tab.label}</span>
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-grow pb-20">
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
                      : 'text-slate-900'
                }`}
              >
                {isPrivateTokenActive ? 'Private Archive & Vault' : 'Find Your Next Scene'}
              </h2>
            </div>

            {currentTab === 'home' && (
              <>
                <div className="relative max-w-2xl mx-auto">
                  <div className="relative flex items-center">
                    <Search className="w-4 h-4 sm:w-5 sm:h-5 absolute left-4 text-slate-400 pointer-events-none" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchInput}
                      onChange={(e) => {
                        const nextVal = e.target.value;
                        setSearchInput(nextVal);
                        setDebouncedSearch(nextVal.toLowerCase().trim());
                        setHomeVisibleCount(PAGE_BATCH_SIZE);
                      }}
                      placeholder="Search by performer, studio, title, or date... (Press /)"
                      className={`w-full pl-11 pr-24 py-3.5 rounded-2xl text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 ${brandInputFocus} transition shadow-2xs border ${
                        isPrivateTokenActive
                          ? 'bg-zinc-900/90 border-amber-500/30 text-amber-50 placeholder-amber-200/40'
                          : darkMode
                            ? 'bg-[#131c2e] border-slate-700/80 text-white placeholder-slate-400'
                            : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                      }`}
                    />

                    <button
                      type="button"
                      onClick={() => setAdvancedOpen((prev) => !prev)}
                      className={`absolute right-3 p-2 rounded-xl transition flex items-center gap-1 text-xs font-bold ${
                        advancedOpen
                          ? `${brandPrimaryBg}`
                          : isPrivateTokenActive
                            ? 'bg-zinc-800 hover:bg-zinc-700 text-amber-200'
                            : darkMode
                              ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                      }`}
                      title="Toggle Advanced Filters"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Filters</span>
                    </button>

                    {searchInput.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchInput('');
                          setDebouncedSearch('');
                          setHomeVisibleCount(PAGE_BATCH_SIZE);
                        }}
                        className={`absolute right-20 sm:right-24 text-slate-400 ${brandPrimaryHoverText} transition`}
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
                    { id: 'in_watchlist', label: 'Watchlist' },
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
                    <div className="flex items-center justify-between border-b border-slate-200/60 pb-3">
                      <span
                        className={`text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${
                          isPrivateTokenActive
                            ? 'text-amber-200'
                            : darkMode
                              ? 'text-slate-300'
                              : 'text-slate-700'
                        }`}
                      >
                        <SlidersHorizontal className={`w-3.5 h-3.5 ${brandPrimaryText}`} /> Granular Search &amp; Filters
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
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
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
                              : 'bg-slate-50 border-slate-200 text-slate-800'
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
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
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
                              : 'bg-slate-50 border-slate-200 text-slate-800'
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
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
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
                              : 'bg-slate-50 border-slate-200 text-slate-800'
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

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pt-3 border-t border-slate-200/60">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                          Sort By
                        </label>
                        <select
                          value={advSort}
                          onChange={(e) => setAdvSort(e.target.value)}
                          className={`w-full px-3 py-2 border rounded-xl text-xs font-medium focus:outline-none ${brandBorderFocus} ${
                            isPrivateTokenActive || darkMode
                              ? 'bg-slate-900 border-slate-700 text-slate-200'
                              : 'bg-slate-50 border-slate-200 text-slate-800'
                          }`}
                        >
                          <option value="date_desc">Date: Newest First</option>
                          <option value="date_asc">Date: Oldest First</option>
                          <option value="title_asc">Title: A to Z</option>
                        </select>
                      </div>
                      <div className="flex items-end justify-end">
                        <div className="text-xs font-medium text-slate-500 py-1.5 flex items-center gap-1.5">
                          <Info className={`w-3.5 h-3.5 ${brandPrimaryText} shrink-0`} />
                          <span>{itemsData.length} scenes</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-10">
          {isLoadingData && currentTab !== 'live' ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500 gap-3">
              <div className="w-9 h-9 border-4 border-slate-200 border-t-rose-600 rounded-full animate-spin" />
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
                        className={`text-lg sm:text-xl font-extrabold tracking-tight flex items-center gap-2 ${
                          isPrivateTokenActive ? 'text-amber-100' : darkMode ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                            isPrivateTokenActive || darkMode
                              ? 'bg-amber-500/15 text-amber-400'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          <Calendar className="w-4 h-4" />
                        </span>
                        <span>On This Day</span>
                        <span
                          className={`text-xs font-semibold ${
                            isPrivateTokenActive || darkMode ? 'text-slate-400' : 'text-slate-500'
                          }`}
                        >
                          ({onThisDayScenes.length})
                        </span>
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                      {onThisDayScenes.map((scene) => renderSceneCard(scene, false))}
                    </div>
                  </div>
                )}

                {watchlistItems.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3
                        style={displayTitleStyle}
                        className={`text-lg sm:text-xl font-extrabold tracking-tight flex items-center gap-2 ${
                          isPrivateTokenActive ? 'text-amber-100' : darkMode ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        <span
                          className={`w-2 h-5 ${isPrivateTokenActive ? 'bg-amber-400' : brandPrimaryBg} rounded-full`}
                        />
                        <span>Watchlist Highlights</span>
                      </h3>
                      <button
                        type="button"
                        onClick={() => switchTab('watchlist')}
                        className={`text-xs ${brandPrimaryText} hover:underline font-bold`}
                      >
                        View All ({watchlistItems.length})
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                      {watchlistItems.slice(0, 8).map((scene) => renderSceneCard(scene, false))}
                    </div>
                  </div>
                )}

                {isPublicTokenMode ? (
                  <div
                    className={`border rounded-2xl p-4 sm:p-5 space-y-3 ${
                      darkMode
                        ? 'bg-gradient-to-br from-cyan-950/45 via-[#131c2e] to-indigo-950/35 border-cyan-500/35 shadow-lg shadow-cyan-950/20'
                        : 'bg-gradient-to-br from-cyan-50/90 via-white to-indigo-50/70 border-cyan-200 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3
                        style={displayTitleStyle}
                        className={`text-base sm:text-lg font-extrabold flex items-center gap-2 ${
                          darkMode ? 'text-cyan-200' : 'text-cyan-950'
                        }`}
                      >
                        <Sparkles className="w-4 h-4 text-cyan-500" />
                        <span>Request a Scene</span>
                      </h3>
                      <span
                        className={`text-[11px] font-semibold ${
                          darkMode ? 'text-cyan-300/75' : 'text-cyan-700/80'
                        }`}
                      >
                        Sent privately to the owner
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <select
                        value={sceneRequestStudioDraft}
                        onChange={(e) => setSceneRequestStudioDraft(e.target.value)}
                        className={`px-3 py-2.5 rounded-xl border text-xs font-bold focus:outline-none focus:ring-2 ${
                          darkMode
                            ? 'bg-cyan-950/50 border-cyan-500/35 text-cyan-100 focus:ring-cyan-500/30 focus:border-cyan-400'
                            : 'bg-cyan-50/80 border-cyan-200 text-cyan-950 focus:ring-cyan-500/20 focus:border-cyan-400'
                        }`}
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
                        placeholder="Describe the scene, performer, or title you want added..."
                        className={`flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 ${
                          darkMode
                            ? 'bg-cyan-950/40 border-cyan-500/35 text-cyan-50 placeholder-cyan-300/50 focus:ring-cyan-500/30 focus:border-cyan-400'
                            : 'bg-cyan-50/70 border-cyan-200 text-cyan-950 placeholder-cyan-600/60 focus:ring-cyan-500/20 focus:border-cyan-400'
                        }`}
                      />

                      <button
                        type="button"
                        onClick={() => submitSceneRequest(sceneRequestDraft, sceneRequestStudioDraft)}
                        disabled={!sceneRequestDraft.trim()}
                        className={`px-5 py-2.5 rounded-xl text-xs font-extrabold transition shrink-0 ${
                          sceneRequestDraft.trim()
                            ? 'bg-cyan-600 hover:bg-cyan-700 text-white shadow-2xs'
                            : darkMode
                              ? 'bg-cyan-950/40 text-cyan-400/40 border border-cyan-500/20 cursor-not-allowed'
                              : 'bg-cyan-100/70 text-cyan-400 border border-cyan-200/70 cursor-not-allowed'
                        }`}
                      >
                        Send
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className={`border rounded-2xl p-4 sm:p-5 space-y-3 ${panelSurface}`}>
                    <div className="flex items-center justify-between gap-2">
                      <h3
                        style={displayTitleStyle}
                        className="text-base sm:text-lg font-extrabold flex items-center gap-2 text-amber-100"
                      >
                        <Sparkles className="w-4 h-4 text-amber-400" />
                        <span>Scene Requests</span>
                        <span className="text-xs font-semibold text-amber-200/60">
                          ({sceneRequests.length})
                        </span>
                      </h3>
                      <span className="text-[11px] font-bold text-amber-400">Private Vault Inbox</span>
                    </div>

                    {sceneRequests.length === 0 ? (
                      <p className="text-xs text-amber-200/55">
                        No scene requests yet. Requests submitted in public mode will appear here.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {sceneRequests.map((req) => {
                          const reqStatus = req.status || 'new';
                          return (
                            <div
                              key={req.id}
                              className="p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-900/90 border-amber-500/25 text-amber-50"
                            >
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/35">
                                    {req.studio || 'any'}
                                  </span>
                                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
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
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-6">
                <div
                  className={`flex flex-col sm:flex-row sm:items-center justify-between border-b pb-4 gap-2 ${
                    isPrivateTokenActive
                      ? 'border-amber-500/25'
                      : darkMode
                        ? 'border-slate-800'
                        : 'border-slate-200'
                  }`}
                >
                  <h3
                    style={displayTitleStyle}
                    className={`text-lg sm:text-xl font-extrabold ${
                      isPrivateTokenActive ? 'text-amber-100' : darkMode ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    Matching Scenes{' '}
                    <span className="text-xs sm:text-sm font-semibold text-slate-400">
                      ({homeFilteredItems.length})
                    </span>
                  </h3>
                </div>
                {homeFilteredItems.length === 0 ? (
                  <div className={`text-center py-20 border rounded-2xl px-4 ${panelSurface} text-slate-400`}>
                    <Film className="w-10 h-10 mx-auto mb-3 text-slate-400" />
                    <p className="text-sm font-semibold">No titles match your filter criteria.</p>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                      {homeFilteredItems.slice(0, homeVisibleCount).map((scene) => renderSceneCard(scene, false))}
                    </div>
                    {homeVisibleCount < homeFilteredItems.length && (
                      <div className="flex justify-center pt-4">
                        <button
                          type="button"
                          onClick={() => setHomeVisibleCount((c) => c + PAGE_BATCH_SIZE)}
                          className={`px-6 py-2.5 border rounded-xl text-xs font-extrabold flex items-center gap-2 transition ${
                            isPrivateTokenActive
                              ? 'bg-zinc-900 hover:bg-zinc-800 text-amber-200 border-amber-500/35'
                              : darkMode
                                ? 'bg-[#131c2e] hover:bg-slate-800 text-white border-slate-700'
                                : 'bg-white hover:bg-slate-50 text-slate-900 border-slate-300 shadow-2xs'
                          }`}
                        >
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
              <div
                className={`flex flex-col sm:flex-row items-start sm:items-center justify-between border-b pb-4 gap-3 ${
                  isPrivateTokenActive ? 'border-amber-500/25' : darkMode ? 'border-slate-800' : 'border-slate-200'
                }`}
              >
                <h3
                  style={displayTitleStyle}
                  className={`text-lg sm:text-xl font-extrabold flex items-center gap-2 ${
                    isPrivateTokenActive ? 'text-amber-100' : darkMode ? 'text-white' : 'text-slate-900'
                  }`}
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
                          : 'bg-white text-red-700 border-red-200 hover:bg-red-50'
                    }`}
                  >
                    <Grid className="w-3.5 h-3.5" />
                    <span>{isMultiStreamMode ? 'Exit Grid' : 'Multi-Grid (M)'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsTheaterMode(true)}
                    className={`px-3.5 py-2 border rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                      isPrivateTokenActive || darkMode
                        ? 'bg-[#131c2e] hover:bg-slate-800 text-slate-200 border-slate-800'
                        : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-200'
                    }`}
                  >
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
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
                            activeMultiLayout === layout
                              ? 'bg-red-600 text-white border-red-600'
                              : isPrivateTokenActive || darkMode
                                ? 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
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
                        className="px-3 py-1.5 bg-rose-600/15 hover:bg-rose-600/25 text-rose-500 border border-rose-500/30 rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
                      >
                        <X className="w-3.5 h-3.5" /> Clear Grid
                      </button>
                      <button
                        type="button"
                        onClick={saveCurrentMultiPreset}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition border border-slate-700"
                      >
                        <Bookmark className="w-3.5 h-3.5 text-amber-400" /> Save Preset
                      </button>
                    </div>
                  </div>

                  <div
                    className={`grid gap-4 ${
                      soloSlotIndex !== null
                        ? 'grid-cols-1'
                        : parseInt(activeMultiLayout, 10) === 3 || parseInt(activeMultiLayout, 10) === 6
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
                        <div key={slotIdx} className={`border rounded-2xl p-3 sm:p-4 flex flex-col space-y-3 ${panelSurface}`}>
                          <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-slate-800 pb-2.5 gap-2 flex-wrap">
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
                                      className="p-1.5 border rounded-lg text-[10px] font-bold"
                                    >
                                      ⇄
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => reloadMultiStreamSlot(slotIdx)}
                                    className="p-1.5 border rounded-lg"
                                  >
                                    <RotateCw className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setSoloSlotIndex(isSoloed ? null : slotIdx)}
                                    className="p-1.5 border rounded-lg"
                                  >
                                    {isSoloed ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => promoteSlotToSinglePlayer(slotChannel.id)}
                                    className="p-1.5 border rounded-lg"
                                  >
                                    <Maximize2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                              <select
                                value={assignedId !== undefined ? String(assignedId) : ''}
                                onChange={(e) => assignStreamToSlot(slotIdx, e.target.value)}
                                className="border text-xs font-semibold px-2.5 py-1 rounded-xl bg-slate-900 text-slate-200 border-slate-700"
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
                      <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                      <input
                        type="text"
                        value={liveSearchQuery}
                        onChange={(e) => setLiveSearchQuery(e.target.value)}
                        placeholder="Search channel..."
                        className="w-full pl-8 pr-3 py-1.5 border rounded-xl text-xs font-semibold bg-slate-900 border-slate-700 text-slate-200"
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
                                    className={`p-1 ${isPinned ? 'text-amber-400' : ''}`}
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

                  <div className={`lg:col-span-3 border rounded-2xl p-4 sm:p-5 flex flex-col space-y-4 ${panelSurface}`}>
                    {activeLiveChannel ? (
                      <>
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3 gap-2">
                          <h4 style={displayTitleStyle} className="text-sm sm:text-base font-extrabold truncate">
                            Now Playing: <span className="text-red-500">{getChannelDisplayName(activeLiveChannel)}</span>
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
                      <div className="flex flex-col items-center justify-center py-24 text-slate-400">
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
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 gap-3">
                <h3 style={displayTitleStyle} className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
                  <Dices className="w-5 h-5 text-amber-500" /> Feeling Lucky Mix
                </h3>
                <button
                  type="button"
                  onClick={() => setLuckySeed((s) => s + 1)}
                  className="px-4 py-2.5 bg-amber-400 hover:bg-amber-500 text-slate-950 font-extrabold text-xs rounded-xl flex items-center gap-2"
                >
                  <Shuffle className="w-3.5 h-3.5" /> Shuffle Again (R)
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {luckyScenes.map((scene) => renderSceneCard(scene, false))}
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
                      <h3 style={displayTitleStyle} className="text-xl sm:text-2xl font-extrabold">
                        {selectedPerformerFilter}
                      </h3>
                      <button
                        type="button"
                        onClick={() => toggleFollowPerformer(selectedPerformerFilter)}
                        className={`p-1.5 rounded-full border transition ${
                          followedPerformers.includes(selectedPerformerFilter)
                            ? 'bg-rose-600/20 border-rose-500 text-rose-500'
                            : 'border-slate-700 text-slate-400 hover:text-rose-500'
                        }`}
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            followedPerformers.includes(selectedPerformerFilter) ? 'fill-rose-500' : ''
                          }`}
                        />
                      </button>
                    </div>
                    {performerInsights.activeYears && (
                      <span className="text-xs font-bold border px-3 py-1 rounded-full border-slate-700">
                        {performerInsights.activeYears}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {PERFORMER_TIER_RANKS.map((tier) => {
                      const active = performerMeta[selectedPerformerFilter]?.rank === tier.id;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => setPerformerRank(selectedPerformerFilter, tier.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
                            active ? `${tier.badge} ring-2 ring-amber-400/50` : 'border-slate-700 text-slate-300'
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
                    className={`w-full px-3.5 py-2 rounded-xl border text-xs font-medium bg-slate-950 border-slate-700 text-slate-100 focus:outline-none ${brandBorderFocus}`}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                  {performerInsights.scenes.map((scene) => renderSceneCard(scene, false))}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
                  <h3 style={displayTitleStyle} className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
                    <Users className={`w-5 h-5 ${brandPrimaryText}`} />
                    <span>Performers</span>
                    <span className="text-xs sm:text-sm font-semibold text-slate-400">
                      ({directoryPerformers.length})
                    </span>
                  </h3>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setRecapViewOpen((prev) => !prev)}
                      className="px-3 py-2 border rounded-xl text-xs font-extrabold flex items-center gap-1.5 border-slate-700"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{recapViewOpen ? 'Hide Recap' : 'Recap & Captions'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={exportAllTiersAsMessageTxt}
                      className="px-3 py-2 border rounded-xl text-xs font-extrabold flex items-center gap-1.5 border-amber-500/40 text-amber-400"
                    >
                      <MessageSquareText className="w-3.5 h-3.5" />
                      <span>Export Tiers .TXT</span>
                    </button>
                    <input
                      type="text"
                      value={perfSearchQuery}
                      onChange={(e) => setPerfSearchQuery(e.target.value)}
                      placeholder="Find performer..."
                      className="px-3 py-2 border rounded-xl text-xs font-semibold bg-slate-900 border-slate-700 text-slate-200 w-44"
                    />
                    <select
                      value={perfSort}
                      onChange={(e) => setPerfSort(e.target.value)}
                      className="px-3 py-2 border rounded-xl text-xs font-semibold bg-slate-900 border-slate-700 text-slate-200"
                    >
                      <option value="followed">Favourites First</option>
                      <option value="count_desc">Most Scenes</option>
                      <option value="count_asc">Fewest</option>
                      <option value="az">A–Z</option>
                    </select>
                  </div>
                </div>

                {recapViewOpen && performerRecapSummary.captionText && (
                  <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${panelSurface}`}>
                    <p className="text-xs sm:text-sm font-semibold break-words">“{performerRecapSummary.captionText}”</p>
                    <button
                      type="button"
                      onClick={() =>
                        copyTextWithFallback(performerRecapSummary.captionText, 'recapCaption', 'Copied caption!')
                      }
                      className={`px-3.5 py-2 rounded-xl text-xs font-extrabold shrink-0 flex items-center gap-1.5 ${brandPrimaryBg}`}
                    >
                      {copiedFlag === 'recapCaption' ? <CheckCheck className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>Copy Caption</span>
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
                  {directoryPerformers.map((p) => (
                    <div
                      key={p.name}
                      onClick={() => selectPerformer(p.name)}
                      className={`relative border p-3 sm:p-4 rounded-2xl cursor-pointer transition flex flex-col items-center text-center space-y-2 ${cardSurfaceDefault}`}
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFollowPerformer(p.name);
                        }}
                        className={`absolute top-2.5 right-2.5 p-1 rounded-full ${
                          p.followed ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${p.followed ? 'fill-rose-500' : ''}`} />
                      </button>
                      <div className={`w-10 h-10 rounded-full ${brandPrimaryText} bg-slate-800 flex items-center justify-center font-extrabold`}>
                        {p.name.charAt(0).toUpperCase()}
                      </div>
                      <h4 style={displayTitleStyle} className="text-xs font-extrabold line-clamp-1">
                        {p.name}
                      </h4>
                      <span className="text-[10px] text-slate-400">{p.count} scenes</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          ) : currentTab === 'leaderboard' ? (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
                <h3 style={displayTitleStyle} className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-500" /> Ratings Leaderboard
                </h3>
                <div className="flex items-center gap-2 flex-wrap">
                  <select
                    value={leaderboardSort}
                    onChange={(e) => setLeaderboardSort(e.target.value)}
                    className="px-3 py-2 border rounded-xl text-xs font-semibold bg-slate-900 border-slate-700 text-slate-200"
                  >
                    <option value="score_desc">Highest Score</option>
                    <option value="recent_added">Recently Added</option>
                    <option value="title_asc">Alphabetical (A–Z)</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setLeaderboardTab('scenes')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
                      leaderboardTab === 'scenes' ? 'bg-amber-500 text-slate-950 border-amber-500' : 'border-slate-700'
                    }`}
                  >
                    Top Scenes ({leaderboardData.ratedScenes.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeaderboardTab('performers')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
                      leaderboardTab === 'performers' ? 'bg-amber-500 text-slate-950 border-amber-500' : 'border-slate-700'
                    }`}
                  >
                    Top Performers ({leaderboardData.topPerformers.length})
                  </button>
                </div>
              </div>

              {leaderboardTab === 'scenes' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                  {leaderboardData.ratedScenes.map(({ item }, index) => (
                    <div key={item.uid} className="relative">
                      <div className="absolute -top-2.5 -left-2.5 z-10 w-7 h-7 rounded-full bg-amber-500 text-slate-950 font-extrabold text-xs flex items-center justify-center shadow-md">
                        #{index + 1}
                      </div>
                      {renderSceneCard(item, false)}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {leaderboardData.topPerformers.map((perf, idx) => (
                    <div
                      key={perf.name}
                      onClick={() => selectPerformer(perf.name)}
                      className={`p-4 rounded-2xl border cursor-pointer flex items-center justify-between gap-3 ${cardSurfaceDefault}`}
                    >
                      <div>
                        <h4 style={displayTitleStyle} className="text-sm font-extrabold">
                          #{idx + 1} {perf.name}
                        </h4>
                        <p className="text-xs text-slate-400">
                          {perf.ratedCount} rated &bull; {perf.totalScenes} scenes
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-extrabold text-amber-500 flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{perf.avgRating}/10</span>
                        </div>
                        <div className="text-[11px] text-slate-400">{perf.totalPoints} pts</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : currentTab === 'watchlist' ? (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
                <h3 style={displayTitleStyle} className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
                  <Heart className="w-5 h-5 fill-rose-600 text-rose-600" />
                  <span>Saved Watchlist ({watchlistItems.length})</span>
                </h3>
                <div className="flex items-center gap-2 flex-wrap">
                  <select
                    value={listStudioFilter}
                    onChange={(e) => setListStudioFilter(e.target.value)}
                    className="px-3 py-2 border rounded-xl text-xs font-semibold bg-slate-900 border-slate-700 text-slate-200"
                  >
                    <option value="all">All Studios</option>
                    {STUDIO_IDS.map((st) => (
                      <option key={st} value={st}>
                        {st.toUpperCase()}
                      </option>
                    ))}
                  </select>
                  <select
                    value={watchlistSort}
                    onChange={(e) => setWatchlistSort(e.target.value)}
                    className="px-3 py-2 border rounded-xl text-xs font-semibold bg-slate-900 border-slate-700 text-slate-200"
                  >
                    <option value="recent_added">Recently Added</option>
                    <option value="title_asc">Alphabetical (A–Z)</option>
                    <option value="date_desc">Release Date: Newest</option>
                  </select>
                  <input ref={importFileInputRef} type="file" accept=".txt,.json" onChange={handleImportWatchlist} className="hidden" />
                  <button
                    type="button"
                    onClick={() => importFileInputRef.current?.click()}
                    className="px-3 py-2 border rounded-xl text-xs font-bold flex items-center gap-1.5 border-slate-700"
                  >
                    <Upload className="w-3.5 h-3.5 text-amber-500" /> Import
                  </button>
                  <button
                    type="button"
                    onClick={() => exportWatchlist('txt')}
                    className="px-3 py-2 border rounded-xl text-xs font-bold flex items-center gap-1.5 border-slate-700"
                  >
                    <Download className="w-3.5 h-3.5 text-rose-500" /> .TXT
                  </button>
                  <button
                    type="button"
                    onClick={() => exportWatchlist('json')}
                    className="px-3 py-2 border rounded-xl text-xs font-bold flex items-center gap-1.5 border-slate-700"
                  >
                    <Download className="w-3.5 h-3.5 text-indigo-500" /> .JSON
                  </button>
                </div>
              </div>
              {watchlistItems.length === 0 ? (
                <div className={`text-center py-20 rounded-2xl border ${panelSurface} text-slate-400`}>
                  <Heart className="w-10 h-10 mx-auto mb-3 text-rose-500 opacity-75" />
                  <p className="text-sm font-semibold">Your Watchlist is empty</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                  {watchlistItems.map((scene) => renderSceneCard(scene, false))}
                </div>
              )}
            </div>
          ) : currentTab === 'watchlater' ? (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
                <h3 style={displayTitleStyle} className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
                  <Clock className="w-5 h-5 text-sky-500" />
                  <span>Watch Later Queue ({watchLaterItems.length})</span>
                </h3>
                <div className="flex items-center gap-2 flex-wrap">
                  {watchLaterItems.length > 0 && (
                    <button
                      type="button"
                      onClick={moveAllWatchLaterToWatchlist}
                      className="px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1 border-slate-700 text-rose-400"
                    >
                      <Heart className="w-3.5 h-3.5" /> Move All to Watchlist
                    </button>
                  )}
                </div>
              </div>
              {watchLaterItems.length === 0 ? (
                <div className={`text-center py-20 rounded-2xl border ${panelSurface} text-slate-400`}>
                  <Clock className="w-10 h-10 mx-auto mb-3 text-sky-500 opacity-75" />
                  <p className="text-sm font-semibold">Watch Later queue is empty</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                  {watchLaterItems.map((scene) => renderSceneCard(scene, false))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
                <div className="flex items-center gap-2.5">
                  <h3 style={displayTitleStyle} className="text-lg sm:text-xl font-extrabold uppercase">
                    {currentTab} Archive ({studioFilteredItems.length})
                  </h3>
                  {STUDIO_IDS.includes(currentTab) && (
                    <button
                      type="button"
                      onClick={() => rollStudioDice(currentTab)}
                      className="p-2 rounded-xl border bg-amber-400 text-slate-950 border-amber-500"
                    >
                      <Dices className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <input
                    type="text"
                    value={studioSearchQuery}
                    onChange={(e) => {
                      setStudioSearchQuery(e.target.value);
                      setStudioVisibleCount(PAGE_BATCH_SIZE);
                    }}
                    placeholder={`Filter ${currentTab}...`}
                    className="px-3 py-2 border rounded-xl text-xs font-semibold bg-slate-900 border-slate-700 text-slate-200 w-56"
                  />
                  <select
                    value={studioSort}
                    onChange={(e) => setStudioSort(e.target.value)}
                    className="px-3 py-2 border rounded-xl text-xs font-semibold bg-slate-900 border-slate-700 text-slate-200"
                  >
                    <option value="date_desc">Newest First</option>
                    <option value="date_asc">Oldest First</option>
                    <option value="title_asc">Title A–Z</option>
                  </select>
                </div>
              </div>

              {studioTimelineStats.years.length > 0 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                  <button
                    type="button"
                    onClick={() => {
                      setStudioYearFilter('all');
                      setStudioMonthFilter('all');
                      setStudioVisibleCount(PAGE_BATCH_SIZE);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
                      studioYearFilter === 'all' ? `${brandPrimaryBg} border-transparent` : 'border-slate-700'
                    }`}
                  >
                    All Years
                  </button>
                  {studioTimelineStats.years.map(({ year, count }) => (
                    <button
                      key={year}
                      type="button"
                      onClick={() => {
                        setStudioYearFilter(studioYearFilter === year ? 'all' : year);
                        setStudioMonthFilter('all');
                        setStudioVisibleCount(PAGE_BATCH_SIZE);
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
                        studioYearFilter === year ? `${brandPrimaryBg} border-transparent` : 'border-slate-700'
                      }`}
                    >
                      {year} &bull; {count}
                    </button>
                  ))}
                </div>
              )}

              {activeStudioDiceScenes.length > 0 && (
                <section className="rounded-3xl p-4 sm:p-6 border-2 border-amber-400/50 bg-amber-500/10 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 style={displayTitleStyle} className="text-sm sm:text-base font-extrabold uppercase text-amber-300">
                      {currentTab} Dice Spotlight
                    </h4>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => rollStudioDice(currentTab)}
                        className="px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-extrabold"
                      >
                        Re-Roll
                      </button>
                      <button
                        type="button"
                        onClick={() => clearStudioDice(currentTab)}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-700"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {activeStudioDiceScenes.map((scene) => renderSceneCard(scene, true))}
                  </div>
                </section>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {studioFilteredItems.slice(0, studioVisibleCount).map((scene) => renderSceneCard(scene, false))}
              </div>
              {studioVisibleCount < studioFilteredItems.length && (
                <div className="flex justify-center pt-4">
                  <button
                    type="button"
                    onClick={() => setStudioVisibleCount((c) => c + PAGE_BATCH_SIZE)}
                    className="px-6 py-2.5 border rounded-xl text-xs font-extrabold border-slate-700"
                  >
                    Show More ({studioFilteredItems.length - studioVisibleCount} remaining)
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Supabase Cloud Sync & Portable Backup Modal */}
      {syncModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-2xs flex items-center justify-center p-4"
          onClick={() => setSyncModalOpen(false)}
        >
          <div
            className={`border rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl ${panelSurface}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 style={displayTitleStyle} className="text-base font-extrabold flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-emerald-500" />
                <span>Supabase Sync &amp; Backup ({cloudSyncStatus})</span>
              </h3>
              <button type="button" onClick={() => setSyncModalOpen(false)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/70 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-500">
                  {isPrivateMode ? 'Private Profile (Personal)' : 'Public Profile (Users)'}
                </span>
                <span className="text-[11px] font-mono text-slate-400 truncate">{activeProfileId}</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const base = safeGetAppBaseUrl();
                    const shareUrl = `${base}?sync=${encodeURIComponent(activeProfileId)}`;
                    copyTextWithFallback(shareUrl, 'roomLink', 'Copied Profile Link!');
                  }}
                  className="px-3 py-1.5 rounded-xl text-[11px] font-bold border border-slate-700 bg-slate-950 flex items-center gap-1.5"
                >
                  {copiedFlag === 'roomLink' ? <CheckCheck className="w-3.5 h-3.5 text-emerald-500" /> : <Link2 className="w-3.5 h-3.5 text-sky-500" />}
                  <span>Copy Link</span>
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => pullStateFromCloud(true, activeProfileId)}
                    className="px-3 py-1.5 rounded-xl text-[11px] font-bold border border-slate-700 bg-slate-950 flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" /> Read Supabase
                  </button>
                  <button
                    type="button"
                    onClick={() => pushStateToCloud(undefined, true, activeProfileId)}
                    className="px-3 py-1.5 rounded-xl text-[11px] font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    Write Supabase
                  </button>
                </div>
              </div>
              {lastSyncError && <p className="text-rose-500 text-[11px] font-semibold break-words">{lastSyncError}</p>}
            </div>

            <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/70 space-y-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-sky-500 block">
                Compressed Sync Code
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyTextWithFallback(compactCodeOutput, 'syncCode', 'Copied compressed Sync Code!')}
                  disabled={!compactCodeOutput}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-700 bg-slate-950 flex items-center gap-1.5"
                >
                  {copiedFlag === 'syncCode' ? <CheckCheck className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-sky-500" />}
                  <span>Copy Sync Code</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const base = safeGetAppBaseUrl();
                    const hashUrl = `${base}#vxn=${encodeURIComponent(compactCodeOutput)}`;
                    copyTextWithFallback(hashUrl, 'hashLink', 'Copied Serverless Snapshot URL!');
                  }}
                  disabled={!compactCodeOutput}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-700 bg-slate-950 flex items-center gap-1.5"
                >
                  {copiedFlag === 'hashLink' ? <CheckCheck className="w-3.5 h-3.5 text-emerald-500" /> : <Link2 className="w-3.5 h-3.5 text-amber-500" />}
                  <span>Copy Snapshot URL</span>
                </button>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={compactCodeInput}
                  onChange={(e) => setCompactCodeInput(e.target.value)}
                  placeholder="Paste VXN1:... or VXN0:... code here"
                  className="flex-1 px-3 py-1.5 border rounded-xl text-xs font-mono bg-slate-950 border-slate-700 text-slate-200"
                />
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const decoded = await decodeCompactSyncCode(compactCodeInput);
                      const merged = mergeSnapshotsNonDestructively(decoded, buildCurrentSyncPayload());
                      if (applyParsedSyncState(merged)) {
                        setCompactCodeInput('');
                        showToast('Applied & merged Sync Code!');
                      }
                    } catch {
                      showToast('Invalid sync code');
                    }
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold ${brandPrimaryBg}`}
                >
                  Load
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <input ref={fullBackupInputRef} type="file" accept=".json" onChange={handleImportFullBackup} className="hidden" />
              <button
                type="button"
                onClick={exportFullBackupJson}
                className="flex-1 py-2.5 px-3 border rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border-slate-700 bg-slate-900"
              >
                <Download className="w-3.5 h-3.5 text-emerald-500" /> Export JSON
              </button>
              <button
                type="button"
                onClick={() => fullBackupInputRef.current?.click()}
                className="flex-1 py-2.5 px-3 border rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border-slate-700 bg-slate-900"
              >
                <Upload className="w-3.5 h-3.5 text-amber-500" /> Restore JSON
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Modal */}
      {shortcutsModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-2xs flex items-center justify-center p-4"
          onClick={() => setShortcutsModalOpen(false)}
        >
          <div className={`border rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl ${panelSurface}`} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 style={displayTitleStyle} className="text-base font-extrabold flex items-center gap-2">
                <Keyboard className={`w-4 h-4 ${brandPrimaryText}`} /> Keyboard Shortcuts
              </h3>
              <button type="button" onClick={() => setShortcutsModalOpen(false)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs">
              {[
                { key: '/', desc: 'Focus catalog search bar' },
                { key: '1 - 5', desc: 'Switch between Home, Live, Lucky, Cast, Watchlist' },
                { key: 'R', desc: 'Shuffle Feeling Lucky recommendations' },
                { key: 'M', desc: 'Toggle Multi-Grid in Live Broadcast' },
                { key: '?', desc: 'Toggle this shortcuts modal' },
                { key: 'Esc', desc: 'Exit Theater Mode or close modal' }
              ].map((s) => (
                <div key={s.key} className="flex items-center justify-between py-1">
                  <span className="text-slate-400">{s.desc}</span>
                  <kbd className="px-2 py-1 border rounded-lg font-mono font-bold text-[11px] bg-slate-900 border-slate-700">
                    {s.key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Theater Mode Overlay */}
      {isTheaterMode && activeLiveChannel && (
        <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col">
          <div className="h-14 px-6 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
            <span className="text-sm font-bold text-white flex items-center gap-2">
              <Radio className="w-4 h-4 text-red-500 animate-pulse" />
              <span>{getChannelDisplayName(activeLiveChannel)}</span>
            </span>
            <button
              type="button"
              onClick={() => setIsTheaterMode(false)}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-1.5 border border-slate-700"
            >
              <X className="w-3.5 h-3.5" /> Exit Theater (Esc)
            </button>
          </div>
          <div className="flex-1 w-full bg-black">
            <iframe src={activeLiveChannel.url} title={getChannelDisplayName(activeLiveChannel)} className="w-full h-full border-0" allowFullScreen />
          </div>
        </div>
      )}

      {/* Floating Scroll to Top Button */}
      {showScrollTopBtn && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll back to top"
          className={`fixed bottom-14 right-5 z-40 p-3 rounded-full shadow-lg border transition duration-200 ${
            isPrivateTokenActive
              ? 'bg-amber-500 hover:bg-amber-400 text-zinc-950 border-amber-300'
              : darkMode
                ? 'bg-[#131c2e]/95 hover:bg-slate-800 text-white border-slate-700'
                : 'bg-white/95 hover:bg-slate-50 text-slate-900 border-slate-200'
          }`}
        >
          <ArrowLeft className="w-4 h-4 rotate-90" />
        </button>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl text-xs font-bold shadow-2xl border flex items-center gap-2 ${
            isPrivateTokenActive ? 'bg-zinc-900 text-amber-200 border-amber-500/40' : 'bg-slate-900 text-white border-slate-700'
          }`}
        >
          <CheckCircle2 className={`w-4 h-4 ${isPrivateTokenActive ? 'text-amber-400' : 'text-emerald-400'}`} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Footer with Subtle Private Space Toggle & Public Unlock Dot */}
      <footer
        className={`border-t py-6 px-4 text-center text-xs transition-colors duration-300 ${
          isPrivateTokenActive
            ? 'border-amber-500/20 bg-[#09090d] text-amber-200/70'
            : darkMode
              ? 'border-slate-800 bg-[#0b0f19] text-slate-400'
              : 'border-slate-200 bg-white text-slate-500'
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-3 flex-wrap">
          <div className="flex items-center justify-center gap-1.5">
            <span style={displayTitleStyle} className="font-extrabold">
              VXN Cinema
            </span>
            {isPublicTokenMode && (
              <span className="relative inline-flex items-center">
                <button
                  type="button"
                  onClick={() => setFooterDotOpen((prev) => !prev)}
                  aria-label="Unlock list removal"
                  className={`w-2 h-2 rounded-full transition opacity-25 hover:opacity-75 ${
                    isPublicListsUnlocked ? 'bg-emerald-500 opacity-75' : 'bg-slate-400'
                  }`}
                />
                {footerDotOpen && (
                  <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border shadow-sm bg-slate-900 border-slate-700">
                    <input
                      type="password"
                      inputMode="numeric"
                      value={footerPasscodeInput}
                      onChange={(e) => handleFooterPasscodeChange(e.target.value)}
                      autoFocus
                      placeholder="••••••"
                      className="w-16 bg-transparent text-[11px] font-mono tracking-widest focus:outline-none text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setFooterDotOpen(false);
                        setFooterPasscodeInput('');
                      }}
                      className="text-slate-400"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </span>
            )}
          </div>

          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={toggleSyncToken}
              aria-label={isPrivateMode ? 'Switch to Public Space' : 'Switch to Private Vault'}
              className={`p-1 rounded-md transition ${
                isPrivateMode
                  ? 'text-amber-400 hover:text-amber-300 opacity-85 hover:opacity-100'
                  : 'text-slate-400 hover:text-slate-600 opacity-30 hover:opacity-80'
              }`}
            >
              <Feather className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default CinemaApp;

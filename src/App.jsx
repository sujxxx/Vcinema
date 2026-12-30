import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Search,
  Users,
  Bookmark,
  Heart,
  Clock,
  Star,
  Play,
  Images,
  X,
  Sparkles,
  Check,
  Copy,
  Shuffle,
  Calendar,
  ChevronRight,
  List,
  LayoutGrid,
  Send,
  MessageSquare,
  Trash2,
  CheckSquare,
  Square,
  Download,
  Crown,
  Film,
  ArrowLeft,
  Compass,
  SlidersHorizontal,
  ExternalLink
} from 'lucide-react';

// ============================================================================
// CONFIGURATION
// ============================================================================
const CATALOG_URL = 'https://raw.githubusercontent.com/sujxxx/vv/refs/heads/main/thumbs';
const D1_API_BASE = 'https://vxn-watchlater-api.v-620.workers.dev';
const VXN_GALLERY_URL = 'https://vxngallery.vercel.app';
const PUBLIC_PROFILE = 'public';
const PRIVATE_PROFILE = 'private';
const VAULT_PASSCODE = '300486';
const BATCH_SIZE = 32;

const STUDIOS = [
  {
    id: 'vixen',
    label: 'Vixen',
    dot: 'bg-fuchsia-400',
    text: 'text-fuchsia-200',
    pill: 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200 font-bold',
    accentHex: '#e879f9',
    glowRgba: 'rgba(232, 121, 249, 0.12)',
    ringClass: 'border-fuchsia-400/40',
    badgeBg: 'bg-fuchsia-500/20'
  },
  {
    id: 'tushy',
    label: 'Tushy',
    dot: 'bg-cyan-400',
    text: 'text-cyan-200',
    pill: 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200 font-bold',
    accentHex: '#22d3ee',
    glowRgba: 'rgba(34, 211, 238, 0.12)',
    ringClass: 'border-cyan-400/40',
    badgeBg: 'bg-cyan-500/20'
  },
  {
    id: 'tushyraw',
    label: 'TushyRaw',
    dot: 'bg-orange-400',
    text: 'text-orange-200',
    pill: 'bg-orange-500/20 border-orange-400/50 text-orange-200 font-bold',
    accentHex: '#fb923c',
    glowRgba: 'rgba(251, 146, 60, 0.12)',
    ringClass: 'border-orange-400/40',
    badgeBg: 'bg-orange-500/20'
  },
  {
    id: 'blacked',
    label: 'Blacked',
    dot: 'bg-violet-400',
    text: 'text-violet-200',
    pill: 'bg-violet-500/20 border-violet-400/50 text-violet-200 font-bold',
    accentHex: '#a78bfa',
    glowRgba: 'rgba(167, 139, 250, 0.12)',
    ringClass: 'border-violet-400/40',
    badgeBg: 'bg-violet-500/20'
  },
  {
    id: 'blackedraw',
    label: 'BlackedRaw',
    dot: 'bg-indigo-400',
    text: 'text-indigo-200',
    pill: 'bg-indigo-500/20 border-indigo-400/50 text-indigo-200 font-bold',
    accentHex: '#818cf8',
    glowRgba: 'rgba(129, 140, 248, 0.12)',
    ringClass: 'border-indigo-400/40',
    badgeBg: 'bg-indigo-500/20'
  }
];

// Homepage uses a curated mix of studio colors
const HOME_MIX_THEME = {
  accentHex: '#c084fc', // vibrant studio blend
  glowRgba: 'rgba(167, 139, 250, 0.08)',
  ringClass: 'border-white/20',
  badgeBg: 'bg-white/10',
  gradient: 'linear-gradient(90deg, #e879f9, #22d3ee, #fb923c, #a78bfa, #818cf8)'
};

// Vault uses a prominent premium gold theme
const VAULT_GOLD_THEME = {
  accentHex: '#f59e0b',
  glowRgba: 'rgba(245, 158, 11, 0.11)',
  ringClass: 'border-amber-400/40',
  badgeBg: 'bg-amber-500/20',
  gradient: 'linear-gradient(90deg, #fde68a, #f59e0b, #d97706)'
};

// ============================================================================
// STORAGE, CACHE & PARSERS
// ============================================================================
const thumbCache = new Map();
const thumbInFlight = new Map();

const readLocal = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeLocal = (key, val) => {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage quota or private-mode errors
  }
};

const cleanTitle = (s) =>
  String(s || '')
    .replace(/[\s\u00A0]*[-–—]+[\s\u00A0]*$/g, '')
    .trim();

const isPixhost = (url) =>
  /https?:\/\/(?:www\.)?pixhost\.to\/(gallery|show)\//i.test(String(url || ''));

/**
 * Upgrades a Pixhost thumbnail URL (tXX.pixhost.to/thumbs/...)
 * to its full-resolution image URL (imgXX.pixhost.to/images/...).
 */
const upgradePixhostUrl = (url) => {
  if (!url || typeof url !== 'string') return url;
  return url
    .replace(/\/\/t(\d+)\.pixhost\.to\/thumbs\//i, '//img$1.pixhost.to/images/')
    .replace(/\/thumbs\//i, '/images/');
};

async function fetchThumb(galleryUrl) {
  const clean = String(galleryUrl || '').trim();
  if (!isPixhost(clean)) return null;
  if (thumbCache.has(clean)) return thumbCache.get(clean);
  if (thumbInFlight.has(clean)) return thumbInFlight.get(clean);

  const task = (async () => {
    try {
      const endpoint = `${D1_API_BASE}/thumb?url=${encodeURIComponent(clean)}`;
      const res = await fetch(endpoint, { headers: { Accept: 'application/json' } });
      if (!res.ok) return null;
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        const data = await res.json();
        const rawUrl = data?.thumbnail || data?.thumb || data?.image || data?.url || null;
        if (rawUrl && rawUrl.startsWith('http')) {
          const result = {
            highRes: upgradePixhostUrl(rawUrl),
            fallback: rawUrl
          };
          thumbCache.set(clean, result);
          return result;
        }
      } else if (ct.startsWith('image/')) {
        const result = { highRes: endpoint, fallback: endpoint };
        thumbCache.set(clean, result);
        return result;
      }
      return null;
    } catch {
      return null;
    } finally {
      thumbInFlight.delete(clean);
    }
  })();

  thumbInFlight.set(clean, task);
  return task;
}

function parseCatalog(raw) {
  const lines = String(raw || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const items = [];
  const castMap = {};

  for (const line of lines) {
    const urls = line.match(/https?:\/\/[^\s]+/g) || [];
    const link = urls[0] || '';
    const galleryLink =
      urls[1] ||
      (link ? (link.includes('/gallery') ? link : `${link.replace(/\/+$/, '')}/gallery`) : '');

    let text = line;
    urls.forEach((u) => {
      text = text.replace(u, '');
    });
    text = cleanTitle(text);
    if (!text) continue;

    const lower = text.toLowerCase();
    let studio = 'other';
    if (lower.includes('vixen')) studio = 'vixen';
    else if (lower.includes('tushyraw') || lower.includes('tushy raw')) studio = 'tushyraw';
    else if (lower.includes('tushy')) studio = 'tushy';
    else if (lower.includes('blackedraw') || lower.includes('blacked raw')) studio = 'blackedraw';
    else if (lower.includes('blacked')) studio = 'blacked';

    const dateMatch = text.match(/\b(20\d{2}[./]\d{2}[./]\d{2}|\d{2}[./]\d{2}[./]20\d{2})\b/);
    const dateStr = dateMatch ? dateMatch[0].replace(/\./g, '-') : '2000-01-01';

    const body = text.replace(
      /^(Vixen|TushyRaw|Tushy|BlackedRaw|Blacked)\s+(\d{4}[./]\d{2}[./]\d{2}|\d{2}[./]\d{2}[./]20\d{4})\s*/i,
      ''
    );

    let performers = [];
    let sceneTitle = text;
    if (body.includes(' - ') || body.includes(' — ')) {
      const segs = body.split(/ - | — /);
      performers = segs[0]
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);
      sceneTitle = segs.slice(1).join(' - ').trim();
    } else if (body.includes(' ')) {
      const idx = body.indexOf(' ');
      performers = body
        .slice(0, idx)
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);
      sceneTitle = body.slice(idx + 1).trim();
    }

    const obj = {
      uid: `${items.length}-${link || galleryLink || text}`,
      id: link || galleryLink || text,
      filename: text,
      sceneTitle: cleanTitle(sceneTitle) || text,
      link,
      galleryLink,
      studio,
      dateStr,
      performers
    };
    items.push(obj);
    performers.forEach((p) => {
      if (!castMap[p]) castMap[p] = [];
      castMap[p].push(obj);
    });
  }
  return { items, castMap };
}

function matchesSearch(item, query, rating) {
  const tokens = String(query || '')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  if (!tokens.length) return true;

  const haystack = `${item.filename} ${item.performers.join(' ')} ${item.dateStr}`.toLowerCase();
  return tokens.every((t) => {
    if (t.startsWith('studio:')) return item.studio === t.slice(7);
    if (t.startsWith('performer:'))
      return item.performers.some((p) => p.toLowerCase().includes(t.slice(10)));
    if (t.startsWith('rating:>=')) return rating >= parseFloat(t.slice(9));
    if (t.startsWith('rating:')) return rating === parseFloat(t.slice(7));
    if (t === 'solo:true') return item.performers.length === 1;
    if (t === 'rated:true') return rating > 0;
    return haystack.includes(t);
  });
}

function sample(arr, n, seed = 0) {
  if (!arr.length) return [];
  const copy = [...arr];
  let s = (seed * 9301 + 49297) % 233280;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}

function emptyStore() {
  return {
    v: 2,
    backend: 'd1',
    updatedAt: new Date().toISOString(),
    favorites: [],
    watchLater: [],
    sceneRatings: {},
    sceneReviews: {},
    sceneRequests: [],
    followedPerformers: []
  };
}

// ============================================================================
// COMPONENTS
// ============================================================================
function PreviewFrame({ url, title, studio, accentHex, className = 'aspect-[16/10]' }) {
  const ref = useRef(null);
  const [imgPair, setImgPair] = useState(() => (isPixhost(url) ? thumbCache.get(url) || null : null));
  const [useFallback, setUseFallback] = useState(false);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    setUseFallback(false);
    setImgPair(isPixhost(url) ? thumbCache.get(url) || null : null);
  }, [url]);

  useEffect(() => {
    if (!isPixhost(url) || imgPair || failed) return;
    const node = ref.current;
    if (!node) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { rootMargin: '220px' }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [url, imgPair, failed]);

  useEffect(() => {
    if (!visible || !isPixhost(url) || imgPair || failed) return;
    let cancelled = false;
    fetchThumb(url).then((resolved) => {
      if (cancelled) return;
      if (resolved) setImgPair(resolved);
      else setFailed(true);
    });
    return () => {
      cancelled = true;
    };
  }, [visible, url, imgPair, failed]);

  const activeSrc = imgPair ? (useFallback ? imgPair.fallback : imgPair.highRes) : null;
  const meta = STUDIOS.find((s) => s.id === studio);

  const handleImgError = () => {
    if (imgPair && !useFallback && imgPair.fallback && imgPair.fallback !== imgPair.highRes) {
      setUseFallback(true);
    } else {
      setFailed(true);
    }
  };

  return (
    <div
      ref={ref}
      className={`relative overflow-hidden bg-[#0e0e12] flex items-center justify-center ${className}`}
    >
      {activeSrc && !failed ? (
        <img
          src={activeSrc}
          alt={title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={handleImgError}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div
          className="w-full h-full flex flex-col items-center justify-center p-5 text-center"
          style={{
            background: `radial-gradient(circle at 50% 25%, ${
              accentHex ? `${accentHex}1a` : 'rgba(255,255,255,0.04)'
            }, #0b0b0e 78%)`
          }}
        >
          <span
            className={`text-[10px] font-bold uppercase tracking-[0.2em] mb-2 ${
              meta?.text || 'text-zinc-400'
            }`}
          >
            {studio}
          </span>
          <p className="scene-title text-base font-bold text-zinc-100 line-clamp-2 leading-snug max-w-[85%]">
            {title}
          </p>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MAIN APP
// ============================================================================
export default function App() {
  // Data
  const [items, setItems] = useState([]);
  const [castMap, setCastMap] = useState({});
  const [loading, setLoading] = useState(true);

  // Sync & Vault
  const [profileId, setProfileId] = useState(PUBLIC_PROFILE);
  const [vaultUnlocked, setVaultUnlocked] = useState(false);
  const [vaultModalOpen, setVaultModalOpen] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [store, setStore] = useState(() => ({
    ...emptyStore(),
    ...readLocal(`atelier_state_${PUBLIC_PROFILE}`, {})
  }));
  const hydratedRef = useRef(false);

  // Navigation & Overlays
  const [view, setView] = useState('discover'); // discover | cast | library
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');
  const [activeScene, setActiveScene] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [toast, setToast] = useState(null);

  // Discover Filters & Shuffle
  const [query, setQuery] = useState('');
  const [studio, setStudio] = useState('all');
  const [sort, setSort] = useState('date_desc');
  const [limit, setLimit] = useState(BATCH_SIZE);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  // Cast State
  const [selectedPerf, setSelectedPerf] = useState(null);
  const [perfQuery, setPerfQuery] = useState('');
  const [perfStudio, setPerfStudio] = useState('all');
  const [perfCostar, setPerfCostar] = useState('all');

  // Library State
  const [libTab, setLibTab] = useState('watched'); // watched | queue | performers | inbox
  const [libView, setLibView] = useState('grid');
  const [libQuery, setLibQuery] = useState('');
  const [libFilterLiked, setLibFilterLiked] = useState(false);
  const [libSort, setLibSort] = useState('recent'); // recent | rating_desc | studio
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedFavPerformers, setSelectedFavPerformers] = useState([]);

  // Suggest Bar
  const [reqText, setReqText] = useState('');
  const [reqStudio, setReqStudio] = useState('vixen');

  const isVault = profileId === PRIVATE_PROFILE;
  const canEdit = isVault || vaultUnlocked;

  // Dynamic theme: specific studio on studio page, Gold in Vault, multi-studio mix on Homepage
  const activeStudioMeta = useMemo(
    () => (view === 'discover' ? STUDIOS.find((s) => s.id === studio) : null),
    [view, studio]
  );

  const isHomepage = view === 'discover' && studio === 'all' && !isVault;
  const accentHex = isVault
    ? VAULT_GOLD_THEME.accentHex
    : activeStudioMeta?.accentHex || HOME_MIX_THEME.accentHex;
  const glowRgba = isVault
    ? VAULT_GOLD_THEME.glowRgba
    : activeStudioMeta?.glowRgba || HOME_MIX_THEME.glowRgba;

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((t) => (t === msg ? null : t)), 2400);
  }, []);

  // Fetch catalog
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(CATALOG_URL);
        if (res.ok && !cancelled) {
          const parsed = parseCatalog(await res.text());
          setItems(parsed.items);
          setCastMap(parsed.castMap);
        }
      } catch {
        // Offline / fallback
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Pull state from Cloudflare D1
  const pullCloud = useCallback(async (target) => {
    try {
      const res = await fetch(`${D1_API_BASE}/state/${encodeURIComponent(target)}?t=${Date.now()}`, {
        cache: 'no-store'
      });
      if (res.ok) {
        const data = await res.json();
        const remote = data?.state || data?.data?.state || data;
        if (remote && typeof remote === 'object') {
          const merged = { ...emptyStore(), ...remote };
          setStore(merged);
          writeLocal(`atelier_state_${target}`, merged);
        }
      }
    } catch {
      // Keep local mirror
    } finally {
      hydratedRef.current = true;
    }
  }, []);

  useEffect(() => {
    pullCloud(profileId);
  }, [profileId, pullCloud]);

  // Keep selected favourite performers synced with followed list
  useEffect(() => {
    setSelectedFavPerformers((prev) => {
      const followed = store.followedPerformers || [];
      const kept = prev.filter((p) => followed.includes(p));
      if (prev.length === 0 && followed.length > 0) return followed;
      return kept;
    });
  }, [store.followedPerformers]);

  const mutateStore = useCallback(
    (fn) => {
      setStore((prev) => {
        const next = {
          ...(typeof fn === 'function' ? fn(prev) : fn),
          updatedAt: new Date().toISOString()
        };
        writeLocal(`atelier_state_${profileId}`, next);
        if (hydratedRef.current) {
          fetch(`${D1_API_BASE}/state/${encodeURIComponent(profileId)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              profile_id: profileId,
              state: next,
              updated_at: next.updatedAt
            })
          }).catch(() => {});
        }
        return next;
      });
    },
    [profileId]
  );

  // Global Shortcuts
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((o) => !o);
        return;
      }
      if (e.key === 'Escape') {
        setCommandOpen(false);
        setActiveScene(null);
        setVaultModalOpen(false);
        return;
      }
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === '/') {
        e.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Actions
  const toggleWatched = useCallback(
    (link) => {
      if (!link) return;
      const exists = store.favorites.includes(link);
      if (exists && !canEdit) return notify('Unlock Vault to remove items');
      mutateStore((s) => ({
        ...s,
        favorites: exists ? s.favorites.filter((l) => l !== link) : [link, ...s.favorites]
      }));
      notify(exists ? 'Removed from Liked' : 'Added to Liked');
    },
    [store.favorites, canEdit, mutateStore, notify]
  );

  const toggleQueue = useCallback(
    (link) => {
      if (!link) return;
      const exists = store.watchLater.includes(link);
      if (exists && !canEdit) return notify('Unlock Vault to remove items');
      mutateStore((s) => ({
        ...s,
        watchLater: exists ? s.watchLater.filter((l) => l !== link) : [link, ...s.watchLater]
      }));
      notify(exists ? 'Removed from Queue' : 'Saved to Watch Later');
    },
    [store.watchLater, canEdit, mutateStore, notify]
  );

  const rateScene = useCallback(
    (key, score) => {
      if (!key) return;
      mutateStore((s) => {
        const next = { ...s.sceneRatings };
        if (next[key] === score) delete next[key];
        else next[key] = score;
        return { ...s, sceneRatings: next };
      });
      notify(store.sceneRatings[key] === score ? 'Rating cleared' : `Rated ${score} / 10`);
    },
    [store.sceneRatings, mutateStore, notify]
  );

  const saveNote = useCallback(
    (key, text) => {
      const clean = text.trim();
      if (!clean) return;
      mutateStore((s) => ({
        ...s,
        sceneReviews: {
          ...s.sceneReviews,
          [key]: [...(s.sceneReviews[key] || []), clean]
        }
      }));
      setNoteDraft('');
      notify('Note saved');
    },
    [mutateStore, notify]
  );

  const deleteNote = useCallback(
    (key, idx) => {
      if (!canEdit) return notify('Unlock Vault to delete notes');
      mutateStore((s) => {
        const updated = (s.sceneReviews[key] || []).filter((_, i) => i !== idx);
        const next = { ...s.sceneReviews };
        if (updated.length) next[key] = updated;
        else delete next[key];
        return { ...s, sceneReviews: next };
      });
    },
    [canEdit, mutateStore, notify]
  );

  const toggleFollow = useCallback(
    (name) => {
      const exists = store.followedPerformers.includes(name);
      mutateStore((s) => ({
        ...s,
        followedPerformers: exists
          ? s.followedPerformers.filter((p) => p !== name)
          : [name, ...s.followedPerformers]
      }));
      setSelectedFavPerformers((prev) =>
        exists ? prev.filter((p) => p !== name) : [name, ...prev]
      );
      notify(exists ? `Removed ${name} from Favourites` : `Added ${name} to Favourites`);
    },
    [store.followedPerformers, mutateStore, notify]
  );

  const submitSuggestion = useCallback(() => {
    const clean = reqText.trim();
    if (!clean) return;
    const entry = {
      id: `req-${Date.now()}`,
      text: clean,
      studio: reqStudio,
      status: 'new',
      createdAt: new Date().toISOString()
    };
    mutateStore((s) => ({ ...s, sceneRequests: [entry, ...(s.sceneRequests || [])] }));
    setReqText('');
    notify('Sent to Vault inbox');
  }, [reqText, reqStudio, mutateStore, notify]);

  const checkPasscode = (val) => {
    setPasscode(val);
    if (val.trim() === VAULT_PASSCODE) {
      setVaultUnlocked(true);
      setProfileId(PRIVATE_PROFILE);
      setVaultModalOpen(false);
      setPasscode('');
      notify('Vault unlocked');
    }
  };

  const copyToClipboard = (text, label = 'Copied') => {
    navigator.clipboard?.writeText(text).catch(() => {});
    notify(label);
  };

  const handleShuffle = () => {
    setShuffleSeed((s) => s + 1);
    setSort('shuffle');
    setLimit(BATCH_SIZE);
    notify('Catalog shuffled');
  };

  // Derived Datasets
  const filteredDiscover = useMemo(() => {
    const list = items.filter((item) => {
      if (studio !== 'all' && item.studio !== studio) return false;
      // Search query only applies when inside a studio page
      if (studio !== 'all' && query.trim()) {
        return matchesSearch(item, query, store.sceneRatings[item.link || item.id] || 0);
      }
      return true;
    });
    if (sort === 'shuffle') {
      return sample(list, list.length, shuffleSeed || 1);
    }
    return [...list].sort((a, b) => b.dateStr.localeCompare(a.dateStr));
  }, [items, studio, query, sort, shuffleSeed, store.sceneRatings]);

  const luckyRow = useMemo(() => sample(items, 4, shuffleSeed + 7), [items, shuffleSeed]);

  const onThisDay = useMemo(() => {
    const d = new Date();
    const suffix = `-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return items.filter((i) => i.dateStr.endsWith(suffix)).slice(0, 4);
  }, [items]);

  const commandResults = useMemo(() => {
    if (!commandQuery.trim()) return [];
    return items
      .filter((i) => matchesSearch(i, commandQuery, store.sceneRatings[i.link || i.id] || 0))
      .slice(0, 12);
  }, [items, commandQuery, store.sceneRatings]);

  const watchedUnion = useMemo(() => {
    const rated = items
      .filter((i) => (store.sceneRatings[i.link || i.id] || 0) > 0 && i.link)
      .map((i) => i.link);
    return Array.from(new Set([...store.favorites, ...rated]));
  }, [items, store.favorites, store.sceneRatings]);

  const libraryItems = useMemo(() => {
    const links = libTab === 'watched' ? watchedUnion : store.watchLater;
    const byLink = new Map(items.filter((i) => i.link).map((i) => [i.link, i]));
    let list = links
      .map((l) => byLink.get(l))
      .filter(Boolean)
      .filter((i) => matchesSearch(i, libQuery, store.sceneRatings[i.link || i.id] || 0));

    if (libFilterLiked) {
      list = list.filter((i) => store.favorites.includes(i.link));
    }

    if (libSort === 'rating_desc') {
      list = [...list].sort(
        (a, b) =>
          (store.sceneRatings[b.link || b.id] || 0) -
          (store.sceneRatings[a.link || a.id] || 0)
      );
    } else if (libSort === 'studio') {
      list = [...list].sort(
        (a, b) => a.studio.localeCompare(b.studio) || a.sceneTitle.localeCompare(b.sceneTitle)
      );
    }
    // 'recent' preserves the insertion order in favorites / watchLater
    return list;
  }, [
    items,
    libTab,
    watchedUnion,
    store.watchLater,
    store.favorites,
    libQuery,
    libFilterLiked,
    libSort,
    store.sceneRatings
  ]);

  const castList = useMemo(() => {
    const q = perfQuery.toLowerCase().trim();
    return Object.keys(castMap)
      .filter((n) => !q || n.toLowerCase().includes(q))
      .map((name) => ({
        name,
        count: castMap[name].length,
        followed: store.followedPerformers.includes(name)
      }))
      .sort((a, b) => (a.followed !== b.followed ? (a.followed ? -1 : 1) : b.count - a.count));
  }, [castMap, perfQuery, store.followedPerformers]);

  const perfStudios = useMemo(() => {
    if (!selectedPerf) return [];
    const counts = {};
    (castMap[selectedPerf] || []).forEach((s) => {
      counts[s.studio] = (counts[s.studio] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([id, count]) => ({ id, count }))
      .sort((a, b) => b.count - a.count);
  }, [selectedPerf, castMap]);

  const perfCostars = useMemo(() => {
    if (!selectedPerf) return [];
    const counts = {};
    (castMap[selectedPerf] || []).forEach((s) => {
      if (perfStudio !== 'all' && s.studio !== perfStudio) return;
      s.performers.forEach((p) => {
        if (p !== selectedPerf) {
          counts[p] = (counts[p] || 0) + 1;
        }
      });
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [selectedPerf, castMap, perfStudio]);

  const activePerfScenes = useMemo(() => {
    if (!selectedPerf) return [];
    return (castMap[selectedPerf] || []).filter((s) => {
      if (perfStudio !== 'all' && s.studio !== perfStudio) return false;
      if (perfCostar !== 'all' && !s.performers.includes(perfCostar)) return false;
      return true;
    });
  }, [selectedPerf, castMap, perfStudio, perfCostar]);

  const favPerformersFiltered = useMemo(() => {
    const q = libQuery.toLowerCase().trim();
    return (store.followedPerformers || []).filter((n) => !q || n.toLowerCase().includes(q));
  }, [store.followedPerformers, libQuery]);

  const exportMessage = useMemo(() => {
    const list = selectedFavPerformers.length ? selectedFavPerformers : [];
    return `my favourite performers are : ${list.join(', ')}`;
  }, [selectedFavPerformers]);

  const handleExport = () => {
    const list = selectedIds.length
      ? libraryItems.filter((i) => selectedIds.includes(i.id))
      : libraryItems;
    const lines = list
      .map((i) => `${i.studio.toUpperCase()} - ${i.sceneTitle} | ${i.link}`)
      .filter(Boolean);
    if (!lines.length) return notify('No items to export');
    copyToClipboard(lines.join('\n'), `Exported ${lines.length} items to clipboard`);
  };

  // ============================================================================
  // SCENE CARD
  // ============================================================================
  const SceneCard = ({ item, selectable = false }) => {
    const key = item.link || item.id;
    const rating = store.sceneRatings[key] || 0;
    const isFav = store.favorites.includes(item.link);
    const isQueued = store.watchLater.includes(item.link);
    const notesCount = (store.sceneReviews[key] || []).length;
    const isSelected = selectedIds.includes(item.id);
    const st = STUDIOS.find((s) => s.id === item.studio);

    return (
      <article
        className={`group rounded-2xl border overflow-hidden flex flex-col transition-all duration-300 ${
          isFav
            ? 'bg-[#1a1116] border-rose-500/50 ring-1 ring-rose-500/30 shadow-[0_6px_22px_rgba(244,63,94,0.12)]'
            : isSelected
            ? 'bg-[#15151b] ring-1'
            : 'bg-[#121216] border-white/[0.1] hover:border-white/[0.24] hover:bg-[#17171d]'
        }`}
        style={
          !isFav && isSelected
            ? { borderColor: accentHex, boxShadow: `0 0 0 1px ${accentHex}55` }
            : undefined
        }
      >
        <div onClick={() => setActiveScene(item)} className="relative cursor-pointer">
          <PreviewFrame
            url={item.galleryLink}
            title={item.sceneTitle}
            studio={item.studio}
            accentHex={st?.accentHex || accentHex}
          />

          <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-[2px]">
            <a
              href={item.link || '#'}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="px-3.5 py-2 rounded-xl bg-white text-zinc-950 text-xs font-extrabold flex items-center gap-1.5 hover:scale-[1.03] transition"
            >
              <Play className="w-3.5 h-3.5 fill-zinc-950" /> Watch
            </a>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveScene(item);
              }}
              className="px-3 py-2 rounded-xl bg-zinc-900/95 text-white border border-white/25 text-xs font-bold hover:bg-zinc-800 transition"
            >
              Inspect
            </button>
          </div>

          {isFav && (
            <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-rose-600/95 text-white text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 shadow">
              <Heart className="w-2.5 h-2.5 fill-white" /> Liked
            </span>
          )}

          {rating > 0 && (
            <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/85 backdrop-blur-md border border-amber-400/50 text-amber-300 text-[11px] font-extrabold flex items-center gap-1">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {rating}
            </span>
          )}

          {selectable && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedIds((prev) =>
                  prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [...prev, item.id]
                );
              }}
              className={`absolute ${isFav ? 'bottom-2.5 left-2.5' : 'top-2.5 left-2.5'} p-1.5 rounded-lg bg-black/80 border border-white/25 text-white`}
            >
              {isSelected ? (
                <CheckSquare className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Square className="w-3.5 h-3.5 opacity-80" />
              )}
            </button>
          )}
        </div>

        <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                  st?.pill || 'bg-zinc-800 border-zinc-600 text-zinc-200'
                }`}
              >
                {item.studio}
              </span>
              <span className="text-[11px] font-semibold text-zinc-400 tabular-nums">
                {item.dateStr}
              </span>
            </div>

            <h3
              onClick={() => setActiveScene(item)}
              className="scene-title text-[17px] font-bold text-white leading-snug line-clamp-2 cursor-pointer group-hover:text-zinc-100 transition"
            >
              {item.sceneTitle}
            </h3>

            <p className="text-xs font-medium text-zinc-300 line-clamp-1">
              {item.performers.length > 0 ? (
                item.performers.map((p, idx) => (
                  <React.Fragment key={p + idx}>
                    {idx > 0 && ', '}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPerf(p);
                        setView('cast');
                      }}
                      className="hover:text-white hover:underline transition"
                    >
                      {p}
                    </button>
                  </React.Fragment>
                ))
              ) : (
                <span className="italic text-zinc-500">Solo / Unlisted</span>
              )}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-white/[0.09]">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => toggleWatched(item.link)}
                className={`p-1.5 rounded-lg border transition ${
                  isFav
                    ? 'text-rose-300 bg-rose-500/20 border-rose-500/40'
                    : 'text-zinc-400 border-transparent hover:text-white hover:bg-white/10'
                }`}
                title="Like / Watched"
              >
                <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-rose-400 text-rose-400' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => toggleQueue(item.link)}
                className={`p-1.5 rounded-lg border transition ${
                  isQueued
                    ? 'text-sky-300 bg-sky-500/20 border-sky-500/40'
                    : 'text-zinc-400 border-transparent hover:text-white hover:bg-white/10'
                }`}
                title="Watch Later"
              >
                <Clock className="w-3.5 h-3.5" />
              </button>
              {notesCount > 0 && (
                <span className="inline-flex items-center gap-1 px-1.5 text-[11px] font-bold text-zinc-300">
                  <MessageSquare className="w-3 h-3" /> {notesCount}
                </span>
              )}
            </div>

            <a
              href={item.galleryLink}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold flex items-center gap-1.5 border transition hover:brightness-110"
              style={{
                color: st?.accentHex || '#fde68a',
                backgroundColor: `${st?.accentHex || '#fbbf24'}1f`,
                borderColor: `${st?.accentHex || '#fbbf24'}66`
              }}
              title="Open Gallery"
            >
              <Images className="w-3.5 h-3.5" />
              <span>Gallery</span>
            </a>
          </div>
        </div>
      </article>
    );
  };

  const navItems = [
    { id: 'discover', label: 'Discover', icon: Compass },
    { id: 'cast', label: 'Cast', icon: Users },
    { id: 'library', label: 'Library', icon: Bookmark, badge: watchedUnion.length }
  ];

  const handleAdminDotClick = () => {
    if (isVault) {
      setProfileId(PUBLIC_PROFILE);
      setVaultUnlocked(false);
      notify('Vault locked');
    } else {
      setVaultModalOpen(true);
    }
  };

  // ============================================================================
  // SHELL
  // ============================================================================
  return (
    <div className="min-h-screen bg-[#0a0a0c] text-zinc-100 font-sans selection:bg-white selection:text-zinc-950 flex relative overflow-x-clip">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@600;700&display=swap');
        .scene-title {
          font-family: 'Space Grotesk', ui-sans-serif, system-ui, -apple-system, sans-serif;
          letter-spacing: -0.025em;
        }
        .studio-mix-text {
          background: linear-gradient(90deg, #e879f9, #22d3ee, #fb923c, #a78bfa, #818cf8);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .vault-gold-text {
          background: linear-gradient(90deg, #fef08a, #f59e0b, #d97706);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      `}</style>

      {/* Subtle Ambient Page Glow (toned down) */}
      <div
        className="pointer-events-none fixed inset-0 z-0 transition-all duration-700"
        style={{
          '--studio-accent': accentHex,
          '--studio-glow': glowRgba,
          background: isHomepage
            ? `radial-gradient(ellipse 35% 30% at 20% 0%, rgba(232,121,249,0.06), transparent 70%),
               radial-gradient(ellipse 35% 30% at 50% 0%, rgba(34,211,238,0.06), transparent 70%),
               radial-gradient(ellipse 35% 30% at 80% 0%, rgba(251,146,60,0.06), transparent 70%)`
            : `radial-gradient(ellipse 60% 35% at 50% -5%, ${glowRgba}, transparent 70%)`
        }}
      />

      {/* Desktop Sidebar Rail */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 sticky top-0 h-screen border-r border-white/[0.1] bg-[#0c0c0f]/95 backdrop-blur-xl px-4 py-6 justify-between z-20">
        <div className="space-y-7">
          {/* Brand + Admin Dot */}
          <div className="flex items-center justify-between px-2">
            <button
              type="button"
              onClick={() => {
                setView('discover');
                setStudio('all');
                setSelectedPerf(null);
              }}
              className="flex items-center gap-3 group text-left"
            >
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center border-2 transition"
                style={{
                  backgroundColor: `${accentHex}22`,
                  borderColor: `${accentHex}88`,
                  color: accentHex
                }}
              >
                {isVault ? <Crown className="w-4 h-4" /> : <Film className="w-4 h-4" />}
              </div>
              <div>
                <p className="text-base font-black tracking-tight leading-none text-white">
                  VXN{' '}
                  <span
                    className={
                      isVault ? 'vault-gold-text' : isHomepage ? 'studio-mix-text' : ''
                    }
                    style={!isVault && !isHomepage ? { color: accentHex } : undefined}
                  >
                    Watch
                  </span>
                </p>
                <p className="text-[10px] font-bold text-zinc-400 mt-1">
                  {isVault ? 'Gold Vault' : 'Studio catalog'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={handleAdminDotClick}
              title={isVault ? 'Lock Vault' : 'Unlock Vault'}
              aria-label={isVault ? 'Lock Vault' : 'Unlock Vault'}
              className="p-2 rounded-full hover:bg-white/[0.08] transition"
            >
              <span
                className={`block w-2.5 h-2.5 rounded-full transition-all ${
                  isVault
                    ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.75)]'
                    : 'bg-zinc-500 hover:bg-zinc-200'
                }`}
              />
            </button>
          </div>

          {/* Global Search Trigger */}
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-zinc-900 border border-white/[0.14] hover:border-white/30 text-xs font-bold text-zinc-200 hover:text-white transition"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5" /> Global Search...
            </span>
            <kbd className="px-1.5 py-0.5 rounded bg-white/[0.1] text-[10px] font-mono text-zinc-200">
              ⌘K
            </kbd>
          </button>

          {/* Nav Links */}
          <nav className="space-y-1">
            {navItems.map(({ id, label, icon: Icon, badge }) => {
              const active = view === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setView(id);
                    if (id !== 'cast') setSelectedPerf(null);
                  }}
                  className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition ${
                    active
                      ? 'text-white border'
                      : 'text-zinc-300 hover:text-white hover:bg-white/[0.06]'
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: `${accentHex}24`,
                          borderColor: `${accentHex}66`
                        }
                      : undefined
                  }
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" style={active ? { color: accentHex } : undefined} />
                    {label}
                  </span>
                  {badge > 0 && (
                    <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-white/[0.14] text-white tabular-nums">
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Studio Shortcuts */}
          <div className="space-y-2 pt-4 border-t border-white/[0.08]">
            <div className="flex items-center justify-between px-3">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-zinc-400">
                Studios
              </p>
              {studio !== 'all' && (
                <button
                  type="button"
                  onClick={() => {
                    setStudio('all');
                    setQuery('');
                  }}
                  className="text-[10px] font-bold text-zinc-300 hover:text-white"
                >
                  Reset
                </button>
              )}
            </div>
            <div className="space-y-0.5">
              {STUDIOS.map((s) => {
                const isSelectedStudio = view === 'discover' && studio === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setView('discover');
                      setStudio(studio === s.id ? 'all' : s.id);
                      setQuery('');
                      setLimit(BATCH_SIZE);
                    }}
                    className={`w-full px-3 py-1.5 rounded-lg text-xs flex items-center justify-between transition ${
                      isSelectedStudio
                        ? 'text-white font-extrabold'
                        : 'text-zinc-300 font-semibold hover:text-white hover:bg-white/[0.05]'
                    }`}
                    style={
                      isSelectedStudio
                        ? {
                            backgroundColor: `${s.accentHex}24`,
                            boxShadow: `inset 3px 0 0 ${s.accentHex}`
                          }
                        : undefined
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      <span className={`w-2 h-2 rounded-full ${s.dot}`} />
                      {s.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* VXN Gallery Shoutout */}
        <a
          href={VXN_GALLERY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group rounded-2xl border p-3.5 transition hover:border-white/30"
          style={{
            borderColor: `${accentHex}55`,
            background: `linear-gradient(135deg, ${accentHex}18, rgba(17,17,21,0.98))`
          }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{
                backgroundColor: `${accentHex}2b`,
                color: accentHex
              }}
            >
              <Images className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-extrabold tracking-wide flex items-center gap-1 text-white">
                VXN GALLERY <ExternalLink className="w-3 h-3 opacity-80" />
              </p>
              <p className="text-[10px] font-medium text-zinc-300 truncate">
                Full-res photo companion
              </p>
            </div>
          </div>
        </a>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 border-b border-white/[0.1] bg-[#0a0a0c]/95 backdrop-blur-xl flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setView('discover');
              setStudio('all');
            }}
            className="flex items-center gap-2 font-black text-base tracking-tight"
          >
            {isVault ? (
              <Crown className="w-4 h-4 text-amber-400" />
            ) : (
              <Film className="w-4 h-4" style={{ color: accentHex }} />
            )}
            <span className="text-white">
              VXN{' '}
              <span
                className={
                  isVault ? 'vault-gold-text' : isHomepage ? 'studio-mix-text' : ''
                }
                style={!isVault && !isHomepage ? { color: accentHex } : undefined}
              >
                Watch
              </span>
            </span>
          </button>

          <div className="flex items-center gap-2">
            <a
              href={VXN_GALLERY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 rounded-xl border text-[11px] font-extrabold flex items-center gap-1"
              style={{
                color: accentHex,
                borderColor: `${accentHex}66`,
                backgroundColor: `${accentHex}1c`
              }}
            >
              <Images className="w-3.5 h-3.5" /> Gallery
            </a>
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="p-2 rounded-xl bg-zinc-900 border border-white/[0.14] text-zinc-100"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleAdminDotClick}
              aria-label={isVault ? 'Lock Vault' : 'Unlock Vault'}
              className="p-2.5 rounded-full hover:bg-white/[0.08]"
            >
              <span
                className={`block w-2.5 h-2.5 rounded-full ${
                  isVault
                    ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.75)]'
                    : 'bg-zinc-500'
                }`}
              />
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-7 pb-28 lg:pb-16">
          {loading ? (
            <div className="py-36 flex flex-col items-center gap-3 text-zinc-400">
              <div
                className="w-7 h-7 rounded-full border-2 border-zinc-800 animate-spin"
                style={{ borderTopColor: accentHex }}
              />
              <span className="text-xs font-bold">Loading catalog...</span>
            </div>
          ) : view === 'discover' ? (
            <div className="space-y-9">
              {/* Header: Clean homepage (only Shuffle), Search on Studio pages */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                    {isVault ? (
                      <span className="vault-gold-text">Vault</span>
                    ) : activeStudioMeta ? (
                      <span style={{ color: activeStudioMeta.accentHex }}>
                        {activeStudioMeta.label}
                      </span>
                    ) : (
                      <span className="studio-mix-text">VXN Watch</span>
                    )}
                  </h1>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Search input ONLY in Studio pages */}
                  {studio !== 'all' && (
                    <div className="relative flex-1 sm:flex-none sm:w-64">
                      <SlidersHorizontal className="w-3.5 h-3.5 absolute left-3 top-2.5 text-zinc-400" />
                      <input
                        type="text"
                        value={query}
                        onChange={(e) => {
                          setQuery(e.target.value);
                          setLimit(BATCH_SIZE);
                        }}
                        placeholder={`Search ${activeStudioMeta?.label || 'studio'}...`}
                        className="w-full pl-9 pr-3 py-2 rounded-xl bg-zinc-900 border border-white/[0.16] text-xs font-semibold text-white placeholder-zinc-400 focus:outline-none focus:border-white/40"
                      />
                    </div>
                  )}

                  {/* Shuffle Button kept on homepage & studio pages */}
                  <button
                    type="button"
                    onClick={handleShuffle}
                    className="px-4 py-2 rounded-xl border-2 text-xs font-extrabold flex items-center gap-1.5 transition active:scale-95 hover:brightness-110"
                    style={{
                      backgroundColor: `${accentHex}24`,
                      borderColor: `${accentHex}88`,
                      color: '#ffffff'
                    }}
                  >
                    <Shuffle className="w-3.5 h-3.5" style={{ color: accentHex }} /> Shuffle
                  </button>
                </div>
              </div>

              {/* Mobile Studio Pills */}
              <div className="flex lg:hidden items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                <button
                  type="button"
                  onClick={() => {
                    setStudio('all');
                    setQuery('');
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border shrink-0 ${
                    studio === 'all'
                      ? 'bg-white text-zinc-950 border-white'
                      : 'bg-zinc-900 border-white/[0.14] text-zinc-200'
                  }`}
                >
                  All
                </button>
                {STUDIOS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setStudio(studio === s.id ? 'all' : s.id);
                      setQuery('');
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border shrink-0 ${
                      studio === s.id ? s.pill : 'bg-zinc-900 border-white/[0.14] text-zinc-200'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {/* On This Day */}
              {studio === 'all' && onThisDay.length > 0 && (
                <section className="space-y-4">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-zinc-200">
                    <Calendar className="w-3.5 h-3.5" style={{ color: accentHex }} />
                    On This Day
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {onThisDay.map((item) => (
                      <SceneCard key={`otd-${item.uid}`} item={item} />
                    ))}
                  </div>
                </section>
              )}

              {/* Catalog Grid */}
              <section className="space-y-4">
                <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-zinc-200">
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5" style={{ color: accentHex }} />
                    {sort === 'shuffle'
                      ? `Shuffled Catalog (${filteredDiscover.length})`
                      : studio !== 'all'
                      ? `${activeStudioMeta?.label || studio} (${filteredDiscover.length})`
                      : 'Latest Releases'}
                  </span>
                </div>

                {filteredDiscover.length === 0 ? (
                  <div className="py-24 rounded-2xl border border-dashed border-white/20 text-center text-sm font-bold text-zinc-400">
                    No titles match your search.
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                      {filteredDiscover.slice(0, limit).map((item) => (
                        <SceneCard key={item.uid} item={item} />
                      ))}
                    </div>
                    {limit < filteredDiscover.length && (
                      <div className="flex justify-center pt-4">
                        <button
                          type="button"
                          onClick={() => setLimit((c) => c + BATCH_SIZE)}
                          className="px-6 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/25 text-xs font-extrabold text-white transition"
                        >
                          Load More ({filteredDiscover.length - limit} remaining)
                        </button>
                      </div>
                    )}
                  </>
                )}
              </section>

              {/* Random Picks */}
              {studio === 'all' && luckyRow.length > 0 && (
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-200 flex items-center gap-2">
                      <Shuffle className="w-3.5 h-3.5 text-emerald-400" />
                      Random Picks
                    </span>
                    <button
                      type="button"
                      onClick={handleShuffle}
                      className="text-xs font-bold text-zinc-300 hover:text-white transition"
                    >
                      Shuffle again
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {luckyRow.map((item) => (
                      <SceneCard key={`lucky-${item.uid}`} item={item} />
                    ))}
                  </div>
                </section>
              )}

              {/* VXN Gallery Shoutout Banner */}
              <section
                className="rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                style={{
                  borderColor: `${accentHex}55`,
                  background: `linear-gradient(120deg, ${accentHex}18, #111115 65%)`
                }}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: `${accentHex}2b`,
                      color: accentHex
                    }}
                  >
                    <Images className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-black tracking-wide uppercase text-white">
                      VXN Gallery
                    </p>
                    <p className="text-xs font-medium text-zinc-300">
                      Browse high-resolution sets and gallery dumps on the companion site.
                    </p>
                  </div>
                </div>
                <a
                  href={VXN_GALLERY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-white text-zinc-950 text-xs font-extrabold flex items-center justify-center gap-1.5 hover:bg-zinc-200 transition shrink-0"
                >
                  Open VXN Gallery <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </section>

              {/* Public Suggestion Strip */}
              {!isVault && (
                <section className="rounded-2xl border border-white/[0.1] bg-[#121216] p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="sm:w-44 shrink-0">
                    <p className="text-sm font-extrabold text-white">Suggest a Scene</p>
                    <p className="text-xs font-medium text-zinc-400">Sent privately to Vault.</p>
                  </div>
                  <div className="flex-1 flex flex-col sm:flex-row gap-2">
                    <select
                      value={reqStudio}
                      onChange={(e) => setReqStudio(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-zinc-950 border border-white/15 text-xs font-bold text-zinc-100"
                    >
                      {STUDIOS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={reqText}
                      onChange={(e) => setReqText(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && submitSuggestion()}
                      placeholder="Title, performer, or broken link..."
                      className="flex-1 px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/15 text-xs font-semibold text-white placeholder-zinc-400 focus:outline-none focus:border-white/35"
                    />
                    <button
                      type="button"
                      onClick={submitSuggestion}
                      disabled={!reqText.trim()}
                      className="px-4 py-2 rounded-xl bg-white text-zinc-950 disabled:bg-zinc-800 disabled:text-zinc-500 text-xs font-extrabold flex items-center justify-center gap-1.5 transition"
                    >
                      <Send className="w-3.5 h-3.5" /> Send
                    </button>
                  </div>
                </section>
              )}
            </div>
          ) : view === 'cast' ? (
            selectedPerf ? (
              <div className="space-y-6">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPerf(null);
                    setPerfStudio('all');
                    setPerfCostar('all');
                  }}
                  className="text-xs font-bold text-zinc-300 hover:text-white flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Cast Directory
                </button>

                <div className="rounded-2xl border border-white/[0.12] bg-[#121216] p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3 flex-wrap">
                        <h1 className="scene-title text-3xl font-bold text-white">
                          {selectedPerf}
                        </h1>
                        <button
                          type="button"
                          onClick={() => toggleFollow(selectedPerf)}
                          className={`px-3 py-1.5 rounded-full border text-xs font-extrabold flex items-center gap-1.5 transition ${
                            store.followedPerformers.includes(selectedPerf)
                              ? 'bg-rose-500/20 border-rose-500/50 text-rose-200'
                              : 'border-white/20 text-zinc-200 hover:text-white'
                          }`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              store.followedPerformers.includes(selectedPerf) ? 'fill-rose-400' : ''
                            }`}
                          />
                          {store.followedPerformers.includes(selectedPerf)
                            ? 'Favourite'
                            : 'Add Favourite'}
                        </button>
                      </div>
                      <p className="text-xs font-semibold text-zinc-400 mt-1">
                        {activePerfScenes.length} of {(castMap[selectedPerf] || []).length} scenes
                        indexed
                      </p>
                    </div>

                    {(perfStudio !== 'all' || perfCostar !== 'all') && (
                      <button
                        type="button"
                        onClick={() => {
                          setPerfStudio('all');
                          setPerfCostar('all');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-xs font-bold text-zinc-200 transition w-fit"
                      >
                        Reset Filters
                      </button>
                    )}
                  </div>

                  {/* Filters: Studios & Co-stars */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-4 border-t border-white/[0.08]">
                    {/* Studio Filter Pills */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() => {
                          setPerfStudio('all');
                          setPerfCostar('all');
                        }}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                          perfStudio === 'all'
                            ? 'bg-white text-zinc-950 border-white'
                            : 'bg-zinc-900 border-white/[0.14] text-zinc-300 hover:text-white'
                        }`}
                      >
                        All Studios ({(castMap[selectedPerf] || []).length})
                      </button>
                      {perfStudios.map(({ id, count }) => {
                        const st = STUDIOS.find((s) => s.id === id);
                        const active = perfStudio === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => {
                              setPerfStudio(active ? 'all' : id);
                              setPerfCostar('all');
                            }}
                            className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                              active
                                ? st?.pill || 'bg-white/20 border-white/40 text-white'
                                : 'bg-zinc-900 border-white/[0.14] text-zinc-300 hover:text-white'
                            }`}
                          >
                            {st?.label || id} ({count})
                          </button>
                        );
                      })}
                    </div>

                    {/* Co-star Filter Dropdown */}
                    {perfCostars.length > 0 && (
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400">
                          Co-star
                        </span>
                        <select
                          value={perfCostar}
                          onChange={(e) => setPerfCostar(e.target.value)}
                          className="px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/15 text-xs font-bold text-white focus:outline-none focus:border-white/35 max-w-[200px]"
                        >
                          <option value="all">All Co-stars ({perfCostars.length})</option>
                          {perfCostars.map(({ name, count }) => (
                            <option key={name} value={name}>
                              {name} ({count})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                </div>

                {activePerfScenes.length === 0 ? (
                  <div className="py-20 rounded-2xl border border-dashed border-white/15 text-center text-sm font-bold text-zinc-400">
                    No scenes match the selected studio and co-star filters.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {activePerfScenes.map((s) => (
                      <SceneCard key={s.uid} item={s} />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-black text-white">Cast Directory</h1>
                    <p className="text-xs font-semibold text-zinc-400 mt-1">
                      {castList.length} performers · Tap heart to save to Favourites.
                    </p>
                  </div>
                  <input
                    type="text"
                    value={perfQuery}
                    onChange={(e) => setPerfQuery(e.target.value)}
                    placeholder="Search performers..."
                    className="sm:w-72 px-3.5 py-2 rounded-xl bg-zinc-900 border border-white/[0.14] text-xs font-semibold text-white placeholder-zinc-400 focus:outline-none focus:border-white/35"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {castList.slice(0, 120).map((p) => (
                    <div
                      key={p.name}
                      onClick={() => setSelectedPerf(p.name)}
                      className="p-4 rounded-2xl border border-white/[0.1] bg-[#121216] hover:bg-[#18181f] hover:border-white/[0.24] text-left transition flex flex-col justify-between gap-3 cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="scene-title text-lg font-bold text-white leading-snug">
                          {p.name}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFollow(p.name);
                          }}
                          className="p-1 rounded-lg hover:bg-white/10 transition"
                          title={p.followed ? 'Remove favourite' : 'Add favourite'}
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              p.followed ? 'text-rose-400 fill-rose-400' : 'text-zinc-400'
                            }`}
                          />
                        </button>
                      </div>
                      <span className="text-[11px] font-bold text-zinc-400">{p.count} scenes</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-900 border border-white/[0.12] w-fit flex-wrap">
                  {[
                    { id: 'watched', label: `Watched (${watchedUnion.length})` },
                    { id: 'queue', label: `Queue (${store.watchLater.length})` },
                    {
                      id: 'performers',
                      label: `Favourite Performers (${store.followedPerformers.length})`
                    },
                    ...(isVault
                      ? [{ id: 'inbox', label: `Inbox (${(store.sceneRequests || []).length})` }]
                      : [])
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setLibTab(t.id);
                        setSelectedIds([]);
                      }}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition ${
                        libTab === t.id
                          ? 'bg-white text-zinc-950'
                          : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {libTab !== 'inbox' && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <input
                      type="text"
                      value={libQuery}
                      onChange={(e) => setLibQuery(e.target.value)}
                      placeholder={
                        libTab === 'performers' ? 'Filter favourites...' : 'Filter library...'
                      }
                      className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/[0.14] text-xs font-semibold text-white placeholder-zinc-400"
                    />
                    {libTab !== 'performers' && (
                      <>
                        {/* Liked Filter Toggle */}
                        <button
                          type="button"
                          onClick={() => setLibFilterLiked((f) => !f)}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 transition ${
                            libFilterLiked
                              ? 'bg-rose-600 border-rose-400 text-white'
                              : 'bg-zinc-900 border-white/[0.14] text-zinc-200 hover:border-rose-400/60'
                          }`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${libFilterLiked ? 'fill-white' : ''}`} />
                          Liked Only
                        </button>

                        {/* Sort: Recently Added, Highest Rating, Studio */}
                        <select
                          value={libSort}
                          onChange={(e) => setLibSort(e.target.value)}
                          className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/[0.14] text-xs font-bold text-white focus:outline-none"
                        >
                          <option value="recent">Recently Added</option>
                          <option value="rating_desc">Highest Rating</option>
                          <option value="studio">Studios</option>
                        </select>

                        <div className="flex items-center p-0.5 rounded-xl bg-zinc-900 border border-white/[0.14]">
                          <button
                            type="button"
                            onClick={() => setLibView('grid')}
                            className={`p-1.5 rounded-lg ${
                              libView === 'grid' ? 'bg-white/20 text-white' : 'text-zinc-400'
                            }`}
                          >
                            <LayoutGrid className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setLibView('compact')}
                            className={`p-1.5 rounded-lg ${
                              libView === 'compact' ? 'bg-white/20 text-white' : 'text-zinc-400'
                            }`}
                          >
                            <List className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Renamed from .M3U to Export */}
                        <button
                          type="button"
                          onClick={handleExport}
                          className="px-3 py-1.5 rounded-xl text-zinc-950 text-xs font-extrabold flex items-center gap-1.5 hover:brightness-110 transition"
                          style={{ backgroundColor: accentHex }}
                        >
                          <Download className="w-3.5 h-3.5" /> Export
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              {libTab === 'performers' ? (
                <div className="space-y-5">
                  <div className="rounded-2xl border border-white/[0.12] bg-[#121216] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-sm font-black text-white">Export Favourite Performers</h2>
                        <p className="text-xs font-medium text-zinc-400">
                          Select all or pick specific performers to include in your message.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedFavPerformers([...store.followedPerformers])
                          }
                          className="px-3 py-1.5 rounded-xl bg-white/[0.1] hover:bg-white/[0.18] text-xs font-bold text-white transition"
                        >
                          Select All
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedFavPerformers([])}
                          className="px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-xs font-bold text-zinc-300 transition"
                        >
                          Clear
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            copyToClipboard(exportMessage, 'Favourite performers message copied')
                          }
                          className="px-3.5 py-1.5 rounded-xl text-zinc-950 text-xs font-extrabold flex items-center gap-1.5 transition"
                          style={{ backgroundColor: accentHex }}
                        >
                          <Copy className="w-3.5 h-3.5" /> Copy Message
                        </button>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-zinc-950 border border-white/[0.1] text-xs font-semibold text-zinc-100 font-mono break-words select-all">
                      {exportMessage}
                    </div>
                  </div>

                  {favPerformersFiltered.length === 0 ? (
                    <div className="py-20 text-center text-sm font-bold text-zinc-400 border border-dashed border-white/15 rounded-2xl">
                      No favourite performers yet. Heart performers in the Cast directory.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {favPerformersFiltered.map((name) => {
                        const checked = selectedFavPerformers.includes(name);
                        const sceneCount = (castMap[name] || []).length;
                        return (
                          <div
                            key={name}
                            onClick={() =>
                              setSelectedFavPerformers((prev) =>
                                prev.includes(name)
                                  ? prev.filter((p) => p !== name)
                                  : [...prev, name]
                              )
                            }
                            className={`p-4 rounded-2xl border cursor-pointer transition flex items-center justify-between gap-3 ${
                              checked
                                ? 'bg-[#18181f]'
                                : 'bg-[#121216] border-white/[0.1] opacity-75 hover:opacity-100'
                            }`}
                            style={
                              checked
                                ? {
                                    borderColor: `${accentHex}99`,
                                    boxShadow: `0 0 0 1px ${accentHex}44`
                                  }
                                : undefined
                            }
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              {checked ? (
                                <CheckSquare
                                  className="w-4 h-4 shrink-0"
                                  style={{ color: accentHex }}
                                />
                              ) : (
                                <Square className="w-4 h-4 text-zinc-400 shrink-0" />
                              )}
                              <div className="min-w-0">
                                <p className="scene-title text-lg font-bold text-white truncate">
                                  {name}
                                </p>
                                <p className="text-[11px] font-semibold text-zinc-400">
                                  {sceneCount} scenes
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFollow(name);
                              }}
                              className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/15"
                              title="Remove from favourites"
                            >
                              <Heart className="w-4 h-4 fill-rose-400" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : libTab === 'inbox' ? (
                <div className="space-y-2">
                  {(store.sceneRequests || []).length === 0 ? (
                    <div className="py-20 text-center text-sm font-bold text-zinc-400 border border-dashed border-white/15 rounded-2xl">
                      Inbox is empty.
                    </div>
                  ) : (
                    store.sceneRequests.map((r) => (
                      <div
                        key={r.id}
                        className="p-4 rounded-xl bg-[#121216] border border-white/[0.1] flex items-center justify-between gap-4"
                      >
                        <div>
                          <span className="text-[10px] font-extrabold uppercase text-amber-300">
                            {r.studio}
                          </span>
                          <p className="text-sm font-semibold text-white">{r.text}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            mutateStore((s) => ({
                              ...s,
                              sceneRequests: s.sceneRequests.filter((x) => x.id !== r.id)
                            }))
                          }
                          className="p-2 text-zinc-400 hover:text-rose-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              ) : libraryItems.length === 0 ? (
                <div className="py-24 text-center text-sm font-bold text-zinc-400 border border-dashed border-white/15 rounded-2xl">
                  Nothing matches in this collection yet.
                </div>
              ) : libView === 'compact' ? (
                <div className="rounded-2xl border border-white/[0.1] bg-[#121216] divide-y divide-white/[0.08] overflow-hidden">
                  {libraryItems.map((item) => {
                    const isFav = store.favorites.includes(item.link);
                    return (
                      <div
                        key={item.uid}
                        onClick={() => setActiveScene(item)}
                        className={`px-4 py-3 flex items-center justify-between gap-4 cursor-pointer transition ${
                          isFav
                            ? 'bg-rose-500/10 hover:bg-rose-500/15 border-l-4 border-rose-500'
                            : 'hover:bg-white/[0.04]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="scene-title text-lg font-bold text-white truncate flex items-center gap-2">
                            {isFav && (
                              <Heart className="w-3.5 h-3.5 fill-rose-400 text-rose-400 shrink-0" />
                            )}
                            {item.sceneTitle}
                          </p>
                          <p className="text-xs font-medium text-zinc-400 truncate">
                            {item.studio.toUpperCase()} · {item.performers.join(', ') || item.dateStr}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {store.sceneRatings[item.link || item.id] > 0 && (
                            <span className="text-xs font-extrabold text-amber-300">
                              ★ {store.sceneRatings[item.link || item.id]}
                            </span>
                          )}
                          <a
                            href={item.link || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="p-2 rounded-lg bg-white/15 hover:bg-white/25 text-white"
                          >
                            <Play className="w-3.5 h-3.5 fill-white" />
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {libraryItems.map((item) => (
                    <SceneCard key={item.uid} item={item} selectable />
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Mobile Floating Dock */}
      <nav className="lg:hidden fixed bottom-4 left-4 right-4 z-40 h-14 rounded-2xl border border-white/15 bg-[#121216]/95 backdrop-blur-xl shadow-2xl flex items-center justify-around px-2">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setView(id);
              if (id !== 'cast') setSelectedPerf(null);
            }}
            className="flex flex-col items-center justify-center gap-0.5 px-4 py-1.5 rounded-xl transition"
            style={{ color: view === id ? accentHex : '#a1a1aa' }}
          >
            <Icon className="w-4 h-4" />
            <span className="text-[10px] font-extrabold">{label}</span>
          </button>
        ))}
      </nav>

      {/* Global Search Command Palette with Quick Actions */}
      {commandOpen && (
        <div
          onClick={() => setCommandOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center pt-[10vh] px-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl bg-[#131318] border border-white/20 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/[0.1]">
              <Search className="w-4 h-4 text-zinc-300" />
              <input
                autoFocus
                type="text"
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                placeholder="Search scenes, cast, or studio:vixen rating:>=8..."
                className="flex-1 bg-transparent text-sm font-semibold text-white placeholder-zinc-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCommandOpen(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto divide-y divide-white/[0.08]">
              {!commandQuery.trim() ? (
                <div className="p-6 text-center text-xs font-bold text-zinc-400">
                  Instant search across {items.length.toLocaleString()} titles.
                </div>
              ) : commandResults.length === 0 ? (
                <div className="p-6 text-center text-xs font-bold text-zinc-400">
                  No matches found.
                </div>
              ) : (
                commandResults.map((item) => {
                  const isQueued = store.watchLater.includes(item.link);
                  return (
                    <div
                      key={item.uid}
                      className="px-4 py-3 hover:bg-white/[0.05] flex flex-col gap-2 transition"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActiveScene(item);
                          setCommandOpen(false);
                        }}
                        className="w-full text-left flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="scene-title text-lg font-bold text-white truncate">
                            {item.sceneTitle}
                          </p>
                          <p className="text-xs font-medium text-zinc-400 truncate">
                            {item.studio.toUpperCase()} · {item.performers.join(', ') || item.dateStr}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
                      </button>

                      {/* Small Action Buttons below the title */}
                      <div className="flex items-center gap-2 pt-0.5">
                        <a
                          href={item.link || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="px-2.5 py-1 rounded-lg bg-white text-zinc-950 text-[11px] font-extrabold flex items-center gap-1 hover:bg-zinc-200 transition"
                        >
                          <Play className="w-3 h-3 fill-zinc-950" /> Play
                        </a>
                        <a
                          href={item.galleryLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white text-[11px] font-bold flex items-center gap-1 transition"
                        >
                          <Images className="w-3 h-3" /> Open Gallery
                        </a>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleQueue(item.link);
                          }}
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition ${
                            isQueued
                              ? 'bg-sky-500/20 border-sky-400/60 text-sky-200'
                              : 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
                          }`}
                        >
                          <Clock className="w-3 h-3" /> {isQueued ? 'Saved' : 'Watch Later'}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Scene Detail Drawer */}
      {activeScene && (
        <div
          onClick={() => setActiveScene(null)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex justify-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-[#0e0e12] border-l border-white/[0.12] flex flex-col overflow-hidden"
          >
            <div className="relative">
              <PreviewFrame
                url={activeScene.galleryLink}
                title={activeScene.sceneTitle}
                studio={activeScene.studio}
                accentHex={STUDIOS.find((s) => s.id === activeScene.studio)?.accentHex || accentHex}
                className="aspect-video"
              />
              <button
                type="button"
                onClick={() => setActiveScene(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-black/80 text-white hover:bg-black transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-white/15 text-white">
                    {activeScene.studio}
                  </span>
                  <span className="text-xs font-semibold text-zinc-400 tabular-nums">
                    {activeScene.dateStr}
                  </span>
                </div>
                <h2 className="scene-title text-2xl font-bold text-white leading-snug">
                  {activeScene.sceneTitle}
                </h2>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeScene.performers.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        setSelectedPerf(p);
                        setView('cast');
                        setActiveScene(null);
                      }}
                      className="text-xs font-bold px-2.5 py-1 rounded-lg bg-zinc-900 border border-white/15 text-zinc-200 hover:text-white transition"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={activeScene.link || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-4 rounded-xl bg-white text-zinc-950 text-xs font-extrabold flex items-center justify-center gap-1.5 hover:bg-zinc-200 transition"
                >
                  <Play className="w-3.5 h-3.5 fill-zinc-950" /> Watch Scene
                </a>
                <a
                  href={activeScene.galleryLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-4 rounded-xl border-2 text-xs font-extrabold flex items-center justify-center gap-1.5 transition hover:brightness-110"
                  style={{
                    color: '#ffffff',
                    borderColor: `${accentHex}88`,
                    backgroundColor: `${accentHex}24`
                  }}
                >
                  <Images className="w-3.5 h-3.5" style={{ color: accentHex }} /> Open Gallery
                </a>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-white/[0.08]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-zinc-300 uppercase tracking-wider">
                    Rating
                  </span>
                  <span className="text-xs font-extrabold text-amber-300">
                    {store.sceneRatings[activeScene.link || activeScene.id]
                      ? `${store.sceneRatings[activeScene.link || activeScene.id]} / 10`
                      : 'Unrated'}
                  </span>
                </div>
                <div className="grid grid-cols-10 gap-1">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => {
                    const key = activeScene.link || activeScene.id;
                    const active = store.sceneRatings[key] === n;
                    return (
                      <button
                        key={n}
                        type="button"
                        onClick={() => rateScene(key, n)}
                        className={`h-8 rounded-lg text-xs font-extrabold transition ${
                          active
                            ? 'bg-amber-400 text-zinc-950'
                            : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white'
                        }`}
                      >
                        {n}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-white/[0.08]">
                <span className="text-xs font-extrabold text-zinc-300 uppercase tracking-wider">
                  Notes ({(store.sceneReviews[activeScene.link || activeScene.id] || []).length})
                </span>
                <div className="space-y-2">
                  {(store.sceneReviews[activeScene.link || activeScene.id] || []).map((n, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-zinc-900 border border-white/[0.1] text-xs font-medium text-zinc-100 flex items-start justify-between gap-2"
                    >
                      <span className="leading-relaxed">{n}</span>
                      <button
                        type="button"
                        onClick={() => deleteNote(activeScene.link || activeScene.id, idx)}
                        className="text-zinc-400 hover:text-rose-400"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === 'Enter' && saveNote(activeScene.link || activeScene.id, noteDraft)
                    }
                    placeholder="Add a note..."
                    className="flex-1 px-3 py-2 rounded-xl bg-zinc-950 border border-white/15 text-xs font-semibold text-white placeholder-zinc-400 focus:outline-none focus:border-white/35"
                  />
                  <button
                    type="button"
                    onClick={() => saveNote(activeScene.link || activeScene.id, noteDraft)}
                    className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-extrabold text-white"
                  >
                    Save
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  copyToClipboard(
                    `${activeScene.performers.join(', ')} - ${activeScene.sceneTitle}`,
                    'Title copied'
                  )
                }
                className="w-full py-2.5 rounded-xl border border-white/15 text-xs font-bold text-zinc-200 hover:text-white flex items-center justify-center gap-1.5 transition"
              >
                <Copy className="w-3.5 h-3.5" /> Copy Performer & Title
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Vault Unlock Modal */}
      {vaultModalOpen && (
        <div
          onClick={() => setVaultModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs rounded-2xl bg-[#131318] border border-amber-400/30 p-6 space-y-4 text-center"
          >
            <div className="w-3 h-3 rounded-full bg-amber-400 mx-auto" />
            <div>
              <h3 className="text-sm font-black text-white">Admin Vault</h3>
              <p className="text-xs font-medium text-zinc-400 mt-1">Enter passcode to unlock.</p>
            </div>
            <input
              autoFocus
              type="password"
              value={passcode}
              onChange={(e) => checkPasscode(e.target.value)}
              placeholder="••••••"
              className="w-full text-center tracking-[0.4em] px-4 py-2.5 rounded-xl bg-zinc-950 border border-white/20 text-sm font-bold text-white focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-[70] px-4 py-2 rounded-full bg-zinc-900 border border-white/25 shadow-2xl text-xs font-extrabold text-white flex items-center gap-2">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  );
}

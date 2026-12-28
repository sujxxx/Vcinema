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
  Grid2x2,
  Maximize2,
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
  ListVideo,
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
const VXN_GALLERY_URL = 'https://vxn-gallery.pages.dev';
const PUBLIC_PROFILE = 'public';
const PRIVATE_PROFILE = 'private';
const VAULT_PASSCODE = '300486';
const BATCH_SIZE = 32;

const STUDIOS = [
  {
    id: 'vixen',
    label: 'Vixen',
    dot: 'bg-fuchsia-400',
    text: 'text-fuchsia-300',
    pill: 'bg-fuchsia-500/12 border-fuchsia-500/30 text-fuchsia-300',
    accentHex: '#e879f9',
    glowRgba: 'rgba(232, 121, 249, 0.22)',
    ringClass: 'border-fuchsia-400/30',
    badgeBg: 'bg-fuchsia-500/15'
  },
  {
    id: 'tushy',
    label: 'Tushy',
    dot: 'bg-cyan-400',
    text: 'text-cyan-300',
    pill: 'bg-cyan-500/12 border-cyan-500/30 text-cyan-300',
    accentHex: '#22d3ee',
    glowRgba: 'rgba(34, 211, 238, 0.22)',
    ringClass: 'border-cyan-400/30',
    badgeBg: 'bg-cyan-500/15'
  },
  {
    id: 'tushyraw',
    label: 'TushyRaw',
    dot: 'bg-orange-400',
    text: 'text-orange-300',
    pill: 'bg-orange-500/12 border-orange-500/30 text-orange-300',
    accentHex: '#fb923c',
    glowRgba: 'rgba(251, 146, 60, 0.22)',
    ringClass: 'border-orange-400/30',
    badgeBg: 'bg-orange-500/15'
  },
  {
    id: 'blacked',
    label: 'Blacked',
    dot: 'bg-violet-400',
    text: 'text-violet-300',
    pill: 'bg-violet-500/12 border-violet-500/30 text-violet-300',
    accentHex: '#a78bfa',
    glowRgba: 'rgba(167, 139, 250, 0.22)',
    ringClass: 'border-violet-400/30',
    badgeBg: 'bg-violet-500/15'
  },
  {
    id: 'blackedraw',
    label: 'BlackedRaw',
    dot: 'bg-indigo-400',
    text: 'text-indigo-300',
    pill: 'bg-indigo-500/12 border-indigo-500/30 text-indigo-300',
    accentHex: '#818cf8',
    glowRgba: 'rgba(129, 140, 248, 0.22)',
    ringClass: 'border-indigo-400/30',
    badgeBg: 'bg-indigo-500/15'
  }
];

const DEFAULT_STUDIO_THEME = {
  accentHex: '#fbbf24',
  glowRgba: 'rgba(251, 191, 36, 0.16)',
  ringClass: 'border-amber-400/25',
  badgeBg: 'bg-amber-500/15'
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
        const url = data?.thumbnail || data?.thumb || data?.image || data?.url || null;
        if (url && url.startsWith('http')) {
          thumbCache.set(clean, url);
          return url;
        }
      } else if (ct.startsWith('image/')) {
        thumbCache.set(clean, endpoint);
        return endpoint;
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
  const [src, setSrc] = useState(() => (isPixhost(url) ? thumbCache.get(url) || null : null));
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    setSrc(isPixhost(url) ? thumbCache.get(url) || null : null);
  }, [url]);

  useEffect(() => {
    if (!isPixhost(url) || src || failed) return;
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
  }, [url, src, failed]);

  useEffect(() => {
    if (!visible || !isPixhost(url) || src || failed) return;
    let cancelled = false;
    fetchThumb(url).then((resolved) => {
      if (cancelled) return;
      if (resolved) setSrc(resolved);
      else setFailed(true);
    });
    return () => {
      cancelled = true;
    };
  }, [visible, url, src, failed]);

  const meta = STUDIOS.find((s) => s.id === studio);

  return (
    <div
      ref={ref}
      className={`relative overflow-hidden bg-[#0e0e12] flex items-center justify-center ${className}`}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div
          className="w-full h-full flex flex-col items-center justify-center p-5 text-center"
          style={{
            background: `radial-gradient(circle at 50% 25%, ${
              accentHex ? `${accentHex}22` : 'rgba(255,255,255,0.05)'
            }, #0b0b0e 75%)`
          }}
        >
          <span
            className={`text-[10px] font-semibold uppercase tracking-[0.2em] mb-2 ${
              meta?.text || 'text-zinc-500'
            }`}
          >
            {studio}
          </span>
          <p className="scene-title text-base font-medium text-zinc-200 line-clamp-2 leading-snug max-w-[85%]">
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
  const [year, setYear] = useState('all');
  const [sort, setSort] = useState('date_desc');
  const [limit, setLimit] = useState(BATCH_SIZE);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  // Cast State
  const [selectedPerf, setSelectedPerf] = useState(null);
  const [perfQuery, setPerfQuery] = useState('');
  const [perfStudio, setPerfStudio] = useState('all');

  // Library State
  const [libTab, setLibTab] = useState('watched'); // watched | queue | performers | inbox
  const [libView, setLibView] = useState('grid');
  const [libQuery, setLibQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedFavPerformers, setSelectedFavPerformers] = useState([]);

  // Suggest Bar
  const [reqText, setReqText] = useState('');
  const [reqStudio, setReqStudio] = useState('vixen');

  const isVault = profileId === PRIVATE_PROFILE;
  const canEdit = isVault || vaultUnlocked;

  // Dynamic per-studio accent theme across the whole page
  const activeStudioMeta = useMemo(
    () => (view === 'discover' ? STUDIOS.find((s) => s.id === studio) : null),
    [view, studio]
  );
  const accentHex = activeStudioMeta?.accentHex || DEFAULT_STUDIO_THEME.accentHex;
  const glowRgba = activeStudioMeta?.glowRgba || DEFAULT_STUDIO_THEME.glowRgba;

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

  // Keep selected favourite performers synced with followed list (defaulting to all selected when newly followed)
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
      notify(exists ? 'Removed from Watched' : 'Marked as Watched');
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
      notify(exists ? 'Removed from Queue' : 'Saved to Queue');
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

  // Shuffle button handler: switches sort to shuffled or rotates seed visibly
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
      if (year !== 'all' && !item.dateStr.startsWith(year)) return false;
      return matchesSearch(item, query, store.sceneRatings[item.link || item.id] || 0);
    });
    if (sort === 'shuffle') {
      return sample(list, list.length, shuffleSeed || 1);
    }
    return [...list].sort((a, b) => {
      if (sort === 'date_desc') return b.dateStr.localeCompare(a.dateStr);
      if (sort === 'date_asc') return a.dateStr.localeCompare(b.dateStr);
      return a.sceneTitle.localeCompare(b.sceneTitle);
    });
  }, [items, studio, year, query, sort, shuffleSeed, store.sceneRatings]);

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
      .slice(0, 10);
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
    return links
      .map((l) => byLink.get(l))
      .filter(Boolean)
      .filter((i) => matchesSearch(i, libQuery, store.sceneRatings[i.link || i.id] || 0));
  }, [items, libTab, watchedUnion, store.watchLater, libQuery, store.sceneRatings]);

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

  const activePerfScenes = useMemo(() => {
    if (!selectedPerf) return [];
    return (castMap[selectedPerf] || []).filter(
      (s) => perfStudio === 'all' || s.studio === perfStudio
    );
  }, [selectedPerf, castMap, perfStudio]);

  const favPerformersFiltered = useMemo(() => {
    const q = libQuery.toLowerCase().trim();
    return (store.followedPerformers || []).filter((n) => !q || n.toLowerCase().includes(q));
  }, [store.followedPerformers, libQuery]);

  const exportMessage = useMemo(() => {
    const list = selectedFavPerformers.length ? selectedFavPerformers : [];
    return `my favourite performers are : ${list.join(', ')}`;
  }, [selectedFavPerformers]);

  const exportM3U = () => {
    const list = selectedIds.length
      ? libraryItems.filter((i) => selectedIds.includes(i.id))
      : libraryItems;
    const urls = list.map((i) => i.link).filter(Boolean);
    if (!urls.length) return notify('No stream links available');
    const blob = new Blob([urls.join('\n')], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'vxn-playlist.m3u';
    a.click();
    notify(`Exported ${urls.length} streams (.M3U)`);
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
        className={`group rounded-2xl border bg-[#111115] overflow-hidden flex flex-col transition-all duration-300 ${
          isSelected
            ? 'ring-1'
            : 'border-white/[0.07] hover:border-white/[0.18] hover:bg-[#15151b]'
        }`}
        style={
          isSelected
            ? { borderColor: accentHex, boxShadow: `0 0 0 1px ${accentHex}44` }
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

          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-[2px]">
            <a
              href={item.link || '#'}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="px-3.5 py-2 rounded-xl bg-white text-zinc-950 text-xs font-semibold flex items-center gap-1.5 hover:scale-[1.03] transition"
            >
              <Play className="w-3.5 h-3.5 fill-zinc-950" /> Watch
            </a>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveScene(item);
              }}
              className="px-3 py-2 rounded-xl bg-zinc-900/90 text-white border border-white/15 text-xs font-medium hover:bg-zinc-800 transition"
            >
              Inspect
            </button>
          </div>

          {rating > 0 && (
            <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md border border-amber-400/30 text-amber-300 text-[11px] font-semibold flex items-center gap-1">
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
              className="absolute top-2.5 left-2.5 p-1 rounded-lg bg-black/75 border border-white/15 text-white"
            >
              {isSelected ? (
                <CheckSquare className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Square className="w-3.5 h-3.5 opacity-70" />
              )}
            </button>
          )}
        </div>

        <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                  st?.pill || 'bg-zinc-800 border-zinc-700 text-zinc-400'
                }`}
              >
                {item.studio}
              </span>
              <span className="text-[11px] text-zinc-500 tabular-nums">{item.dateStr}</span>
            </div>

            <h3
              onClick={() => setActiveScene(item)}
              className="scene-title text-[17px] font-medium text-zinc-100 leading-snug line-clamp-2 cursor-pointer group-hover:text-white transition"
            >
              {item.sceneTitle}
            </h3>

            <p className="text-xs text-zinc-400 line-clamp-1">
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
                      className="hover:text-zinc-100 hover:underline transition"
                    >
                      {p}
                    </button>
                  </React.Fragment>
                ))
              ) : (
                <span className="italic text-zinc-600">Solo / Unlisted</span>
              )}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-white/[0.06]">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => toggleWatched(item.link)}
                className={`p-1.5 rounded-lg transition ${
                  isFav
                    ? 'text-rose-400 bg-rose-500/12'
                    : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/5'
                }`}
                title="Watched"
              >
                <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-rose-400' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => toggleQueue(item.link)}
                className={`p-1.5 rounded-lg transition ${
                  isQueued
                    ? 'text-sky-400 bg-sky-500/12'
                    : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/5'
                }`}
                title="Queue"
              >
                <Clock className="w-3.5 h-3.5" />
              </button>
              {notesCount > 0 && (
                <span className="inline-flex items-center gap-1 px-1.5 text-[10px] text-zinc-400">
                  <MessageSquare className="w-3 h-3" /> {notesCount}
                </span>
              )}
            </div>

            {/* Elevated Open Gallery CTA */}
            <a
              href={item.galleryLink}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 border transition hover:brightness-110"
              style={{
                color: st?.accentHex || '#fde68a',
                backgroundColor: `${st?.accentHex || '#fbbf24'}1a`,
                borderColor: `${st?.accentHex || '#fbbf24'}55`,
                boxShadow: `0 0 14px ${st?.glowRgba || 'rgba(251,191,36,0.18)'}`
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
      {/* Distinctive Editorial Serif for Scene Titles + Glow Utilities */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&display=swap');
        .scene-title {
          font-family: 'Space Grotesk', ui-sans-serif, system-ui, -apple-system, sans-serif;
          letter-spacing: -0.03em;
        }
        .vxn-glow {
          text-shadow: 0 0 18px var(--studio-glow), 0 0 38px var(--studio-glow);
        }
        .gallery-shoutout-glow {
          box-shadow: 0 0 28px var(--studio-glow), inset 0 0 18px rgba(255,255,255,0.03);
        }
      `}</style>

      {/* Ambient Per-Studio Page Glow */}
      <div
        className="pointer-events-none fixed inset-0 z-0 transition-all duration-700"
        style={{
          '--studio-accent': accentHex,
          '--studio-glow': glowRgba,
          background: `radial-gradient(ellipse 65% 40% at 50% -5%, ${glowRgba}, transparent 70%)`
        }}
      />

      {/* Desktop Sidebar Rail */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 sticky top-0 h-screen border-r border-white/[0.07] bg-[#0c0c0f]/92 backdrop-blur-xl px-4 py-6 justify-between z-20">
        <div className="space-y-7">
          {/* Brand + Admin Dot */}
          <div className="flex items-center justify-between px-2">
            <button
              type="button"
              onClick={() => {
                setView('discover');
                setSelectedPerf(null);
              }}
              className="flex items-center gap-3 group text-left"
            >
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center border transition"
                style={{
                  backgroundColor: `${accentHex}1f`,
                  borderColor: `${accentHex}66`,
                  color: accentHex,
                  boxShadow: `0 0 20px ${glowRgba}`
                }}
              >
                {isVault ? <Crown className="w-4 h-4" /> : <Film className="w-4 h-4" />}
              </div>
              <div>
                <p
                  className="text-base font-black tracking-tight leading-none vxn-glow"
                  style={{ color: '#ffffff' }}
                >
                  VXN <span style={{ color: accentHex }}>Watch</span>
                </p>
                <p className="text-[10px] text-zinc-500 mt-1">
                  {isVault ? 'Vault active' : 'Studio catalog'}
                </p>
              </div>
            </button>

            {/* Admin Dot Alone */}
            <button
              type="button"
              onClick={handleAdminDotClick}
              title={isVault ? 'Lock Vault' : 'Unlock Vault'}
              aria-label={isVault ? 'Lock Vault' : 'Unlock Vault'}
              className="p-2 rounded-full hover:bg-white/[0.06] transition"
            >
              <span
                className={`block w-2.5 h-2.5 rounded-full transition-all ${
                  isVault
                    ? 'bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.95)]'
                    : 'bg-zinc-600/80 hover:bg-zinc-300'
                }`}
              />
            </button>
          </div>

          {/* Search Trigger */}
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-zinc-900/90 border border-white/[0.07] hover:border-white/20 text-xs text-zinc-400 hover:text-zinc-100 transition"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5" /> Search...
            </span>
            <kbd className="px-1.5 py-0.5 rounded bg-white/[0.06] text-[10px] font-mono">⌘K</kbd>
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
                  className={`w-full px-3 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between transition ${
                    active ? 'text-white border' : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04]'
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: `${accentHex}1c`,
                          borderColor: `${accentHex}55`
                        }
                      : undefined
                  }
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" style={active ? { color: accentHex } : undefined} />
                    {label}
                  </span>
                  {badge > 0 && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-white/[0.08] text-zinc-200 tabular-nums">
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Studio Shortcuts (Changes whole-page accent) */}
          <div className="space-y-2 pt-4 border-t border-white/[0.06]">
            <div className="flex items-center justify-between px-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                Studios
              </p>
              {studio !== 'all' && (
                <button
                  type="button"
                  onClick={() => setStudio('all')}
                  className="text-[10px] text-zinc-400 hover:text-white"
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
                      setLimit(BATCH_SIZE);
                    }}
                    className={`w-full px-3 py-1.5 rounded-lg text-xs flex items-center justify-between transition ${
                      isSelectedStudio
                        ? 'text-white font-semibold'
                        : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.03]'
                    }`}
                    style={
                      isSelectedStudio
                        ? {
                            backgroundColor: `${s.accentHex}1f`,
                            boxShadow: `inset 2px 0 0 ${s.accentHex}`
                          }
                        : undefined
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                      {s.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* VXN Gallery Shoutout with Glowing Logo */}
        <a
          href={VXN_GALLERY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group rounded-2xl border p-3.5 transition gallery-shoutout-glow hover:scale-[1.01]"
          style={{
            borderColor: `${accentHex}55`,
            background: `linear-gradient(135deg, ${accentHex}18, rgba(17,17,21,0.95))`
          }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{
                backgroundColor: `${accentHex}2b`,
                color: accentHex,
                boxShadow: `0 0 18px ${glowRgba}`
              }}
            >
              <Images className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p
                className="text-xs font-extrabold tracking-wide flex items-center gap-1"
                style={{ color: '#fff', textShadow: `0 0 14px ${accentHex}` }}
              >
                VXN GALLERY <ExternalLink className="w-3 h-3 opacity-80" />
              </p>
              <p className="text-[10px] text-zinc-400 truncate">Full-res photo companion</p>
            </div>
          </div>
        </a>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 border-b border-white/[0.07] bg-[#0a0a0c]/92 backdrop-blur-xl flex items-center justify-between">
          <button
            type="button"
            onClick={() => setView('discover')}
            className="flex items-center gap-2 font-black text-base tracking-tight vxn-glow"
          >
            {isVault ? (
              <Crown className="w-4 h-4 text-amber-300" />
            ) : (
              <Film className="w-4 h-4" style={{ color: accentHex }} />
            )}
            <span>
              VXN <span style={{ color: accentHex }}>Watch</span>
            </span>
          </button>

          <div className="flex items-center gap-2">
            <a
              href={VXN_GALLERY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1"
              style={{
                color: accentHex,
                borderColor: `${accentHex}55`,
                backgroundColor: `${accentHex}18`,
                boxShadow: `0 0 14px ${glowRgba}`
              }}
            >
              <Images className="w-3.5 h-3.5" /> Gallery
            </a>
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="p-2 rounded-xl bg-zinc-900 border border-white/[0.08] text-zinc-300"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>
            {/* Admin Dot Alone */}
            <button
              type="button"
              onClick={handleAdminDotClick}
              aria-label={isVault ? 'Lock Vault' : 'Unlock Vault'}
              className="p-2.5 rounded-full hover:bg-white/[0.06]"
            >
              <span
                className={`block w-2.5 h-2.5 rounded-full ${
                  isVault
                    ? 'bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.95)]'
                    : 'bg-zinc-600/80'
                }`}
              />
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-7 pb-28 lg:pb-16">
          {loading ? (
            <div className="py-36 flex flex-col items-center gap-3 text-zinc-500">
              <div
                className="w-7 h-7 rounded-full border-2 border-zinc-800 animate-spin"
                style={{ borderTopColor: accentHex }}
              />
              <span className="text-xs">Loading catalog...</span>
            </div>
          ) : view === 'discover' ? (
            <div className="space-y-9">
              {/* Header & Filters */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
                <div>
                  <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white vxn-glow">
                    {isVault
                      ? 'Vault'
                      : activeStudioMeta
                        ? `${activeStudioMeta.label}`
                        : 'VXN Watch'}
                  </h1>
                  <p className="text-sm text-zinc-400 mt-1">
                    {items.length ? `${items.length.toLocaleString()} titles` : 'Curated catalog'} ·
                    Dynamic studio theming active.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 sm:flex-none sm:w-52">
                    <SlidersHorizontal className="w-3.5 h-3.5 absolute left-3 top-2.5 text-zinc-500" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => {
                        setQuery(e.target.value);
                        setLimit(BATCH_SIZE);
                      }}
                      placeholder="Filter catalog..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-zinc-900/90 border border-white/[0.08] text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/25"
                    />
                  </div>
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-zinc-900/90 border border-white/[0.08] text-xs text-zinc-200 focus:outline-none"
                  >
                    <option value="all">All Years</option>
                    {['2026', '2025', '2024', '2023', '2022', '2021'].map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-zinc-900/90 border border-white/[0.08] text-xs text-zinc-200 focus:outline-none"
                  >
                    <option value="date_desc">Newest</option>
                    <option value="date_asc">Oldest</option>
                    <option value="title_asc">A – Z</option>
                    <option value="shuffle">Shuffled</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleShuffle}
                    className="px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition active:scale-95"
                    style={{
                      backgroundColor: `${accentHex}1c`,
                      borderColor: `${accentHex}55`,
                      color: accentHex
                    }}
                  >
                    <Shuffle className="w-3.5 h-3.5" /> Shuffle
                  </button>
                </div>
              </div>

              {/* Mobile Studio Pills */}
              <div className="flex lg:hidden items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                <button
                  type="button"
                  onClick={() => setStudio('all')}
                  className={`px-3 py-1.5 rounded-full text-xs border shrink-0 ${
                    studio === 'all'
                      ? 'bg-white text-zinc-950 border-white font-semibold'
                      : 'bg-zinc-900 border-white/[0.07] text-zinc-400'
                  }`}
                >
                  All
                </button>
                {STUDIOS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStudio(studio === s.id ? 'all' : s.id)}
                    className={`px-3 py-1.5 rounded-full text-xs border shrink-0 ${
                      studio === s.id ? s.pill : 'bg-zinc-900 border-white/[0.07] text-zinc-400'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {/* On This Day */}
              {!query && studio === 'all' && year === 'all' && onThisDay.length > 0 && (
                <section className="space-y-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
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
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5" style={{ color: accentHex }} />
                    {sort === 'shuffle'
                      ? `Shuffled Catalog (${filteredDiscover.length})`
                      : query || studio !== 'all' || year !== 'all'
                        ? `Filtered Results (${filteredDiscover.length})`
                        : 'Latest Releases'}
                  </span>
                </div>

                {filteredDiscover.length === 0 ? (
                  <div className="py-24 rounded-2xl border border-dashed border-white/10 text-center text-sm text-zinc-500">
                    No titles match your current filters.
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
                          className="px-6 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-xs font-semibold text-zinc-200 transition"
                        >
                          Load More ({filteredDiscover.length - limit} remaining)
                        </button>
                      </div>
                    )}
                  </>
                )}
              </section>

              {/* Random Picks */}
              {!query && studio === 'all' && year === 'all' && luckyRow.length > 0 && (
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
                      <Shuffle className="w-3.5 h-3.5 text-emerald-400" />
                      Random Picks
                    </span>
                    <button
                      type="button"
                      onClick={handleShuffle}
                      className="text-xs text-zinc-400 hover:text-white transition"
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

              {/* VXN Gallery Shoutout Banner (Mobile & Bottom) */}
              <section
                className="rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 gallery-shoutout-glow"
                style={{
                  borderColor: `${accentHex}55`,
                  background: `linear-gradient(120deg, ${accentHex}1c, #111115 65%)`
                }}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: `${accentHex}2e`,
                      color: accentHex,
                      boxShadow: `0 0 24px ${glowRgba}`
                    }}
                  >
                    <Images className="w-5 h-5" />
                  </div>
                  <div>
                    <p
                      className="text-sm font-black tracking-wide uppercase"
                      style={{ color: '#fff', textShadow: `0 0 18px ${accentHex}` }}
                    >
                      VXN Gallery
                    </p>
                    <p className="text-xs text-zinc-300">
                      Browse high-resolution sets and gallery dumps on the companion site.
                    </p>
                  </div>
                </div>
                <a
                  href={VXN_GALLERY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-white text-zinc-950 text-xs font-bold flex items-center justify-center gap-1.5 hover:scale-[1.02] transition shrink-0"
                >
                  Open VXN Gallery <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </section>

              {/* Public Suggestion Strip */}
              {!isVault && (
                <section className="rounded-2xl border border-white/[0.06] bg-[#111115] p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="sm:w-44 shrink-0">
                    <p className="text-sm font-semibold text-white">Suggest a Scene</p>
                    <p className="text-xs text-zinc-500">Sent privately to Vault.</p>
                  </div>
                  <div className="flex-1 flex flex-col sm:flex-row gap-2">
                    <select
                      value={reqStudio}
                      onChange={(e) => setReqStudio(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-zinc-200"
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
                      className="flex-1 px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/25"
                    />
                    <button
                      type="button"
                      onClick={submitSuggestion}
                      disabled={!reqText.trim()}
                      className="px-4 py-2 rounded-xl bg-white text-zinc-950 disabled:bg-zinc-800 disabled:text-zinc-500 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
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
                  }}
                  className="text-xs text-zinc-400 hover:text-white flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Cast Directory
                </button>

                <div className="rounded-2xl border border-white/[0.08] bg-[#111115] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <h1 className="scene-title text-3xl font-semibold text-white">
                        {selectedPerf}
                      </h1>
                      <button
                        type="button"
                        onClick={() => toggleFollow(selectedPerf)}
                        className={`px-3 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition ${
                          store.followedPerformers.includes(selectedPerf)
                            ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                            : 'border-white/10 text-zinc-300 hover:text-white'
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
                    <p className="text-xs text-zinc-400 mt-1">
                      {(castMap[selectedPerf] || []).length} scenes indexed
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {activePerfScenes.map((s) => (
                    <SceneCard key={s.uid} item={s} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold text-white">Cast Directory</h1>
                    <p className="text-xs text-zinc-400 mt-1">
                      {castList.length} performers · Tap heart to save to Favourites.
                    </p>
                  </div>
                  <input
                    type="text"
                    value={perfQuery}
                    onChange={(e) => setPerfQuery(e.target.value)}
                    placeholder="Search performers..."
                    className="sm:w-72 px-3.5 py-2 rounded-xl bg-zinc-900 border border-white/[0.08] text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/25"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {castList.slice(0, 120).map((p) => (
                    <div
                      key={p.name}
                      onClick={() => setSelectedPerf(p.name)}
                      className="p-4 rounded-2xl border border-white/[0.06] bg-[#111115] hover:bg-[#16161b] hover:border-white/[0.16] text-left transition flex flex-col justify-between gap-3 cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="scene-title text-lg font-medium text-zinc-100 leading-snug">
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
                              p.followed ? 'text-rose-400 fill-rose-400' : 'text-zinc-500'
                            }`}
                          />
                        </button>
                      </div>
                      <span className="text-[11px] text-zinc-500">{p.count} scenes</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-900 border border-white/[0.08] w-fit flex-wrap">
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
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                        libTab === t.id ? 'bg-white text-zinc-950' : 'text-zinc-400 hover:text-white'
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
                      className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/[0.08] text-xs text-white placeholder-zinc-500"
                    />
                    {libTab !== 'performers' && (
                      <>
                        <div className="flex items-center p-0.5 rounded-xl bg-zinc-900 border border-white/[0.08]">
                          <button
                            type="button"
                            onClick={() => setLibView('grid')}
                            className={`p-1.5 rounded-lg ${
                              libView === 'grid' ? 'bg-white/15 text-white' : 'text-zinc-500'
                            }`}
                          >
                            <LayoutGrid className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setLibView('compact')}
                            className={`p-1.5 rounded-lg ${
                              libView === 'compact' ? 'bg-white/15 text-white' : 'text-zinc-500'
                            }`}
                          >
                            <List className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={exportM3U}
                          className="px-3 py-1.5 rounded-xl text-zinc-950 text-xs font-semibold flex items-center gap-1.5"
                          style={{ backgroundColor: accentHex }}
                        >
                          <ListVideo className="w-3.5 h-3.5" /> .M3U
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              {libTab === 'performers' ? (
                <div className="space-y-5">
                  {/* Export Message Composer */}
                  <div className="rounded-2xl border border-white/[0.08] bg-[#111115] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-sm font-bold text-white">Export Favourite Performers</h2>
                        <p className="text-xs text-zinc-400">
                          Select all or pick specific performers to include in your message.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedFavPerformers([...store.followedPerformers])
                          }
                          className="px-3 py-1.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] text-xs font-semibold text-zinc-100 transition"
                        >
                          Select All
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedFavPerformers([])}
                          className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium text-zinc-400 transition"
                        >
                          Clear
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            copyToClipboard(exportMessage, 'Favourite performers message copied')
                          }
                          className="px-3.5 py-1.5 rounded-xl text-zinc-950 text-xs font-bold flex items-center gap-1.5 transition"
                          style={{ backgroundColor: accentHex }}
                        >
                          <Copy className="w-3.5 h-3.5" /> Copy Message
                        </button>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-zinc-950 border border-white/[0.07] text-xs text-zinc-200 font-mono break-words select-all">
                      {exportMessage}
                    </div>
                  </div>

                  {/* Performer Selection Grid */}
                  {favPerformersFiltered.length === 0 ? (
                    <div className="py-20 text-center text-sm text-zinc-500 border border-dashed border-white/10 rounded-2xl">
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
                                ? 'bg-[#16161c]'
                                : 'bg-[#111115] border-white/[0.06] opacity-70 hover:opacity-100'
                            }`}
                            style={
                              checked
                                ? {
                                    borderColor: `${accentHex}88`,
                                    boxShadow: `0 0 0 1px ${accentHex}33`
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
                                <Square className="w-4 h-4 text-zinc-500 shrink-0" />
                              )}
                              <div className="min-w-0">
                                <p className="scene-title text-lg font-medium text-white truncate">
                                  {name}
                                </p>
                                <p className="text-[11px] text-zinc-500">{sceneCount} scenes</p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFollow(name);
                              }}
                              className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10"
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
                    <div className="py-20 text-center text-sm text-zinc-500 border border-dashed border-white/10 rounded-2xl">
                      Inbox is empty.
                    </div>
                  ) : (
                    store.sceneRequests.map((r) => (
                      <div
                        key={r.id}
                        className="p-4 rounded-xl bg-[#111115] border border-white/[0.06] flex items-center justify-between gap-4"
                      >
                        <div>
                          <span className="text-[10px] font-bold uppercase text-amber-300">
                            {r.studio}
                          </span>
                          <p className="text-sm text-zinc-100">{r.text}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            mutateStore((s) => ({
                              ...s,
                              sceneRequests: s.sceneRequests.filter((x) => x.id !== r.id)
                            }))
                          }
                          className="p-2 text-zinc-500 hover:text-rose-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              ) : libraryItems.length === 0 ? (
                <div className="py-24 text-center text-sm text-zinc-500 border border-dashed border-white/10 rounded-2xl">
                  Nothing saved in this collection yet.
                </div>
              ) : libView === 'compact' ? (
                <div className="rounded-2xl border border-white/[0.06] bg-[#111115] divide-y divide-white/[0.05] overflow-hidden">
                  {libraryItems.map((item) => (
                    <div
                      key={item.uid}
                      onClick={() => setActiveScene(item)}
                      className="px-4 py-3 flex items-center justify-between gap-4 hover:bg-white/[0.03] cursor-pointer transition"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="scene-title text-lg font-medium text-zinc-100 truncate">
                          {item.sceneTitle}
                        </p>
                        <p className="text-xs text-zinc-500 truncate">
                          {item.studio.toUpperCase()} · {item.performers.join(', ') || item.dateStr}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {store.sceneRatings[item.link || item.id] > 0 && (
                          <span className="text-xs font-bold text-amber-300">
                            ★ {store.sceneRatings[item.link || item.id]}
                          </span>
                        )}
                        <a
                          href={item.link || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
                        >
                          <Play className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ))}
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
      <nav className="lg:hidden fixed bottom-4 left-4 right-4 z-40 h-14 rounded-2xl border border-white/10 bg-[#111115]/95 backdrop-blur-xl shadow-2xl flex items-center justify-around px-2">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setView(id);
              if (id !== 'cast') setSelectedPerf(null);
            }}
            className="flex flex-col items-center justify-center gap-0.5 px-4 py-1.5 rounded-xl transition"
            style={{ color: view === id ? accentHex : '#71717a' }}
          >
            <Icon className="w-4 h-4" />
            <span className="text-[10px] font-medium">{label}</span>
          </button>
        ))}
      </nav>

      {/* Command Palette */}
      {commandOpen && (
        <div
          onClick={() => setCommandOpen(false)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl bg-[#131318] border border-white/15 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/[0.08]">
              <Search className="w-4 h-4 text-zinc-400" />
              <input
                autoFocus
                type="text"
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                placeholder="Search scenes, cast, or studio:vixen rating:>=8..."
                className="flex-1 bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCommandOpen(false)}
                className="text-zinc-500 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto divide-y divide-white/[0.05]">
              {!commandQuery.trim() ? (
                <div className="p-6 text-center text-xs text-zinc-500">
                  Instant search across {items.length.toLocaleString()} titles.
                </div>
              ) : commandResults.length === 0 ? (
                <div className="p-6 text-center text-xs text-zinc-500">No matches found.</div>
              ) : (
                commandResults.map((item) => (
                  <button
                    key={item.uid}
                    type="button"
                    onClick={() => {
                      setActiveScene(item);
                      setCommandOpen(false);
                    }}
                    className="w-full px-4 py-3 text-left hover:bg-white/[0.05] flex items-center justify-between gap-3 transition"
                  >
                    <div className="min-w-0">
                      <p className="scene-title text-lg font-medium text-white truncate">
                        {item.sceneTitle}
                      </p>
                      <p className="text-xs text-zinc-500 truncate">
                        {item.studio.toUpperCase()} · {item.performers.join(', ') || item.dateStr}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-600 shrink-0" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Scene Detail Drawer */}
      {activeScene && (
        <div
          onClick={() => setActiveScene(null)}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex justify-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-[#0e0e12] border-l border-white/[0.08] flex flex-col overflow-hidden"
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
                className="absolute top-3 right-3 p-2 rounded-full bg-black/75 text-white hover:bg-black transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/10 text-zinc-200">
                    {activeScene.studio}
                  </span>
                  <span className="text-xs text-zinc-500 tabular-nums">{activeScene.dateStr}</span>
                </div>
                <h2 className="scene-title text-2xl font-semibold text-white leading-snug">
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
                      className="text-xs px-2.5 py-1 rounded-lg bg-zinc-900 border border-white/10 text-zinc-300 hover:text-white transition"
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
                  className="py-2.5 px-4 rounded-xl bg-white text-zinc-950 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-zinc-200 transition"
                >
                  <Play className="w-3.5 h-3.5 fill-zinc-950" /> Watch Scene
                </a>
                <a
                  href={activeScene.galleryLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition hover:brightness-110"
                  style={{
                    color: accentHex,
                    borderColor: `${accentHex}66`,
                    backgroundColor: `${accentHex}1c`,
                    boxShadow: `0 0 18px ${glowRgba}`
                  }}
                >
                  <Images className="w-3.5 h-3.5" /> Open Gallery
                </a>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-white/[0.06]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                    Rating
                  </span>
                  <span className="text-xs font-bold text-amber-300">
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
                        className={`h-8 rounded-lg text-xs font-bold transition ${
                          active
                            ? 'bg-amber-300 text-zinc-950'
                            : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white'
                        }`}
                      >
                        {n}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-white/[0.06]">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  Notes ({(store.sceneReviews[activeScene.link || activeScene.id] || []).length})
                </span>
                <div className="space-y-2">
                  {(store.sceneReviews[activeScene.link || activeScene.id] || []).map((n, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-zinc-900 border border-white/[0.06] text-xs text-zinc-200 flex items-start justify-between gap-2"
                    >
                      <span className="leading-relaxed">{n}</span>
                      <button
                        type="button"
                        onClick={() => deleteNote(activeScene.link || activeScene.id, idx)}
                        className="text-zinc-500 hover:text-rose-400"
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
                    className="flex-1 px-3 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/25"
                  />
                  <button
                    type="button"
                    onClick={() => saveNote(activeScene.link || activeScene.id, noteDraft)}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold"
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
                className="w-full py-2.5 rounded-xl border border-white/10 text-xs text-zinc-400 hover:text-white flex items-center justify-center gap-1.5 transition"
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
            className="w-full max-w-xs rounded-2xl bg-[#131318] border border-white/10 p-6 space-y-4 text-center"
          >
            <div className="w-3 h-3 rounded-full bg-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.9)] mx-auto" />
            <div>
              <h3 className="text-sm font-bold text-white">Admin Vault</h3>
              <p className="text-xs text-zinc-400 mt-1">Enter passcode to unlock.</p>
            </div>
            <input
              autoFocus
              type="password"
              value={passcode}
              onChange={(e) => checkPasscode(e.target.value)}
              placeholder="••••••"
              className="w-full text-center tracking-[0.4em] px-4 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-[70] px-4 py-2 rounded-full bg-zinc-900 border border-white/15 shadow-2xl text-xs font-semibold text-white flex items-center gap-2">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  );
}

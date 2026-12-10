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
  Eye,
  EyeOff,
  ChevronDown,
  Layers,
  Award,
  Keyboard,
  Sun,
  Moon,
  Star,
  Trophy,
  Clock
} from 'lucide-react';

// --- Global Configuration ---
const GITHUB_RAW_URL = 'https://raw.githubusercontent.com/sujxxx/vv/refs/heads/main/thumbs';
const EMBED_TXT_URL = 'embed.txt';
const DEFAULT_SEED_WATCH_LATER = [];

const CLOUD_SYNC_CONFIG = {
  owner: 'sujxxx',
  repo: 'gallery',
  path: 'cinema-sync.json',
  branch: 'main',
  token: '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'
};

function sanitizeToken(raw) {
  return String(raw || '')
    .trim()
    .replace(/^["']+|["']+$/g, '');
}

function toBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function fromBase64Utf8(b64) {
  const bin = atob(b64.replace(/\n/g, ''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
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

function parseEmbedText(rawText) {
  const channels = [];
  const lines = rawText.split('\n').map(l => l.trim()).filter(l => l.length > 0);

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

function parseCatalogText(rawText) {
  const lines = rawText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const parsedItems = [];
  const perfMap = {};

  for (const line of lines) {
    const urlMatches = line.match(/https?:\/\/[^\s]+/g);
    let link = '';
    let textPart = line;

    if (urlMatches && urlMatches.length > 0) {
      link = urlMatches[0];
      for (const u of urlMatches) {
        textPart = textPart.replace(u, '');
      }
    }

    textPart = textPart.replace(/[-–—]\s*$/, '').trim();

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

      const cleanMiddle = filename.replace(/^(Vixen|TushyRaw|Tushy|BlackedRaw|Blacked)\s+(\d{4}[./]\d{2}[./]\d{2}|\d{2}[./]\d{2}[./]20\d{4})\s*/i, '');
      if (cleanMiddle.includes(' - ')) {
        const segments = cleanMiddle.split(' - ');
        if (segments[0]) {
          performers = segments[0].split(',').map(p => p.trim()).filter(Boolean);
        }
        if (segments.length > 1) {
          sceneTitle = segments.slice(1).join(' - ').trim();
        }
      } else if (cleanMiddle.includes(' — ')) {
        const segments = cleanMiddle.split(' — ');
        if (segments[0]) {
          performers = segments[0].split(',').map(p => p.trim()).filter(Boolean);
        }
        if (segments.length > 1) {
          sceneTitle = segments.slice(1).join(' — ').trim();
        }
      } else if (cleanMiddle.includes(' ')) {
        const firstSpace = cleanMiddle.indexOf(' ');
        if (firstSpace !== -1) {
          const rawPerformers = cleanMiddle.substring(0, firstSpace);
          performers = rawPerformers.split(',').map(p => p.trim()).filter(Boolean);
          sceneTitle = cleanMiddle.substring(firstSpace + 1).trim();
        }
      }

      const itemObj = {
        uid: `${parsedItems.length}-${link || filename}`,
        id: link || filename,
        filename,
        sceneTitle,
        link,
        studio,
        dateStr,
        performers
      };

      parsedItems.push(itemObj);

      performers.forEach(perf => {
        if (!perfMap[perf]) perfMap[perf] = [];
        perfMap[perf].push(itemObj);
      });
    }
  }

  return { items: parsedItems, performersMap: perfMap };
}

function sortItemsList(list, sortOrder) {
  return [...list].sort((a, b) => {
    if (sortOrder === 'date_desc') {
      return new Date(b.dateStr) - new Date(a.dateStr);
    }
    if (sortOrder === 'date_asc') {
      return new Date(a.dateStr) - new Date(b.dateStr);
    }
    if (sortOrder === 'title_asc') {
      return a.sceneTitle.localeCompare(b.sceneTitle);
    }
    return 0;
  });
}

function getRandomSubarray(arr, size) {
  const shuffled = arr.slice(0);
  let i = arr.length;
  const min = Math.max(0, i - size);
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
    try {
      const saved = localStorage.getItem('vxn_dark_mode');
      return saved === null ? false : saved === 'true';
    } catch {
      return false;
    }
  });

  const [cloudTokenInput, setCloudTokenInput] = useState(() => {
    try {
      const saved = localStorage.getItem('vxn_gh_sync_token');
      return sanitizeToken(saved !== null ? saved : CLOUD_SYNC_CONFIG.token);
    } catch {
      return sanitizeToken(CLOUD_SYNC_CONFIG.token);
    }
  });
  const [syncModalOpen, setSyncModalOpen] = useState(false);

  const [sceneRatings, setSceneRatings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('vxn_scene_ratings') || '{}');
    } catch {
      return {};
    }
  });
  const [leaderboardTab, setLeaderboardTab] = useState('scenes');

  const [itemsData, setItemsData] = useState([]);
  const [performersMap, setPerformersMap] = useState({});
  const [liveChannels, setLiveChannels] = useState([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  const [currentTab, setCurrentTab] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedPerformerFilter, setSelectedPerformerFilter] = useState(null);
  const [selectedCoStarFilter, setSelectedCoStarFilter] = useState(null);

  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('vxn_favorites') || '[]');
    } catch {
      return [];
    }
  });

  const [watchLater, setWatchLater] = useState(() => {
    try {
      const saved = localStorage.getItem('vxn_watch_later');
      if (saved === null) return DEFAULT_SEED_WATCH_LATER;
      return JSON.parse(saved);
    } catch {
      return DEFAULT_SEED_WATCH_LATER;
    }
  });

  const [watchedLinks, setWatchedLinks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('vxn_watched') || '[]');
    } catch {
      return [];
    }
  });
  const [hideWatched, setHideWatched] = useState(false);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [advStudio, setAdvStudio] = useState('all');
  const [advPerformer, setAdvPerformer] = useState('all');
  const [advYear, setAdvYear] = useState('all');
  const [advSort, setAdvSort] = useState('date_desc');

  const [homeVisibleCount, setHomeVisibleCount] = useState(PAGE_BATCH_SIZE);
  const [studioVisibleCount, setStudioVisibleCount] = useState(PAGE_BATCH_SIZE);

  const [studioSearchQuery, setStudioSearchQuery] = useState('');
  const [studioSort, setStudioSort] = useState('date_desc');
  const [perfSearchQuery, setPerfSearchQuery] = useState('');
  const [perfSort, setPerfSort] = useState('count_desc');
  const [liveSearchQuery, setLiveSearchQuery] = useState('');

  const [currentLiveChannelIndex, setCurrentLiveChannelIndex] = useState(0);
  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [isMultiStreamMode, setIsMultiStreamMode] = useState(false);
  const [activeMultiLayout, setActiveMultiLayout] = useState('2');
  const [multiStreamSlots, setMultiStreamSlots] = useState({});
  const [slotReloadTokens, setSlotReloadTokens] = useState({});
  const [soloSlotIndex, setSoloSlotIndex] = useState(null);

  const [customChannelNames, setCustomChannelNames] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('vxn_channel_names') || '{}');
    } catch {
      return {};
    }
  });
  const [pinnedChannelIds, setPinnedChannelIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('vxn_pinned_channels') || '[]');
    } catch {
      return [];
    }
  });
  const [savedMultiPresets, setSavedMultiPresets] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('vxn_multistream_presets') || '[]');
    } catch {
      return [];
    }
  });
  const [editingChannelId, setEditingChannelId] = useState(null);
  const [editingChannelDraft, setEditingChannelDraft] = useState('');

  const [similarModalItem, setSimilarModalItem] = useState(null);
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [luckySeed, setLuckySeed] = useState(0);

  const [toastMessage, setToastMessage] = useState(null);
  const [cloudSyncStatus, setCloudSyncStatus] = useState('local');
  const [lastSyncError, setLastSyncError] = useState('');
  const searchInputRef = useRef(null);
  const importFileInputRef = useRef(null);
  const cloudShaRef = useRef(null);
  const hasHydratedCloudRef = useRef(false);
  const lastPushedSnapshotRef = useRef('');

  const activeSyncToken = useMemo(
    () => sanitizeToken(cloudTokenInput || CLOUD_SYNC_CONFIG.token),
    [cloudTokenInput]
  );

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.toLowerCase().trim());
      setHomeVisibleCount(PAGE_BATCH_SIZE);
    }, 120);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    try {
      localStorage.setItem('vxn_dark_mode', String(darkMode));
      localStorage.setItem('vxn_gh_sync_token', activeSyncToken);
      localStorage.setItem('vxn_scene_ratings', JSON.stringify(sceneRatings));
      localStorage.setItem('vxn_favorites', JSON.stringify(favorites));
      localStorage.setItem('vxn_watch_later', JSON.stringify(watchLater));
      localStorage.setItem('vxn_watched', JSON.stringify(watchedLinks));
      localStorage.setItem('vxn_channel_names', JSON.stringify(customChannelNames));
      localStorage.setItem('vxn_pinned_channels', JSON.stringify(pinnedChannelIds));
      localStorage.setItem('vxn_multistream_presets', JSON.stringify(savedMultiPresets));
    } catch {
      // Ignore storage quota errors
    }
  }, [darkMode, activeSyncToken, sceneRatings, favorites, watchLater, watchedLinks, customChannelNames, pinnedChannelIds, savedMultiPresets]);

  const pushStateToCloud = useCallback(async (overridePayload, isManual = false) => {
    if (!activeSyncToken) {
      setCloudSyncStatus('local');
      if (isManual) {
        setLastSyncError('Enter a valid GitHub Personal Access Token (Contents: Read & Write) to sync.');
      }
      return false;
    }

    const payload = overridePayload || {
      updatedAt: new Date().toISOString(),
      darkMode,
      favorites,
      watchLater,
      watchedLinks,
      sceneRatings,
      customChannelNames,
      pinnedChannelIds,
      savedMultiPresets
    };

    const comparable = JSON.stringify({
      darkMode: payload.darkMode,
      favorites: payload.favorites,
      watchLater: payload.watchLater,
      watchedLinks: payload.watchedLinks,
      sceneRatings: payload.sceneRatings,
      customChannelNames: payload.customChannelNames,
      pinnedChannelIds: payload.pinnedChannelIds,
      savedMultiPresets: payload.savedMultiPresets
    });

    if (!isManual && comparable === lastPushedSnapshotRef.current) {
      return true;
    }

    setCloudSyncStatus('syncing');
    setLastSyncError('');

    try {
      const apiBase = `https://api.github.com/repos/${CLOUD_SYNC_CONFIG.owner}/${CLOUD_SYNC_CONFIG.repo}/contents/${CLOUD_SYNC_CONFIG.path}`;
      if (!cloudShaRef.current) {
        const headRes = await fetch(`${apiBase}?ref=${CLOUD_SYNC_CONFIG.branch}&t=${Date.now()}`, {
          headers: {
            Accept: 'application/vnd.github+json',
            Authorization: `Bearer ${activeSyncToken}`
          }
        });
        if (headRes.ok) {
          const headData = await headRes.json();
          cloudShaRef.current = headData.sha;
        } else if (headRes.status !== 404) {
          const errBody = await headRes.json().catch(() => ({}));
          throw new Error(errBody.message || `GitHub read failed (${headRes.status})`);
        }
      }

      const putRes = await fetch(apiBase, {
        method: 'PUT',
        headers: {
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${activeSyncToken}`
        },
        body: JSON.stringify({
          message: 'Sync VXN Cinema ratings, watch later & preferences',
          content: toBase64Utf8(JSON.stringify(payload, null, 2)),
          branch: CLOUD_SYNC_CONFIG.branch,
          ...(cloudShaRef.current ? { sha: cloudShaRef.current } : {})
        })
      });

      if (!putRes.ok) {
        const errBody = await putRes.json().catch(() => ({}));
        throw new Error(errBody.message || `GitHub write failed (${putRes.status})`);
      }

      const putData = await putRes.json();
      if (putData.content?.sha) {
        cloudShaRef.current = putData.content.sha;
      }
      lastPushedSnapshotRef.current = comparable;
      setCloudSyncStatus('synced');
      if (isManual) showToast('Pushed to cinema-sync.json');
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Cloud sync failed';
      setLastSyncError(msg);
      setCloudSyncStatus('local');
      if (isManual) showToast(`Sync error: ${msg}`);
      return false;
    }
  }, [activeSyncToken, darkMode, favorites, watchLater, watchedLinks, sceneRatings, customChannelNames, pinnedChannelIds, savedMultiPresets, showToast]);

  const pullStateFromCloud = useCallback(async (isManual = false) => {
    setCloudSyncStatus('syncing');
    setLastSyncError('');
    try {
      let parsed = null;
      if (activeSyncToken) {
        const res = await fetch(
          `https://api.github.com/repos/${CLOUD_SYNC_CONFIG.owner}/${CLOUD_SYNC_CONFIG.repo}/contents/${CLOUD_SYNC_CONFIG.path}?ref=${CLOUD_SYNC_CONFIG.branch}&t=${Date.now()}`,
          {
            headers: {
              Accept: 'application/vnd.github+json',
              Authorization: `Bearer ${activeSyncToken}`
            }
          }
        );
        if (res.ok) {
          const data = await res.json();
          cloudShaRef.current = data.sha;
          if (data.content && data.content.trim().length > 0) {
            parsed = JSON.parse(fromBase64Utf8(data.content));
          }
        } else if (res.status !== 404) {
          const errBody = await res.json().catch(() => ({}));
          throw new Error(errBody.message || `GitHub fetch failed (${res.status})`);
        }
      } else {
        const rawRes = await fetch(
          `https://raw.githubusercontent.com/${CLOUD_SYNC_CONFIG.owner}/${CLOUD_SYNC_CONFIG.repo}/refs/heads/${CLOUD_SYNC_CONFIG.branch}/${CLOUD_SYNC_CONFIG.path}?t=${Date.now()}`
        );
        if (rawRes.ok) {
          const rawText = await rawRes.text();
          if (rawText.trim().length > 0) {
            parsed = JSON.parse(rawText);
          }
        }
      }

      if (parsed && typeof parsed === 'object') {
        if (Array.isArray(parsed.favorites)) setFavorites(parsed.favorites);
        if (Array.isArray(parsed.watchLater)) setWatchLater(parsed.watchLater);
        if (Array.isArray(parsed.watchedLinks)) setWatchedLinks(parsed.watchedLinks);
        if (parsed.sceneRatings && typeof parsed.sceneRatings === 'object') setSceneRatings(parsed.sceneRatings);
        if (typeof parsed.darkMode === 'boolean') setDarkMode(parsed.darkMode);
        if (parsed.customChannelNames && typeof parsed.customChannelNames === 'object') setCustomChannelNames(parsed.customChannelNames);
        if (Array.isArray(parsed.pinnedChannelIds)) setPinnedChannelIds(parsed.pinnedChannelIds);
        if (Array.isArray(parsed.savedMultiPresets)) setSavedMultiPresets(parsed.savedMultiPresets);
        lastPushedSnapshotRef.current = JSON.stringify({
          darkMode: Boolean(parsed.darkMode),
          favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
          watchLater: Array.isArray(parsed.watchLater) ? parsed.watchLater : [],
          watchedLinks: Array.isArray(parsed.watchedLinks) ? parsed.watchedLinks : [],
          sceneRatings: parsed.sceneRatings && typeof parsed.sceneRatings === 'object' ? parsed.sceneRatings : {},
          customChannelNames: parsed.customChannelNames && typeof parsed.customChannelNames === 'object' ? parsed.customChannelNames : {},
          pinnedChannelIds: Array.isArray(parsed.pinnedChannelIds) ? parsed.pinnedChannelIds : [],
          savedMultiPresets: Array.isArray(parsed.savedMultiPresets) ? parsed.savedMultiPresets : []
        });
        setCloudSyncStatus('synced');
        if (isManual) showToast('Pulled latest data from cinema-sync.json');
      } else {
        setCloudSyncStatus(activeSyncToken ? 'synced' : 'local');
        if (isManual) showToast('cinema-sync.json is currently empty');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Pull failed';
      setLastSyncError(msg);
      setCloudSyncStatus('local');
      if (isManual) showToast(`Pull error: ${msg}`);
    } finally {
      hasHydratedCloudRef.current = true;
    }
  }, [activeSyncToken, showToast]);

  useEffect(() => {
    pullStateFromCloud(false);
  }, [pullStateFromCloud]);

  useEffect(() => {
    if (!hasHydratedCloudRef.current || !activeSyncToken) return;
    const timer = setTimeout(() => {
      pushStateToCloud(undefined, false);
    }, 650);
    return () => clearTimeout(timer);
  }, [activeSyncToken, darkMode, favorites, watchLater, watchedLinks, sceneRatings, customChannelNames, pinnedChannelIds, savedMultiPresets, pushStateToCloud]);

  useEffect(() => {
    let cancelled = false;

    async function loadAll() {
      setIsLoadingData(true);
      try {
        const [catalogRes, embedRes] = await Promise.all([
          fetch(GITHUB_RAW_URL).then(r => {
            if (!r.ok) throw new Error('Network response failed');
            return r.text();
          }),
          fetch(EMBED_TXT_URL).then(r => {
            if (!r.ok) throw new Error('Failed to load embed.txt');
            return r.text();
          }).catch(() => FALLBACK_EMBEDS)
        ]);

        if (cancelled) return;

        const { items, performersMap: pMap } = parseCatalogText(catalogRes);
        const channels = parseEmbedText(embedRes);

        setItemsData(items);
        setPerformersMap(pMap);
        setLiveChannels(channels);
        if (channels.length >= 2) {
          setMultiStreamSlots({ 0: 0, 1: 1 });
        }
      } catch (err) {
        if (!cancelled) {
          console.error('Failed to load remote data:', err);
          showToast('Failed to connect to data source.');
        }
      } finally {
        if (!cancelled) {
          setIsLoadingData(false);
        }
      }
    }

    loadAll();
    return () => {
      cancelled = true;
    };
  }, [showToast]);

  const switchTab = useCallback((tabName) => {
    setCurrentTab(tabName);
    setSelectedPerformerFilter(null);
    setSelectedCoStarFilter(null);
    setStudioSearchQuery('');
    setPerfSearchQuery('');
    setLiveSearchQuery('');
    setStudioVisibleCount(PAGE_BATCH_SIZE);
    setIsTheaterMode(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const selectPerformer = useCallback((performerName) => {
    setCurrentTab('performers');
    setSelectedPerformerFilter(performerName);
    setSelectedCoStarFilter(null);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 200, behavior: 'smooth' });
  }, []);

  const toggleFavorite = useCallback((link) => {
    if (!link) return;
    setFavorites(prev => {
      const exists = prev.includes(link);
      if (exists) {
        showToast('Removed from Watchlist');
        return prev.filter(l => l !== link);
      }
      showToast('Added to Watchlist!');
      return [...prev, link];
    });
  }, [showToast]);

  const toggleWatchLater = useCallback((link) => {
    if (!link) return;
    setWatchLater(prev => {
      const exists = prev.includes(link);
      if (exists) {
        showToast('Removed from Watch Later');
        return prev.filter(l => l !== link);
      }
      showToast('Added to Watch Later');
      return [...prev, link];
    });
  }, [showToast]);

  const markAsWatched = useCallback((link) => {
    if (!link) return;
    setWatchedLinks(prev => (prev.includes(link) ? prev : [...prev, link]));
  }, []);

  const rateScene = useCallback((key, ratingValue) => {
    if (!key) return;
    setSceneRatings(prev => {
      const next = { ...prev };
      if (next[key] === ratingValue) {
        delete next[key];
        showToast('Rating cleared');
      } else {
        next[key] = ratingValue;
        showToast(`Rated ${ratingValue} / 5 stars`);
      }
      return next;
    });
  }, [showToast]);

  const toggleWatchedStatus = useCallback((link) => {
    if (!link) return;
    setWatchedLinks(prev => {
      const exists = prev.includes(link);
      if (exists) {
        showToast('Marked as Unseen');
        return prev.filter(l => l !== link);
      }
      showToast('Marked as Seen');
      return [...prev, link];
    });
  }, [showToast]);

  const resetAdvancedFilters = useCallback(() => {
    setAdvSort('date_desc');
    setAdvStudio('all');
    setAdvPerformer('all');
    setAdvYear('all');
    setSearchInput('');
    setDebouncedSearch('');
    setHideWatched(false);
    setHomeVisibleCount(PAGE_BATCH_SIZE);
  }, []);

  const exportWatchlist = useCallback((format = 'txt') => {
    if (favorites.length === 0) {
      showToast('Watchlist is empty');
      return;
    }
    const content =
      format === 'json'
        ? JSON.stringify({ exportedAt: new Date().toISOString(), watchlist: favorites }, null, 2)
        : favorites.join('\n');
    const blob = new Blob([content], { type: format === 'json' ? 'application/json' : 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vxn-watchlist.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported vxn-watchlist.${format}`);
  }, [favorites, showToast]);

  const handleImportWatchlist = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '');
        let importedUrls = [];
        if (text.trim().startsWith('{') || text.trim().startsWith('[')) {
          const parsed = JSON.parse(text);
          importedUrls = Array.isArray(parsed) ? parsed : Array.isArray(parsed.watchlist) ? parsed.watchlist : [];
        } else {
          importedUrls = text
            .split(/\r?\n/)
            .map(l => l.trim())
            .filter(l => l.startsWith('http'));
        }
        if (importedUrls.length === 0) {
          showToast('No valid URLs found in file');
          return;
        }
        setFavorites(prev => {
          const merged = Array.from(new Set([...prev, ...importedUrls]));
          showToast(`Imported ${merged.length - prev.length} new titles`);
          return merged;
        });
      } catch {
        showToast('Failed to parse watchlist file');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  }, [showToast]);

  const getChannelDisplayName = useCallback((channel) => {
    if (!channel) return 'Stream';
    return customChannelNames[channel.id] || channel.defaultName;
  }, [customChannelNames]);

  const togglePinChannel = useCallback((channelId) => {
    setPinnedChannelIds(prev => {
      const exists = prev.includes(channelId);
      showToast(exists ? 'Unpinned channel' : 'Pinned channel to top');
      return exists ? prev.filter(id => id !== channelId) : [channelId, ...prev];
    });
  }, [showToast]);

  const saveChannelRename = useCallback((channelId) => {
    const trimmed = editingChannelDraft.trim();
    setCustomChannelNames(prev => {
      const next = { ...prev };
      if (!trimmed) {
        delete next[channelId];
      } else {
        next[channelId] = trimmed;
      }
      return next;
    });
    setEditingChannelId(null);
    setEditingChannelDraft('');
    showToast('Channel label updated');
  }, [editingChannelDraft, showToast]);

  const assignStreamToSlot = useCallback((slotIndex, channelIdStr) => {
    setMultiStreamSlots(prev => {
      const next = { ...prev };
      if (channelIdStr === '') {
        delete next[slotIndex];
      } else {
        next[slotIndex] = parseInt(channelIdStr, 10);
      }
      return next;
    });
  }, []);

  const reloadMultiStreamSlot = useCallback((slotIndex) => {
    setSlotReloadTokens(prev => ({
      ...prev,
      [slotIndex]: (prev[slotIndex] || 0) + 1
    }));
    showToast(`Reloading Slot #${slotIndex + 1}...`);
  }, [showToast]);

  const promoteSlotToSinglePlayer = useCallback((channelId) => {
    if (channelId === undefined) return;
    setCurrentLiveChannelIndex(channelId);
    setIsMultiStreamMode(false);
    setSoloSlotIndex(null);
    showToast('Switched to single-stream view');
  }, [showToast]);

  const saveCurrentMultiPreset = useCallback(() => {
    const activeEntries = Object.entries(multiStreamSlots);
    if (activeEntries.length === 0) {
      showToast('Assign at least one stream first');
      return;
    }
    const presetName = `Preset #${savedMultiPresets.length + 1} (${activeMultiLayout}-Grid)`;
    const newPreset = {
      id: Date.now(),
      name: presetName,
      layout: activeMultiLayout,
      slots: { ...multiStreamSlots }
    };
    setSavedMultiPresets(prev => [newPreset, ...prev].slice(0, 6));
    showToast(`Saved ${presetName}`);
  }, [multiStreamSlots, savedMultiPresets.length, activeMultiLayout, showToast]);

  const applyMultiPreset = useCallback((preset) => {
    setActiveMultiLayout(preset.layout);
    setMultiStreamSlots(preset.slots || {});
    setSoloSlotIndex(null);
    showToast(`Loaded ${preset.name}`);
  }, [showToast]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (similarModalItem) {
          setSimilarModalItem(null);
          return;
        }
        if (shortcutsModalOpen) {
          setShortcutsModalOpen(false);
          return;
        }
        if (syncModalOpen) {
          setSyncModalOpen(false);
          return;
        }
        if (isTheaterMode) {
          setIsTheaterMode(false);
          return;
        }
      }

      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'select' || tag === 'textarea') return;

      if (e.key === '/') {
        e.preventDefault();
        if (currentTab !== 'home') {
          switchTab('home');
        }
        setTimeout(() => searchInputRef.current?.focus(), 40);
      } else if (e.key === '?') {
        e.preventDefault();
        setShortcutsModalOpen(prev => !prev);
      } else if (e.key.toLowerCase() === 'r' && currentTab === 'lucky') {
        e.preventDefault();
        setLuckySeed(s => s + 1);
      } else if (e.key.toLowerCase() === 'm' && currentTab === 'live') {
        e.preventDefault();
        setIsMultiStreamMode(prev => !prev);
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
  }, [similarModalItem, shortcutsModalOpen, syncModalOpen, isTheaterMode, currentTab, switchTab]);

  const activeTheme = STUDIO_ACCENTS[currentTab] || STUDIO_ACCENTS.home;

  const sortedPerformersList = useMemo(() => {
    return Object.keys(performersMap).sort();
  }, [performersMap]);

  const onThisDayScenes = useMemo(() => {
    if (itemsData.length === 0) return [];
    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const suffix = `-${mm}-${dd}`;
    const matches = itemsData.filter(item => item.dateStr.endsWith(suffix));
    return sortItemsList(matches, 'date_desc').slice(0, 8);
  }, [itemsData]);

  const homeFilteredItems = useMemo(() => {
    const filtered = itemsData.filter(item => {
      if (hideWatched && watchedLinks.includes(item.link)) return false;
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
      if (debouncedSearch.length > 0) {
        const fullText = `${item.filename} ${item.link}`.toLowerCase();
        const terms = debouncedSearch.split(/\s+/);
        return terms.every(t => fullText.includes(t));
      }
      return true;
    });
    return sortItemsList(filtered, advSort);
  }, [itemsData, hideWatched, watchedLinks, advStudio, advPerformer, advYear, debouncedSearch, advSort]);

  const watchlistItems = useMemo(() => {
    return itemsData.filter(i => favorites.includes(i.link));
  }, [itemsData, favorites]);

  const watchLaterItems = useMemo(() => {
    return itemsData.filter(i => watchLater.includes(i.link));
  }, [itemsData, watchLater]);

  const luckyScenes = useMemo(() => {
    void luckySeed;
    const pool = hideWatched ? itemsData.filter(i => !watchedLinks.includes(i.link)) : itemsData;
    return getRandomSubarray(pool, 16);
  }, [itemsData, luckySeed, hideWatched, watchedLinks]);

  const studioFilteredItems = useMemo(() => {
    let workingList = itemsData.filter(i => i.studio === currentTab);
    if (hideWatched) {
      workingList = workingList.filter(i => !watchedLinks.includes(i.link));
    }
    if (studioSearchQuery.trim().length > 0) {
      const q = studioSearchQuery.toLowerCase().trim();
      workingList = workingList.filter(item => {
        const fullText = `${item.sceneTitle} ${item.performers.join(' ')}`.toLowerCase();
        return fullText.includes(q);
      });
    }
    return sortItemsList(workingList, studioSort);
  }, [itemsData, currentTab, hideWatched, watchedLinks, studioSearchQuery, studioSort]);

  const directoryPerformers = useMemo(() => {
    let list = Object.keys(performersMap).map(p => ({
      name: p,
      count: performersMap[p].length
    }));
    if (perfSearchQuery.trim().length > 0) {
      const q = perfSearchQuery.toLowerCase().trim();
      list = list.filter(p => p.name.toLowerCase().includes(q));
    }
    if (perfSort === 'count_desc') {
      list.sort((a, b) => b.count - a.count);
    } else if (perfSort === 'count_asc') {
      list.sort((a, b) => a.count - b.count);
    } else if (perfSort === 'az') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [performersMap, perfSearchQuery, perfSort]);

  const performerInsights = useMemo(() => {
    if (!selectedPerformerFilter) return null;
    const scenes = performersMap[selectedPerformerFilter] || [];
    const studioCounts = {};
    const coStarCounts = {};
    const years = [];

    scenes.forEach(scene => {
      studioCounts[scene.studio] = (studioCounts[scene.studio] || 0) + 1;
      const yr = parseInt(scene.dateStr.substring(0, 4), 10);
      if (yr >= 2000) years.push(yr);
      scene.performers.forEach(p => {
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

    const filteredScenes = selectedCoStarFilter
      ? scenes.filter(s => s.performers.includes(selectedCoStarFilter))
      : scenes;

    return {
      scenes: sortItemsList(filteredScenes, 'date_desc'),
      totalCount: scenes.length,
      topStudios,
      frequentCoStars,
      activeYears
    };
  }, [selectedPerformerFilter, selectedCoStarFilter, performersMap]);

  const similarScenes = useMemo(() => {
    if (!similarModalItem) return [];
    const targetPerfs = new Set(similarModalItem.performers);
    const targetYear = similarModalItem.dateStr.substring(0, 4);

    return itemsData
      .filter(item => item.uid !== similarModalItem.uid)
      .map(item => {
        let score = 0;
        item.performers.forEach(p => {
          if (targetPerfs.has(p)) score += 10;
        });
        if (item.studio === similarModalItem.studio) score += 3;
        if (item.dateStr.substring(0, 4) === targetYear) score += 1;
        return { item, score };
      })
      .filter(entry => entry.score > 0)
      .sort((a, b) => b.score - a.score || new Date(b.item.dateStr) - new Date(a.item.dateStr))
      .slice(0, 6)
      .map(entry => entry.item);
  }, [similarModalItem, itemsData]);

  const filteredLiveChannels = useMemo(() => {
    let list = [...liveChannels];
    if (liveSearchQuery.trim().length > 0) {
      const q = liveSearchQuery.toLowerCase().trim();
      list = list.filter(c => getChannelDisplayName(c).toLowerCase().includes(q));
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
    const ratedScenes = itemsData
      .map(item => {
        const ratingKey = item.link || item.id;
        const rating = sceneRatings[ratingKey] || 0;
        return { item, rating };
      })
      .filter(entry => entry.rating > 0)
      .sort((a, b) => {
        if (b.rating !== a.rating) return b.rating - a.rating;
        return new Date(b.item.dateStr) - new Date(a.item.dateStr);
      });

    const performerStats = {};
    itemsData.forEach(item => {
      const ratingKey = item.link || item.id;
      const rating = sceneRatings[ratingKey] || 0;
      if (rating > 0) {
        item.performers.forEach(perf => {
          if (!performerStats[perf]) {
            performerStats[perf] = {
              name: perf,
              totalPoints: 0,
              ratedCount: 0,
              totalScenes: (performersMap[perf] || []).length
            };
          }
          performerStats[perf].totalPoints += rating;
          performerStats[perf].ratedCount += 1;
        });
      }
    });

    const topPerformers = Object.values(performerStats)
      .map(p => ({
        ...p,
        avgRating: Number((p.totalPoints / p.ratedCount).toFixed(2))
      }))
      .sort((a, b) => {
        if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
        return b.avgRating - a.avgRating;
      });

    return { ratedScenes, topPerformers };
  }, [itemsData, sceneRatings, performersMap]);

  const renderSceneCard = (item) => {
    const ratingKey = item.link || item.id;
    const currentRating = sceneRatings[ratingKey] || 0;
    const isFav = favorites.includes(item.link);
    const isWatchLater = watchLater.includes(item.link);
    const isWatched = watchedLinks.includes(item.link);
    const badgeInfo = STUDIO_ACCENTS[item.studio] || STUDIO_ACCENTS.home;

    return (
      <div
        key={item.uid}
        className={`relative border rounded-2xl overflow-hidden transition duration-300 flex flex-col justify-between group ${
          darkMode
            ? `bg-[#131c2e] shadow-lg hover:border-slate-600 ${isWatched ? 'border-slate-800/40 opacity-85' : 'border-slate-800/80'}`
            : `bg-white shadow-sm hover:shadow-md hover:border-slate-300 ${isWatched ? 'border-slate-200/70 opacity-85' : 'border-slate-200'}`
        }`}
      >
        <div className="p-4 sm:p-5 space-y-2.5 sm:space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border tracking-wider ${badgeInfo.badgeClass}`}>
                {item.studio.toUpperCase()}
              </span>
              {isWatched && (
                <button
                  type="button"
                  onClick={() => toggleWatchedStatus(item.link)}
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 flex items-center gap-1"
                  title="Click to mark unseen"
                >
                  <Check className="w-2.5 h-2.5" /> Seen
                </button>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setSimilarModalItem(item)}
                className={`transition p-1 ${darkMode ? 'text-slate-400 hover:text-amber-400' : 'text-slate-500 hover:text-amber-600'}`}
                title="Find Similar Scenes"
              >
                <Layers className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => toggleWatchLater(item.link)}
                className={`transition p-1 ${
                  isWatchLater
                    ? 'text-sky-500'
                    : darkMode
                    ? 'text-slate-400 hover:text-sky-400'
                    : 'text-slate-500 hover:text-sky-600'
                }`}
                title={isWatchLater ? 'Remove from Watch Later' : 'Save for Watch Later'}
              >
                <Clock className={`w-4 h-4 ${isWatchLater ? 'fill-sky-500/20' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => toggleFavorite(item.link)}
                className={`transition p-1 ${darkMode ? 'text-slate-400 hover:text-rose-500' : 'text-slate-500 hover:text-rose-600'}`}
                title={isFav ? 'Remove from Watchlist' : 'Add to Watchlist'}
              >
                <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>
            </div>
          </div>

          <div className="space-y-1 pt-0.5">
            <h4
              className={`text-xs sm:text-sm font-bold group-hover:text-rose-500 transition line-clamp-2 leading-snug ${
                darkMode ? 'text-white' : 'text-slate-900'
              }`}
              title={item.sceneTitle}
            >
              {item.sceneTitle}
            </h4>
            <p className={`text-[11px] sm:text-xs font-medium ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
              <span className={darkMode ? 'text-slate-300' : 'text-slate-800'}>{item.dateStr}</span> &bull;{' '}
              <span>
                {item.performers.length > 0 ? (
                  item.performers.map((perf, idx) => (
                    <React.Fragment key={perf + idx}>
                      {idx > 0 && ', '}
                      <span
                        onClick={() => selectPerformer(perf)}
                        className={`hover:underline cursor-pointer transition ${
                          darkMode ? 'text-rose-400/90 hover:text-rose-300' : 'text-rose-600 hover:text-rose-700'
                        }`}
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

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-0.5" role="group" aria-label={`Rate ${item.sceneTitle}`}>
              {[1, 2, 3, 4, 5].map(starVal => {
                const active = starVal <= currentRating;
                return (
                  <button
                    key={starVal}
                    type="button"
                    onClick={() => rateScene(ratingKey, starVal)}
                    className="p-0.5 rounded transition hover:scale-110"
                    title={`Rate ${starVal} star${starVal > 1 ? 's' : ''}`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${
                        active
                          ? 'fill-amber-400 text-amber-400'
                          : darkMode
                          ? 'text-slate-600 hover:text-amber-300'
                          : 'text-slate-300 hover:text-amber-400'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            {currentRating > 0 && (
              <span className="text-[11px] font-bold text-amber-500">{currentRating}.0 / 5</span>
            )}
          </div>
        </div>

        <div className="p-3 sm:p-4 pt-0">
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => markAsWatched(item.link)}
            className={`w-full py-2.5 px-3 rounded-xl border transition flex items-center justify-center gap-2 text-xs font-semibold ${
              darkMode
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200'
            }`}
            title="Open Scene"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Open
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
    { id: 'performers', label: 'Performers', icon: <Users className={`w-3.5 h-3.5 ${activeTheme.accentText}`} /> },
    { id: 'leaderboard', label: 'Leaderboard', icon: <Trophy className="w-3.5 h-3.5 text-amber-500" /> }
  ];

  const hasActiveHomeFilter =
    debouncedSearch.length > 0 ||
    advStudio !== 'all' ||
    advPerformer !== 'all' ||
    advYear !== 'all' ||
    hideWatched;

  return (
    <div
      className={`min-h-screen flex flex-col justify-between ${
        darkMode ? 'bg-[#0b0f19] text-slate-100' : 'bg-[#f8fafc] text-slate-900'
      } ${activeTheme.selection} transition-colors duration-300`}
    >
      {/* Compact Single-Row Top Bar */}
      <header
        className={`sticky top-0 z-50 backdrop-blur-md border-b transition-all duration-300 ${
          darkMode ? 'bg-[#0b0f19]/90 border-slate-800/60' : 'bg-white/90 border-slate-200/80 shadow-2xs'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => switchTab('home')}
              className="text-base sm:text-lg font-extrabold tracking-tight text-rose-600 flex items-center gap-1.5 shrink-0"
            >
              <Clapperboard className="w-5 h-5" />
              <span>VXN</span>
            </button>

            <nav className="hidden lg:flex items-center gap-0.5 text-xs font-semibold overflow-x-auto no-scrollbar">
              {navTabs.map(tab => {
                const isActive = currentTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => switchTab(tab.id)}
                    className={`px-2.5 py-1.5 rounded-lg transition flex items-center gap-1 whitespace-nowrap ${
                      isActive
                        ? 'bg-rose-600 text-white shadow-2xs'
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
            <button
              type="button"
              onClick={() => switchTab('watchlater')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                currentTab === 'watchlater'
                  ? 'bg-sky-600 text-white'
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
                  ? 'bg-rose-600 text-white'
                  : darkMode
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                  : 'bg-rose-600 hover:bg-rose-700 text-white'
              }`}
              title="Watchlist"
            >
              <Heart className="w-3.5 h-3.5" />
              <span>({favorites.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode(prev => !prev)}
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

            <button
              type="button"
              onClick={() => setMobileMenuOpen(prev => !prev)}
              className={`lg:hidden p-1.5 rounded-lg transition ${
                darkMode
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
              darkMode ? 'bg-[#0b0f19] border-slate-800/80 text-slate-300' : 'bg-white border-slate-200 text-slate-700'
            }`}
          >
            {navTabs.map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                className={`py-2 px-3 rounded-xl text-left flex items-center gap-2 ${
                  currentTab === tab.id
                    ? 'bg-rose-600 text-white'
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
        <section
          className={`relative border-b pt-9 pb-9 px-4 sm:px-6 overflow-hidden ${
            darkMode ? 'bg-[#0b0f19] border-slate-800/70' : 'bg-white border-slate-200/80'
          }`}
        >
          <div className="max-w-4xl mx-auto text-center space-y-5">
            <div className="space-y-2">
              <div
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase border ${activeTheme.badgeClass}`}
              >
                <span>{activeTheme.heroText}</span>
              </div>
              <h2 className={`text-2xl sm:text-4xl font-extrabold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                Find Your Next Scene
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
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder="Search by performer, studio, title, or date... (Press /)"
                      className={`w-full pl-11 pr-24 py-3.5 rounded-2xl text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition shadow-2xs border ${
                        darkMode
                          ? 'bg-[#131c2e] border-slate-700/80 text-white placeholder-slate-400'
                          : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                      }`}
                    />

                    <button
                      type="button"
                      onClick={() => setAdvancedOpen(prev => !prev)}
                      className={`absolute right-3 p-2 rounded-xl transition flex items-center gap-1 text-xs font-bold ${
                        advancedOpen
                          ? 'bg-rose-600 text-white'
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
                        className="absolute right-20 sm:right-24 text-slate-400 hover:text-rose-500 transition"
                        title="Clear Search"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {advancedOpen && (
                  <div
                    className={`max-w-3xl mx-auto border rounded-2xl p-4 sm:p-5 text-left space-y-4 shadow-lg ${
                      darkMode ? 'bg-[#131c2e] border-slate-800' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between border-b border-slate-200/60 pb-3">
                      <span className={`text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                        <SlidersHorizontal className="w-3.5 h-3.5 text-rose-500" /> Granular Search &amp; Filters
                      </span>
                      <button
                        type="button"
                        onClick={resetAdvancedFilters}
                        className="text-xs text-rose-500 hover:underline font-semibold"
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
                          className={`w-full px-3 py-2 border rounded-xl text-xs font-medium focus:outline-none focus:border-rose-500 ${
                            darkMode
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
                          className={`w-full px-3 py-2 border rounded-xl text-xs font-medium focus:outline-none focus:border-rose-500 ${
                            darkMode
                              ? 'bg-slate-900 border-slate-700 text-slate-200'
                              : 'bg-slate-50 border-slate-200 text-slate-800'
                          }`}
                        >
                          <option value="all">All Performers</option>
                          {sortedPerformersList.map(p => (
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
                            setHomeVisibleCount(PAGE_BATCH_SIZE);
                          }}
                          className={`w-full px-3 py-2 border rounded-xl text-xs font-medium focus:outline-none focus:border-rose-500 ${
                            darkMode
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
                          className={`w-full px-3 py-2 border rounded-xl text-xs font-medium focus:outline-none focus:border-rose-500 ${
                            darkMode
                              ? 'bg-slate-900 border-slate-700 text-slate-200'
                              : 'bg-slate-50 border-slate-200 text-slate-800'
                          }`}
                        >
                          <option value="date_desc">Date: Newest First</option>
                          <option value="date_asc">Date: Oldest First</option>
                          <option value="title_asc">Title: A to Z</option>
                        </select>
                      </div>
                      <div className="flex items-end justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setHideWatched(prev => !prev)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                            hideWatched
                              ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
                              : darkMode
                              ? 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {hideWatched ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          <span>{hideWatched ? 'Hiding Seen' : 'Hide Seen'}</span>
                        </button>

                        <div className="text-xs font-medium text-slate-500 py-1.5 flex items-center gap-1.5">
                          <Info className="w-3.5 h-3.5 text-rose-500 shrink-0" />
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
                      <h3 className={`text-base sm:text-lg font-extrabold tracking-tight flex items-center gap-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                        <span className={`w-7 h-7 rounded-lg flex items-center justify-center ${darkMode ? 'bg-amber-500/15 text-amber-400' : 'bg-amber-100 text-amber-700'}`}>
                          <Calendar className="w-4 h-4" />
                        </span>
                        <span>On This Day</span>
                        <span className={`text-xs font-semibold ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>({onThisDayScenes.length})</span>
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                      {onThisDayScenes.map(renderSceneCard)}
                    </div>
                  </div>
                )}

                {watchlistItems.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className={`text-base sm:text-lg font-extrabold tracking-tight flex items-center gap-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                        <span className="w-2 h-5 bg-rose-600 rounded-full" />
                        <span>Watchlist Highlights</span>
                      </h3>
                      <button
                        type="button"
                        onClick={() => switchTab('watchlist')}
                        className="text-xs text-rose-500 hover:underline font-bold"
                      >
                        View All ({watchlistItems.length})
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                      {watchlistItems.slice(0, 8).map(renderSceneCard)}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-6">
                <div className={`flex flex-col sm:flex-row sm:items-center justify-between border-b pb-4 gap-2 ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                  <h3 className={`text-lg sm:text-xl font-extrabold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    Matching Scenes{' '}
                    <span className={`text-xs sm:text-sm font-semibold ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      ({homeFilteredItems.length})
                    </span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setHideWatched(prev => !prev)}
                    className={`self-start sm:self-auto px-3.5 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                      hideWatched
                        ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
                        : darkMode
                        ? 'bg-[#131c2e] text-slate-300 border-slate-800 hover:bg-slate-800'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {hideWatched ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{hideWatched ? 'Hiding Seen' : 'Hide Seen'}</span>
                  </button>
                </div>
                {homeFilteredItems.length === 0 ? (
                  <div className={`text-center py-20 border rounded-2xl px-4 ${darkMode ? 'bg-[#131c2e] border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-500'}`}>
                    <Film className="w-10 h-10 mx-auto mb-3 text-slate-400" />
                    <p className="text-sm font-semibold">No titles match your filter criteria.</p>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                      {homeFilteredItems.slice(0, homeVisibleCount).map(renderSceneCard)}
                    </div>
                    {homeVisibleCount < homeFilteredItems.length && (
                      <div className="flex justify-center pt-4">
                        <button
                          type="button"
                          onClick={() => setHomeVisibleCount(c => c + PAGE_BATCH_SIZE)}
                          className={`px-6 py-2.5 border rounded-xl text-xs font-extrabold flex items-center gap-2 transition ${
                            darkMode
                              ? 'bg-[#131c2e] hover:bg-slate-800 text-white border-slate-700'
                              : 'bg-white hover:bg-slate-50 text-slate-900 border-slate-300 shadow-2xs'
                          }`}
                        >
                          <ChevronDown className="w-4 h-4 text-rose-600" />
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
              <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between border-b pb-4 gap-3 ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <h3 className={`text-lg sm:text-xl font-extrabold flex items-center gap-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                  <Radio className="w-5 h-5 text-red-600 animate-pulse" /> Live Broadcast Hub
                </h3>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMultiStreamMode(prev => !prev);
                      setSoloSlotIndex(null);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 border ${
                      isMultiStreamMode
                        ? 'bg-red-600 text-white border-red-600'
                        : darkMode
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
                      darkMode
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
                  <div className={`border rounded-2xl p-4 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 ${
                    darkMode ? 'bg-[#131c2e] border-slate-800' : 'bg-white border-slate-200 shadow-2xs'
                  }`}>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Grid className="w-4 h-4 text-red-600" />
                      <span className={`text-xs font-extrabold mr-1 ${darkMode ? 'text-white' : 'text-slate-900'}`}>Grid:</span>
                      {['2', '3', '4', '6'].map(layout => (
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
                              : darkMode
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
                        onClick={saveCurrentMultiPreset}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition border border-slate-700"
                      >
                        <Bookmark className="w-3.5 h-3.5 text-amber-400" /> Save Preset
                      </button>

                      {savedMultiPresets.map(preset => (
                        <div
                          key={preset.id}
                          className={`flex items-center border rounded-xl overflow-hidden ${
                            darkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => applyMultiPreset(preset)}
                            className={`px-2.5 py-1.5 text-xs font-semibold transition ${
                              darkMode ? 'text-slate-200 hover:bg-slate-800' : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                            }`}
                          >
                            {preset.name}
                          </button>
                          <button
                            type="button"
                            onClick={() => setSavedMultiPresets(prev => prev.filter(p => p.id !== preset.id))}
                            className="px-1.5 py-1.5 text-slate-400 hover:text-red-500 transition"
                            title="Delete Preset"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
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
                      const slotChannel = liveChannels.find(c => c.id === assignedId);
                      const reloadCount = slotReloadTokens[slotIdx] || 0;
                      const isSoloed = soloSlotIndex === slotIdx;

                      return (
                        <div
                          key={slotIdx}
                          className={`border rounded-2xl p-3 sm:p-4 flex flex-col space-y-3 transition ${
                            darkMode ? 'bg-[#131c2e]' : 'bg-white shadow-2xs'
                          } ${
                            isSoloed
                              ? 'border-red-500 ring-2 ring-red-500/20'
                              : darkMode
                              ? 'border-slate-800'
                              : 'border-slate-200'
                          }`}
                        >
                          <div className={`flex items-center justify-between border-b pb-2.5 gap-2 flex-wrap ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
                            <span className={`text-xs font-extrabold flex items-center gap-1.5 truncate ${darkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                              <Tv className="w-3.5 h-3.5 text-red-600 shrink-0" />
                              <span>
                                Slot #{slotIdx + 1}
                                {slotChannel && (
                                  <>
                                    {' '}
                                    &bull; <span className="text-red-500">{getChannelDisplayName(slotChannel)}</span>
                                  </>
                                )}
                              </span>
                            </span>

                            <div className="flex items-center gap-1.5">
                              {slotChannel && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => reloadMultiStreamSlot(slotIdx)}
                                    className={`p-1.5 border rounded-lg transition ${
                                      darkMode
                                        ? 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
                                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                                    }`}
                                    title="Reload Stream"
                                  >
                                    <RotateCw className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setSoloSlotIndex(isSoloed ? null : slotIdx)}
                                    className={`p-1.5 border rounded-lg transition ${
                                      isSoloed
                                        ? 'bg-red-600 text-white border-red-600'
                                        : darkMode
                                        ? 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
                                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                                    }`}
                                    title={isSoloed ? 'Show All Slots' : 'Focus Slot'}
                                  >
                                    {isSoloed ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => promoteSlotToSinglePlayer(slotChannel.id)}
                                    className={`p-1.5 border rounded-lg transition ${
                                      darkMode
                                        ? 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
                                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                                    }`}
                                    title="Open in Main Player"
                                  >
                                    <Maximize2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}

                              <select
                                value={assignedId !== undefined ? String(assignedId) : ''}
                                onChange={(e) => assignStreamToSlot(slotIdx, e.target.value)}
                                className={`border text-xs font-semibold px-2.5 py-1 rounded-xl focus:outline-none focus:border-red-500 ${
                                  darkMode
                                    ? 'bg-slate-900 border-slate-700 text-slate-200'
                                    : 'bg-slate-50 border-slate-200 text-slate-800'
                                }`}
                              >
                                <option value="">+ Choose Stream</option>
                                {liveChannels.map(ch => (
                                  <option key={ch.id} value={String(ch.id)}>
                                    {getChannelDisplayName(ch)}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className={`relative w-full aspect-video bg-slate-900 rounded-xl overflow-hidden border flex items-center justify-center ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                            {slotChannel ? (
                              <iframe
                                key={`${slotChannel.id}-${reloadCount}`}
                                src={slotChannel.url}
                                title={`${getChannelDisplayName(slotChannel)} Slot ${slotIdx + 1}`}
                                className="w-full h-full border-0"
                                allowFullScreen
                                allow="autoplay; encrypted-media"
                              />
                            ) : (
                              <div className="text-center space-y-2 p-4">
                                <Tv className="w-8 h-8 text-slate-500 mx-auto" />
                                <p className="text-xs font-medium text-slate-400">Select a stream from the dropdown</p>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                  <div className={`lg:col-span-1 border rounded-2xl p-4 flex flex-col space-y-3 max-h-[600px] overflow-hidden ${
                    darkMode ? 'bg-[#131c2e] border-slate-800' : 'bg-white border-slate-200 shadow-2xs'
                  }`}>
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                      <input
                        type="text"
                        value={liveSearchQuery}
                        onChange={(e) => setLiveSearchQuery(e.target.value)}
                        placeholder="Search channel..."
                        className={`w-full pl-8 pr-3 py-1.5 border rounded-xl text-xs font-semibold focus:outline-none focus:border-red-500 ${
                          darkMode
                            ? 'bg-slate-900 border-slate-700 text-slate-200 placeholder-slate-500'
                            : 'bg-slate-50 border-slate-200 text-slate-800'
                        }`}
                      />
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
                      {filteredLiveChannels.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-4">No channels found</p>
                      ) : (
                        filteredLiveChannels.map(ch => {
                          const isActive = activeLiveChannel && activeLiveChannel.id === ch.id;
                          const isPinned = pinnedChannelIds.includes(ch.id);
                          const isEditing = editingChannelId === ch.id;
                          const label = getChannelDisplayName(ch);

                          return (
                            <div
                              key={ch.id}
                              className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold border transition flex items-center justify-between gap-1.5 ${
                                isActive
                                  ? 'bg-red-600 text-white border-red-600 shadow-2xs'
                                  : darkMode
                                  ? 'bg-slate-900/80 hover:bg-slate-800 text-slate-200 border-slate-800'
                                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200/80'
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
                                    placeholder={ch.defaultName}
                                    className="w-full px-2 py-1 bg-white text-slate-900 rounded border border-slate-300 text-xs focus:outline-none"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => saveChannelRename(ch.id)}
                                    className={`p-1 ${isActive ? 'text-white' : 'text-emerald-600 hover:text-emerald-700'}`}
                                    title="Save Name"
                                  >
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
                                    <Tv className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                                    <span className="truncate">{label}</span>
                                  </button>

                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingChannelId(ch.id);
                                        setEditingChannelDraft(label);
                                      }}
                                      className={`p-1 rounded ${isActive ? 'text-white/80 hover:text-white' : 'text-slate-400 hover:text-slate-700'}`}
                                      title="Rename Channel"
                                    >
                                      <Pencil className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => togglePinChannel(ch.id)}
                                      className={`p-1 rounded ${
                                        isPinned
                                          ? isActive
                                            ? 'text-amber-200'
                                            : 'text-amber-500'
                                          : isActive
                                          ? 'text-white/70 hover:text-white'
                                          : 'text-slate-400 hover:text-slate-700'
                                      }`}
                                      title={isPinned ? 'Unpin Channel' : 'Pin Channel'}
                                    >
                                      <Pin className="w-3 h-3" />
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  <div className={`lg:col-span-3 border rounded-2xl p-4 sm:p-5 flex flex-col space-y-4 ${
                    darkMode ? 'bg-[#131c2e] border-slate-800' : 'bg-white border-slate-200 shadow-2xs'
                  }`}>
                    {activeLiveChannel ? (
                      <>
                        <div className={`flex items-center justify-between border-b pb-3 gap-2 ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
                          <h4 className={`text-sm sm:text-base font-extrabold flex items-center gap-2 truncate ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                            <Play className="w-4 h-4 text-red-600 shrink-0" />
                            <span>
                              Now Playing:{' '}
                              <span className="text-red-500">{getChannelDisplayName(activeLiveChannel)}</span>
                            </span>
                          </h4>
                          <div className="flex items-center gap-3 shrink-0">
                            <button
                              type="button"
                              onClick={() => reloadMultiStreamSlot('main')}
                              className={`text-xs font-bold flex items-center gap-1 ${
                                darkMode ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                              }`}
                              title="Refresh Stream"
                            >
                              <RotateCw className="w-3.5 h-3.5" /> Reload
                            </button>
                            <a
                              href={activeLiveChannel.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`text-xs font-bold flex items-center gap-1 ${
                                darkMode ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              <ExternalLink className="w-3.5 h-3.5" /> Source
                            </a>
                          </div>
                        </div>
                        <div className={`relative w-full aspect-video bg-slate-950 rounded-xl overflow-hidden border ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                          <iframe
                            key={`${activeLiveChannel.id}-${slotReloadTokens['main'] || 0}`}
                            src={activeLiveChannel.url}
                            title={getChannelDisplayName(activeLiveChannel)}
                            className="w-full h-full border-0"
                            allowFullScreen
                            allow="autoplay; encrypted-media"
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
              <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between border-b pb-4 gap-3 ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <h3 className={`text-lg sm:text-xl font-extrabold flex items-center gap-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                  <Dices className="w-5 h-5 text-amber-500" /> Feeling Lucky Mix
                </h3>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setHideWatched(prev => !prev)}
                    className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1.5 ${
                      hideWatched
                        ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
                        : darkMode
                        ? 'bg-[#131c2e] text-slate-300 border-slate-800 hover:bg-slate-800'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {hideWatched ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{hideWatched ? 'Unseen Only' : 'All'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLuckySeed(s => s + 1)}
                    className="flex-1 sm:flex-initial px-4 py-2.5 bg-amber-400 hover:bg-amber-500 text-slate-950 font-extrabold text-xs rounded-xl shadow-2xs transition flex items-center justify-center gap-2"
                  >
                    <Shuffle className="w-3.5 h-3.5" /> Shuffle Again (R)
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {luckyScenes.map(renderSceneCard)}
              </div>
            </div>
          ) : currentTab === 'performers' ? (
            selectedPerformerFilter && performerInsights ? (
              <div className="space-y-6">
                <div className={`border rounded-2xl p-4 sm:p-5 flex flex-col gap-4 ${
                  darkMode ? 'bg-[#131c2e] border-slate-800' : 'bg-white border-slate-200 shadow-2xs'
                }`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <h3 className={`text-base sm:text-xl font-extrabold flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPerformerFilter(null);
                          setSelectedCoStarFilter(null);
                        }}
                        className={`${activeTheme.accentText} hover:underline text-xs sm:text-sm font-bold text-left flex items-center gap-1.5`}
                      >
                        <ArrowLeft className="w-3.5 h-3.5" /> Back to Cast
                      </button>
                      <span className="line-clamp-1">
                        {selectedPerformerFilter}{' '}
                        <span className={`text-xs font-semibold ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                          ({performerInsights.scenes.length} of {performerInsights.totalCount})
                        </span>
                      </span>
                    </h3>

                    {performerInsights.activeYears && (
                      <span className={`text-xs font-bold border px-3 py-1 rounded-full self-start sm:self-auto ${
                        darkMode ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-slate-100 border-slate-200 text-slate-700'
                      }`}>
                        {performerInsights.activeYears}
                      </span>
                    )}
                  </div>

                  {performerInsights.topStudios.length > 0 && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-rose-500" /> Studios:
                      </span>
                      {performerInsights.topStudios.map(([st, cnt]) => {
                        const badge = STUDIO_ACCENTS[st] || STUDIO_ACCENTS.home;
                        return (
                          <span
                            key={st}
                            className={`text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${badge.badgeClass}`}
                          >
                            {st}: {cnt}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {performerInsights.frequentCoStars.length > 0 && (
                    <div className="flex items-center gap-2 flex-wrap pt-1">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-amber-500" /> Co-Stars:
                      </span>
                      {selectedCoStarFilter && (
                        <button
                          type="button"
                          onClick={() => setSelectedCoStarFilter(null)}
                          className="text-xs px-2.5 py-1 rounded-full bg-rose-600 text-white font-bold flex items-center gap-1"
                        >
                          <span>With {selectedCoStarFilter}</span>
                          <X className="w-3 h-3" />
                        </button>
                      )}
                      {performerInsights.frequentCoStars.map(([coStar, count]) => {
                        const isSelected = selectedCoStarFilter === coStar;
                        return (
                          <button
                            key={coStar}
                            type="button"
                            onClick={() => setSelectedCoStarFilter(isSelected ? null : coStar)}
                            className={`text-xs px-2.5 py-1 rounded-full border font-semibold transition ${
                              isSelected
                                ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold'
                                : darkMode
                                ? 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            {coStar} ({count})
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                  {performerInsights.scenes.map(renderSceneCard)}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between border-b pb-4 gap-3 ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                  <h3 className={`text-lg sm:text-xl font-extrabold flex items-center gap-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    <Users className={`w-5 h-5 ${activeTheme.accentText}`} />
                    <span>Performers</span>
                    <span className={`text-xs sm:text-sm font-semibold ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      ({directoryPerformers.length})
                    </span>
                  </h3>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <input
                      type="text"
                      value={perfSearchQuery}
                      onChange={(e) => setPerfSearchQuery(e.target.value)}
                      placeholder="Find performer..."
                      className={`px-3 py-2 border rounded-xl text-xs font-semibold focus:outline-none focus:border-rose-500 w-full sm:w-44 ${
                        darkMode
                          ? 'bg-[#131c2e] border-slate-700 text-slate-200 placeholder-slate-500'
                          : 'bg-white border-slate-200 text-slate-800'
                      }`}
                    />
                    <select
                      value={perfSort}
                      onChange={(e) => setPerfSort(e.target.value)}
                      className={`px-3 py-2 border rounded-xl text-xs font-semibold focus:outline-none ${
                        darkMode
                          ? 'bg-[#131c2e] border-slate-700 text-slate-200'
                          : 'bg-white border-slate-200 text-slate-800'
                      }`}
                    >
                      <option value="count_desc">Most Scenes</option>
                      <option value="count_asc">Fewest</option>
                      <option value="az">A–Z</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
                  {directoryPerformers.map(p => (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => selectPerformer(p.name)}
                      className={`border hover:border-rose-600/60 p-3 sm:p-4 rounded-2xl cursor-pointer transition flex flex-col items-center text-center space-y-2 group ${
                        darkMode ? 'bg-[#131c2e] border-slate-800 shadow-lg' : 'bg-white border-slate-200 shadow-2xs hover:shadow-md'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full group-hover:bg-rose-600/20 ${activeTheme.accentText} flex items-center justify-center font-bold text-base sm:text-lg transition ${
                          darkMode ? 'bg-slate-800' : 'bg-slate-100'
                        }`}
                      >
                        {p.name.charAt(0).toUpperCase()}
                      </div>
                      <h4 className={`text-xs font-semibold line-clamp-1 ${darkMode ? 'text-slate-200 group-hover:text-white' : 'text-slate-800 group-hover:text-slate-950'}`}>
                        {p.name}
                      </h4>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border ${
                        darkMode ? 'bg-slate-900 text-slate-400 border-slate-800' : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}>
                        {p.count} scenes
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )
          ) : currentTab === 'leaderboard' ? (
            <div className="space-y-6">
              <div
                className={`flex flex-col sm:flex-row items-start sm:items-center justify-between border-b pb-4 gap-3 ${
                  darkMode ? 'border-slate-800' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Trophy className="w-5 h-5 text-amber-500" />
                  <h3 className={`text-lg sm:text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    Ratings Leaderboard
                  </h3>
                  <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${
                    darkMode ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-white border-slate-200 text-slate-600'
                  }`}>
                    {Object.keys(sceneRatings).length} rated scenes
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLeaderboardTab('scenes')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                      leaderboardTab === 'scenes'
                        ? 'bg-amber-500 text-slate-950 border-amber-500'
                        : darkMode
                        ? 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Top Scenes ({leaderboardData.ratedScenes.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeaderboardTab('performers')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                      leaderboardTab === 'performers'
                        ? 'bg-amber-500 text-slate-950 border-amber-500'
                        : darkMode
                        ? 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Top Performers ({leaderboardData.topPerformers.length})
                  </button>
                </div>
              </div>

              {leaderboardTab === 'scenes' ? (
                leaderboardData.ratedScenes.length === 0 ? (
                  <div className={`text-center py-20 rounded-2xl border ${
                    darkMode ? 'bg-[#131c2e] border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-500'
                  }`}>
                    <Star className="w-10 h-10 mx-auto mb-3 text-amber-400 opacity-75" />
                    <p className="text-sm font-semibold">No scenes rated yet</p>
                    <p className="text-xs mt-1">Click the stars on any scene card to build your top-rated rankings.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                    {leaderboardData.ratedScenes.map(({ item }, index) => (
                      <div key={item.uid} className="relative">
                        <div className="absolute -top-2.5 -left-2.5 z-10 w-7 h-7 rounded-full bg-amber-500 text-slate-950 font-extrabold text-xs flex items-center justify-center shadow-md border-2 border-white">
                          #{index + 1}
                        </div>
                        {renderSceneCard(item)}
                      </div>
                    ))}
                  </div>
                )
              ) : leaderboardData.topPerformers.length === 0 ? (
                <div className={`text-center py-20 rounded-2xl border ${
                  darkMode ? 'bg-[#131c2e] border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-500'
                }`}>
                  <Trophy className="w-10 h-10 mx-auto mb-3 text-amber-400 opacity-75" />
                  <p className="text-sm font-semibold">No performer scores yet</p>
                  <p className="text-xs mt-1">Rate scenes to automatically rank performers by total stars and average score.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {leaderboardData.topPerformers.map((perf, idx) => (
                    <div
                      key={perf.name}
                      onClick={() => selectPerformer(perf.name)}
                      className={`p-4 rounded-2xl border cursor-pointer transition flex items-center justify-between gap-3 ${
                        darkMode
                          ? 'bg-[#131c2e] border-slate-800 hover:border-amber-500/60'
                          : 'bg-white border-slate-200 hover:border-amber-400 shadow-2xs'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-full font-extrabold text-xs flex items-center justify-center shrink-0 ${
                            idx === 0
                              ? 'bg-amber-500 text-slate-950'
                              : idx === 1
                              ? 'bg-slate-300 text-slate-900'
                              : idx === 2
                              ? 'bg-amber-700 text-white'
                              : darkMode
                              ? 'bg-slate-800 text-slate-300'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          #{idx + 1}
                        </div>
                        <div className="min-w-0">
                          <h4 className={`text-sm font-bold truncate ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                            {perf.name}
                          </h4>
                          <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                            {perf.ratedCount} rated &bull; {perf.totalScenes} total scenes
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-extrabold text-amber-500 flex items-center justify-end gap-1">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{perf.avgRating}</span>
                        </div>
                        <div className={`text-[11px] font-semibold ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                          {perf.totalPoints} pts
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : currentTab === 'watchlist' ? (
            <div className="space-y-6">
              <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between border-b pb-4 gap-3 ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <h3 className={`text-lg sm:text-xl font-extrabold flex items-center gap-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                  <Heart className="w-5 h-5 fill-rose-600 text-rose-600" />
                  <span>Saved Watchlist</span>
                  <span className={`text-xs sm:text-sm font-semibold ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    ({watchlistItems.length})
                  </span>
                </h3>

                <div className="flex items-center gap-2 flex-wrap">
                  <input
                    ref={importFileInputRef}
                    type="file"
                    accept=".txt,.json"
                    onChange={handleImportWatchlist}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => importFileInputRef.current?.click()}
                    className={`px-3 py-2 border rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                      darkMode
                        ? 'bg-[#131c2e] hover:bg-slate-800 text-slate-200 border-slate-700'
                        : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5 text-amber-500" /> Import
                  </button>
                  <button
                    type="button"
                    onClick={() => exportWatchlist('txt')}
                    className={`px-3 py-2 border rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                      darkMode
                        ? 'bg-[#131c2e] hover:bg-slate-800 text-slate-200 border-slate-700'
                        : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5 text-rose-500" /> .TXT
                  </button>
                  <button
                    type="button"
                    onClick={() => exportWatchlist('json')}
                    className={`px-3 py-2 border rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                      darkMode
                        ? 'bg-[#131c2e] hover:bg-slate-800 text-slate-200 border-slate-700'
                        : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5 text-indigo-500" /> .JSON
                  </button>
                </div>
              </div>

              {watchlistItems.length === 0 ? (
                <div className={`text-center py-20 border rounded-2xl px-4 ${
                  darkMode ? 'bg-[#131c2e] border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-500'
                }`}>
                  <Heart className={`w-11 h-11 mx-auto mb-3 ${darkMode ? 'text-slate-600' : 'text-slate-300'}`} />
                  <p className="text-sm font-semibold">No saved scenes yet. Tap the heart icon on any card to build your list.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                  {watchlistItems.map(renderSceneCard)}
                </div>
              )}
            </div>
          ) : currentTab === 'watchlater' ? (
            <div className="space-y-6">
              <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between border-b pb-4 gap-3 ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <h3 className={`text-lg sm:text-xl font-extrabold flex items-center gap-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                  <Clock className="w-5 h-5 text-sky-500" />
                  <span>Watch Later</span>
                  <span className={`text-xs sm:text-sm font-semibold ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    ({watchLaterItems.length})
                  </span>
                </h3>
              </div>

              {watchLaterItems.length === 0 ? (
                <div className={`text-center py-20 border rounded-2xl px-4 ${
                  darkMode ? 'bg-[#131c2e] border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-500'
                }`}>
                  <Clock className={`w-11 h-11 mx-auto mb-3 ${darkMode ? 'text-slate-600' : 'text-slate-300'}`} />
                  <p className="text-sm font-semibold">Your Watch Later queue is empty. Tap the clock icon on any scene card.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                  {watchLaterItems.map(renderSceneCard)}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between border-b pb-4 gap-3 ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <h3 className={`text-lg sm:text-xl font-extrabold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                  {currentTab.toUpperCase()}{' '}
                  <span className={`text-xs sm:text-sm font-semibold ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    ({studioFilteredItems.length} scenes)
                  </span>
                </h3>

                <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
                  <button
                    type="button"
                    onClick={() => setHideWatched(prev => !prev)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                      hideWatched
                        ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
                        : darkMode
                        ? 'bg-[#131c2e] text-slate-300 border-slate-800 hover:bg-slate-800'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {hideWatched ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">{hideWatched ? 'Hiding Seen' : 'Hide Seen'}</span>
                  </button>
                  <input
                    type="text"
                    value={studioSearchQuery}
                    onChange={(e) => {
                      setStudioSearchQuery(e.target.value);
                      setStudioVisibleCount(PAGE_BATCH_SIZE);
                    }}
                    placeholder="Filter studio..."
                    className={`px-3 py-2 border rounded-xl text-xs font-semibold focus:outline-none flex-1 sm:w-48 ${
                      darkMode
                        ? 'bg-[#131c2e] border-slate-700 text-slate-200 placeholder-slate-500'
                        : 'bg-white border-slate-200 text-slate-800'
                    }`}
                  />
                  <select
                    value={studioSort}
                    onChange={(e) => setStudioSort(e.target.value)}
                    className={`px-3 py-2 border rounded-xl text-xs font-semibold focus:outline-none ${
                      darkMode
                        ? 'bg-[#131c2e] border-slate-700 text-slate-200'
                        : 'bg-white border-slate-200 text-slate-800'
                    }`}
                  >
                    <option value="date_desc">Newest</option>
                    <option value="date_asc">Oldest</option>
                    <option value="title_asc">A–Z</option>
                  </select>
                </div>
              </div>

              {studioFilteredItems.length === 0 ? (
                <div className={`text-center py-20 border rounded-2xl px-4 ${
                  darkMode ? 'bg-[#131c2e] border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-500'
                }`}>
                  <Film className="w-10 h-10 mx-auto mb-3 text-slate-400" />
                  <p className="text-sm font-semibold">No scenes match your studio filter.</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                    {studioFilteredItems.slice(0, studioVisibleCount).map(renderSceneCard)}
                  </div>
                  {studioVisibleCount < studioFilteredItems.length && (
                    <div className="flex justify-center pt-4">
                      <button
                        type="button"
                        onClick={() => setStudioVisibleCount(c => c + PAGE_BATCH_SIZE)}
                        className={`px-6 py-2.5 border rounded-xl text-xs font-extrabold flex items-center gap-2 transition ${
                          darkMode
                            ? 'bg-[#131c2e] hover:bg-slate-800 text-white border-slate-700'
                            : 'bg-white hover:bg-slate-50 text-slate-900 border-slate-300 shadow-2xs'
                        }`}
                      >
                        <ChevronDown className="w-4 h-4 text-rose-600" />
                        <span>
                          Show More ({studioFilteredItems.length - studioVisibleCount} remaining)
                        </span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Cloud Sync Settings Modal */}
      {syncModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-2xs flex items-center justify-center p-4"
          onClick={() => setSyncModalOpen(false)}
        >
          <div
            className={`border rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl ${
              darkMode ? 'bg-[#131c2e] border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`flex items-center justify-between border-b pb-3 ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
              <h3 className="text-base font-extrabold">GitHub Cloud Sync ({CLOUD_SYNC_CONFIG.path})</h3>
              <button
                type="button"
                onClick={() => setSyncModalOpen(false)}
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <label className="block font-bold text-slate-400">
                GitHub Token (Contents: Read &amp; Write on {CLOUD_SYNC_CONFIG.owner}/{CLOUD_SYNC_CONFIG.repo})
              </label>
              <input
                type="password"
                value={cloudTokenInput}
                onChange={(e) => setCloudTokenInput(sanitizeToken(e.target.value))}
                placeholder="github_pat_... or ghp_..."
                className={`w-full px-3 py-2 rounded-xl border text-xs font-mono focus:outline-none focus:border-rose-500 ${
                  darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
              {lastSyncError && (
                <p className="text-rose-500 font-semibold break-words">{lastSyncError}</p>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setCloudTokenInput('');
                  setLastSyncError('');
                  setCloudSyncStatus('local');
                  cloudShaRef.current = null;
                  try {
                    localStorage.removeItem('vxn_gh_sync_token');
                  } catch {
                    // Ignore storage errors
                  }
                  showToast('Cleared saved token');
                }}
                className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                  darkMode ? 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                Clear Token
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => pullStateFromCloud(true)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                    darkMode ? 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800' : 'bg-slate-100 border-slate-200 text-slate-800 hover:bg-slate-200'
                  }`}
                >
                  Pull Now
                </button>
                <button
                  type="button"
                  onClick={() => pushStateToCloud(undefined, true)}
                  className="px-4 py-2 rounded-xl text-xs font-extrabold bg-rose-600 hover:bg-rose-700 text-white transition"
                >
                  Push Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Similar Scenes Modal */}
      {similarModalItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-2xs flex items-center justify-center p-4"
          onClick={() => setSimilarModalItem(null)}
        >
          <div
            className={`border rounded-3xl max-w-4xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-5 shadow-2xl ${
              darkMode ? 'bg-[#131c2e] border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`flex items-start justify-between border-b pb-4 gap-3 ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-500">
                  Related Titles
                </span>
                <h3 className={`text-lg font-extrabold mt-0.5 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                  Similar to {similarModalItem.sceneTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSimilarModalItem(null)}
                className={`p-2 rounded-xl transition ${
                  darkMode ? 'bg-slate-800 hover:bg-slate-700 text-slate-200' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {similarScenes.length === 0 ? (
              <p className="text-xs font-semibold text-slate-400 py-10 text-center">No closely related scenes found.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {similarScenes.map(renderSceneCard)}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Guide Modal */}
      {shortcutsModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-2xs flex items-center justify-center p-4"
          onClick={() => setShortcutsModalOpen(false)}
        >
          <div
            className={`border rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl ${
              darkMode ? 'bg-[#131c2e] border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`flex items-center justify-between border-b pb-3 ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
              <h3 className={`text-base font-extrabold flex items-center gap-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                <Keyboard className="w-4 h-4 text-rose-600" /> Shortcuts
              </h3>
              <button
                type="button"
                onClick={() => setShortcutsModalOpen(false)}
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              {[
                { label: 'Focus Search', key: '/' },
                { label: 'Switch Views (Home, Live, Lucky, Cast, Watchlist)', key: '1 - 5' },
                { label: 'Shuffle Lucky Mix', key: 'R' },
                { label: 'Toggle Multi-Grid (Live TV)', key: 'M' },
                { label: 'Close Modal / Exit Theater', key: 'Esc' },
                { label: 'Toggle Shortcuts', key: '?' }
              ].map(item => (
                <div
                  key={item.label}
                  className={`flex items-center justify-between border px-3 py-2 rounded-xl ${
                    darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200/80'
                  }`}
                >
                  <span className={`font-semibold ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>{item.label}</span>
                  <kbd className={`border px-2 py-0.5 rounded-md font-mono text-[11px] font-bold shadow-2xs ${
                    darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'
                  }`}>
                    {item.key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Theater Mode Overlay */}
      {isTheaterMode && (
        <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col justify-between">
          <div className={`absolute top-4 right-4 z-50 flex items-center gap-3 backdrop-blur border px-4 py-2 rounded-2xl shadow-xl ${
            darkMode ? 'bg-slate-900/95 border-slate-700 text-white' : 'bg-white/95 border-slate-200 text-slate-900'
          }`}>
            <span className={`text-xs font-extrabold truncate max-w-xs ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              {activeLiveChannel ? getChannelDisplayName(activeLiveChannel) : 'Stream'}
            </span>
            <button
              type="button"
              onClick={() => setIsTheaterMode(false)}
              className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5"
            >
              <X className="w-3.5 h-3.5" /> Exit Theater
            </button>
          </div>

          <div className="w-full h-full flex-grow relative bg-black">
            {activeLiveChannel && (
              <iframe
                src={activeLiveChannel.url}
                title={getChannelDisplayName(activeLiveChannel)}
                className="w-full h-full border-0"
                allowFullScreen
                allow="autoplay; encrypted-media"
              />
            )}
          </div>

          <div className={`backdrop-blur-md border-t p-3 z-40 ${
            darkMode ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-slate-200'
          }`}>
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
              <span className="text-xs font-extrabold text-red-500 flex items-center gap-1.5 shrink-0">
                <Radio className="w-3.5 h-3.5 animate-pulse" /> Channels:
              </span>
              <div className="flex items-center gap-2 overflow-x-auto py-1 w-full">
                {filteredLiveChannels.map(ch => {
                  const isActive = activeLiveChannel && activeLiveChannel.id === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setCurrentLiveChannelIndex(ch.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition border flex items-center gap-1.5 ${
                        isActive
                          ? 'bg-red-600 text-white border-red-600 shadow-2xs'
                          : darkMode
                          ? 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <Tv className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                      <span>{getChannelDisplayName(ch)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-4 left-4 sm:left-auto sm:right-6 z-50 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 border bg-slate-900 text-white border-slate-700">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span className="text-xs sm:text-sm font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Theme-Aware Footer */}
      <footer className={`border-t py-6 text-center text-xs font-semibold px-4 flex flex-col sm:flex-row items-center justify-center gap-2 ${
        darkMode ? 'border-slate-800 bg-[#0b0f19] text-slate-400' : 'border-slate-200 bg-white text-slate-500'
      }`}>
        <span>VXN Cinema</span>
        <span className="hidden sm:inline">&bull;</span>
        <button
          type="button"
          onClick={() => setSyncModalOpen(true)}
          className="underline decoration-dotted underline-offset-4 hover:opacity-80"
        >
          Storage:{' '}
          <strong className={cloudSyncStatus === 'synced' ? 'text-emerald-500' : 'text-amber-500'}>
            {cloudSyncStatus === 'synced'
              ? 'Cloud Synced Across Devices'
              : cloudSyncStatus === 'syncing'
              ? 'Syncing...'
              : 'Local Storage (Click to Configure Cloud Sync)'}
          </strong>
        </button>
      </footer>
    </div>
  );
}

class CinemaErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('VXN Cinema error boundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col items-center justify-center p-6 text-center gap-4">
          <p className="text-sm font-semibold text-slate-300">Unable to display VXN Cinema right now.</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-extrabold"
          >
            Reload View
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <CinemaErrorBoundary>
      <CinemaApp />
    </CinemaErrorBoundary>
  );
}

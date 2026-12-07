import React, { useState, useEffect, useMemo, useCallback } from 'react';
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
  Images,
  Shuffle,
  CheckCircle2,
  ArrowLeft,
  Film
} from 'lucide-react';

// --- Global Configuration ---
const GITHUB_RAW_URL = 'https://raw.githubusercontent.com/sujxxx/vv/refs/heads/main/thumbs';
const EMBED_TXT_URL = 'embed.txt';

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
    heroText: 'Welcome!',
    badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    accentText: 'text-rose-500',
    selection: 'selection:bg-rose-600'
  },
  live: {
    heroText: 'Live Broadcast Streams & MultiStream Hub',
    badgeClass: 'bg-red-500/10 text-red-400 border-red-500/30',
    accentText: 'text-red-500',
    selection: 'selection:bg-red-600'
  },
  lucky: {
    heroText: 'Feeling Lucky - Random Selections',
    badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    accentText: 'text-amber-500',
    selection: 'selection:bg-amber-600'
  },
  vixen: {
    heroText: 'Vixen Studio Collection',
    badgeClass: 'bg-pink-500/10 text-pink-400 border-pink-500/30',
    accentText: 'text-pink-400',
    selection: 'selection:bg-pink-600'
  },
  tushy: {
    heroText: 'Tushy Studio Collection',
    badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    accentText: 'text-amber-500',
    selection: 'selection:bg-amber-600'
  },
  tushyraw: {
    heroText: 'TushyRaw Studio Collection',
    badgeClass: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
    accentText: 'text-orange-400',
    selection: 'selection:bg-orange-600'
  },
  blacked: {
    heroText: 'Blacked Studio Collection',
    badgeClass: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    accentText: 'text-purple-400',
    selection: 'selection:bg-purple-600'
  },
  blackedraw: {
    heroText: 'BlackedRaw Studio Collection',
    badgeClass: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
    accentText: 'text-indigo-400',
    selection: 'selection:bg-indigo-600'
  },
  performers: {
    heroText: 'Performers Directory & Granular Controls',
    badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    accentText: 'text-rose-500',
    selection: 'selection:bg-rose-600'
  },
  watchlist: {
    heroText: 'My Saved Watchlist',
    badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    accentText: 'text-rose-500',
    selection: 'selection:bg-rose-600'
  }
};

// --- Parsing & Sorting Helpers ---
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
      let channelNum = 'Live Channel ' + (idx + 1);
      const streamMatch = srcUrl.match(/stream-(\d+)/i);
      if (streamMatch) {
        channelNum = `Stream #${streamMatch[1]}`;
      }
      channels.push({
        id: idx,
        name: channelNum,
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
    let imglink = '';
    let textPart = line;

    if (urlMatches && urlMatches.length > 0) {
      link = urlMatches[0];
      if (urlMatches.length > 1) {
        imglink = urlMatches[1];
      }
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
        imglink,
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

export default function App() {
  // --- Catalog & Live TV Data ---
  const [itemsData, setItemsData] = useState([]);
  const [performersMap, setPerformersMap] = useState({});
  const [liveChannels, setLiveChannels] = useState([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  // --- Navigation & UI State ---
  const [currentTab, setCurrentTab] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedPerformerFilter, setSelectedPerformerFilter] = useState(null);

  // --- Watchlist ---
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('vxn_favorites') || '[]');
    } catch {
      return [];
    }
  });

  // --- Search & Advanced Filters ---
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [advStudio, setAdvStudio] = useState('all');
  const [advPerformer, setAdvPerformer] = useState('all');
  const [advYear, setAdvYear] = useState('all');
  const [advSort, setAdvSort] = useState('date_desc');

  // --- Tab-Specific Filters & Sorting ---
  const [studioSearchQuery, setStudioSearchQuery] = useState('');
  const [studioSort, setStudioSort] = useState('date_desc');
  const [perfSearchQuery, setPerfSearchQuery] = useState('');
  const [perfSort, setPerfSort] = useState('count_desc');
  const [liveSearchQuery, setLiveSearchQuery] = useState('');

  // --- Live TV / MultiStream / Theater ---
  const [currentLiveChannelIndex, setCurrentLiveChannelIndex] = useState(0);
  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [isMultiStreamMode, setIsMultiStreamMode] = useState(false);
  const [activeMultiLayout, setActiveMultiLayout] = useState('2');
  const [multiStreamSlots, setMultiStreamSlots] = useState({});

  // --- Lucky Roll Trigger ---
  const [luckySeed, setLuckySeed] = useState(0);

  // --- Toast ---
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Debounce home search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.toLowerCase().trim());
    }, 120);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Persist favorites to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('vxn_favorites', JSON.stringify(favorites));
    } catch {
      // Ignore storage quota errors
    }
  }, [favorites]);

  // Load remote catalog & embed channels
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

  // Escape key exits Theater Mode
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isTheaterMode) {
        setIsTheaterMode(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTheaterMode]);

  const switchTab = useCallback((tabName) => {
    setCurrentTab(tabName);
    setSelectedPerformerFilter(null);
    setStudioSearchQuery('');
    setPerfSearchQuery('');
    setLiveSearchQuery('');
    setIsTheaterMode(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const selectPerformer = useCallback((performerName) => {
    setCurrentTab('performers');
    setSelectedPerformerFilter(performerName);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 250, behavior: 'smooth' });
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

  const resetAdvancedFilters = useCallback(() => {
    setAdvSort('date_desc');
    setAdvStudio('all');
    setAdvPerformer('all');
    setAdvYear('all');
    setSearchInput('');
    setDebouncedSearch('');
  }, []);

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

  const activeTheme = STUDIO_ACCENTS[currentTab] || STUDIO_ACCENTS.home;

  const sortedPerformersList = useMemo(() => {
    return Object.keys(performersMap).sort();
  }, [performersMap]);

  const homeFilteredItems = useMemo(() => {
    const filtered = itemsData.filter(item => {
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
  }, [itemsData, advStudio, advPerformer, advYear, debouncedSearch, advSort]);

  const watchlistItems = useMemo(() => {
    return itemsData.filter(i => favorites.includes(i.link));
  }, [itemsData, favorites]);

  const luckyScenes = useMemo(() => {
    void luckySeed;
    return getRandomSubarray(itemsData, 16);
  }, [itemsData, luckySeed]);

  const studioFilteredItems = useMemo(() => {
    let workingList = itemsData.filter(i => i.studio === currentTab);
    if (studioSearchQuery.trim().length > 0) {
      const q = studioSearchQuery.toLowerCase().trim();
      workingList = workingList.filter(item => {
        const fullText = `${item.sceneTitle} ${item.performers.join(' ')}`.toLowerCase();
        return fullText.includes(q);
      });
    }
    return sortItemsList(workingList, studioSort);
  }, [itemsData, currentTab, studioSearchQuery, studioSort]);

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

  const filteredLiveChannels = useMemo(() => {
    if (liveSearchQuery.trim().length === 0) return liveChannels;
    const q = liveSearchQuery.toLowerCase().trim();
    return liveChannels.filter(c => c.name.toLowerCase().includes(q));
  }, [liveChannels, liveSearchQuery]);

  const activeLiveChannel = liveChannels[currentLiveChannelIndex] || liveChannels[0] || null;

  const renderSceneCard = (item) => {
    const isFav = favorites.includes(item.link);
    const badgeInfo = STUDIO_ACCENTS[item.studio] || STUDIO_ACCENTS.home;

    return (
      <div
        key={item.uid}
        className="bg-[#131c2e] border border-slate-800/80 rounded-2xl overflow-hidden shadow-lg hover:border-slate-700 transition duration-300 flex flex-col justify-between group"
      >
        <div className="p-4 sm:p-5 space-y-2.5 sm:space-y-3">
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border tracking-wider ${badgeInfo.badgeClass}`}>
              {item.studio.toUpperCase()}
            </span>
            <button
              type="button"
              onClick={() => toggleFavorite(item.link)}
              className="text-slate-400 hover:text-rose-500 transition p-1"
              title={isFav ? 'Remove from Watchlist' : 'Add to Watchlist'}
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
          </div>

          <div className="space-y-1 pt-0.5">
            <h4
              className="text-xs sm:text-sm font-bold text-white group-hover:text-rose-400 transition line-clamp-2 leading-snug"
              title={item.sceneTitle}
            >
              {item.sceneTitle}
            </h4>
            <p className="text-[11px] sm:text-xs text-slate-400 font-medium">
              <span className="text-slate-300">{item.dateStr}</span> &bull;{' '}
              <span>
                {item.performers.length > 0 ? (
                  item.performers.map((perf, idx) => (
                    <React.Fragment key={perf + idx}>
                      {idx > 0 && ', '}
                      <span
                        onClick={() => selectPerformer(perf)}
                        className="hover:underline cursor-pointer text-rose-400/90 hover:text-rose-300 transition"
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
        </div>

        <div className="p-3 sm:p-4 pt-0 flex items-center gap-2">
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition flex items-center justify-center gap-2 text-xs font-semibold"
            title="Original Link"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Open
          </a>
          {item.imglink && (
            <a
              href={item.imglink}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-rose-400 rounded-xl border border-slate-700 transition flex items-center justify-center gap-2 text-xs font-semibold"
              title="Image Gallery"
            >
              <Images className="w-3.5 h-3.5" /> Gallery
            </a>
          )}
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
    { id: 'performers', label: 'Performers', icon: <Users className={`w-3.5 h-3.5 ${activeTheme.accentText}`} /> }
  ];

  const hasActiveHomeFilter =
    debouncedSearch.length > 0 ||
    advStudio !== 'all' ||
    advPerformer !== 'all' ||
    advYear !== 'all';

  return (
    <div className={`min-h-screen flex flex-col justify-between bg-[#0b0f19] text-slate-100 ${activeTheme.selection} transition-colors duration-500`}>
      {/* Header / Navbar */}
      <header className="sticky top-0 z-50 bg-[#0b0f19]/90 backdrop-blur-md border-b border-slate-800/60 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={() => switchTab('home')}
              className="text-xl sm:text-2xl font-extrabold tracking-wider text-rose-600 flex items-center gap-2"
            >
              <Clapperboard className="w-6 h-6" /> VXN <span className="text-white font-light text-base sm:text-lg">CINEMA</span>
            </button>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1.5 text-sm font-medium text-slate-400">
              {navTabs.map(tab => {
                const isActive = currentTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => switchTab(tab.id)}
                    className={`px-3 py-1.5 rounded-lg hover:text-white transition flex items-center gap-1.5 ${
                      isActive ? 'text-white font-semibold bg-slate-800/60' : ''
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => switchTab('watchlist')}
              className={`px-3 py-2 text-xs font-semibold rounded-xl border transition flex items-center gap-2 ${
                currentTab === 'watchlist'
                  ? 'bg-slate-700 text-white border-slate-600'
                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-200 border-slate-700/60'
              }`}
            >
              <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
              <span className="hidden sm:inline">Watchlist</span> ({favorites.length})
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(prev => !prev)}
              className="lg:hidden p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 transition"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#131c2e] border-b border-slate-800 px-4 py-4 space-y-1.5 shadow-2xl">
            {navTabs.map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition flex items-center gap-3 ${
                  currentTab === tab.id ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <span className="w-5 flex items-center justify-center">
                  {tab.icon || <Clapperboard className="w-4 h-4 text-slate-400" />}
                </span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-grow w-full pb-16 transition-all duration-300">
        {/* Hero / Search Header */}
        <section className="relative py-8 sm:py-12 px-4 sm:px-6 flex flex-col items-center justify-center text-center bg-gradient-to-b from-slate-900/40 to-transparent transition-all duration-300">
          <div className="max-w-3xl w-full space-y-4">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              {activeTheme.heroText}
            </h2>

            {currentTab === 'home' && (
              <>
                <div className="relative w-full shadow-2xl rounded-2xl overflow-hidden border border-slate-700/80 bg-[#131c2e]">
                  <span className="absolute inset-y-0 left-0 pl-4 sm:pl-5 flex items-center pointer-events-none text-slate-400">
                    <Search className="w-4 h-4 sm:w-5 sm:h-5" />
                  </span>
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search title, star, or year..."
                    className="w-full pl-11 pr-24 sm:pl-14 sm:pr-28 py-3.5 sm:py-4 bg-transparent text-slate-100 placeholder-slate-500 focus:outline-none text-sm sm:text-base"
                  />

                  <div className="absolute inset-y-0 right-0 flex items-center pr-2 sm:pr-3 gap-1.5 sm:gap-2">
                    {searchInput.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSearchInput('')}
                        className="text-slate-400 hover:text-white px-1"
                        title="Clear search"
                      >
                        <XCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setAdvancedOpen(prev => !prev)}
                      className="px-2.5 sm:px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold border border-slate-700 transition flex items-center gap-1.5 shadow"
                      title="Toggle Advanced Search"
                    >
                      <SlidersHorizontal className={`w-3.5 h-3.5 ${activeTheme.accentText}`} />
                      <span className="hidden sm:inline">Advanced</span>
                    </button>
                  </div>
                </div>

                {/* Collapsible Advanced Search Builder */}
                {advancedOpen && (
                  <div className="bg-[#131c2e] border border-slate-700/80 rounded-2xl p-4 sm:p-6 text-left space-y-4 shadow-2xl">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <span className={`text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${activeTheme.accentText}`}>
                        <SlidersHorizontal className="w-3.5 h-3.5" /> Advanced Multi-Variable Selector
                      </span>
                      <button
                        type="button"
                        onClick={resetAdvancedFilters}
                        className="text-xs text-slate-400 hover:text-white underline"
                      >
                        Reset All
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                          Studio
                        </label>
                        <select
                          value={advStudio}
                          onChange={(e) => setAdvStudio(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-rose-600"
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
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                          Performer / Star
                        </label>
                        <select
                          value={advPerformer}
                          onChange={(e) => setAdvPerformer(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-rose-600"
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
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                          Release Year
                        </label>
                        <select
                          value={advYear}
                          onChange={(e) => setAdvYear(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-rose-600"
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

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pt-2 border-t border-slate-800/80">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                          Sort Order
                        </label>
                        <select
                          value={advSort}
                          onChange={(e) => setAdvSort(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-rose-600"
                        >
                          <option value="date_desc">Date: Most Recent to Oldest</option>
                          <option value="date_asc">Date: Oldest to Most Recent</option>
                          <option value="title_asc">Title: A to Z</option>
                        </select>
                      </div>
                      <div className="flex items-end">
                        <div className="text-xs text-slate-400 py-1 flex items-center gap-1.5">
                          <Info className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          <span>Combine filters to curate your custom selection.</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* Dynamic Tab Container */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8 sm:space-y-12 transition-all duration-300">
          {isLoadingData && currentTab !== 'live' ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-3">
              <div className="w-9 h-9 border-4 border-slate-800 border-t-rose-600 rounded-full animate-spin" />
              <p className="text-xs font-medium">Loading catalog...</p>
            </div>
          ) : currentTab === 'home' ? (
            !hasActiveHomeFilter ? (
              <>
                <div className="text-center py-8 sm:py-12 space-y-3 px-4">
                  <p className="text-slate-400 text-xs sm:text-sm max-w-lg mx-auto">
                    Type in the search bar above or use the Advanced Builder to combine studios, models, and release years instantly.
                  </p>
                </div>
                {watchlistItems.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base sm:text-lg font-bold text-white tracking-wide flex items-center gap-2">
                        <span className="w-1.5 h-4 sm:h-5 bg-rose-600 rounded-full" /> My Watchlist
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                      {watchlistItems.map(renderSceneCard)}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <h3 className="text-lg sm:text-xl font-bold text-white">
                    Filtered Selection{' '}
                    <span className="text-xs sm:text-sm font-normal text-slate-400">
                      ({homeFilteredItems.length} scenes)
                    </span>
                  </h3>
                </div>
                {homeFilteredItems.length === 0 ? (
                  <div className="text-center py-20 text-slate-500 px-4">
                    <Film className="w-10 h-10 mx-auto mb-3 opacity-60" />
                    <p className="text-sm">No cinematic titles match your multi-variable criteria.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                    {homeFilteredItems.map(renderSceneCard)}
                  </div>
                )}
              </div>
            )
          ) : currentTab === 'live' ? (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
                <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                  <Radio className="w-5 h-5 text-red-500 animate-pulse" /> Live Broadcast Hub
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsMultiStreamMode(prev => !prev)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
                      isMultiStreamMode
                        ? 'bg-red-600 text-white'
                        : 'bg-red-600/20 text-red-400 border border-red-500/40'
                    }`}
                  >
                    <Grid className="w-3.5 h-3.5" />
                    <span>{isMultiStreamMode ? 'Exit MultiStream' : 'MultiStream Grid'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsTheaterMode(true)}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl text-xs font-semibold transition flex items-center gap-2"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Full Theater Mode</span>
                  </button>
                </div>
              </div>

              {isMultiStreamMode ? (
                <div className="space-y-6">
                  {/* Layout Picker */}
                  <div className="bg-[#131c2e] border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
                    <div className="flex items-center gap-2">
                      <Grid className="w-4 h-4 text-red-500" />
                      <span className="text-xs font-bold text-white">Select Grid Layout:</span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {['2', '3', '4', '6'].map(layout => (
                        <button
                          key={layout}
                          type="button"
                          onClick={() => setActiveMultiLayout(layout)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
                            activeMultiLayout === layout
                              ? 'bg-red-600 text-white border-red-500'
                              : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800'
                          }`}
                        >
                          {layout} Streams
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* MultiStream Slots */}
                  <div
                    className={`grid gap-4 ${
                      parseInt(activeMultiLayout, 10) === 3 || parseInt(activeMultiLayout, 10) === 6
                        ? 'grid-cols-1 md:grid-cols-3'
                        : 'grid-cols-1 md:grid-cols-2'
                    }`}
                  >
                    {Array.from({ length: parseInt(activeMultiLayout, 10) }).map((_, slotIdx) => {
                      const assignedId = multiStreamSlots[slotIdx];
                      const slotChannel = liveChannels.find(c => c.id === assignedId);

                      return (
                        <div
                          key={slotIdx}
                          className="bg-[#131c2e] border border-slate-800 rounded-2xl p-3 sm:p-4 flex flex-col space-y-3 shadow-2xl"
                        >
                          <div className="flex items-center justify-between border-b border-slate-800/80 pb-2 gap-2">
                            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5 truncate">
                              <Tv className="w-3.5 h-3.5 text-red-500 shrink-0" />
                              <span>
                                Slot #{slotIdx + 1}
                                {slotChannel && (
                                  <>
                                    {' '}
                                    - <span className="text-red-400">{slotChannel.name}</span>
                                  </>
                                )}
                              </span>
                            </span>

                            <select
                              value={assignedId !== undefined ? String(assignedId) : ''}
                              onChange={(e) => assignStreamToSlot(slotIdx, e.target.value)}
                              className="bg-slate-900 border border-slate-700 text-slate-200 text-xs px-2.5 py-1 rounded-xl focus:outline-none focus:border-red-500"
                            >
                              <option value="">+ Choose Stream</option>
                              {liveChannels.map(ch => (
                                <option key={ch.id} value={String(ch.id)}>
                                  {ch.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden border border-slate-900 flex items-center justify-center">
                            {slotChannel ? (
                              <iframe
                                src={slotChannel.url}
                                title={`${slotChannel.name} Slot ${slotIdx + 1}`}
                                className="w-full h-full border-0"
                                allowFullScreen
                                allow="autoplay; encrypted-media"
                              />
                            ) : (
                              <div className="text-center space-y-2 p-4">
                                <Tv className="w-8 h-8 text-slate-600 mx-auto" />
                                <p className="text-xs text-slate-500">Click dropdown above to assign stream</p>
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
                  {/* Channel Sidebar */}
                  <div className="lg:col-span-1 bg-[#131c2e] border border-slate-800 rounded-2xl p-4 flex flex-col space-y-3 max-h-[600px] overflow-hidden shadow-xl">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                      <input
                        type="text"
                        value={liveSearchQuery}
                        onChange={(e) => setLiveSearchQuery(e.target.value)}
                        placeholder="Search channel..."
                        className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-red-500"
                      />
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                      {filteredLiveChannels.length === 0 ? (
                        <p className="text-xs text-slate-500 text-center py-4">No channels found</p>
                      ) : (
                        filteredLiveChannels.map(ch => {
                          const isActive = activeLiveChannel && activeLiveChannel.id === ch.id;
                          return (
                            <button
                              key={ch.id}
                              type="button"
                              onClick={() => setCurrentLiveChannelIndex(ch.id)}
                              className={`w-full text-left px-3.5 py-3 rounded-xl text-xs font-semibold border transition flex items-center justify-between ${
                                isActive
                                  ? 'bg-red-600 text-white border-red-500 shadow-md'
                                  : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300 border-slate-800'
                              }`}
                            >
                              <span className="flex items-center gap-2 truncate">
                                <Tv className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                                <span className="truncate">{ch.name}</span>
                              </span>
                              {isActive && <span className="w-2 h-2 rounded-full bg-white animate-ping shrink-0" />}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Main Stream Player */}
                  <div className="lg:col-span-3 bg-[#131c2e] border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col space-y-4 shadow-2xl">
                    {activeLiveChannel ? (
                      <>
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3 gap-2">
                          <h4 className="text-sm sm:text-base font-bold text-white flex items-center gap-2 truncate">
                            <Play className="w-4 h-4 text-red-500 shrink-0" />
                            <span>
                              Currently Playing: <span className="text-red-400">{activeLiveChannel.name}</span>
                            </span>
                          </h4>
                          <a
                            href={activeLiveChannel.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 shrink-0"
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> Open Stream Direct
                          </a>
                        </div>
                        <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden border border-slate-800 shadow-inner">
                          <iframe
                            src={activeLiveChannel.url}
                            title={activeLiveChannel.name}
                            className="w-full h-full border-0"
                            allowFullScreen
                            allow="autoplay; encrypted-media"
                          />
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-24 text-slate-500">
                        <Tv className="w-12 h-12 mb-3 opacity-60" />
                        <p className="text-sm">Please select a stream channel from the sidebar.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : currentTab === 'lucky' ? (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
                <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                  <Dices className="w-5 h-5 text-amber-400" /> Feeling Lucky Curated Mix
                </h3>
                <button
                  type="button"
                  onClick={() => setLuckySeed(s => s + 1)}
                  className="w-full sm:w-auto px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2"
                >
                  <Shuffle className="w-3.5 h-3.5" /> Roll Again
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                {luckyScenes.map(renderSceneCard)}
              </div>
            </div>
          ) : currentTab === 'performers' ? (
            selectedPerformerFilter ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <h3 className="text-base sm:text-xl font-bold text-white flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedPerformerFilter(null)}
                      className={`${activeTheme.accentText} hover:underline text-xs sm:text-sm text-left flex items-center gap-1.5`}
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> Back to Directory
                    </button>
                    <span className="line-clamp-1">
                      Performer: {selectedPerformerFilter}{' '}
                      <span className="text-xs font-normal text-slate-400">
                        ({(performersMap[selectedPerformerFilter] || []).length} scenes)
                      </span>
                    </span>
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                  {sortItemsList(performersMap[selectedPerformerFilter] || [], 'date_desc').map(renderSceneCard)}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
                  <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                    <Users className={`w-5 h-5 ${activeTheme.accentText}`} />
                    <span>Performers Directory</span>
                    <span className="text-xs sm:text-sm font-normal text-slate-400">
                      ({directoryPerformers.length})
                    </span>
                  </h3>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <input
                      type="text"
                      value={perfSearchQuery}
                      onChange={(e) => setPerfSearchQuery(e.target.value)}
                      placeholder="Search model..."
                      className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none w-full sm:w-40"
                    />
                    <select
                      value={perfSort}
                      onChange={(e) => setPerfSort(e.target.value)}
                      className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none"
                    >
                      <option value="count_desc">Most</option>
                      <option value="count_asc">Least</option>
                      <option value="az">A-Z</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
                  {directoryPerformers.map(p => (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => selectPerformer(p.name)}
                      className="bg-[#131c2e] border border-slate-800 hover:border-rose-600/60 p-3 sm:p-4 rounded-2xl cursor-pointer transition flex flex-col items-center text-center space-y-2 group shadow-lg"
                    >
                      <div
                        className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-800 group-hover:bg-rose-600/20 ${activeTheme.accentText} flex items-center justify-center font-bold text-base sm:text-lg transition`}
                      >
                        {p.name.charAt(0).toUpperCase()}
                      </div>
                      <h4 className="text-xs font-semibold text-slate-200 group-hover:text-white line-clamp-1">
                        {p.name}
                      </h4>
                      <span className="text-[10px] bg-slate-900 text-slate-400 px-2 py-0.5 rounded-full border border-slate-800">
                        {p.count} scenes
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )
          ) : currentTab === 'watchlist' ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                  <Heart className="w-5 h-5 fill-rose-500 text-rose-500" />
                  <span>My Saved Watchlist</span>
                  <span className="text-xs sm:text-sm font-normal text-slate-400">
                    ({watchlistItems.length} titles)
                  </span>
                </h3>
              </div>
              {watchlistItems.length === 0 ? (
                <div className="text-center py-20 text-slate-500 px-4">
                  <Heart className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">Your watchlist is empty. Heart titles to save them here!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                  {watchlistItems.map(renderSceneCard)}
                </div>
              )}
            </div>
          ) : (
            /* Studio Collection Tab */
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
                <h3 className="text-lg sm:text-xl font-bold text-white">
                  {currentTab.toUpperCase()} Collection{' '}
                  <span className="text-xs sm:text-sm font-normal text-slate-400">
                    ({studioFilteredItems.length} scenes)
                  </span>
                </h3>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <input
                    type="text"
                    value={studioSearchQuery}
                    onChange={(e) => setStudioSearchQuery(e.target.value)}
                    placeholder="Filter in studio..."
                    className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none w-full sm:w-48"
                  />
                  <select
                    value={studioSort}
                    onChange={(e) => setStudioSort(e.target.value)}
                    className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="date_desc">Recent</option>
                    <option value="date_asc">Oldest</option>
                    <option value="title_asc">A-Z</option>
                  </select>
                </div>
              </div>

              {studioFilteredItems.length === 0 ? (
                <div className="text-center py-20 text-slate-500 px-4">
                  <Film className="w-10 h-10 mx-auto mb-3 opacity-60" />
                  <p className="text-sm">No scenes found matching your studio filter.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                  {studioFilteredItems.map(renderSceneCard)}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Fullscreen Theater Mode Overlay */}
      {isTheaterMode && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col justify-between">
          <div className="absolute top-4 right-4 z-50 flex items-center gap-3 bg-slate-950/80 backdrop-blur border border-slate-800 px-4 py-2 rounded-2xl shadow-2xl opacity-60 hover:opacity-100 transition-opacity">
            <span className="text-xs font-bold text-slate-300 truncate max-w-xs">
              {activeLiveChannel ? activeLiveChannel.name : 'Stream'}
            </span>
            <button
              type="button"
              onClick={() => setIsTheaterMode(false)}
              className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5"
            >
              <X className="w-3.5 h-3.5" /> Exit Theater Mode
            </button>
          </div>

          <div className="w-full h-full flex-grow relative bg-black">
            {activeLiveChannel && (
              <iframe
                src={activeLiveChannel.url}
                title={activeLiveChannel.name}
                className="w-full h-full border-0"
                allowFullScreen
                allow="autoplay; encrypted-media"
              />
            )}
          </div>

          <div className="bg-slate-950/90 backdrop-blur-md border-t border-slate-800/80 p-3 z-40">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
              <span className="text-xs font-bold text-red-500 flex items-center gap-1.5 shrink-0">
                <Radio className="w-3.5 h-3.5 animate-pulse" /> Channels:
              </span>
              <div className="flex items-center gap-2 overflow-x-auto py-1 w-full">
                {liveChannels.map(ch => {
                  const isActive = activeLiveChannel && activeLiveChannel.id === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setCurrentLiveChannelIndex(ch.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition border flex items-center gap-1.5 ${
                        isActive
                          ? 'bg-red-600 text-white border-red-500 shadow-md scale-105'
                          : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:bg-slate-800'
                      }`}
                    >
                      <Tv className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                      <span>{ch.name}</span>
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
        <div className="fixed bottom-5 right-4 left-4 sm:left-auto sm:right-6 z-50 bg-slate-900 border border-slate-700 text-slate-200 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3">
          <CheckCircle2 className={`w-4 h-4 shrink-0 ${activeTheme.accentText}`} />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500 bg-slate-900/30 px-4 transition-all duration-300">
        <p>VXN Cinema &bull; Cinematic Streaming &amp; Gallery-dl Resolution</p>
      </footer>
    </div>
  );
}

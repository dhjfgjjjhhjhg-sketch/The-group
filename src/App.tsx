import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { DiagnosticsModal } from './components/DiagnosticsModal';
import { FilesBrowserView } from './components/FilesBrowserView';
import { HomeView } from './components/HomeView';
import { OnboardingScreen } from './components/OnboardingScreen';
import { SettingsView } from './components/SettingsView';
import { SideMenu } from './components/SideMenu';
import { SplashScreen } from './components/SplashScreen';
import { TopBar } from './components/TopBar';
import {
  AccentColorOption,
  BrowserSectionId,
  CategoryId,
  FileEntry,
  FontSizeOption,
  HOME_CATEGORIES,
  LanguageOption,
  LayoutMode,
  SectionId,
  ThemeOption,
} from './data/filesData';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from './i18n/translations';
import {
  cancelPhoneStorageNotification,
  consumePendingNotificationAction,
  createNewFolderOnDevice,
  deleteEntryOnDevice,
  detectCategoriesForEntry,
  DeviceStorageStats,
  extractZipArchive,
  extractZipEntriesToFolder,
  formatStorageSize,
  getDeviceStorageStats,
  getFileUniqueKey,
  installApkOnDevice,
  loadZipArchiveTree,
  openWithSystemChooser,
  readCachedScanSnapshot,
  renameEntryOnDevice,
  saveCachedScanSnapshot,
  scanDeviceStorageAutomatically,
  sendPhoneStorageNotification,
  shareEntriesOnDevice,
  transferEntryToFolder,
} from './utils/fileScanner';
import { detectCleanables } from './utils/cleanerDetector';

const DEFAULT_CATEGORY_ORDER: CategoryId[] = HOME_CATEGORIES.map((c) => c.id);

const FONT_SIZE_PX: Record<FontSizeOption, string> = {
  small: '14px',
  medium: '16px',
  large: '18px',
};

function readStoredFontSize(): FontSizeOption {
  try {
    const saved = window.localStorage.getItem('myfiles_font_size');
    if (saved === 'small' || saved === 'medium' || saved === 'large') return saved;
  } catch {
    // ignore storage access issues
  }
  return 'medium';
}

function readStoredTheme(): ThemeOption {
  try {
    const saved = window.localStorage.getItem('myfiles_theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage access issues
  }
  return 'light';
}

function readStoredAccentColor(): AccentColorOption {
  try {
    const saved = window.localStorage.getItem('myfiles_accent_color');
    if (
      saved === 'blue' ||
      saved === 'green' ||
      saved === 'purple' ||
      saved === 'white' ||
      saved === 'black' ||
      saved === 'yellow'
    ) {
      return saved;
    }
  } catch {
    // ignore storage access issues
  }
  return 'blue';
}

function readStoredLanguage(): LanguageOption {
  try {
    const saved = window.localStorage.getItem('myfiles_language');
    if (saved === 'he' || saved === 'ar' || saved === 'ru' || saved === 'en') return saved;
  } catch {
    // ignore storage access issues
  }
  return 'he';
}

function readStoredOnboardingDone(): boolean {
  return false;
}

function readStoredStringArray(key: string): string[] {
  try {
    const saved = window.localStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string => typeof item === 'string');
      }
    }
  } catch {
    // ignore storage access issues
  }
  return [];
}

function readStoredHiddenCategories(): CategoryId[] {
  try {
    const saved = window.localStorage.getItem('myfiles_hidden_categories');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage access issues
  }
  return [];
}

function readStoredCategoryOrder(): CategoryId[] {
  try {
    const saved = window.localStorage.getItem('myfiles_category_order');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        const validSet = new Set<CategoryId>(DEFAULT_CATEGORY_ORDER);
        const filtered = parsed.filter((id): id is CategoryId => validSet.has(id));
        const missing = DEFAULT_CATEGORY_ORDER.filter((id) => !filtered.includes(id));
        return [...filtered, ...missing];
      }
    }
  } catch {
    // ignore storage access issues
  }
  return DEFAULT_CATEGORY_ORDER;
}

function readStoredMenuHiddenCategories(): CategoryId[] {
  try {
    const saved = window.localStorage.getItem('myfiles_menu_hidden_categories');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage access issues
  }
  return [];
}

function readStoredMenuCategoryOrder(): CategoryId[] {
  try {
    const saved = window.localStorage.getItem('myfiles_menu_category_order');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        const validSet = new Set<CategoryId>(DEFAULT_CATEGORY_ORDER);
        const filtered = parsed.filter((id): id is CategoryId => validSet.has(id));
        const missing = DEFAULT_CATEGORY_ORDER.filter((id) => !filtered.includes(id));
        return [...filtered, ...missing];
      }
    }
  } catch {
    // ignore storage access issues
  }
  return DEFAULT_CATEGORY_ORDER;
}

function triggerButtonPressFeedback(
  button: HTMLButtonElement,
  clientX?: number,
  clientY?: number
) {
  button.classList.add('is-pressed');
  window.setTimeout(() => {
    button.classList.remove('is-pressed');
  }, 150);

  const rect = button.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  const size = Math.max(rect.width, rect.height) * 2.2;
  const x = typeof clientX === 'number' && clientX > 0 ? clientX - rect.left : rect.width / 2;
  const y = typeof clientY === 'number' && clientY > 0 ? clientY - rect.top : rect.height / 2;

  const ripple = document.createElement('span');
  ripple.className = 'btn-ripple';
  ripple.style.width = `${size}px`;
  ripple.style.height = `${size}px`;
  ripple.style.left = `${x}px`;
  ripple.style.top = `${y}px`;

  button.appendChild(ripple);

  const cleanup = () => {
    ripple.remove();
  };
  ripple.addEventListener('animationend', cleanup, { once: true });
  window.setTimeout(cleanup, 420);
}

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [folderStack, setFolderStack] = useState<FileEntry[]>([]);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('grid');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFile, setSelectedFile] = useState<FileEntry | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isReorderMode, setIsReorderMode] = useState(false);
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [splashFading, setSplashFading] = useState(false);
  const [onboardingDone, setOnboardingDone] = useState<boolean>(readStoredOnboardingDone);
  const [fontSize, setFontSize] = useState<FontSizeOption>(readStoredFontSize);
  const [theme, setTheme] = useState<ThemeOption>(readStoredTheme);
  const [accentColor, setAccentColor] = useState<AccentColorOption>(readStoredAccentColor);
  const [language, setLanguage] = useState<LanguageOption>(readStoredLanguage);
  const [hiddenCategoryIds, setHiddenCategoryIds] = useState<CategoryId[]>(
    readStoredHiddenCategories
  );
  const [categoryOrder, setCategoryOrder] = useState<CategoryId[]>(
    readStoredCategoryOrder
  );
  const [menuHiddenCategoryIds, setMenuHiddenCategoryIds] = useState<CategoryId[]>(
    readStoredMenuHiddenCategories
  );
  const [menuCategoryOrder, setMenuCategoryOrder] = useState<CategoryId[]>(
    readStoredMenuCategoryOrder
  );

  const [cachedSnapshot] = useState(() => readCachedScanSnapshot());
  const [scannedFiles, setScannedFiles] = useState<FileEntry[]>(
    () => cachedSnapshot?.flatFiles ?? []
  );
  const [phoneTree, setPhoneTree] = useState<FileEntry[]>(
    () => cachedSnapshot?.phoneTree ?? []
  );
  const [sdTree, setSdTree] = useState<FileEntry[]>(
    () => cachedSnapshot?.sdTree ?? []
  );
  const [storageStats, setStorageStats] = useState<DeviceStorageStats>(
    () => cachedSnapshot?.stats ?? { phone: null, sd: null }
  );
  const [isScanning, setIsScanning] = useState(false);
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const [errorCopied, setErrorCopied] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [likedFileKeys, setLikedFileKeys] = useState<string[]>(() =>
    readStoredStringArray('myfiles_liked_keys')
  );
  const [savedFileKeys, setSavedFileKeys] = useState<string[]>(() =>
    readStoredStringArray('myfiles_saved_keys')
  );
  const [recentFileKeys, setRecentFileKeys] = useState<string[]>(() =>
    readStoredStringArray('myfiles_recent_keys')
  );

  const splashTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    fadeTimerRef.current = window.setTimeout(() => {
      setSplashFading(true);
    }, 2700);
    splashTimerRef.current = window.setTimeout(() => {
      setShowSplash(false);
    }, 3000);
    return () => {
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
      if (splashTimerRef.current) window.clearTimeout(splashTimerRef.current);
    };
  }, []);

  const scanInFlightRef = useRef(false);
  const lastScanTimestampRef = useRef(0);
  const hasScannedDataRef = useRef(
    Boolean(
      cachedSnapshot &&
        (cachedSnapshot.flatFiles.length > 0 ||
          cachedSnapshot.phoneTree.length > 0 ||
          cachedSnapshot.sdTree.length > 0)
    )
  );

  const runStorageScan = useCallback(
    async (force = false) => {
      if (scanInFlightRef.current && !force) return null;
      const now = Date.now();
      if (!force && now - lastScanTimestampRef.current < 15000) return null;

      scanInFlightRef.current = true;
      lastScanTimestampRef.current = now;
      if (!hasScannedDataRef.current) {
        setIsScanning(true);
      }

      try {
        const [result, stats] = await Promise.all([
          scanDeviceStorageAutomatically(language),
          getDeviceStorageStats(),
        ]);
        hasScannedDataRef.current = true;
        setScannedFiles(result.flatFiles);
        setPhoneTree(result.phoneTree);
        setSdTree(result.sdTree);
        setStorageStats(stats);
        saveCachedScanSnapshot({
          flatFiles: result.flatFiles,
          phoneTree: result.phoneTree,
          sdTree: result.sdTree,
          stats,
        });

        setFolderStack((prevStack) => {
          if (prevStack.length === 0) return prevStack;
          const allRoots = [...result.phoneTree, ...result.sdTree];
          const findByIdOrPath = (nodes: FileEntry[], id: string, path: string): FileEntry | null => {
            for (const node of nodes) {
              if (node.id === id || (path && node.path === path)) return node;
              if (node.children) {
                const found = findByIdOrPath(node.children, id, path);
                if (found) return found;
              }
            }
            return null;
          };

          const updated: FileEntry[] = [];
          for (const item of prevStack) {
            if (item.isZipArchive || item.isInsideZip) {
              updated.push(item);
              continue;
            }
            const refreshed = findByIdOrPath(allRoots, item.id, item.path);
            if (refreshed) {
              updated.push(refreshed);
            } else {
              updated.push(item);
            }
          }
          return updated;
        });

        // Compute real counts for each category
        const images = result.flatFiles.filter(
          (f) => f.kind === 'image' || f.kind === 'video'
        ).length;
        const docs = result.flatFiles.filter(
          (f) => f.kind === 'doc' || f.kind === 'pdf'
        ).length;
        const downloads_apps = result.flatFiles.filter(
          (f) =>
            f.kind === 'apk' ||
            f.path.toLowerCase().includes('download') ||
            f.path.toLowerCase().includes('downloads')
        ).length;
        const audio = result.flatFiles.filter(
          (f) =>
            f.kind === 'audio' ||
            f.path.toLowerCase().includes('recording') ||
            f.path.toLowerCase().includes('music')
        ).length;
        const cleanablesDetected = detectCleanables(result.flatFiles);
        const duplicates =
          cleanablesDetected.duplicateCopiesCount + cleanablesDetected.unusedAppsCount;

        const storage = stats.phone
          ? `${formatStorageSize(stats.phone.usedBytes)} / ${formatStorageSize(stats.phone.totalBytes)}`
          : '';

        return {
          ...result,
          stats,
          counts: {
            storage,
            images,
            docs,
            downloads_apps,
            audio,
            duplicates,
          },
        };
      } catch (error: unknown) {
        const msg =
          error instanceof Error
            ? `${error.name}: ${error.message}\n${error.stack ?? ''}`
            : String(error);
        setRuntimeError(msg);
        return null;
      } finally {
        scanInFlightRef.current = false;
        setIsScanning(false);
      }
    },
    [language]
  );

  useEffect(() => {
    if (!onboardingDone) return;
    if (!hasScannedDataRef.current) {
      void runStorageScan(false);
    }

    const handlePermissionOrResume = () => {
      void runStorageScan(true);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void runStorageScan(false);
      }
    };

    const handleFocus = () => {
      void runStorageScan(false);
    };

    window.addEventListener('storagePermissionUpdated', handlePermissionOrResume);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('resume', handlePermissionOrResume);

    return () => {
      window.removeEventListener('storagePermissionUpdated', handlePermissionOrResume);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('resume', handlePermissionOrResume);
    };
  }, [onboardingDone, runStorageScan]);

  const cleanables = useMemo(() => {
    return detectCleanables(scannedFiles);
  }, [scannedFiles]);

  const notifiedSignatureRef = useRef<string | null>(null);

  // Open cleaner directly when user taps the phone pull-down notification
  useEffect(() => {
    let cancelled = false;
    void consumePendingNotificationAction().then((shouldOpen) => {
      if (!cancelled && shouldOpen) {
        setShowDiagnostics(true);
      }
    });

    const handleOpenFromNotification = () => {
      setShowDiagnostics(true);
    };

    window.addEventListener('openCleanerFromNotification', handleOpenFromNotification);
    return () => {
      cancelled = true;
      window.removeEventListener('openCleanerFromNotification', handleOpenFromNotification);
    };
  }, []);

  // Automatically send phone pull-down notification when duplicates or unused apps are detected
  useEffect(() => {
    if (showSplash || !onboardingDone || isScanning) return;

    if (!cleanables.hasItems) {
      if (notifiedSignatureRef.current !== null) {
        notifiedSignatureRef.current = null;
        void cancelPhoneStorageNotification();
      }
      return;
    }

    const signature = `${cleanables.duplicateCopiesCount}:${cleanables.unusedAppsCount}:${cleanables.totalCleanableBytes}`;
    if (notifiedSignatureRef.current === signature) {
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      let body: string;
      if (cleanables.duplicateCopiesCount > 0 && cleanables.unusedAppsCount > 0) {
        body = `נמצאו ${cleanables.duplicateCopiesCount} קבצים כפולים ו-${cleanables.unusedAppsCount} אפליקציות שלא בשימוש (${cleanables.formattedBytes})`;
      } else if (cleanables.duplicateCopiesCount > 0) {
        body = `נמצאו ${cleanables.duplicateCopiesCount} קבצים כפולים שניתן לפנות (${cleanables.formattedBytes})`;
      } else {
        body = `נמצאו ${cleanables.unusedAppsCount} אפליקציות שלא בשימוש שניתן לפנות (${cleanables.formattedBytes})`;
      }

      void sendPhoneStorageNotification('הקבצים שלי - קבצים כפולים ואפליקציות', body).then(
        (sent) => {
          if (!cancelled && sent) {
            notifiedSignatureRef.current = signature;
          }
        }
      );
    }, 600);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [showSplash, onboardingDone, isScanning, cleanables]);

  const t = TRANSLATIONS[language];
  const langConfig = LANGUAGE_OPTIONS.find((item) => item.id === language) ?? LANGUAGE_OPTIONS[0];
  const isRtl = langConfig.dir === 'rtl';

  useEffect(() => {
    document.documentElement.style.fontSize = FONT_SIZE_PX[fontSize];
    try {
      window.localStorage.setItem('myfiles_font_size', fontSize);
    } catch {
      // ignore storage access issues
    }
  }, [fontSize]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'dark' ? '#0f172a' : '#ffffff');
    }
    try {
      window.localStorage.setItem('myfiles_theme', theme);
    } catch {
      // ignore storage access issues
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', accentColor);
    try {
      window.localStorage.setItem('myfiles_accent_color', accentColor);
    } catch {
      // ignore storage access issues
    }
  }, [accentColor]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = langConfig.dir;
    document.title = t.appTitle;
    try {
      window.localStorage.setItem('myfiles_language', language);
    } catch {
      // ignore storage access issues
    }
  }, [language, langConfig.dir, t.appTitle]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'myfiles_hidden_categories',
        JSON.stringify(hiddenCategoryIds)
      );
    } catch {
      // ignore storage access issues
    }
  }, [hiddenCategoryIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'myfiles_category_order',
        JSON.stringify(categoryOrder)
      );
    } catch {
      // ignore storage access issues
    }
  }, [categoryOrder]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'myfiles_menu_hidden_categories',
        JSON.stringify(menuHiddenCategoryIds)
      );
    } catch {
      // ignore storage access issues
    }
  }, [menuHiddenCategoryIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'myfiles_menu_category_order',
        JSON.stringify(menuCategoryOrder)
      );
    } catch {
      // ignore storage access issues
    }
  }, [menuCategoryOrder]);

  useEffect(() => {
    try {
      window.localStorage.setItem('myfiles_liked_keys', JSON.stringify(likedFileKeys));
    } catch {
      // ignore storage access issues
    }
  }, [likedFileKeys]);

  useEffect(() => {
    try {
      window.localStorage.setItem('myfiles_saved_keys', JSON.stringify(savedFileKeys));
    } catch {
      // ignore storage access issues
    }
  }, [savedFileKeys]);

  useEffect(() => {
    try {
      window.localStorage.setItem('myfiles_recent_keys', JSON.stringify(recentFileKeys));
    } catch {
      // ignore storage access issues
    }
  }, [recentFileKeys]);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      const button = target?.closest('button');
      if (!button || button.disabled || button.dataset.noPress === 'true') return;
      triggerButtonPressFeedback(button, event.clientX, event.clientY);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const target = event.target as HTMLElement | null;
      const button = target?.closest('button');
      if (!button || button.disabled || button.dataset.noPress === 'true') return;
      triggerButtonPressFeedback(button);
    };

    document.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSelectSection = (section: SectionId) => {
    setActiveSection(section);
    setFolderStack([]);
    setSelectedFile(null);
    setIsEditMode(false);
    setIsReorderMode(false);
    setIsSearchOpen(false);
    setSearchQuery('');
  };

  const handleOpenSettings = () => {
    setActiveSection('settings');
    setFolderStack([]);
    setSelectedFile(null);
    setIsEditMode(false);
    setIsReorderMode(false);
    setIsSearchOpen(false);
    setSearchQuery('');
  };

  const handleEnterEditMode = () => {
    setActiveSection('home');
    setIsReorderMode(false);
    setIsEditMode(true);
    setIsSearchOpen(false);
    setSearchQuery('');
  };

  const handleEnterReorderMode = () => {
    setActiveSection('home');
    setIsEditMode(false);
    setIsReorderMode(true);
    setIsSearchOpen(false);
    setSearchQuery('');
  };

  const handleOpenSearch = useCallback(() => {
    setIsSearchOpen(true);
  }, []);

  const handleCloseSearch = useCallback(() => {
    setIsSearchOpen(false);
    setSearchQuery('');
  }, []);

  const handleBack = () => {
    if (isSearchOpen) {
      setIsSearchOpen(false);
      setSearchQuery('');
      return;
    }
    window.setTimeout(() => {
      if (folderStack.length > 0) {
        setFolderStack((prev) => prev.slice(0, -1));
        setSelectedFile(null);
        return;
      }
      setActiveSection('home');
      setSelectedFile(null);
      setIsEditMode(false);
      setIsReorderMode(false);
    }, 90);
  };

  const handleHideCategory = (id: CategoryId) => {
    setHiddenCategoryIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleRestoreCategory = (id: CategoryId) => {
    setHiddenCategoryIds((prev) => prev.filter((item) => item !== id));
  };

  const handleHideMenuCategory = (id: CategoryId) => {
    setMenuHiddenCategoryIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleRestoreMenuCategory = (id: CategoryId) => {
    setMenuHiddenCategoryIds((prev) => prev.filter((item) => item !== id));
  };

  const handleResetHomeCategories = () => {
    setHiddenCategoryIds([]);
    setCategoryOrder(DEFAULT_CATEGORY_ORDER);
  };

  const handleResetMenuCategories = () => {
    setMenuHiddenCategoryIds([]);
    setMenuCategoryOrder(DEFAULT_CATEGORY_ORDER);
  };

  const handleOpenMenu = useCallback(() => {
    if (showSplash || !onboardingDone) return;
    setIsMenuOpen(true);
  }, [showSplash, onboardingDone]);

  const handleCloseMenu = useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  const recordRecentFile = useCallback((entry: FileEntry) => {
    if (entry.kind === 'folder' || entry.isInsideZip) return;
    const key = getFileUniqueKey(entry);
    setRecentFileKeys((prev) => {
      const next = [key, ...prev.filter((item) => item !== key)];
      return next.slice(0, 60);
    });
  }, []);

  const removeRecentFile = useCallback((entry: FileEntry) => {
    const key = getFileUniqueKey(entry);
    setRecentFileKeys((prev) => prev.filter((item) => item !== key));
  }, []);

  const handleToggleLike = (entry: FileEntry) => {
    recordRecentFile(entry);
    const key = getFileUniqueKey(entry);
    setLikedFileKeys((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const handleToggleSave = (entry: FileEntry) => {
    recordRecentFile(entry);
    const key = getFileUniqueKey(entry);
    setSavedFileKeys((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const sectionItemsBySection = useMemo<Record<BrowserSectionId, FileEntry[]>>(() => {
    const likedSet = new Set(likedFileKeys);
    const savedSet = new Set(savedFileKeys);

    const grouped: Record<BrowserSectionId, FileEntry[]> = {
      apps: [],
      downloads: [],
      bluetooth: [],
      recordings: [],
      gallery: [],
      documents: [],
      liked: [],
      saved: [],
      recent: [],
      phone: phoneTree,
      sd: sdTree,
    };

    // Combine flat scanned files and all folder nodes from phoneTree and sdTree
    const allEntriesMap = new Map<string, FileEntry>();
    for (const f of scannedFiles) {
      allEntriesMap.set(f.id, f);
    }
    const traverseCollect = (nodes: FileEntry[]) => {
      for (const n of nodes) {
        if (!allEntriesMap.has(n.id)) {
          allEntriesMap.set(n.id, n);
        }
        if (n.children && n.children.length > 0) {
          traverseCollect(n.children);
        }
      }
    };
    traverseCollect(phoneTree);
    traverseCollect(sdTree);

    const allEntries = Array.from(allEntriesMap.values());

    for (const entry of allEntries) {
      if (entry.name.toLowerCase().includes('סורק')) continue;
      const categories = detectCategoriesForEntry(entry);
      for (const cat of categories) {
        if (cat !== 'phone' && cat !== 'sd' && cat !== 'liked' && cat !== 'saved' && cat !== 'recent') {
          if (cat === 'gallery' && entry.kind !== 'image' && entry.kind !== 'video') {
            continue;
          }
          const isCategoryRootFolder =
            entry.kind === 'folder' &&
            (entry.path.toLowerCase() === 'download' ||
              entry.path.toLowerCase() === 'downloads' ||
              entry.path.toLowerCase() === 'documents' ||
              entry.path.toLowerCase() === 'document' ||
              entry.path.toLowerCase() === 'bluetooth' ||
              entry.path.toLowerCase() === 'recordings' ||
              entry.path.toLowerCase() === 'recording' ||
              entry.path.toLowerCase() === 'dcim' ||
              entry.path.toLowerCase() === 'pictures');
          if (isCategoryRootFolder) {
            continue;
          }
          grouped[cat].push(entry);
        }
      }
      const key = getFileUniqueKey(entry);
      if (likedSet.has(key)) grouped.liked.push(entry);
      if (savedSet.has(key)) grouped.saved.push(entry);
    }

    const sortNodes = (list: FileEntry[]) => {
      if (list.length > 300) return list;
      return list.sort((a, b) => {
        if (a.kind === 'folder' && b.kind !== 'folder') return -1;
        if (a.kind !== 'folder' && b.kind === 'folder') return 1;
        return a.name.localeCompare(b.name);
      });
    };

    for (const cat of [
      'apps',
      'downloads',
      'bluetooth',
      'recordings',
      'gallery',
      'documents',
      'liked',
      'saved',
    ] as const) {
      sortNodes(grouped[cat]);
    }

    const recentEntryByKey = new Map<string, FileEntry>();
    for (const entry of allEntries) {
      if (entry.kind !== 'folder' && !entry.isInsideZip) {
        recentEntryByKey.set(getFileUniqueKey(entry), entry);
      }
    }
    const recentEntries: FileEntry[] = [];
    const seenRecentKeys = new Set<string>();
    for (const key of recentFileKeys) {
      if (seenRecentKeys.has(key)) continue;
      const found = recentEntryByKey.get(key);
      if (found) {
        recentEntries.push(found);
        seenRecentKeys.add(key);
      }
    }
    grouped.recent = recentEntries;

    return grouped;
  }, [likedFileKeys, phoneTree, recentFileKeys, savedFileKeys, scannedFiles, sdTree]);

  const currentFolder = folderStack[folderStack.length - 1] ?? null;

  const activeItems = useMemo(() => {
    if (activeSection === 'home' || activeSection === 'settings') {
      return [];
    }
    const raw = currentFolder?.children ?? sectionItemsBySection[activeSection];
    const seenIds = new Set<string>();
    const unique: FileEntry[] = [];
    for (const item of raw) {
      if (seenIds.has(item.id)) continue;
      seenIds.add(item.id);
      unique.push(item);
    }
    return unique;
  }, [activeSection, currentFolder, sectionItemsBySection]);

  const allSearchableEntries = useMemo(() => {
    const map = new Map<string, FileEntry>();
    for (const f of scannedFiles) {
      map.set(f.id, f);
    }
    const traverse = (nodes: FileEntry[]) => {
      for (const n of nodes) {
        if (!map.has(n.id)) {
          map.set(n.id, n);
        }
        if (n.children && n.children.length > 0) {
          traverse(n.children);
        }
      }
    };
    traverse(phoneTree);
    traverse(sdTree);
    return Array.from(map.values());
  }, [scannedFiles, phoneTree, sdTree]);

  const hasActiveSearchQuery = isSearchOpen && Boolean(searchQuery.trim());

  const displayedItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!isSearchOpen || !query) {
      return activeItems;
    }

    const sourcePool =
      activeSection === 'home' || activeSection === 'settings'
        ? allSearchableEntries
        : activeItems.length > 0
        ? activeItems
        : allSearchableEntries;

    const filtered = sourcePool.filter((entry) =>
      entry.name.toLowerCase().includes(query)
    );

    const seen = new Set<string>();
    const result: FileEntry[] = [];
    for (const item of filtered) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      result.push(item);
    }
    return result;
  }, [
    isSearchOpen,
    searchQuery,
    activeSection,
    activeItems,
    allSearchableEntries,
  ]);

  const activeBrowserTitle = currentFolder
    ? currentFolder.name
    : t.sections[activeSection];

  const selectedFileKey = selectedFile ? getFileUniqueKey(selectedFile) : null;
  const isSelectedLiked = selectedFileKey ? likedFileKeys.includes(selectedFileKey) : false;
  const isSelectedSaved = selectedFileKey ? savedFileKeys.includes(selectedFileKey) : false;

  const showNotice = (msg: string) => {
    setStatusNotice(msg);
  };

  const handleOpenZip = async (entry: FileEntry) => {
    recordRecentFile(entry);
    try {
      const children = await loadZipArchiveTree(entry, language);
      setStatusNotice(null);
      setFolderStack((prev) => [
        ...prev,
        {
          ...entry,
          kind: 'folder',
          isZipArchive: true,
          children,
        },
      ]);
      setSelectedFile(null);
    } catch {
      showNotice(t.zipOpenError);
    }
  };

  const handleTapApk = async (entry: FileEntry) => {
    recordRecentFile(entry);
    try {
      const res = await installApkOnDevice(entry);
      if (res.status === 'needs_permission') {
        showNotice(t.apkNeedsPermission);
      } else if (res.status === 'unsupported') {
        showNotice(t.apkUnsupportedWeb);
        setSelectedFile(entry);
      } else {
        setSelectedFile(null);
      }
    } catch {
      showNotice(t.operationFailed);
    }
  };

  const handleTapAudio = async (entry: FileEntry) => {
    recordRecentFile(entry);
    try {
      const res = await openWithSystemChooser(entry, t.sections.recordings, 'audio/*');
      if (res.noAppFound) {
        showNotice(t.noAppForAudio);
        return;
      }
      if (res.unsupported) {
        setSelectedFile(entry);
      }
    } catch {
      showNotice(t.noAppForAudio);
    }
  };

  const handleOpenWithApp = async (entry: FileEntry) => {
    recordRecentFile(entry);
    try {
      let mime: string | undefined;
      const ext = entry.name.split('.').pop()?.toLowerCase();
      if (ext === 'pdf' || entry.kind === 'pdf') {
        mime = 'application/pdf';
      } else if (ext === 'doc') {
        mime = 'application/msword';
      } else if (ext === 'docx') {
        mime = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      } else if (ext === 'xls') {
        mime = 'application/vnd.ms-excel';
      } else if (ext === 'xlsx') {
        mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      } else if (ext === 'ppt') {
        mime = 'application/vnd.ms-powerpoint';
      } else if (ext === 'pptx') {
        mime = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
      } else if (ext === 'txt' || ext === 'md' || ext === 'log') {
        mime = 'text/plain';
      } else if (ext === 'csv') {
        mime = 'text/csv';
      } else if (ext === 'rtf') {
        mime = 'application/rtf';
      } else if (ext === 'odt') {
        mime = 'application/vnd.oasis.opendocument.text';
      } else if (ext === 'ods') {
        mime = 'application/vnd.oasis.opendocument.spreadsheet';
      } else if (ext === 'odp') {
        mime = 'application/vnd.oasis.opendocument.presentation';
      } else if (ext === 'epub') {
        mime = 'application/epub+zip';
      } else if (ext === 'apk' || entry.kind === 'apk') {
        mime = 'application/vnd.android.package-archive';
      } else if (entry.kind === 'audio') {
        mime = 'audio/*';
      } else if (entry.kind === 'video') {
        mime = 'video/*';
      } else if (entry.kind === 'image') {
        mime = 'image/*';
      }

      if (!mime && (activeSection === 'documents' || entry.kind === 'pdf' || entry.kind === 'doc')) {
        mime = 'application/pdf';
      }

      const res = await openWithSystemChooser(entry, entry.name, mime);
      if (res.noAppFound) {
        showNotice(entry.kind === 'audio' ? t.noAppForAudio : t.noAppForFile);
      } else if (res.unsupported) {
        setSelectedFile(entry);
        if (entry.kind !== 'image') {
          showNotice(t.openWithAppWebHint);
        }
      }
    } catch {
      showNotice(t.noAppForFile);
    }
  };

  const getDefaultCreateParent = (): { path: string; uri?: string; isSd?: boolean } => {
    if (currentFolder && !currentFolder.isZipArchive && !currentFolder.isInsideZip) {
      return {
        path: currentFolder.path,
        uri: currentFolder.uri,
        isSd: Boolean(
          currentFolder.taggedSections?.includes('sd') &&
            currentFolder.uri?.startsWith('file:///storage/') &&
            !currentFolder.uri?.includes('/storage/emulated/')
        ),
      };
    }

    if (activeSection === 'sd') {
      const firstSd = sdTree[0];
      const mountName = firstSd?.path.split('/')[0];
      return {
        path: mountName || '',
        uri: mountName ? `file:///storage/${mountName}` : undefined,
        isSd: Boolean(mountName),
      };
    }

    if (activeSection === 'downloads') return { path: 'Download' };
    if (activeSection === 'bluetooth') return { path: 'Bluetooth' };
    if (activeSection === 'documents') return { path: 'Documents' };
    if (activeSection === 'recordings') return { path: 'Recordings' };
    if (activeSection === 'gallery') return { path: 'DCIM' };
    if (activeSection === 'apps') return { path: 'Download' };
    return { path: '' };
  };

  const handleCreateFolder = async (folderName: string) => {
    try {
      const target = getDefaultCreateParent();
      const sectionArg =
        activeSection !== 'home' && activeSection !== 'settings' ? activeSection : undefined;
      await createNewFolderOnDevice(target.path, folderName, target.uri, target.isSd, sectionArg);
      await runStorageScan(true);
    } catch {
      showNotice(t.operationFailed);
    }
  };

  const handleRenameEntry = async (entry: FileEntry, newName: string) => {
    try {
      await renameEntryOnDevice(entry, newName);
      const scanRes = await runStorageScan(true);
      if (entry.kind !== 'folder') {
        removeRecentFile(entry);
        const parts = entry.path.split('/').filter(Boolean);
        parts.pop();
        const newPath = parts.length > 0 ? `${parts.join('/')}/${newName.trim()}` : newName.trim();
        const renamed = scanRes?.flatFiles.find((f) => f.path === newPath);
        if (renamed) {
          recordRecentFile(renamed);
        }
      }
    } catch {
      showNotice(t.operationFailed);
    }
  };

  const handleDeleteEntries = async (entries: FileEntry[]) => {
    try {
      for (const entry of entries) {
        await deleteEntryOnDevice(entry);
        removeRecentFile(entry);
      }
      await runStorageScan(true);
    } catch {
      showNotice(t.operationFailed);
    }
  };

  const handleExtractZip = async (entry: FileEntry, destPath: string, destUri?: string) => {
    recordRecentFile(entry);
    showNotice(t.extracting);
    try {
      const res = await extractZipArchive(entry, destPath, destUri);
      await runStorageScan(true);
      showNotice(t.extractSuccess(res.count));
    } catch {
      showNotice(t.operationFailed);
    }
  };

  const handleExtractZipEntries = async (
    entries: FileEntry[],
    destPath: string,
    destUri?: string
  ) => {
    showNotice(t.extracting);
    try {
      const res = await extractZipEntriesToFolder(entries, destPath, destUri);
      await runStorageScan(true);
      showNotice(t.extractSuccess(res.count));
    } catch {
      showNotice(t.operationFailed);
    }
  };

  const handleTransferEntries = async (
    entries: FileEntry[],
    destPath: string,
    destUri: string | undefined,
    mode: 'move' | 'copy'
  ) => {
    try {
      for (const entry of entries) {
        await transferEntryToFolder(entry, destPath, destUri, mode);
      }
      const scanRes = await runStorageScan(true);
      for (const entry of entries) {
        if (entry.kind !== 'folder') {
          if (mode === 'move') {
            removeRecentFile(entry);
          }
          const expectedPath = destPath ? `${destPath}/${entry.name}` : entry.name;
          const transferred = scanRes?.flatFiles.find(
            (f) => f.path === expectedPath || (destUri && f.name === entry.name && f.uri?.startsWith(destUri.replace(/\/$/, '')))
          );
          if (transferred) {
            recordRecentFile(transferred);
          } else {
            recordRecentFile(entry);
          }
        }
      }
    } catch {
      showNotice(t.operationFailed);
    }
  };

  const handleShareEntries = async (entries: FileEntry[]) => {
    try {
      const result = await shareEntriesOnDevice(entries, t.shareAction);
      if (result === 'unsupported') {
        showNotice(t.shareUnsupported);
      }
    } catch {
      showNotice(t.operationFailed);
    }
  };

  const handleCopyRuntimeError = async () => {
    if (!runtimeError) return;
    let copied = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(runtimeError);
        copied = true;
      }
    } catch {
      // fallback below
    }
    if (!copied) {
      try {
        const ta = document.createElement('textarea');
        ta.value = runtimeError;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        ta.remove();
      } catch {
        copied = false;
      }
    }
    if (copied) {
      setErrorCopied(true);
      window.setTimeout(() => setErrorCopied(false), 2500);
    }
  };

  const handleCompleteOnboarding = useCallback(() => {
    try {
      window.localStorage.setItem('myfiles_onboarding_v2_done', 'true');
    } catch {
      // ignore storage access issues
    }
    setOnboardingDone(true);

    if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
    if (splashTimerRef.current) window.clearTimeout(splashTimerRef.current);

    setSplashFading(false);
    setShowSplash(true);

    fadeTimerRef.current = window.setTimeout(() => {
      setSplashFading(true);
    }, 2000);

    splashTimerRef.current = window.setTimeout(() => {
      setShowSplash(false);
    }, 2300);
  }, []);

  const handleRunScannerFromOnboarding = useCallback(async () => {
    const res = await runStorageScan(true);
    return res ? res.counts : null;
  }, [runStorageScan]);

  const handleOpenOnboarding = useCallback(() => {
    setActiveSection('home');
    setOnboardingDone(false);
  }, []);

  return (
    <div
      style={{ touchAction: 'pan-y' }}
      className="fixed inset-0 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 flex flex-col overflow-hidden transition-colors duration-200"
    >
      {showSplash && <SplashScreen title={t.appTitle} fadingOut={splashFading} />}
      {!onboardingDone && (
        <OnboardingScreen
          t={t}
          onRunScan={handleRunScannerFromOnboarding}
          onComplete={handleCompleteOnboarding}
        />
      )}
      <TopBar
        t={t}
        isRtl={isRtl}
        activeSection={activeSection}
        subfolderName={currentFolder ? currentFolder.name : null}
        isEditMode={isEditMode}
        isReorderMode={isReorderMode}
        hasCleanableAlert={cleanables.hasItems}
        isSearchOpen={isSearchOpen}
        searchQuery={searchQuery}
        onOpenMenu={handleOpenMenu}
        onBack={handleBack}
        onOpenSettings={handleOpenSettings}
        onEnterEditMode={handleEnterEditMode}
        onExitEditMode={() => setIsEditMode(false)}
        onEnterReorderMode={handleEnterReorderMode}
        onExitReorderMode={() => setIsReorderMode(false)}
        onResetCategories={handleResetHomeCategories}
        onRunDiagnostics={() => {
          setShowDiagnostics(true);
        }}
        onOpenSearch={handleOpenSearch}
        onCloseSearch={handleCloseSearch}
        onSearchChange={setSearchQuery}
      />

      <SideMenu
        t={t}
        isRtl={isRtl}
        isOpen={isMenuOpen && !showSplash && onboardingDone}
        gestureDisabled={showSplash || !onboardingDone}
        activeSection={activeSection}
        categoryOrder={menuCategoryOrder}
        hiddenCategoryIds={menuHiddenCategoryIds}
        storageStats={storageStats}
        onOpen={handleOpenMenu}
        onClose={handleCloseMenu}
        onSelectSection={handleSelectSection}
        onHideCategory={handleHideMenuCategory}
        onRestoreCategory={handleRestoreMenuCategory}
        onReorderCategories={setMenuCategoryOrder}
        onResetCategories={handleResetMenuCategories}
      />

      <main className="flex-1 min-h-0 w-full pt-16 flex flex-col overflow-hidden">
        {isSearchOpen && !hasActiveSearchQuery ? (
          <section
            aria-label={t.search}
            className="flex-1 min-h-0 w-full flex flex-col items-center justify-center px-6 text-center bg-white dark:bg-slate-900"
          >
            <Search
              className="w-12 h-12 text-slate-300 dark:text-slate-600 mb-3"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {t.searchPlaceholder}
            </p>
          </section>
        ) : activeSection === 'home' && !hasActiveSearchQuery ? (
          <HomeView
            t={t}
            categoryOrder={categoryOrder}
            isEditMode={isEditMode}
            isReorderMode={isReorderMode}
            hiddenCategoryIds={hiddenCategoryIds}
            onSelectCategory={handleSelectSection}
            onHideCategory={handleHideCategory}
            onRestoreCategory={handleRestoreCategory}
            onReorderCategories={setCategoryOrder}
          />
        ) : activeSection === 'settings' && !hasActiveSearchQuery ? (
          <SettingsView
            t={t}
            fontSize={fontSize}
            theme={theme}
            accentColor={accentColor}
            language={language}
            onChangeFontSize={setFontSize}
            onChangeTheme={setTheme}
            onChangeAccentColor={setAccentColor}
            onChangeLanguage={setLanguage}
            onOpenOnboarding={handleOpenOnboarding}
          />
        ) : (
          <FilesBrowserView
            t={t}
            isRtl={isRtl}
            activeSection={
              activeSection === 'home' || activeSection === 'settings'
                ? 'phone'
                : activeSection
            }
            isSubfolder={Boolean(currentFolder)}
            currentFolder={currentFolder}
            sectionTitle={
              hasActiveSearchQuery && (activeSection === 'home' || activeSection === 'settings')
                ? t.search
                : activeBrowserTitle
            }
            items={displayedItems}
            layoutMode={layoutMode}
            selectedFile={selectedFile}
            isScanning={isScanning}
            isSelectedLiked={isSelectedLiked}
            isSelectedSaved={isSelectedSaved}
            phoneTree={phoneTree}
            sdTree={sdTree}
            storageStats={storageStats}
            statusNotice={statusNotice}
            onDismissNotice={() => setStatusNotice(null)}
            onChangeLayout={setLayoutMode}
            onToggleLike={handleToggleLike}
            onToggleSave={handleToggleSave}
            onOpenFolder={(folder) => {
              setFolderStack((prev) => [...prev, folder]);
              setSelectedFile(null);
            }}
            onSelectFile={(file) => {
              recordRecentFile(file);
              setSelectedFile(file);
            }}
            onTouchFile={recordRecentFile}
            onCloseFileModal={() => setSelectedFile(null)}
            onOpenZip={handleOpenZip}
            onTapApk={handleTapApk}
            onTapAudio={handleTapAudio}
            onOpenWithApp={handleOpenWithApp}
            onCreateFolder={handleCreateFolder}
            onRenameEntry={handleRenameEntry}
            onDeleteEntries={handleDeleteEntries}
            onExtractZip={handleExtractZip}
            onExtractZipEntries={handleExtractZipEntries}
            onTransferEntries={handleTransferEntries}
            onShareEntries={handleShareEntries}
            isSearching={hasActiveSearchQuery}
            emptyMessage={
              hasActiveSearchQuery ? t.noSearchResults : undefined
            }
          />
        )}
      </main>

      {runtimeError && (
        <div className="fixed bottom-4 inset-x-4 z-50 max-w-md mx-auto bg-white dark:bg-slate-900 border border-red-200 dark:border-red-800 rounded-2xl shadow-xl p-4 space-y-2.5">
          <p className="text-xs font-semibold text-red-600 dark:text-red-400">
            אירעה שגיאה בסריקת הקבצים:
          </p>
          <pre
            dir="ltr"
            className="max-h-24 overflow-auto rounded-lg bg-slate-100 dark:bg-slate-800 p-2 text-[11px] text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-all font-mono"
          >
            {runtimeError}
          </pre>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleCopyRuntimeError}
              className="flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
            >
              {errorCopied ? 'השגיאה הועתקה!' : 'העתק שגיאה'}
            </button>
            <button
              type="button"
              onClick={() => setRuntimeError(null)}
              className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium cursor-pointer"
            >
              {t.close}
            </button>
          </div>
        </div>
      )}

      {showDiagnostics && (
        <DiagnosticsModal
          t={t}
          isRtl={isRtl}
          storageStats={storageStats}
          allFiles={scannedFiles}
          onDeleteEntries={handleDeleteEntries}
          onClose={() => setShowDiagnostics(false)}
        />
      )}
    </div>
  );
}

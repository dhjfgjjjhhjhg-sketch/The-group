import { useEffect, useMemo, useState } from 'react';
import { FilesBrowserView } from './components/FilesBrowserView';
import { HomeView } from './components/HomeView';
import { SettingsView } from './components/SettingsView';
import { SideMenu } from './components/SideMenu';
import { SplashScreen } from './components/SplashScreen';
import { TopBar } from './components/TopBar';
import {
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
  detectCategoriesForEntry,
  getFileUniqueKey,
  pickDeviceFiles,
} from './utils/fileScanner';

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

function readStoredLanguage(): LanguageOption {
  try {
    const saved = window.localStorage.getItem('myfiles_language');
    if (saved === 'he' || saved === 'ar' || saved === 'ru' || saved === 'en') return saved;
  } catch {
    // ignore storage access issues
  }
  return 'he';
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

function mergeFileEntries(existing: FileEntry[], incoming: FileEntry[]): FileEntry[] {
  const byKey = new Map<string, FileEntry>();
  for (const item of existing) {
    byKey.set(getFileUniqueKey(item), item);
  }
  for (const item of incoming) {
    const key = getFileUniqueKey(item);
    const prev = byKey.get(key);
    if (prev) {
      const mergedSections = Array.from(
        new Set([...(prev.taggedSections ?? []), ...(item.taggedSections ?? [])])
      );
      byKey.set(key, { ...item, taggedSections: mergedSections });
    } else {
      byKey.set(key, item);
    }
  }
  return Array.from(byKey.values());
}

function mergeFolderTrees(existing: FileEntry[], incoming: FileEntry[]): FileEntry[] {
  const result = new Map<string, FileEntry>();

  for (const node of existing) {
    result.set(`${node.kind}::${node.name}`, node);
  }

  for (const node of incoming) {
    const key = `${node.kind}::${node.name}`;
    const prev = result.get(key);
    if (prev && prev.kind === 'folder' && node.kind === 'folder') {
      const mergedChildren = mergeFolderTrees(prev.children ?? [], node.children ?? []);
      result.set(key, {
        ...node,
        children: mergedChildren,
        size: `${mergedChildren.length}`,
      });
    } else {
      result.set(key, node);
    }
  }

  return Array.from(result.values()).sort((a, b) => {
    if (a.kind === 'folder' && b.kind !== 'folder') return -1;
    if (a.kind !== 'folder' && b.kind === 'folder') return 1;
    return a.name.localeCompare(b.name);
  });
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
  const [selectedFile, setSelectedFile] = useState<FileEntry | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isReorderMode, setIsReorderMode] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [splashFading, setSplashFading] = useState(false);
  const [fontSize, setFontSize] = useState<FontSizeOption>(readStoredFontSize);
  const [theme, setTheme] = useState<ThemeOption>(readStoredTheme);
  const [language, setLanguage] = useState<LanguageOption>(readStoredLanguage);
  const [hiddenCategoryIds, setHiddenCategoryIds] = useState<CategoryId[]>(
    readStoredHiddenCategories
  );
  const [categoryOrder, setCategoryOrder] = useState<CategoryId[]>(
    readStoredCategoryOrder
  );

  const [scannedFiles, setScannedFiles] = useState<FileEntry[]>([]);
  const [phoneTree, setPhoneTree] = useState<FileEntry[]>([]);
  const [sdTree, setSdTree] = useState<FileEntry[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [likedFileKeys, setLikedFileKeys] = useState<string[]>(() =>
    readStoredStringArray('myfiles_liked_keys')
  );
  const [savedFileKeys, setSavedFileKeys] = useState<string[]>(() =>
    readStoredStringArray('myfiles_saved_keys')
  );

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => {
      setSplashFading(true);
    }, 2700);
    const hideTimer = window.setTimeout(() => {
      setShowSplash(false);
    }, 3000);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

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
    try {
      window.localStorage.setItem('myfiles_theme', theme);
    } catch {
      // ignore storage access issues
    }
  }, [theme]);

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
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      const button = target?.closest('button');
      if (!button || button.disabled) return;
      triggerButtonPressFeedback(button, event.clientX, event.clientY);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const target = event.target as HTMLElement | null;
      const button = target?.closest('button');
      if (!button || button.disabled) return;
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
    window.setTimeout(() => {
      setActiveSection(section);
      setFolderStack([]);
      setSelectedFile(null);
      setIsEditMode(false);
      setIsReorderMode(false);
    }, 90);
  };

  const handleOpenSettings = () => {
    setActiveSection('settings');
    setFolderStack([]);
    setSelectedFile(null);
    setIsEditMode(false);
    setIsReorderMode(false);
  };

  const handleEnterEditMode = () => {
    setActiveSection('home');
    setIsReorderMode(false);
    setIsEditMode(true);
  };

  const handleEnterReorderMode = () => {
    setActiveSection('home');
    setIsEditMode(false);
    setIsReorderMode(true);
  };

  const handleBack = () => {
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

  const handlePickDeviceFiles = async (mode: 'folder' | 'files') => {
    if (activeSection === 'home' || activeSection === 'settings') return;
    const targetSection: BrowserSectionId = activeSection;

    setIsScanning(true);
    try {
      const result = await pickDeviceFiles(mode, language, targetSection);
      if (!result) return;

      setScannedFiles((prev) => mergeFileEntries(prev, result.flatFiles));
      if (targetSection === 'sd') {
        setSdTree((prev) => mergeFolderTrees(prev, result.folderTree));
      } else if (targetSection === 'phone') {
        setPhoneTree((prev) => mergeFolderTrees(prev, result.folderTree));
      } else if (phoneTree.length === 0) {
        setPhoneTree((prev) => mergeFolderTrees(prev, result.folderTree));
      }
    } finally {
      setIsScanning(false);
    }
  };

  const handleToggleLike = (entry: FileEntry) => {
    const key = getFileUniqueKey(entry);
    setLikedFileKeys((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const handleToggleSave = (entry: FileEntry) => {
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

    for (const entry of scannedFiles) {
      const categories = detectCategoriesForEntry(entry);
      for (const cat of categories) {
        if (cat !== 'phone' && cat !== 'sd' && cat !== 'liked' && cat !== 'saved' && cat !== 'recent') {
          grouped[cat].push(entry);
        }
      }
      const key = getFileUniqueKey(entry);
      if (likedSet.has(key)) grouped.liked.push(entry);
      if (savedSet.has(key)) grouped.saved.push(entry);
    }

    grouped.recent = [...scannedFiles].sort(
      (a, b) => (b.lastModifiedMs ?? 0) - (a.lastModifiedMs ?? 0)
    );

    return grouped;
  }, [likedFileKeys, phoneTree, scannedFiles, savedFileKeys, sdTree]);

  const currentFolder = folderStack[folderStack.length - 1] ?? null;

  const activeItems =
    activeSection === 'home' || activeSection === 'settings'
      ? []
      : currentFolder?.children ?? sectionItemsBySection[activeSection];

  const activeBrowserTitle = currentFolder
    ? currentFolder.name
    : t.sections[activeSection];

  const selectedFileKey = selectedFile ? getFileUniqueKey(selectedFile) : null;
  const isSelectedLiked = selectedFileKey ? likedFileKeys.includes(selectedFileKey) : false;
  const isSelectedSaved = selectedFileKey ? savedFileKeys.includes(selectedFileKey) : false;

  return (
    <div
      style={{ touchAction: 'pan-y' }}
      className="min-h-screen bg-[#f6f8fb] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200"
    >
      {showSplash && <SplashScreen title={t.appTitle} fadingOut={splashFading} />}
      <TopBar
        t={t}
        isRtl={isRtl}
        activeSection={activeSection}
        subfolderName={currentFolder ? currentFolder.name : null}
        isEditMode={isEditMode}
        isReorderMode={isReorderMode}
        onOpenMenu={() => setIsMenuOpen(true)}
        onBack={handleBack}
        onOpenSettings={handleOpenSettings}
        onEnterEditMode={handleEnterEditMode}
        onExitEditMode={() => setIsEditMode(false)}
        onEnterReorderMode={handleEnterReorderMode}
        onExitReorderMode={() => setIsReorderMode(false)}
      />

      <SideMenu
        t={t}
        isRtl={isRtl}
        isOpen={isMenuOpen}
        activeSection={activeSection}
        onOpen={() => setIsMenuOpen(true)}
        onClose={() => setIsMenuOpen(false)}
        onSelectSection={handleSelectSection}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-[65px]">
        {activeSection === 'home' ? (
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
        ) : activeSection === 'settings' ? (
          <SettingsView
            t={t}
            fontSize={fontSize}
            theme={theme}
            language={language}
            onChangeFontSize={setFontSize}
            onChangeTheme={setTheme}
            onChangeLanguage={setLanguage}
          />
        ) : (
          <FilesBrowserView
            t={t}
            activeSection={activeSection}
            isSubfolder={Boolean(currentFolder)}
            sectionTitle={activeBrowserTitle}
            items={activeItems}
            layoutMode={layoutMode}
            selectedFile={selectedFile}
            isScanning={isScanning}
            isSelectedLiked={isSelectedLiked}
            isSelectedSaved={isSelectedSaved}
            onChangeLayout={setLayoutMode}
            onPickDeviceFolder={() => handlePickDeviceFiles('folder')}
            onPickDeviceFiles={() => handlePickDeviceFiles('files')}
            onToggleLike={handleToggleLike}
            onToggleSave={handleToggleSave}
            onOpenFolder={(folder) => {
              setFolderStack((prev) => [...prev, folder]);
              setSelectedFile(null);
            }}
            onSelectFile={(file) => setSelectedFile(file)}
            onCloseFileModal={() => setSelectedFile(null)}
          />
        )}
      </main>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { FilesBrowserView } from './components/FilesBrowserView';
import { HomeView } from './components/HomeView';
import { SettingsView } from './components/SettingsView';
import { SideMenu } from './components/SideMenu';
import { TopBar } from './components/TopBar';
import {
  CategoryId,
  FILES_BY_SECTION,
  FileEntry,
  FontSizeOption,
  HOME_CATEGORIES,
  LanguageOption,
  LayoutMode,
  SectionId,
  ThemeOption,
} from './data/filesData';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from './i18n/translations';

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
  const [currentFolder, setCurrentFolder] = useState<FileEntry | null>(null);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('grid');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<FileEntry | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isReorderMode, setIsReorderMode] = useState(false);
  const [fontSize, setFontSize] = useState<FontSizeOption>(readStoredFontSize);
  const [theme, setTheme] = useState<ThemeOption>(readStoredTheme);
  const [language, setLanguage] = useState<LanguageOption>(readStoredLanguage);
  const [hiddenCategoryIds, setHiddenCategoryIds] = useState<CategoryId[]>(
    readStoredHiddenCategories
  );
  const [categoryOrder, setCategoryOrder] = useState<CategoryId[]>(
    readStoredCategoryOrder
  );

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
      setCurrentFolder(null);
      setSelectedFile(null);
      setIsEditMode(false);
      setIsReorderMode(false);
    }, 90);
  };

  const handleOpenSettings = () => {
    setActiveSection('settings');
    setCurrentFolder(null);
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
      if (currentFolder) {
        setCurrentFolder(null);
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

  const activeItems =
    activeSection === 'home' || activeSection === 'settings'
      ? []
      : currentFolder?.children ?? FILES_BY_SECTION[activeSection];

  const activeBrowserTitle = currentFolder
    ? currentFolder.name
    : t.sections[activeSection];

  return (
    <div
      style={{ touchAction: 'pan-y' }}
      className="min-h-screen bg-[#f6f8fb] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200"
    >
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
            onChangeLayout={setLayoutMode}
            onOpenFolder={(folder) => {
              setCurrentFolder(folder);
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

import { useEffect, useRef, useState } from 'react';
import { Check, Globe, Moon, Palette, Share2, Sun, Type } from 'lucide-react';
import { FontSizeOption, LanguageOption, ThemeOption } from '../data/filesData';
import { LANGUAGE_OPTIONS, Translations } from '../i18n/translations';

interface SettingsViewProps {
  t: Translations;
  fontSize: FontSizeOption;
  theme: ThemeOption;
  language: LanguageOption;
  onChangeFontSize: (size: FontSizeOption) => void;
  onChangeTheme: (theme: ThemeOption) => void;
  onChangeLanguage: (language: LanguageOption) => void;
}

export function SettingsView({
  t,
  fontSize,
  theme,
  language,
  onChangeFontSize,
  onChangeTheme,
  onChangeLanguage,
}: SettingsViewProps) {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const showCopiedFeedback = () => {
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 2500);
  };

  const handleShareApp = async () => {
    const shareUrl = window.location.origin || window.location.href;

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: t.appTitle,
          text: t.shareAppText,
          url: shareUrl,
        });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
      }
    }

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(`${t.shareAppText} ${shareUrl}`);
        showCopiedFeedback();
        return;
      }
    } catch {
      // Fallback below
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = `${t.shareAppText} ${shareUrl}`;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
      showCopiedFeedback();
    } catch {
      // ignore copy errors
    }
  };

  const fontSizeOptions: { id: FontSizeOption; label: string }[] = [
    { id: 'small', label: t.fontSmall },
    { id: 'medium', label: t.fontMedium },
    { id: 'large', label: t.fontLarge },
  ];

  return (
    <section aria-label={t.settings} className="py-6 sm:py-8 max-w-xl mx-auto space-y-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5">
        <div className="flex items-center gap-3 mb-4">
          <span className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Type className="w-5 h-5" aria-hidden="true" />
          </span>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.fontSize}
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-2.5" role="group" aria-label={t.fontSizeAria}>
          {fontSizeOptions.map((option) => {
            const active = fontSize === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onChangeFontSize(option.id)}
                aria-pressed={active}
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  active
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5">
        <div className="flex items-center gap-3 mb-4">
          <span className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Palette className="w-5 h-5" aria-hidden="true" />
          </span>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.appTheme}
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-2.5" role="group" aria-label={t.appThemeAria}>
          <button
            type="button"
            onClick={() => onChangeTheme('light')}
            aria-pressed={theme === 'light'}
            className={`min-h-[48px] px-4 py-2.5 rounded-xl border flex items-center justify-center gap-2 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 ${
              theme === 'light'
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Sun className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.light}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeTheme('dark')}
            aria-pressed={theme === 'dark'}
            className={`min-h-[48px] px-4 py-2.5 rounded-xl border flex items-center justify-center gap-2 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 ${
              theme === 'dark'
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Moon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.dark}</span>
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5">
        <div className="flex items-center gap-3 mb-4">
          <span className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" aria-hidden="true" />
          </span>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.language}
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-2.5" role="group" aria-label={t.languageAria}>
          {LANGUAGE_OPTIONS.map((option) => {
            const active = language === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onChangeLanguage(option.id)}
                aria-pressed={active}
                className={`min-h-[46px] px-3 py-2 rounded-xl border text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  active
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5">
        <button
          type="button"
          onClick={handleShareApp}
          className={`w-full min-h-[48px] px-4 py-3 rounded-xl border flex items-center justify-center gap-2.5 text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 ${
            copied
              ? 'bg-emerald-600 border-emerald-600 text-white'
              : 'bg-sky-50 dark:bg-sky-950/50 border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/60'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.linkCopied}</span>
            </>
          ) : (
            <>
              <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.shareApp}</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}

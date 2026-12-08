import { Globe, Moon, Palette, Sun, Type } from 'lucide-react';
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
    </section>
  );
}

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
    <section
      aria-label={t.settings}
      className="flex-1 min-h-0 w-full flex flex-col overflow-hidden"
    >
      <div className="flex-1 min-h-0 w-full overflow-y-auto overscroll-y-contain">
        <div className="max-w-xl mx-auto border-y border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
        <div className="px-3 sm:px-4 py-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
            {t.fontSize}
          </h2>

          <div className="grid grid-cols-3 gap-2.5" role="group" aria-label={t.fontSizeAria}>
            {fontSizeOptions.map((option) => {
              const active = fontSize === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onChangeFontSize(option.id)}
                  aria-pressed={active}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-sm font-medium transition-colors cursor-pointer focus:outline-none ${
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

        <div className="px-3 sm:px-4 py-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
            {t.appTheme}
          </h2>

          <div className="grid grid-cols-2 gap-2.5" role="group" aria-label={t.appThemeAria}>
            <button
              type="button"
              data-no-press="true"
              onClick={() => onChangeTheme('light')}
              aria-pressed={theme === 'light'}
              className={`min-h-[48px] px-4 py-2.5 rounded-xl border flex items-center justify-center text-sm font-medium transition-colors cursor-pointer focus:outline-none ${
                theme === 'light'
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span>{t.light}</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeTheme('dark')}
              aria-pressed={theme === 'dark'}
              className={`min-h-[48px] px-4 py-2.5 rounded-xl border flex items-center justify-center text-sm font-medium transition-colors cursor-pointer focus:outline-none ${
                theme === 'dark'
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span>{t.dark}</span>
            </button>
          </div>
        </div>

        <div className="px-3 sm:px-4 py-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
            {t.language}
          </h2>

          <div className="grid grid-cols-2 gap-2.5" role="group" aria-label={t.languageAria}>
            {LANGUAGE_OPTIONS.map((option) => {
              const active = language === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onChangeLanguage(option.id)}
                  aria-pressed={active}
                  className={`min-h-[46px] px-3 py-2 rounded-xl border text-sm font-medium transition-colors cursor-pointer focus:outline-none ${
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
        </div>
      </div>

      <div
        aria-hidden="true"
        className="shrink-0 w-full h-16 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pb-[env(safe-area-inset-bottom)]"
      />
    </section>
  );
}

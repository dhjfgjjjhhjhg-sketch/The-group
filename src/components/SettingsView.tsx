import { Check, FileArchive } from 'lucide-react';
import { AccentColorOption, FontSizeOption, LanguageOption, ThemeOption } from '../data/filesData';
import { LANGUAGE_OPTIONS, Translations } from '../i18n/translations';

interface SettingsViewProps {
  t: Translations;
  fontSize: FontSizeOption;
  theme: ThemeOption;
  accentColor: AccentColorOption;
  language: LanguageOption;
  onChangeFontSize: (size: FontSizeOption) => void;
  onChangeTheme: (theme: ThemeOption) => void;
  onChangeAccentColor: (accent: AccentColorOption) => void;
  onChangeLanguage: (language: LanguageOption) => void;
  onOpenOnboarding?: () => void;
}

export function SettingsView({
  t,
  fontSize,
  theme,
  accentColor,
  language,
  onChangeFontSize,
  onChangeTheme,
  onChangeAccentColor,
  onChangeLanguage,
  onOpenOnboarding,
}: SettingsViewProps) {
  const fontSizeOptions: { id: FontSizeOption; label: string }[] = [
    { id: 'small', label: t.fontSmall },
    { id: 'medium', label: t.fontMedium },
    { id: 'large', label: t.fontLarge },
  ];

  const accentOptions: {
    id: AccentColorOption;
    label: string;
    swatchClass: string;
  }[] = [
    { id: 'green', label: t.colorGreen, swatchClass: 'bg-emerald-500' },
    { id: 'blue', label: t.colorBlue, swatchClass: 'bg-blue-600' },
    { id: 'purple', label: t.colorPurple, swatchClass: 'bg-purple-600' },
    { id: 'white', label: t.colorWhite, swatchClass: 'bg-white border border-slate-300 dark:border-slate-500' },
    { id: 'black', label: t.colorBlack, swatchClass: 'bg-black border border-slate-700 dark:border-slate-500' },
    { id: 'yellow', label: t.colorYellow, swatchClass: 'bg-amber-400' },
  ];

  return (
    <section
      aria-label={t.settings}
      className="settings-section flex-1 min-h-0 w-full flex flex-col overflow-hidden"
    >
      <div className="flex-1 min-h-0 w-full overflow-y-auto overscroll-y-contain">
        <div className="max-w-xl mx-auto border-y border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
          {/* Font Size */}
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
                    data-no-press="true"
                    onClick={() => onChangeFontSize(option.id)}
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

          {/* App Theme (Light / Dark) */}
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
                className={`min-h-[46px] px-4 py-2.5 rounded-xl border flex items-center justify-center text-sm font-medium transition-colors cursor-pointer focus:outline-none ${
                  theme === 'light'
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span>{t.light}</span>
              </button>

              <button
                type="button"
                data-no-press="true"
                onClick={() => onChangeTheme('dark')}
                aria-pressed={theme === 'dark'}
                className={`min-h-[46px] px-4 py-2.5 rounded-xl border flex items-center justify-center text-sm font-medium transition-colors cursor-pointer focus:outline-none ${
                  theme === 'dark'
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span>{t.dark}</span>
              </button>
            </div>
          </div>

          {/* Theme Color (Accent) */}
          <div className="px-3 sm:px-4 py-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
              {t.themeColor}
            </h2>

            <div className="grid grid-cols-2 gap-2.5" role="group" aria-label={t.themeColorAria}>
              {accentOptions.map((opt) => {
                const active = accentColor === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-no-press="true"
                    onClick={() => onChangeAccentColor(opt.id)}
                    aria-pressed={active}
                    className={`min-h-[46px] px-3.5 py-2.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer focus:outline-none flex items-center justify-between ${
                      active
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        data-fixed-color="true"
                        className={`w-3.5 h-3.5 rounded-full shrink-0 shadow-xs ${opt.swatchClass}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{opt.label}</span>
                    </span>
                    {active && (
                      <Check className="w-4 h-4 shrink-0 stroke-[2.5]" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Language Selection */}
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
                    data-no-press="true"
                    onClick={() => onChangeLanguage(option.id)}
                    aria-pressed={active}
                    className={`min-h-[46px] px-3.5 py-2.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer focus:outline-none flex items-center justify-between ${
                      active
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="truncate">{option.label}</span>
                    {active && (
                      <Check className="w-4 h-4 shrink-0 stroke-[2.5]" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Permissions & Scanner */}
          {onOpenOnboarding && (
            <div className="px-3 sm:px-4 py-4">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-2.5">
                {t.onboardingPermTitle}
              </h2>
              <button
                type="button"
                data-no-press="true"
                onClick={onOpenOnboarding}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-medium transition-colors cursor-pointer flex items-center justify-center focus:outline-none"
              >
                {t.showOnboardingAgain}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

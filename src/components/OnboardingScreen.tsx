import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  BrushCleaning,
  Check,
  CheckCircle2,
  Download,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Loader2,
  Mic,
  ScanSearch,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import {
  DevicePermissionsStatus,
  getDevicePermissionsStatus,
  isNativeCapacitor,
  requestDeviceFilesPermission,
  requestDeviceInstallPermission,
  requestDeviceNotificationPermission,
} from '../utils/fileScanner';
import { ApkIcon } from './ApkIcon';

export interface ScanResultStats {
  storage: string;
  images: number;
  docs: number;
  downloads_apps: number;
  audio: number;
  duplicates: number;
}

interface OnboardingScreenProps {
  t: Translations;
  onRunScan: () => Promise<ScanResultStats | null>;
  onComplete: () => void;
}

type OnboardingStep = 'permissions' | 'scanner';

export function OnboardingScreen({ t, onRunScan, onComplete }: OnboardingScreenProps) {
  const [step, setStep] = useState<OnboardingStep>('permissions');
  const [perms, setPerms] = useState<DevicePermissionsStatus>({
    files: false,
    install: false,
    notifications: false,
  });
  const [pendingToggle, setPendingToggle] = useState<keyof DevicePermissionsStatus | null>(null);

  const [activeRowIndex, setActiveRowIndex] = useState(0);
  const [completedRows, setCompletedRows] = useState(0);
  const [scanFinished, setScanFinished] = useState(false);
  const [rowDetails, setRowDetails] = useState<Partial<Record<string, string>>>({});

  const onRunScanRef = useRef(onRunScan);
  onRunScanRef.current = onRunScan;

  const refreshPermissions = useCallback(async () => {
    const status = await getDevicePermissionsStatus();
    setPendingToggle(null);
    if (isNativeCapacitor()) {
      setPerms(status);
    } else {
      setPerms((prev) => ({
        files: prev.files || status.files,
        install: prev.install || status.install,
        notifications: prev.notifications || status.notifications,
      }));
    }
  }, []);

  useEffect(() => {
    if (step !== 'permissions') return;
    void refreshPermissions();

    const handleResume = () => {
      void refreshPermissions();
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void refreshPermissions();
      }
    };

    window.addEventListener('storagePermissionUpdated', handleResume);
    window.addEventListener('focus', handleResume);
    document.addEventListener('visibilitychange', handleVisibility);
    document.addEventListener('resume', handleResume);

    return () => {
      window.removeEventListener('storagePermissionUpdated', handleResume);
      window.removeEventListener('focus', handleResume);
      document.removeEventListener('visibilitychange', handleVisibility);
      document.removeEventListener('resume', handleResume);
    };
  }, [step, refreshPermissions]);

  const triggerPermissionToggle = async (
    key: keyof DevicePermissionsStatus,
    requester: () => Promise<boolean>
  ) => {
    if (pendingToggle) return;
    setPendingToggle(key);
    await new Promise((resolve) => window.setTimeout(resolve, 230));
    const granted = await requester();
    setPendingToggle(null);
    if (granted) {
      setPerms((prev) => ({ ...prev, [key]: true }));
    }
  };

  const handleGrantFiles = () => {
    void triggerPermissionToggle('files', requestDeviceFilesPermission);
  };

  const handleGrantInstall = () => {
    void triggerPermissionToggle('install', requestDeviceInstallPermission);
  };

  const handleGrantNotifications = () => {
    void triggerPermissionToggle('notifications', requestDeviceNotificationPermission);
  };

  const scanItems = [
    {
      id: 'storage',
      label: t.scannerItemStorage,
      Icon: Smartphone,
      iconColor: 'text-blue-600 dark:text-blue-400',
      iconBg: 'bg-blue-50 dark:bg-blue-950/50',
    },
    {
      id: 'images',
      label: t.scannerItemImages,
      Icon: ImageIcon,
      iconColor: 'text-orange-600 dark:text-orange-400',
      iconBg: 'bg-orange-50 dark:bg-orange-950/50',
    },
    {
      id: 'docs',
      label: t.scannerItemDocs,
      Icon: FileText,
      iconColor: 'text-indigo-600 dark:text-indigo-400',
      iconBg: 'bg-indigo-50 dark:bg-indigo-950/50',
    },
    {
      id: 'downloads_apps',
      label: t.scannerItemDownloadsApps,
      Icon: Download,
      iconColor: 'text-green-600 dark:text-green-400',
      iconBg: 'bg-green-50 dark:bg-green-950/50',
    },
    {
      id: 'audio',
      label: t.scannerItemAudio,
      Icon: Mic,
      iconColor: 'text-rose-600 dark:text-rose-400',
      iconBg: 'bg-rose-50 dark:bg-rose-950/50',
    },
    {
      id: 'duplicates',
      label: t.scannerItemDuplicates,
      Icon: BrushCleaning,
      iconColor: 'text-amber-600 dark:text-amber-400',
      iconBg: 'bg-amber-50 dark:bg-amber-950/50',
    },
  ];

  const totalScanRows = scanItems.length;

  useEffect(() => {
    if (step !== 'scanner') return;

    let cancelled = false;
    setActiveRowIndex(0);
    setCompletedRows(0);
    setScanFinished(false);

    const scanPromise = onRunScanRef.current().catch(() => null);

    const runProgress = async () => {
      setActiveRowIndex(0);

      // Perform the real full storage scan on the device
      const stats = await onRunScanRef.current().catch(() => null);
      if (cancelled) return;

      if (stats) {
        setRowDetails({
          storage: stats.storage || t.scannerRowDone,
          images: t.formatItemsCount(stats.images),
          docs: t.formatItemsCount(stats.docs),
          downloads_apps: t.formatItemsCount(stats.downloads_apps),
          audio: t.formatItemsCount(stats.audio),
          duplicates:
            stats.duplicates > 0
              ? `${stats.duplicates} כפילויות`
              : 'ללא כפילויות',
        });
      }

      // Complete Row 0 (storage)
      setCompletedRows(1);
      await new Promise((r) => window.setTimeout(r, 260));
      if (cancelled) return;

      // Complete Row 1 (images)
      setActiveRowIndex(1);
      await new Promise((r) => window.setTimeout(r, 260));
      if (cancelled) return;
      setCompletedRows(2);

      // Complete Row 2 (docs)
      setActiveRowIndex(2);
      await new Promise((r) => window.setTimeout(r, 260));
      if (cancelled) return;
      setCompletedRows(3);

      // Complete Row 3 (downloads_apps)
      setActiveRowIndex(3);
      await new Promise((r) => window.setTimeout(r, 260));
      if (cancelled) return;
      setCompletedRows(4);

      // Complete Row 4 (audio)
      setActiveRowIndex(4);
      await new Promise((r) => window.setTimeout(r, 260));
      if (cancelled) return;
      setCompletedRows(5);

      // Complete Row 5 (duplicates)
      setActiveRowIndex(5);
      await new Promise((r) => window.setTimeout(r, 260));
      if (cancelled) return;
      setCompletedRows(6);

      setScanFinished(true);
    };

    void runProgress();

    return () => {
      cancelled = true;
    };
  }, [step, t]);

  if (step === 'permissions') {
    const filesActive = perms.files || pendingToggle === 'files';
    const installActive = perms.install || pendingToggle === 'install';
    const notifActive = perms.notifications || pendingToggle === 'notifications';

    return (
      <div
        data-no-drawer-drag="true"
        className="fixed inset-0 z-[55] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 flex flex-col overflow-hidden"
      >
        <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 pt-10 pb-6 flex flex-col items-center">
          <div className="w-full max-w-md flex flex-col items-center text-center">
            <div
              data-fixed-color="true"
              className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/70 flex items-center justify-center mb-4"
            >
              <ShieldCheck
                className="w-8 h-8 text-blue-600 dark:text-blue-400"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              {t.onboardingPermTitle}
            </h1>
            {Boolean(t.onboardingPermSubtitle) && (
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm">
                {t.onboardingPermSubtitle}
              </p>
            )}

            <div className="w-full mt-7 flex flex-col gap-3.5 text-left dir-rtl:text-right">
              {/* 1. Read Files Permission (Blue) */}
              <button
                type="button"
                role="switch"
                aria-checked={perms.files}
                data-no-press="true"
                data-fixed-color="true"
                onClick={handleGrantFiles}
                className={`w-full p-4 rounded-2xl border-2 flex items-center justify-between gap-3 transition-colors cursor-pointer focus:outline-none ${
                  filesActive
                    ? 'bg-blue-50 dark:bg-blue-950/55 border-blue-500 dark:border-blue-500'
                    : 'bg-blue-50/70 dark:bg-blue-950/35 border-blue-200 dark:border-blue-800/80 hover:border-blue-300 dark:hover:border-blue-700'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    data-fixed-color="true"
                    className="w-11 h-11 rounded-xl bg-blue-100 dark:bg-blue-900/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0"
                  >
                    <FolderOpen className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {t.permFilesTitle}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                      {t.permFilesDesc}
                    </div>
                  </div>
                </div>

                <span
                  aria-hidden="true"
                  data-fixed-color="true"
                  className={`relative w-12 h-7 rounded-full p-1 flex items-center shrink-0 transition-colors duration-200 ${
                    filesActive
                      ? 'bg-blue-600 dark:bg-blue-500'
                      : 'bg-blue-200/90 dark:bg-blue-900/80'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out flex items-center justify-center ${
                      filesActive ? 'translate-x-5 dir-rtl:-translate-x-5' : 'translate-x-0'
                    }`}
                  >
                    {perms.files && (
                      <Check
                        data-fixed-color="true"
                        className="w-3 h-3 text-blue-600"
                        strokeWidth={3}
                      />
                    )}
                  </span>
                </span>
              </button>

              {/* 2. Install from Unknown Sources Permission (Green) */}
              <button
                type="button"
                role="switch"
                aria-checked={perms.install}
                data-no-press="true"
                data-fixed-color="true"
                onClick={handleGrantInstall}
                className={`w-full p-4 rounded-2xl border-2 flex items-center justify-between gap-3 transition-colors cursor-pointer focus:outline-none ${
                  installActive
                    ? 'bg-green-50 dark:bg-green-950/55 border-green-500 dark:border-green-500'
                    : 'bg-green-50/70 dark:bg-green-950/35 border-green-200 dark:border-green-800/80 hover:border-green-300 dark:hover:border-green-700'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    data-fixed-color="true"
                    className="w-11 h-11 rounded-xl bg-green-100 dark:bg-green-900/60 text-green-600 dark:text-green-400 flex items-center justify-center shrink-0"
                  >
                    <ApkIcon className="w-7 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {t.permInstallTitle}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                      {t.permInstallDesc}
                    </div>
                  </div>
                </div>

                <span
                  aria-hidden="true"
                  data-fixed-color="true"
                  className={`relative w-12 h-7 rounded-full p-1 flex items-center shrink-0 transition-colors duration-200 ${
                    installActive
                      ? 'bg-green-600 dark:bg-green-500'
                      : 'bg-green-200/90 dark:bg-green-900/80'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out flex items-center justify-center ${
                      installActive ? 'translate-x-5 dir-rtl:-translate-x-5' : 'translate-x-0'
                    }`}
                  >
                    {perms.install && (
                      <Check
                        data-fixed-color="true"
                        className="w-3 h-3 text-green-600"
                        strokeWidth={3}
                      />
                    )}
                  </span>
                </span>
              </button>

              {/* 3. Notifications Permission (Orange) */}
              <button
                type="button"
                role="switch"
                aria-checked={perms.notifications}
                data-no-press="true"
                data-fixed-color="true"
                onClick={handleGrantNotifications}
                className={`w-full p-4 rounded-2xl border-2 flex items-center justify-between gap-3 transition-colors cursor-pointer focus:outline-none ${
                  notifActive
                    ? 'bg-orange-50 dark:bg-orange-950/55 border-orange-500 dark:border-orange-500'
                    : 'bg-orange-50/70 dark:bg-orange-950/35 border-orange-200 dark:border-orange-800/80 hover:border-orange-300 dark:hover:border-orange-700'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    data-fixed-color="true"
                    className="w-11 h-11 rounded-xl bg-orange-100 dark:bg-orange-900/60 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0"
                  >
                    <Bell className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {t.permNotifTitle}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                      {t.permNotifDesc}
                    </div>
                  </div>
                </div>

                <span
                  aria-hidden="true"
                  data-fixed-color="true"
                  className={`relative w-12 h-7 rounded-full p-1 flex items-center shrink-0 transition-colors duration-200 ${
                    notifActive
                      ? 'bg-orange-500 dark:bg-orange-500'
                      : 'bg-orange-200/90 dark:bg-orange-900/80'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out flex items-center justify-center ${
                      notifActive ? 'translate-x-5 dir-rtl:-translate-x-5' : 'translate-x-0'
                    }`}
                  >
                    {perms.notifications && (
                      <Check
                        data-fixed-color="true"
                        className="w-3 h-3 text-orange-600"
                        strokeWidth={3}
                      />
                    )}
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="shrink-0 w-full px-5 sm:px-6 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
          <div className="max-w-md mx-auto">
            <button
              type="button"
              onClick={() => setStep('scanner')}
              className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer focus:outline-none flex items-center justify-center shadow-sm"
            >
              {t.onboardingNextToScan}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      data-no-drawer-drag="true"
      className="fixed inset-0 z-[55] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 flex flex-col overflow-hidden"
    >
      <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 pt-10 pb-6 flex flex-col items-center">
        <div className="w-full max-w-md flex flex-col items-center text-center">
          <div
            data-fixed-color={scanFinished ? 'true' : undefined}
            className={`w-16 h-16 rounded-2xl border flex items-center justify-center mb-4 transition-colors ${
              scanFinished
                ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/70'
                : 'bg-blue-50 dark:bg-blue-950/60 border-blue-100 dark:border-blue-900/60'
            }`}
          >
            {scanFinished ? (
              <CheckCircle2
                className="w-8 h-8 text-emerald-600 dark:text-emerald-400"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            ) : (
              <ScanSearch
                className="w-8 h-8 text-blue-600 dark:text-blue-400 animate-pulse"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            )}
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
            {t.scannerTitle}
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {scanFinished ? t.scannerDoneSubtitle : t.scannerRunningSubtitle}
          </p>

          <div className="w-full mt-7 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl divide-y divide-slate-200/70 dark:divide-slate-700/60 text-left dir-rtl:text-right overflow-hidden">
            {scanItems.map((item, idx) => {
              const Icon = item.Icon;
              const isDone = idx < completedRows;
              const isCurrent = !isDone && idx === activeRowIndex && !scanFinished;

              return (
                <div
                  key={item.id}
                  className="px-4 py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      data-fixed-color="true"
                      className={`w-9 h-9 rounded-xl ${item.iconBg} flex items-center justify-center shrink-0`}
                    >
                      <Icon className={`w-[18px] h-[18px] ${item.iconColor}`} strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {item.label}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {isDone
                          ? rowDetails[item.id]
                            ? `${t.scannerRowDone} (${rowDetails[item.id]})`
                            : t.scannerRowDone
                          : isCurrent
                          ? t.scannerRowScanning
                          : t.scannerRowPending}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center justify-center w-7 h-7">
                    {isDone ? (
                      <span
                        data-fixed-color="true"
                        className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm"
                      >
                        <Check className="w-3.5 h-3.5" strokeWidth={3} aria-hidden="true" />
                      </span>
                    ) : isCurrent ? (
                      <Loader2
                        className="w-5 h-5 text-blue-600 dark:text-blue-400 animate-spin"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    ) : (
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="shrink-0 w-full px-5 sm:px-6 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
        <div className="max-w-md mx-auto">
          <button
            type="button"
            disabled={!scanFinished}
            onClick={onComplete}
            className={`w-full min-h-[48px] px-5 py-3 rounded-2xl text-sm font-semibold transition-all focus:outline-none flex items-center justify-center ${
              scanFinished
                ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shadow-sm'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
            }`}
          >
            {t.enterAppButton}
          </button>
        </div>
      </div>
    </div>
  );
}

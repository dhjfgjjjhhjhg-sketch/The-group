import { FileKind, LanguageOption, SectionId } from '../data/filesData';

export interface Translations {
  appTitle: string;
  menuTitle: string;
  sections: Record<SectionId, string>;
  storageLocations: string;
  navMenuAria: string;
  options: string;
  back: string;
  openMenu: string;
  done: string;
  settings: string;
  edit: string;
  reorder: string;
  homeSectionAria: string;
  removeCategory: (name: string) => string;
  restoreCategory: (name: string) => string;
  formatItemsCount: (count: number) => string;
  layoutGroupAria: string;
  gridView: string;
  listView: string;
  emptyFolder: string;
  fileDetails: string;
  closeFileDetails: string;
  sizeLabel: string;
  modifiedLabel: string;
  locationLabel: string;
  close: string;
  kindLabels: Record<FileKind | 'default', string>;
  fontSize: string;
  fontSizeAria: string;
  fontSmall: string;
  fontMedium: string;
  fontLarge: string;
  appTheme: string;
  appThemeAria: string;
  light: string;
  dark: string;
  themeColor: string;
  themeColorAria: string;
  colorBlue: string;
  colorGreen: string;
  colorPurple: string;
  colorWhite: string;
  colorBlack: string;
  colorYellow: string;
  language: string;
  languageAria: string;
  pickFolder: string;
  pickFiles: string;
  addFromDevice: string;
  scanningFiles: string;
  likeAction: string;
  likedAction: string;
  saveAction: string;
  savedAction: string;
  openFileAction: string;
  emptyFavoritesHint: string;
  shareApp: string;
  shareAppText: string;
  linkCopied: string;
  addFolder: string;
  editAction: string;
  renameAction: string;
  deleteAction: string;
  extractAction: string;
  extractToFolder: string;
  extractHere: string;
  extracting: string;
  extractSuccess: (count: number) => string;
  newFolderTitle: string;
  folderNamePlaceholder: string;
  createAction: string;
  renameTitle: string;
  saveRename: string;
  deleteTitle: string;
  deleteConfirmMessage: (name: string) => string;
  editActionsTitle: string;
  moveToFolder: string;
  copyToFolder: string;
  openWithApp: string;
  chooseTargetFolder: string;
  phoneRootFolder: string;
  sdRootFolder: string;
  extractIntoThisFolder: string;
  moveHere: string;
  copyHere: string;
  noAppForAudio: string;
  noAppForFile: string;
  apkNeedsPermission: string;
  apkUnsupportedWeb: string;
  zipLoading: string;
  zipOpenError: string;
  operationFailed: string;
  selectedPrefix: string;
  selectAll: string;
  deselectAll: string;
  formatSelectedCount: (count: number) => string;
  deleteConfirmMultiple: (count: number) => string;
  cancel: string;
  cleanAction: string;
  cleanFolderTitle: string;
  cleanJunkAction: (count: number) => string;
  cleanEmptyAllAction: (count: number) => string;
  cleanNothingFound: string;
  cleanWarningAll: string;
  formatStorageUsage: (used: string, total: string) => string;
  checkAppDiagnostics: string;
  editFolders: string;
  hiddenFolders: string;
  moveUp: string;
  moveDown: string;
  shareAction: string;
  shareUnsupported: string;
  resetDefault: string;
  search: string;
  searchPlaceholder: string;
  noSearchResults: string;
  openDocumentTitle: string;
  openDocumentSubtitle: string;
  moveAction: string;
  diagSelectedCount: (count: number) => string;
  diagScanning: string;
  diagEmpty: string;
  diagCleanSelected: string;
  diagCleanSelectedWithSize: (size: string) => string;
  diagConfirmTitle: string;
  diagConfirmBody: (count: number, size: string) => string;
  diagCleanNow: string;
  diagCleanedSuccess: (count: number) => string;
  openWithPhoneApps: string;
  openWithPhoneAppsDesc: string;
  inAppPreview: string;
  inAppPreviewDesc: string;
  shareDocumentOption: string;
  shareDocumentOptionDesc: string;
  openWithAppWebHint: string;
  onboardingPermTitle: string;
  onboardingPermSubtitle: string;
  permFilesTitle: string;
  permFilesDesc: string;
  permInstallTitle: string;
  permInstallDesc: string;
  permNotifTitle: string;
  permNotifDesc: string;
  permGrantBtn: string;
  permGrantedBtn: string;
  onboardingNextToScan: string;
  scannerTitle: string;
  scannerRunningSubtitle: string;
  scannerDoneSubtitle: string;
  scannerItemStorage: string;
  scannerItemImages: string;
  scannerItemDocs: string;
  scannerItemDownloadsApps: string;
  scannerItemAudio: string;
  scannerItemDuplicates: string;
  scannerRowPending: string;
  scannerRowScanning: string;
  scannerRowDone: string;
  enterAppButton: string;
}

export const LANGUAGE_OPTIONS: { id: LanguageOption; label: string; dir: 'rtl' | 'ltr' }[] = [
  { id: 'he', label: 'עברית', dir: 'rtl' },
  { id: 'ar', label: 'العربية', dir: 'rtl' },
  { id: 'ru', label: 'Русский', dir: 'ltr' },
  { id: 'en', label: 'English', dir: 'ltr' },
];

export const TRANSLATIONS: Record<LanguageOption, Translations> = {
  he: {
    appTitle: 'הקבצים שלי',
    menuTitle: 'קבצים',
    sections: {
      home: 'הקבצים שלי',
      settings: 'הגדרות',
      apps: 'אפליקציות',
      downloads: 'הורדות',
      bluetooth: 'קבצים שהתקבלו',
      recordings: 'הקלטות',
      gallery: 'תמונות',
      documents: 'מסמכים',
      liked: 'אהבתי',
      saved: 'שמורים',
      recent: 'אחרונים',
      phone: 'אחסון טלפון',
      sd: 'כרטיס חיצוני',
    },
    storageLocations: 'מיקומי אחסון',
    navMenuAria: 'תפריט ניווט',
    options: 'אפשרויות',
    back: 'חזור',
    openMenu: 'פתח תפריט',
    done: 'סיום',
    settings: 'הגדרות',
    edit: 'עריכה',
    reorder: 'סדר',
    homeSectionAria: 'סמלי קבצים',
    removeCategory: (name) => `הסר ${name}`,
    restoreCategory: (name) => `החזר ${name}`,
    formatItemsCount: (count) => (count === 1 ? 'פריט 1' : `${count} פריטים`),
    layoutGroupAria: 'בחירת פריסת תצוגה',
    gridView: 'תצוגת רשת',
    listView: 'תצוגת רשימה',
    emptyFolder: 'התיקייה ריקה',
    fileDetails: 'פרטי קובץ',
    closeFileDetails: 'סגור פרטי קובץ',
    sizeLabel: 'גודל',
    modifiedLabel: 'תאריך שינוי',
    locationLabel: 'מיקום',
    close: 'סגור',
    kindLabels: {
      folder: 'תיקייה',
      apk: 'חבילת התקנה (APK)',
      pdf: 'מסמך PDF',
      doc: 'מסמך טקסט',
      image: 'תמונה',
      audio: 'קובץ שמע',
      video: 'קובץ וידאו',
      archive: 'קובץ ארכיון',
      default: 'קובץ',
    },
    fontSize: 'גודל פונט',
    fontSizeAria: 'בחירת גודל פונט',
    fontSmall: 'קטן',
    fontMedium: 'רגיל',
    fontLarge: 'גדול',
    appTheme: 'עיצוב האפליקציה',
    appThemeAria: 'בחירת עיצוב האפליקציה',
    light: 'בהיר',
    dark: 'כהה',
    themeColor: 'צבע עיצוב',
    themeColorAria: 'בחר צבע עיצוב',
    colorBlue: 'כחול (הנוכחי)',
    colorGreen: 'ירוק',
    colorPurple: 'סגול',
    colorWhite: 'לבן',
    colorBlack: 'שחור',
    colorYellow: 'צהוב',
    language: 'שפה',
    languageAria: 'בחירת שפה',
    pickFolder: 'בחר תיקייה מהמכשיר',
    pickFiles: 'בחר קבצים',
    addFromDevice: 'הוסף מהמכשיר',
    scanningFiles: 'סורק קבצים...',
    likeAction: 'אהבתי',
    likedAction: 'באהבתי',
    saveAction: 'שמור',
    savedAction: 'נשמר',
    openFileAction: 'הורד / פתח קובץ',
    emptyFavoritesHint: 'סמנו קבצים בלחיצה עליהם כדי להוסיף אותם לכאן.',
    shareApp: 'שיתוף אפליקציה',
    shareAppText: 'הורידו ונסו את אפליקציית הקבצים שלי:',
    linkCopied: 'הקישור הועתק לשיתוף',
    addFolder: 'פלוס',
    editAction: 'עריכה',
    renameAction: 'שינוי שם',
    deleteAction: 'הסרה',
    extractAction: 'חילוץ',
    extractToFolder: 'חלץ לתיקייה אחרת',
    extractHere: 'חלץ לכאן',
    extracting: 'מחלץ קבצים...',
    extractSuccess: (count) => `חולצו ${count} פריטים בהצלחה`,
    newFolderTitle: 'תיקייה חדשה',
    folderNamePlaceholder: 'שם התיקייה',
    createAction: 'אישור',
    renameTitle: 'שינוי שם',
    saveRename: 'שמור',
    deleteTitle: 'הסרת פריט',
    deleteConfirmMessage: (name) => `האם למחוק את "${name}"?`,
    editActionsTitle: 'עריכה ואפשרויות',
    moveToFolder: 'העבר לתיקייה אחרת',
    copyToFolder: 'העתק לתיקייה אחרת',
    openWithApp: 'פתח באמצעות אפליקציה...',
    chooseTargetFolder: 'בחר תיקיית יעד',
    phoneRootFolder: 'אחסון טלפון (ראשי)',
    sdRootFolder: 'כרטיס חיצוני (ראשי)',
    extractIntoThisFolder: 'חלץ לכאן',
    moveHere: 'העבר לכאן',
    copyHere: 'העתק לכאן',
    noAppForAudio: 'אין אפליקציה מותקנת בטלפון להשמעת קובץ שמע זה.',
    noAppForFile: 'אין אפליקציה מותקנת במכשיר המתאימה לפתיחת קובץ זה.',
    apkNeedsPermission: 'נא לאשר התקנת אפליקציות ממקור זה בהגדרות המכשיר, ולאחר מכן לחץ שוב על קובץ ה-APK.',
    apkUnsupportedWeb: 'התקנת קובץ APK זמינה באפליקציית האנדרואיד במכשיר.',
    zipLoading: 'פותח קובץ ZIP...',
    zipOpenError: 'לא ניתן לפתוח את קובץ הארכיון.',
    operationFailed: 'הפעולה נכשלה. בדוק הרשאות אחסון.',
    selectedPrefix: 'נבחר:',
    selectAll: 'בחר הכל',
    deselectAll: 'בטל בחירה',
    formatSelectedCount: (count) => `${count} נבחרו`,
    deleteConfirmMultiple: (count) => `האם למחוק ${count} פריטים?`,
    cancel: 'ביטול',
    cleanAction: 'ניקוי',
    cleanFolderTitle: 'ניקוי תיקייה',
    cleanJunkAction: (count) => `נקה תיקיות ריקות וקבצים זמניים (${count})`,
    cleanEmptyAllAction: (count) => `נקה את כל הפריטים בתיקייה (${count})`,
    cleanNothingFound: 'לא נמצאו תיקיות ריקות או קבצים זמניים.',
    cleanWarningAll: 'אפשר לנקות רק פריטים מיותרים, או לרוקן את כל הפריטים שבתיקייה זו.',
    formatStorageUsage: (used, total) => `${used} בשימוש מתוך ${total}`,
    checkAppDiagnostics: 'סריקה וניקוי',
    editFolders: 'סידור והבאת תיקיות',
    hiddenFolders: 'תיקיות שניתן להביא',
    moveUp: 'הזז למעלה',
    moveDown: 'הזז למטה',
    shareAction: 'שתף',
    shareUnsupported: 'שיתוף קבצים זמין באפליקציית האנדרואיד או בדפדפן תומך.',
    resetDefault: 'ברירת מחדל',
    search: 'חיפוש',
    searchPlaceholder: 'חיפוש קבצים...',
    noSearchResults: 'לא נמצאו תוצאות',
    openDocumentTitle: 'פתיחת מסמך',
    openDocumentSubtitle: 'עם מה לפתוח את המסמך?',
    moveAction: 'העבר',
    diagSelectedCount: (count) => `נבחרו ${count} פריטים`,
    diagScanning: 'סורק ומזהה קבצים כפולים ואפליקציות...',
    diagEmpty: 'לא נמצאו קבצים כפולים או אפליקציות מיותרות',
    diagCleanSelected: 'נקה פריטים נבחרים',
    diagCleanSelectedWithSize: (size) => `נקה פריטים נבחרים (${size})`,
    diagConfirmTitle: 'אישור ניקוי פריטים',
    diagConfirmBody: (count, size) =>
      `האם אתה בטוח שברצונך לנקות ${count} פריטים נבחרים (${size}) מהמכשיר?`,
    diagCleanNow: 'נקה עכשיו',
    diagCleanedSuccess: (count) => `נמחקו בהצלחה ${count} פריטים`,
    openWithPhoneApps: 'אפליקציות בטלפון',
    openWithPhoneAppsDesc: 'פתיחה באמצעות האפליקציות המותקנות במכשיר (Drive, Word, Acrobat וכו\')',
    inAppPreview: 'תצוגה מקדימה ופרטים',
    inAppPreviewDesc: 'הצגת פרטי המסמך ותצוגה מקדימה פנימית',
    shareDocumentOption: 'שיתוף המסמך',
    shareDocumentOptionDesc: 'שליחה בוואטסאפ, דוא״ל או אפליקציות אחרות',
    openWithAppWebHint: 'פתיחה באמצעות אפליקציות המכשיר זמינה בטלפון האנדרואיד',
    onboardingPermTitle: 'הרשאות כניסה ראשונית',
    onboardingPermSubtitle: 'אשרו את ההרשאות הבאות כדי שנוכל לסרוק ולנהל את הקבצים במכשיר',
    permFilesTitle: 'אישור קריאת קבצים',
    permFilesDesc: 'גישה לקריאה וניהול של קבצים ותיקיות במכשיר',
    permInstallTitle: 'אישור התקנה ממקורות לא ידועים',
    permInstallDesc: 'אפשרות להתקין קבצי APK ישירות מתוך האפליקציה',
    permNotifTitle: 'אישור התראות',
    permNotifDesc: 'התראות על קבצים כפולים ופינוי מקום אחסון',
    permGrantBtn: 'אשר',
    permGrantedBtn: 'אושר',
    onboardingNextToScan: 'המשך לסריקת קבצים',
    scannerTitle: 'סורק קבצים',
    scannerRunningSubtitle: 'סורק כעת את האחסון והתיקיות במכשיר...',
    scannerDoneSubtitle: 'סריקת הקבצים הסתיימה בהצלחה',
    scannerItemStorage: 'אחסון טלפון וכרטיס חיצוני',
    scannerItemImages: 'תמונות ומדיה',
    scannerItemDocs: 'מסמכים וקבצי PDF',
    scannerItemDownloadsApps: 'הורדות וקבצי APK',
    scannerItemAudio: 'הקלטות וקבצי שמע',
    scannerItemDuplicates: 'בדיקת קבצים כפולים וניקוי',
    scannerRowPending: 'ממתין',
    scannerRowScanning: 'סורק...',
    scannerRowDone: 'הסתיים',
    enterAppButton: 'לאפליקציה',
  },
  ar: {
    appTitle: 'ملفاتي',
    menuTitle: 'الملفات',
    sections: {
      home: 'ملفاتي',
      settings: 'الإعدادات',
      apps: 'التطبيقات',
      downloads: 'التنزيلات',
      bluetooth: 'بلوتوث',
      recordings: 'التسجيلات',
      gallery: 'المعرض',
      documents: 'المستندات',
      liked: 'المفضلة',
      saved: 'المحفوظات',
      recent: 'الأخيرة',
      phone: 'تخزين الهاتف',
      sd: 'بطاقة خارجية',
    },
    storageLocations: 'مواقع التخزين',
    navMenuAria: 'قائمة التنقل',
    options: 'خيارات',
    back: 'رجوع',
    openMenu: 'فتح القائمة',
    done: 'تم',
    settings: 'الإعدادات',
    edit: 'تعديل',
    reorder: 'ترتيب',
    homeSectionAria: 'فئات الملفات',
    removeCategory: (name) => `إزالة ${name}`,
    restoreCategory: (name) => `استعادة ${name}`,
    formatItemsCount: (count) => (count === 1 ? 'عنصر واحد' : `${count} عناصر`),
    layoutGroupAria: 'اختيار تخطيط العرض',
    gridView: 'عرض الشبكة',
    listView: 'عرض القائمة',
    emptyFolder: 'المجلد فارغ',
    fileDetails: 'تفاصيل الملف',
    closeFileDetails: 'إغلاق تفاصيل الملف',
    sizeLabel: 'الحجم',
    modifiedLabel: 'تاريخ التعديل',
    locationLabel: 'الموقع',
    close: 'إغلاق',
    kindLabels: {
      folder: 'مجلد',
      apk: 'حزمة تثبيت (APK)',
      pdf: 'مستند PDF',
      doc: 'مستند نصي',
      image: 'صورة',
      audio: 'ملف صوتي',
      video: 'ملف فيديو',
      archive: 'ملف مضغوط',
      default: 'ملف',
    },
    fontSize: 'حجم الخط',
    fontSizeAria: 'اختيار حجم الخط',
    fontSmall: 'صغير',
    fontMedium: 'عادي',
    fontLarge: 'كبير',
    appTheme: 'مظهر التطبيق',
    appThemeAria: 'اختيار مظهر التطبيق',
    light: 'فاتح',
    dark: 'داكن',
    themeColor: 'لون المظهر',
    themeColorAria: 'اختر لون المظهر',
    colorBlue: 'أزرق (الحالي)',
    colorGreen: 'أخضر',
    colorPurple: 'بنفسجي',
    colorWhite: 'أبيض',
    colorBlack: 'أسود',
    colorYellow: 'أصفر',
    language: 'اللغة',
    languageAria: 'اختيار اللغة',
    pickFolder: 'اختر مجلدًا من الجهاز',
    pickFiles: 'اختر ملفات',
    addFromDevice: 'إضافة من الجهاز',
    scanningFiles: 'جارٍ فحص الملفات...',
    likeAction: 'إعجاب',
    likedAction: 'معجب به',
    saveAction: 'حفظ',
    savedAction: 'محفوظ',
    openFileAction: 'فتح / تنزيل الملف',
    emptyFavoritesHint: 'اضغط على أي ملف لإضافته إلى هنا.',
    shareApp: 'مشاركة التطبيق',
    shareAppText: 'جرّب تطبيق ملفاتي:',
    linkCopied: 'تم نسخ الرابط للمشاركة',
    addFolder: 'إضافة',
    editAction: 'تعديل',
    renameAction: 'إعادة تسمية',
    deleteAction: 'إزالة',
    extractAction: 'استخراج',
    extractToFolder: 'استخراج إلى مجلد آخر',
    extractHere: 'استخراج هنا',
    extracting: 'جارٍ استخراج الملفات...',
    extractSuccess: (count) => `تم استخراج ${count} عناصر بنجاح`,
    newFolderTitle: 'مجلد جديد',
    folderNamePlaceholder: 'اسم المجلد',
    createAction: 'موافق',
    renameTitle: 'إعادة تسمية',
    saveRename: 'حفظ',
    deleteTitle: 'حذف العنصر',
    deleteConfirmMessage: (name) => `هل تريد حذف "${name}"؟`,
    editActionsTitle: 'تعديل وخيارات',
    moveToFolder: 'نقل إلى مجلد آخر',
    copyToFolder: 'نسخ إلى مجلد آخر',
    openWithApp: 'فتح باستخدام تطبيق...',
    chooseTargetFolder: 'اختر مجلد الوجهة',
    phoneRootFolder: 'تخزين الهاتف (الرئيسي)',
    sdRootFolder: 'بطاقة خارجية (الرئيسي)',
    extractIntoThisFolder: 'استخراج إلى هنا',
    moveHere: 'نقل إلى هنا',
    copyHere: 'نسخ إلى هنا',
    noAppForAudio: 'لا يوجد تطبيق مثبت على الهاتف لتشغيل هذا الملف الصوتي.',
    noAppForFile: 'لا يوجد تطبيق مثبت على الجهاز لفتح هذا الملف.',
    apkNeedsPermission: 'يرجى السماح بتثبيت التطبيقات من هذا المصدر في الإعدادات ثم الضغط مرة أخرى على APK.',
    apkUnsupportedWeb: 'تثبيت ملفات APK متاح في تطبيق أندرويد على الهاتف.',
    zipLoading: 'جارٍ فتح ملف ZIP...',
    zipOpenError: 'تعذّر فتح الأرشيف المضغوط.',
    operationFailed: 'فشلت العملية. تحقق من أذونات التخزين.',
    selectedPrefix: 'المحدد:',
    selectAll: 'تحديد الكل',
    deselectAll: 'إلغاء التحديد',
    formatSelectedCount: (count) => `تم تحديد ${count}`,
    deleteConfirmMultiple: (count) => `هل تريد حذف ${count} عناصر؟`,
    cancel: 'إلغاء',
    cleanAction: 'تنظيف',
    cleanFolderTitle: 'تنظيف المجلد',
    cleanJunkAction: (count) => `تنظيف المجلدات الفارغة والملفات المؤقتة (${count})`,
    cleanEmptyAllAction: (count) => `مسح جميع العناصر في المجلد (${count})`,
    cleanNothingFound: 'لم يتم العثور على مجلدات فارغة أو ملفات مؤقتة.',
    cleanWarningAll: 'يمكنك تنظيف العناصر غير الضرورية فقط أو إفراغ هذا المجلد بالكامل.',
    formatStorageUsage: (used, total) => `${used} مستخدم من أصل ${total}`,
    checkAppDiagnostics: 'فحص وتنظيف',
    editFolders: 'ترتيب واستعادة المجلدات',
    hiddenFolders: 'مجلدات يمكن استعادتها',
    moveUp: 'تحريك لأعلى',
    moveDown: 'تحريك لأسفل',
    shareAction: 'مشاركة',
    shareUnsupported: 'مشاركة الملفات متاحة في تطبيق أندرويد أو المتصفح المدعوم.',
    resetDefault: 'افتراضي',
    search: 'بحث',
    searchPlaceholder: 'البحث عن ملفات...',
    noSearchResults: 'لم يتم العثور على نتائج',
    openDocumentTitle: 'فتح المستند',
    openDocumentSubtitle: 'بماذا تريد فتح هذا المستند؟',
    moveAction: 'نقل',
    diagSelectedCount: (count) => `تم تحديد ${count} عناصر`,
    diagScanning: 'جارٍ فحص وتحديد الملفات المكررة والتطبيقات...',
    diagEmpty: 'لم يتم العثور على ملفات مكررة أو تطبيقات غير ضرورية',
    diagCleanSelected: 'تنظيف العناصر المحددة',
    diagCleanSelectedWithSize: (size) => `تنظيف العناصر المحددة (${size})`,
    diagConfirmTitle: 'تأكيد تنظيف العناصر',
    diagConfirmBody: (count, size) =>
      `هل أنت متأكد أنك تريد حذف ${count} عناصر محددة (${size}) من الجهاز؟`,
    diagCleanNow: 'تنظيف الآن',
    diagCleanedSuccess: (count) => `تم حذف ${count} عناصر بنجاح`,
    openWithPhoneApps: 'تطبيقات الهاتف',
    openWithPhoneAppsDesc: 'الفتح بواسطة التطبيقات المثبتة في الهاتف (Drive, Word, Acrobat وغيرها)',
    inAppPreview: 'معاينة وتفاصيل',
    inAppPreviewDesc: 'عرض تفاصيل المستند والمعاينة الداخلية',
    shareDocumentOption: 'مشاركة المستند',
    shareDocumentOptionDesc: 'إرسال عبر واتساب أو البريد أو تطبيقات أخرى',
    openWithAppWebHint: 'الفتح عبر تطبيقات الهاتف متاح في تطبيق أندرويد',
    onboardingPermTitle: 'أذونات التشغيل الأول',
    onboardingPermSubtitle: 'يرجى منح الأذونات التالية ليتمكن التطبيق من فحص ملفات جهازك وإدارتها',
    permFilesTitle: 'إذن قراءة الملفات',
    permFilesDesc: 'الوصول إلى قراءة وإدارة الملفات والمجلدات على الجهاز',
    permInstallTitle: 'إذن التثبيت من مصادر غير معروفة',
    permInstallDesc: 'إمكانية تثبيت ملفات APK مباشرة من داخل التطبيق',
    permNotifTitle: 'إذن الإشعارات',
    permNotifDesc: 'تنبيهات حول الملفات المكررة وتفريغ مساحة التخزين',
    permGrantBtn: 'سماح',
    permGrantedBtn: 'تم السماح',
    onboardingNextToScan: 'متابعة إلى فحص الملفات',
    scannerTitle: 'فاحص الملفات',
    scannerRunningSubtitle: 'جاري فحص وحدة التخزين والمجلدات الآن...',
    scannerDoneSubtitle: 'تم فحص الملفات بنجاح',
    scannerItemStorage: 'تخزين الهاتف والبطاقة الخارجية',
    scannerItemImages: 'الصور والوسائط',
    scannerItemDocs: 'المستندات وملفات PDF',
    scannerItemDownloadsApps: 'التنزيلات وملفات APK',
    scannerItemAudio: 'التسجيلات والصوتيات',
    scannerItemDuplicates: 'فحص الملفات المكررة والتنظيف',
    scannerRowPending: 'في الانتظار',
    scannerRowScanning: 'جاري الفحص...',
    scannerRowDone: 'مكتمل',
    enterAppButton: 'إلى التطبيق',
  },
  ru: {
    appTitle: 'Мои файлы',
    menuTitle: 'Файлы',
    sections: {
      home: 'Мои файлы',
      settings: 'Настройки',
      apps: 'Приложения',
      downloads: 'Загрузки',
      bluetooth: 'Bluetooth',
      recordings: 'Записи',
      gallery: 'Галерея',
      documents: 'Документы',
      liked: 'Понравилось',
      saved: 'Сохранённые',
      recent: 'Недавние',
      phone: 'Память телефона',
      sd: 'SD-карта',
    },
    storageLocations: 'Хранилище',
    navMenuAria: 'Меню навигации',
    options: 'Параметры',
    back: 'Назад',
    openMenu: 'Открыть меню',
    done: 'Готово',
    settings: 'Настройки',
    edit: 'Изменить',
    reorder: 'Порядок',
    homeSectionAria: 'Категории файлов',
    removeCategory: (name) => `Скрыть ${name}`,
    restoreCategory: (name) => `Вернуть ${name}`,
    formatItemsCount: (count) => {
      if (count % 10 === 1 && count % 100 !== 11) return `${count} элемент`;
      if (count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 10 || count % 100 >= 20)) {
        return `${count} элемента`;
      }
      return `${count} элементов`;
    },
    layoutGroupAria: 'Выбор вида',
    gridView: 'Сетка',
    listView: 'Список',
    emptyFolder: 'Папка пуста',
    fileDetails: 'Свойства файла',
    closeFileDetails: 'Закрыть свойства файла',
    sizeLabel: 'Размер',
    modifiedLabel: 'Изменён',
    locationLabel: 'Расположение',
    close: 'Закрыть',
    kindLabels: {
      folder: 'Папка',
      apk: 'Пакет установки (APK)',
      pdf: 'Документ PDF',
      doc: 'Текстовый документ',
      image: 'Изображение',
      audio: 'Аудиофайл',
      video: 'Видеофайл',
      archive: 'Архив',
      default: 'Файл',
    },
    fontSize: 'Размер шрифта',
    fontSizeAria: 'Выбор размера шрифта',
    fontSmall: 'Мелкий',
    fontMedium: 'Обычный',
    fontLarge: 'Крупный',
    appTheme: 'Оформление',
    appThemeAria: 'Выбор оформления',
    light: 'Светлая',
    dark: 'Тёмная',
    themeColor: 'Цвет оформления',
    themeColorAria: 'Выбор цвета оформления',
    colorBlue: 'Синий (текущий)',
    colorGreen: 'Зеленый',
    colorPurple: 'Фиолетовый',
    colorWhite: 'Белый',
    colorBlack: 'Черный',
    colorYellow: 'Желтый',
    language: 'Язык',
    languageAria: 'Выбор языка',
    pickFolder: 'Выбрать папку на устройстве',
    pickFiles: 'Выбрать файлы',
    addFromDevice: 'Добавить с устройства',
    scanningFiles: 'Сканирование файлов...',
    likeAction: 'Нравится',
    likedAction: 'Понравилось',
    saveAction: 'Сохранить',
    savedAction: 'Сохранено',
    openFileAction: 'Открыть / скачать',
    emptyFavoritesHint: 'Нажмите на любой файл, чтобы добавить его сюда.',
    shareApp: 'Поделиться приложением',
    shareAppText: 'Попробуйте приложение «Мои файлы»:',
    linkCopied: 'Ссылка скопирована',
    addFolder: 'Добавить',
    editAction: 'Изменить',
    renameAction: 'Переименовать',
    deleteAction: 'Удалить',
    extractAction: 'Извлечь',
    extractToFolder: 'Извлечь в другую папку',
    extractHere: 'Извлечь сюда',
    extracting: 'Извлечение файлов...',
    extractSuccess: (count) => `Извлечено элементов: ${count}`,
    newFolderTitle: 'Новая папка',
    folderNamePlaceholder: 'Имя папки',
    createAction: 'ОК',
    renameTitle: 'Переименование',
    saveRename: 'Сохранить',
    deleteTitle: 'Удаление',
    deleteConfirmMessage: (name) => `Удалить «${name}»?`,
    editActionsTitle: 'Действия с файлом',
    moveToFolder: 'Переместить в папку',
    copyToFolder: 'Копировать в папку',
    openWithApp: 'Открыть с помощью...',
    chooseTargetFolder: 'Выберите папку',
    phoneRootFolder: 'Память телефона (корень)',
    sdRootFolder: 'SD-карта (корень)',
    extractIntoThisFolder: 'Извлечь сюда',
    moveHere: 'Переместить сюда',
    copyHere: 'Копировать сюда',
    noAppForAudio: 'На устройстве нет установленного приложения для воспроизведения аудио.',
    noAppForFile: 'На устройстве нет приложения для открытия этого файла.',
    apkNeedsPermission: 'Разрешите установку из этого источника в настройках и снова нажмите на APK.',
    apkUnsupportedWeb: 'Установка APK доступна в Android-приложении на телефоне.',
    zipLoading: 'Открытие архива ZIP...',
    zipOpenError: 'Не удалось открыть архив.',
    operationFailed: 'Ошибка операции. Проверьте разрешения хранилища.',
    selectedPrefix: 'Выбрано:',
    selectAll: 'Выбрать все',
    deselectAll: 'Снять выбор',
    formatSelectedCount: (count) => `Выбрано: ${count}`,
    deleteConfirmMultiple: (count) => `Удалить выбранные элементы (${count})?`,
    cancel: 'Отмена',
    cleanAction: 'Очистка',
    cleanFolderTitle: 'Очистка папки',
    cleanJunkAction: (count) => `Удалить пустые папки и временные файлы (${count})`,
    cleanEmptyAllAction: (count) => `Очистить все элементы в папке (${count})`,
    cleanNothingFound: 'Пустые папки и временные файлы не найдены.',
    cleanWarningAll: 'Можно очистить только пустые папки и временные файлы или всю папку.',
    formatStorageUsage: (used, total) => `Занято ${used} из ${total}`,
    checkAppDiagnostics: 'Сканер очистки',
    editFolders: 'Порядок и возврат папок',
    hiddenFolders: 'Скрытые папки',
    moveUp: 'Переместить вверх',
    moveDown: 'Переместить вниз',
    shareAction: 'Поделиться',
    shareUnsupported: 'Отправка файлов доступна в приложении Android или поддерживаемом браузере.',
    resetDefault: 'По умолчанию',
    search: 'Поиск',
    searchPlaceholder: 'Поиск файлов...',
    noSearchResults: 'Результатов не найдено',
    openDocumentTitle: 'Открыть документ',
    openDocumentSubtitle: 'Чем открыть этот документ?',
    moveAction: 'Переместить',
    diagSelectedCount: (count) => `Выбрано: ${count}`,
    diagScanning: 'Поиск дубликатов и неиспользуемых приложений...',
    diagEmpty: 'Дубликаты и неиспользуемые приложения не найдены',
    diagCleanSelected: 'Очистить выбранное',
    diagCleanSelectedWithSize: (size) => `Очистить выбранное (${size})`,
    diagConfirmTitle: 'Подтверждение очистки',
    diagConfirmBody: (count, size) =>
      `Удалить выбранные элементы (${count}, ${size}) с устройства?`,
    diagCleanNow: 'Очистить',
    diagCleanedSuccess: (count) => `Удалено элементов: ${count}`,
    openWithPhoneApps: 'Приложения на телефоне',
    openWithPhoneAppsDesc: 'Открыть с помощью установленных приложений (Drive, Word, Acrobat и др.)',
    inAppPreview: 'Просмотр и сведения',
    inAppPreviewDesc: 'Просмотр сведений о документе внутри приложения',
    shareDocumentOption: 'Поделиться документом',
    shareDocumentOptionDesc: 'Отправить через WhatsApp, почту или другие приложения',
    openWithAppWebHint: 'Выбор установленных приложений доступен на телефоне Android',
    onboardingPermTitle: 'Первичная настройка разрешений',
    onboardingPermSubtitle: 'Разрешите доступ, чтобы приложение могло сканировать и управлять файлами',
    permFilesTitle: 'Доступ к чтению файлов',
    permFilesDesc: 'Просмотр и управление файлами и папками на устройстве',
    permInstallTitle: 'Установка из неизвестных источников',
    permInstallDesc: 'Возможность устанавливать APK-файлы прямо из приложения',
    permNotifTitle: 'Разрешение на уведомления',
    permNotifDesc: 'Уведомления о дубликатах и очистке памяти',
    permGrantBtn: 'Разрешить',
    permGrantedBtn: 'Разрешено',
    onboardingNextToScan: 'Перейти к сканированию',
    scannerTitle: 'Сканер файлов',
    scannerRunningSubtitle: 'Сканирование памяти и папок устройства...',
    scannerDoneSubtitle: 'Сканирование файлов завершено',
    scannerItemStorage: 'Память телефона и SD-карта',
    scannerItemImages: 'Изображения и медиа',
    scannerItemDocs: 'Документы и PDF',
    scannerItemDownloadsApps: 'Загрузки и APK-файлы',
    scannerItemAudio: 'Записи и аудио',
    scannerItemDuplicates: 'Поиск дубликатов и очистка',
    scannerRowPending: 'Ожидание',
    scannerRowScanning: 'Сканирование...',
    scannerRowDone: 'Готово',
    enterAppButton: 'В приложение',
  },
  en: {
    appTitle: 'My Files',
    menuTitle: 'Files',
    sections: {
      home: 'My Files',
      settings: 'Settings',
      apps: 'Apps',
      downloads: 'Downloads',
      bluetooth: 'Bluetooth',
      recordings: 'Recordings',
      gallery: 'Gallery',
      documents: 'Documents',
      liked: 'Liked',
      saved: 'Saved',
      recent: 'Recent',
      phone: 'Phone storage',
      sd: 'SD card',
    },
    storageLocations: 'Storage',
    navMenuAria: 'Navigation menu',
    options: 'Options',
    back: 'Back',
    openMenu: 'Open menu',
    done: 'Done',
    settings: 'Settings',
    edit: 'Edit',
    reorder: 'Order',
    homeSectionAria: 'File categories',
    removeCategory: (name) => `Remove ${name}`,
    restoreCategory: (name) => `Restore ${name}`,
    formatItemsCount: (count) => (count === 1 ? '1 item' : `${count} items`),
    layoutGroupAria: 'View layout',
    gridView: 'Grid view',
    listView: 'List view',
    emptyFolder: 'Folder is empty',
    fileDetails: 'File details',
    closeFileDetails: 'Close file details',
    sizeLabel: 'Size',
    modifiedLabel: 'Modified',
    locationLabel: 'Location',
    close: 'Close',
    kindLabels: {
      folder: 'Folder',
      apk: 'Installer package (APK)',
      pdf: 'PDF document',
      doc: 'Text document',
      image: 'Image',
      audio: 'Audio file',
      video: 'Video file',
      archive: 'Archive',
      default: 'File',
    },
    fontSize: 'Font size',
    fontSizeAria: 'Select font size',
    fontSmall: 'Small',
    fontMedium: 'Normal',
    fontLarge: 'Large',
    appTheme: 'App theme',
    appThemeAria: 'Select app theme',
    light: 'Light',
    dark: 'Dark',
    themeColor: 'Theme color',
    themeColorAria: 'Select theme color',
    colorBlue: 'Blue (current)',
    colorGreen: 'Green',
    colorPurple: 'Purple',
    colorWhite: 'White',
    colorBlack: 'Black',
    colorYellow: 'Yellow',
    language: 'Language',
    languageAria: 'Select language',
    pickFolder: 'Choose device folder',
    pickFiles: 'Choose files',
    addFromDevice: 'Add from device',
    scanningFiles: 'Scanning files...',
    likeAction: 'Like',
    likedAction: 'Liked',
    saveAction: 'Save',
    savedAction: 'Saved',
    openFileAction: 'Open / Download',
    emptyFavoritesHint: 'Open any file to mark it here.',
    shareApp: 'Share app',
    shareAppText: 'Check out the My Files app:',
    linkCopied: 'Link copied to share',
    addFolder: 'Add',
    editAction: 'Edit',
    renameAction: 'Rename',
    deleteAction: 'Remove',
    extractAction: 'Extract',
    extractToFolder: 'Extract to folder',
    extractHere: 'Extract here',
    extracting: 'Extracting files...',
    extractSuccess: (count) => `Extracted ${count} items`,
    newFolderTitle: 'New folder',
    folderNamePlaceholder: 'Folder name',
    createAction: 'OK',
    renameTitle: 'Rename',
    saveRename: 'Save',
    deleteTitle: 'Remove item',
    deleteConfirmMessage: (name) => `Delete "${name}"?`,
    editActionsTitle: 'Edit & actions',
    moveToFolder: 'Move to folder',
    copyToFolder: 'Copy to folder',
    openWithApp: 'Open with app...',
    chooseTargetFolder: 'Choose destination folder',
    phoneRootFolder: 'Phone storage (root)',
    sdRootFolder: 'SD card (root)',
    extractIntoThisFolder: 'Extract here',
    moveHere: 'Move here',
    copyHere: 'Copy here',
    noAppForAudio: 'No app is installed on your phone to play this audio file.',
    noAppForFile: 'No app is installed on your device to open this file.',
    apkNeedsPermission: 'Please allow installing apps from this source in settings, then tap the APK file again.',
    apkUnsupportedWeb: 'APK installation is supported inside the Android app on your phone.',
    zipLoading: 'Opening ZIP archive...',
    zipOpenError: 'Unable to open archive.',
    operationFailed: 'Action failed. Please check storage permissions.',
    selectedPrefix: 'Selected:',
    selectAll: 'Select all',
    deselectAll: 'Deselect all',
    formatSelectedCount: (count) => `${count} selected`,
    deleteConfirmMultiple: (count) => `Delete ${count} items?`,
    cancel: 'Cancel',
    cleanAction: 'Clean',
    cleanFolderTitle: 'Clean folder',
    cleanJunkAction: (count) => `Clean empty folders & temp files (${count})`,
    cleanEmptyAllAction: (count) => `Clear all items in folder (${count})`,
    cleanNothingFound: 'No empty folders or temporary files found.',
    cleanWarningAll: 'You can clean only unnecessary items or clear all items in this folder.',
    formatStorageUsage: (used, total) => `${used} used of ${total}`,
    checkAppDiagnostics: 'Scan & Clean',
    editFolders: 'Organize & restore folders',
    hiddenFolders: 'Hidden folders',
    moveUp: 'Move up',
    moveDown: 'Move down',
    shareAction: 'Share',
    shareUnsupported: 'File sharing is available in the Android app or a supported browser.',
    resetDefault: 'Default',
    search: 'Search',
    searchPlaceholder: 'Search files...',
    noSearchResults: 'No results found',
    openDocumentTitle: 'Open Document',
    openDocumentSubtitle: 'How would you like to open this document?',
    moveAction: 'Move',
    diagSelectedCount: (count) => `${count} selected`,
    diagScanning: 'Scanning for duplicate files and unused apps...',
    diagEmpty: 'No duplicate files or unnecessary apps found',
    diagCleanSelected: 'Clean selected items',
    diagCleanSelectedWithSize: (size) => `Clean selected items (${size})`,
    diagConfirmTitle: 'Confirm cleanup',
    diagConfirmBody: (count, size) =>
      `Are you sure you want to remove ${count} selected items (${size}) from the device?`,
    diagCleanNow: 'Clean now',
    diagCleanedSuccess: (count) => `Successfully removed ${count} items`,
    openWithPhoneApps: 'Apps on phone',
    openWithPhoneAppsDesc: 'Open with installed phone apps (Drive, Word, Acrobat, etc.)',
    inAppPreview: 'In-app preview & details',
    inAppPreviewDesc: 'View file metadata and preview inside the app',
    shareDocumentOption: 'Share document',
    shareDocumentOptionDesc: 'Send via WhatsApp, email, or other apps',
    openWithAppWebHint: 'Opening with device apps is available in the Android app',
    onboardingPermTitle: 'First-Time Setup',
    onboardingPermSubtitle: 'Grant the following permissions so the app can scan and manage your files',
    permFilesTitle: 'Read Files Permission',
    permFilesDesc: 'Access to read and manage files and folders on your device',
    permInstallTitle: 'Install Unknown Apps',
    permInstallDesc: 'Allow installing APK packages directly from the app',
    permNotifTitle: 'Notifications Permission',
    permNotifDesc: 'Alerts for duplicate files and storage cleanup',
    permGrantBtn: 'Allow',
    permGrantedBtn: 'Allowed',
    onboardingNextToScan: 'Continue to File Scanner',
    scannerTitle: 'File Scanner',
    scannerRunningSubtitle: 'Scanning device storage and folders...',
    scannerDoneSubtitle: 'File scan completed successfully',
    scannerItemStorage: 'Phone & SD Card Storage',
    scannerItemImages: 'Images & Media',
    scannerItemDocs: 'Documents & PDFs',
    scannerItemDownloadsApps: 'Downloads & APK Files',
    scannerItemAudio: 'Recordings & Audio',
    scannerItemDuplicates: 'Duplicates & Cleanup Check',
    scannerRowPending: 'Pending',
    scannerRowScanning: 'Scanning...',
    scannerRowDone: 'Done',
    enterAppButton: 'Open App',
  },
};

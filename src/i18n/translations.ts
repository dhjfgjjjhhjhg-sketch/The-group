import { FileKind, LanguageOption, SectionId } from '../data/filesData';

export interface Translations {
  appTitle: string;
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
    sections: {
      home: 'הקבצים שלי',
      settings: 'הגדרות',
      apps: 'אפליקציות',
      downloads: 'הורדות',
      bluetooth: 'שיתוף בלוטוס',
      recordings: 'הקלטות',
      gallery: 'גלריה',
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
  },
  ar: {
    appTitle: 'ملفاتي',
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
  },
  ru: {
    appTitle: 'Мои файлы',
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
  },
  en: {
    appTitle: 'My Files',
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
  },
};

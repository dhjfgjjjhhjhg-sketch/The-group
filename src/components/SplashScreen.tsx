interface SplashScreenProps {
  title: string;
  fadingOut: boolean;
}

export function SplashScreen({ title, fadingOut }: SplashScreenProps) {
  return (
    <div
      aria-hidden="true"
      data-no-drawer-drag="true"
      className={`fixed inset-0 z-[60] bg-white dark:bg-slate-900 flex flex-col items-center justify-center transition-opacity duration-300 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <p className="mb-3 text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
        {title}
      </p>

      <div className="relative w-28 h-24 flex items-center justify-center">
        {/* Blue folder */}
        <svg
          viewBox="0 0 96 80"
          className="w-28 h-24 drop-shadow-md"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M10 14C10 9.58172 13.5817 6 18 6H35.1716C37.2933 6 39.3282 6.84285 40.8284 8.34315L45.6569 13.1716C47.1571 14.6719 49.192 15.5147 51.3137 15.5147H78C82.4183 15.5147 86 19.0964 86 23.5147V64C86 68.4183 82.4183 72 78 72H18C13.5817 72 10 68.4183 10 64V14Z"
            fill="#1D4ED8"
          />
          <path
            d="M10 25C10 20.5817 13.5817 17 18 17H78C82.4183 17 86 20.5817 86 25V64C86 68.4183 82.4183 72 78 72H18C13.5817 72 10 68.4183 10 64V25Z"
            fill="url(#splashFolderGrad)"
          />
          <defs>
            <linearGradient
              id="splashFolderGrad"
              x1="48"
              y1="17"
              x2="48"
              y2="72"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#3B82F6" />
              <stop offset="1" stopColor="#2563EB" />
            </linearGradient>
          </defs>
        </svg>

        {/* Transparent circle badge with spinning circular arrow on bottom-left corner */}
        <div className="absolute -bottom-2 -left-1.5 w-11 h-11 rounded-full bg-white/40 dark:bg-slate-900/45 backdrop-blur-[2px] border border-slate-300/60 dark:border-slate-600/50 shadow-sm flex items-center justify-center">
          <svg
            viewBox="0 0 40 40"
            className="w-7 h-7 animate-spin text-blue-700 dark:text-sky-400"
            style={{ animationDuration: '1.1s' }}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M32 20A12 12 0 1 1 25.5 9.35"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M27 5.5L26.5 11.8L20.3 10.6"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

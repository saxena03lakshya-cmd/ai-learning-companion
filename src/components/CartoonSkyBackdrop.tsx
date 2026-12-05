'use client';

function CartoonCloud({
  className = '',
  width = 210,
  isDark = false,
}: {
  className?: string;
  width?: number;
  isDark?: boolean;
}) {
  return (
    <svg
      width={width}
      height={Math.round(width * 0.44)}
      viewBox="0 0 220 96"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M28 76C15 76 8 68 10 57C12 46 24 41 36 44C42 26 62 16 84 22C94 10 116 7 132 18C149 11 172 20 179 38C194 37 208 46 209 59C210 70 200 76 186 76H28Z"
        fill={isDark ? '#334155' : '#F8F3CA'}
        stroke={isDark ? '#64748B' : '#1A1817'}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M58 58H82M62 63H76M118 42H144M124 47H138M156 62H180"
        stroke={isDark ? '#94A3B8' : '#1A1817'}
        strokeOpacity="0.3"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Illustrated cartoon cloud sky and street horizon backdrop. */
export default function CartoonSkyBackdrop({ isDark }: { isDark: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <CartoonCloud
        width={230}
        isDark={isDark}
        className="cloud-drift-1 absolute left-[4%] top-4 opacity-95"
      />
      <CartoonCloud
        width={180}
        isDark={isDark}
        className="cloud-drift-2 absolute left-[36%] top-2 hidden opacity-90 md:block"
      />
      <CartoonCloud
        width={240}
        isDark={isDark}
        className="cloud-drift-1 absolute right-[5%] top-5 opacity-95"
      />
      <CartoonCloud
        width={150}
        isDark={isDark}
        className="cloud-drift-2 absolute left-[18%] top-32 opacity-75"
      />
      <CartoonCloud
        width={165}
        isDark={isDark}
        className="cloud-drift-1 absolute right-[24%] top-28 hidden opacity-75 lg:block"
      />

      <div
        className={`absolute inset-x-0 bottom-0 h-16 border-t-2 ${
          isDark
            ? 'border-slate-700 bg-slate-900'
            : 'border-[#1a1817] bg-[#d6d0c0]'
        }`}
      />
      <div
        className={`absolute inset-x-0 bottom-16 h-4 border-t-2 ${
          isDark
            ? 'border-slate-700 bg-slate-800/80'
            : 'border-[#1a1817] bg-[#8d7f6a]/55'
        }`}
      />
    </div>
  );
}

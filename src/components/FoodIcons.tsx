import type { GenreId } from '../types/food';

interface IconProps {
  className?: string;
}

export function RascalMascotIcon({ className = 'w-11 h-11' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      {/* Hair tufts */}
      <path
        d="M16 25C15 14 24 8 34 10C41 7 49 14 48 25"
        fill="#1E1B18"
        stroke="#1E1B18"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Diner headband */}
      <path
        d="M16 23C24 19 40 19 48 23V28C40 25 24 25 16 28V23Z"
        fill="#EF4444"
        stroke="#1E1B18"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="23.5" r="3" fill="#FACC15" stroke="#1E1B18" strokeWidth="2" />
      {/* Face */}
      <circle cx="32" cy="38" r="16" fill="#FDE68A" stroke="#1E1B18" strokeWidth="3" />
      {/* Cheeky happy eyes */}
      <path d="M24 36C25 33.5 28 33.5 29 36" stroke="#1E1B18" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M35 36C36 33.5 39 33.5 40 36" stroke="#1E1B18" strokeWidth="2.8" strokeLinecap="round" />
      {/* Rosy cheeks */}
      <circle cx="22.5" cy="40.5" r="2.7" fill="#FCA5A5" />
      <circle cx="41.5" cy="40.5" r="2.7" fill="#FCA5A5" />
      {/* Grin + tongue */}
      <path
        d="M25 42.5C27.5 48 36.5 48 39 42.5Z"
        fill="#EF4444"
        stroke="#1E1B18"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Chopsticks tucked behind ear */}
      <path d="M47 18L56 10M49 22L58 15" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M47 18L56 10M49 22L58 15" stroke="#1E1B18" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function PineappleBunIcon({ className = 'w-12 h-12' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <ellipse cx="32" cy="41" rx="23" ry="13" fill="#F59E0B" stroke="#1E1B18" strokeWidth="3" />
      <path
        d="M11 37C14 20 50 20 53 37Z"
        fill="#FACC15"
        stroke="#1E1B18"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M21 25L27 35M32 23L38 35M43 25L37 35M26 24L20 35"
        stroke="#B45309"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <rect
        x="18"
        y="38"
        width="28"
        height="7"
        rx="2"
        fill="#FEF08A"
        stroke="#1E1B18"
        strokeWidth="2.5"
      />
    </svg>
  );
}

export function SiuMaiIcon({ className = 'w-12 h-12' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <ellipse cx="32" cy="47" rx="24" ry="9" fill="#D97706" stroke="#1E1B18" strokeWidth="3" />
      <path
        d="M12 43L16 24H30L32 43H12Z"
        fill="#FDE047"
        stroke="#1E1B18"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M32 43L34 24H48L52 43H32Z"
        fill="#FACC15"
        stroke="#1E1B18"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="23" cy="24" r="4" fill="#EF4444" stroke="#1E1B18" strokeWidth="2.5" />
      <circle cx="41" cy="24" r="4" fill="#EF4444" stroke="#1E1B18" strokeWidth="2.5" />
      <path
        d="M22 14C22 10 26 10 26 14M38 14C38 10 42 10 42 14"
        stroke="#1E1B18"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MilkTeaIcon({ className = 'w-12 h-12' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M17 20H45L41 52H21L17 20Z"
        fill="#D97706"
        stroke="#1E1B18"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M18 20H44L43 29H19L18 20Z"
        fill="#FFFBEB"
        stroke="#1E1B18"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M44 26H50C53 26 53 38 48 38H43" stroke="#1E1B18" strokeWidth="3" strokeLinecap="round" />
      <path d="M28 11L32 24" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="31" cy="54" rx="18" ry="4" fill="#10B981" stroke="#1E1B18" strokeWidth="2.5" />
    </svg>
  );
}

export function RoastGooseIcon({ className = 'w-12 h-12' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <ellipse cx="32" cy="42" rx="24" ry="13" fill="#FFFBEB" stroke="#1E1B18" strokeWidth="3" />
      <path
        d="M18 39C18 27 42 22 47 34C50 42 42 48 30 48C21 48 18 44 18 39Z"
        fill="#C2410C"
        stroke="#1E1B18"
        strokeWidth="3"
      />
      <path d="M45 31L54 24" stroke="#FFFBEB" strokeWidth="5" strokeLinecap="round" />
      <path d="M45 31L54 24" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="27" cy="36" r="2.5" fill="#FDE047" />
      <circle cx="35" cy="34" r="2.5" fill="#FDE047" />
      <path d="M16 44C20 40 25 46 29 44" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

export function CartNoodlesIcon({ className = 'w-12 h-12' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M10 31H54C53 45 44 53 32 53C20 53 11 45 10 31Z"
        fill="#EF4444"
        stroke="#1E1B18"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M16 31C18 24 26 23 32 25C38 23 46 24 48 31"
        fill="#FDE047"
        stroke="#1E1B18"
        strokeWidth="3"
      />
      <circle cx="24" cy="28" r="4" fill="#FDBA74" stroke="#1E1B18" strokeWidth="2.5" />
      <circle cx="39" cy="27" r="4" fill="#10B981" stroke="#1E1B18" strokeWidth="2.5" />
      <path d="M36 12L49 23M42 10L53 20" stroke="#1E1B18" strokeWidth="3" strokeLinecap="round" />
      <path d="M22 41H42" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function HotpotIcon({ className = 'w-12 h-12' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 31H52V41C52 48 45 53 32 53C19 53 12 48 12 41V31Z"
        fill="#1E1B18"
        stroke="#1E1B18"
        strokeWidth="3"
      />
      <ellipse cx="32" cy="31" rx="20" ry="7" fill="#EF4444" stroke="#1E1B18" strokeWidth="3" />
      <path
        d="M32 24A20 7 0 0 1 52 31A20 7 0 0 1 32 38C37 34 27 27 32 24Z"
        fill="#FEF3C7"
        stroke="#1E1B18"
        strokeWidth="2.5"
      />
      <path d="M6 34H12M52 34H58" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" />
      <path
        d="M24 14C24 10 28 10 28 14M36 14C36 10 40 10 40 14"
        stroke="#EF4444"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function RamenIcon({ className = 'w-12 h-12' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      {/* Nori sheet */}
      <path
        d="M40 13L52 17L47 32H37L40 13Z"
        fill="#1E293B"
        stroke="#1E1B18"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Ajitama soft-boiled egg */}
      <ellipse cx="23" cy="28" rx="8" ry="6" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="2.6" />
      <circle cx="23" cy="28" r="3.2" fill="#F59E0B" />
      {/* Narutomaki swirl */}
      <circle cx="36" cy="27" r="6" fill="#FFFBEB" stroke="#1E1B18" strokeWidth="2.5" />
      <path
        d="M34 27C34 25 38 25 38 27C38 29 35 29.5 34.5 28"
        stroke="#EC4899"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Blue Japanese bowl */}
      <path
        d="M10 32H54C52.5 46 43.5 53 32 53C20.5 53 11.5 46 10 32Z"
        fill="#2563EB"
        stroke="#1E1B18"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M18 40H46" stroke="#93C5FD" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M24 46H40" stroke="#FACC15" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

export function ThaiBowlIcon({ className = 'w-12 h-12' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      {/* Lime wedge */}
      <path
        d="M38 28A9 9 0 0 1 52 28Z"
        fill="#4ADE80"
        stroke="#1E1B18"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Curled shrimp */}
      <path
        d="M18 29C17 20 30 18 33 25C35 29 30 33 26 30"
        fill="#FB923C"
        stroke="#1E1B18"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Red chili */}
      <path d="M28 16C33 14 38 16 40 21" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
      {/* Vibrant emerald bowl */}
      <path
        d="M10 32H54C52.5 46 43.5 53 32 53C20.5 53 11.5 46 10 32Z"
        fill="#10B981"
        stroke="#1E1B18"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M18 41L24 38L32 42L40 38L46 41"
        stroke="#FACC15"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BobaTeaIcon({ className = 'w-12 h-12' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      {/* Wide boba straw */}
      <path
        d="M34 9L39 9L36 24H31L34 9Z"
        fill="#A855F7"
        stroke="#1E1B18"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Cup body */}
      <path
        d="M18 21H46L42 54H22L18 21Z"
        fill="#FDE68A"
        stroke="#1E1B18"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Brown sugar caramel swirl */}
      <path d="M20 34C25 38 35 30 43 35" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
      {/* Lid */}
      <rect
        x="15"
        y="17"
        width="34"
        height="6"
        rx="3"
        fill="#FFFFFF"
        stroke="#1E1B18"
        strokeWidth="2.8"
      />
      {/* Tapioca pearls */}
      <circle cx="26" cy="48" r="3" fill="#1E1B18" />
      <circle cx="33" cy="49" r="3" fill="#1E1B18" />
      <circle cx="38" cy="46" r="3" fill="#1E1B18" />
      <circle cx="29" cy="43" r="2.6" fill="#1E1B18" />
    </svg>
  );
}

export function CafeCroissantIcon({ className = 'w-12 h-12' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      {/* Flaky croissant */}
      <path
        d="M12 42C13 24 27 17 38 20C48 23 53 33 50 43C44 45 38 40 32 40C26 40 20 45 12 42Z"
        fill="#F59E0B"
        stroke="#1E1B18"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M24 21C25 28 24 34 22 40M36 20C36 28 37 34 40 40"
        stroke="#1E1B18"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Mini coffee steam */}
      <path
        d="M25 13C25 10 28 10 28 13M35 12C35 9 38 9 38 12"
        stroke="#78716C"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Plate line */}
      <ellipse cx="32" cy="49" rx="22" ry="4" fill="#A5F3FC" stroke="#1E1B18" strokeWidth="2.6" />
    </svg>
  );
}

export function TongSuiIcon({ className = 'w-12 h-12' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      {/* Ceramic Chinese spoon */}
      <path
        d="M42 13L53 19L43 32H36L42 13Z"
        fill="#FFFFFF"
        stroke="#1E1B18"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Black sesame / mango surface */}
      <ellipse cx="32" cy="32" rx="20" ry="7" fill="#44403C" stroke="#1E1B18" strokeWidth="2.8" />
      {/* White tangyuan dumplings */}
      <circle cx="25" cy="31" r="4.5" fill="#FFFBEB" stroke="#1E1B18" strokeWidth="2.4" />
      <circle cx="36" cy="32" r="4.5" fill="#FDE047" stroke="#1E1B18" strokeWidth="2.4" />
      {/* Pink floral dessert bowl */}
      <path
        d="M12 32H52C50.5 45 42.5 52 32 52C21.5 52 13.5 45 12 32Z"
        fill="#F472B6"
        stroke="#1E1B18"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="43" r="3" fill="#FACC15" stroke="#1E1B18" strokeWidth="2" />
    </svg>
  );
}

export function GenreFoodIcon({
  genre,
  className = 'w-12 h-12',
}: {
  genre: GenreId;
  className?: string;
}) {
  switch (genre) {
    case 'cha_chaan_teng':
      return <PineappleBunIcon className={className} />;
    case 'dim_sum':
      return <SiuMaiIcon className={className} />;
    case 'siu_mei':
      return <RoastGooseIcon className={className} />;
    case 'noodles':
      return <CartNoodlesIcon className={className} />;
    case 'hotpot':
      return <HotpotIcon className={className} />;
    case 'japanese':
      return <RamenIcon className={className} />;
    case 'thai':
      return <ThaiBowlIcon className={className} />;
    case 'taiwanese':
      return <BobaTeaIcon className={className} />;
    case 'cafe_western':
      return <CafeCroissantIcon className={className} />;
    case 'dessert':
      return <TongSuiIcon className={className} />;
  }
}

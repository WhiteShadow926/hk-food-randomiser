import type { GenreId } from '../types/food';

interface IconProps {
  className?: string;
}

export function PineappleBunIcon({ className = 'w-12 h-12' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <ellipse cx="32" cy="40" rx="23" ry="13" fill="#F59E0B" stroke="#1E1B18" strokeWidth="3" />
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
      <path d="M12 43L16 24H30L32 43H12Z" fill="#FDE047" stroke="#1E1B18" strokeWidth="3" strokeLinejoin="round" />
      <path d="M32 43L34 24H48L52 43H32Z" fill="#FACC15" stroke="#1E1B18" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="23" cy="24" r="4" fill="#EF4444" stroke="#1E1B18" strokeWidth="2.5" />
      <circle cx="41" cy="24" r="4" fill="#EF4444" stroke="#1E1B18" strokeWidth="2.5" />
      <path d="M22 14C22 10 26 10 26 14M38 14C38 10 42 10 42 14" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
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
      <path d="M18 20H44L43 29H19L18 20Z" fill="#FFFBEB" stroke="#1E1B18" strokeWidth="3" strokeLinejoin="round" />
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
      <path d="M16 31C18 24 26 23 32 25C38 23 46 24 48 31" fill="#FDE047" stroke="#1E1B18" strokeWidth="3" />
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
      <path d="M32 24C27 27 37 34 32 38" stroke="#1E1B18" strokeWidth="2.5" />
      <path d="M32 24A20 7 0 0 1 52 31A20 7 0 0 1 32 38C37 34 27 27 32 24Z" fill="#FEF3C7" stroke="#1E1B18" strokeWidth="2.5" />
      <path d="M6 34H12M52 34H58" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M24 14C24 10 28 10 28 14M36 14C36 10 40 10 40 14" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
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
    case 'japanese':
    case 'thai':
      return <CartNoodlesIcon className={className} />;
    case 'hotpot':
      return <HotpotIcon className={className} />;
    case 'taiwanese':
    case 'cafe_western':
    case 'dessert':
      return <MilkTeaIcon className={className} />;
  }
}

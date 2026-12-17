import React, { useId } from "react";
import type { GiftType } from "@/lib/constants";

interface GiftIconProps {
  type: GiftType;
  size?: number;
  className?: string;
}

/**
 * Glossy custom SVG illustrations for the 6 Secret Santa virtual ornaments.
 * Uses pure inline hex colors so they render identically across all devices
 * AND inside html2canvas 9:16 WhatsApp Status exports (no missing emoji fonts).
 */
export function GiftIcon({ type, size = 36, className = "" }: GiftIconProps) {
  const uid = useId().replace(/:/g, "");

  switch (type) {
    case "gift":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-box`} x1="12" y1="26" x2="52" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="55%" stopColor="#c1121f" />
              <stop offset="100%" stopColor="#880d17" />
            </linearGradient>
            <linearGradient id={`${uid}-lid`} x1="8" y1="18" x2="56" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f87171" />
              <stop offset="100%" stopColor="#c1121f" />
            </linearGradient>
            <linearGradient id={`${uid}-rib`} x1="26" y1="12" x2="38" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#f4c430" />
              <stop offset="100%" stopColor="#ca8a04" />
            </linearGradient>
          </defs>
          {/* Bow loops */}
          <path d="M32 20C28 11 16 10 17 17C18 22 27 21 32 20Z" fill={`url(#${uid}-rib)`} />
          <path d="M32 20C36 11 48 10 47 17C46 22 37 21 32 20Z" fill={`url(#${uid}-rib)`} />
          <circle cx="32" cy="19" r="3.6" fill="#fde68a" />
          {/* Box body */}
          <rect x="12" y="29" width="40" height="27" rx="5" fill={`url(#${uid}-box)`} />
          {/* Lid */}
          <rect x="9" y="19" width="46" height="12" rx="4" fill={`url(#${uid}-lid)`} />
          {/* Shadow under lid */}
          <rect x="12" y="31" width="40" height="3" fill="rgba(0,0,0,0.22)" />
          {/* Vertical ribbon */}
          <rect x="27" y="19" width="10" height="37" fill={`url(#${uid}-rib)`} />
          {/* Highlight */}
          <rect x="14" y="21" width="10" height="3" rx="1.5" fill="rgba(255,255,255,0.38)" />
          <rect x="16" y="36" width="3.5" height="14" rx="1.75" fill="rgba(255,255,255,0.2)" />
        </svg>
      );

    case "star":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-star`} x1="16" y1="8" x2="48" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="42%" stopColor="#f4c430" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
          <circle cx="32" cy="33" r="24" fill="rgba(244,196,48,0.18)" />
          <path
            d="M32 7L39.2 21.8L55.5 24.1L43.7 35.6L46.5 51.8L32 44.1L17.5 51.8L20.3 35.6L8.5 24.1L24.8 21.8L32 7Z"
            fill={`url(#${uid}-star)`}
            stroke="#fef08a"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M32 13L35.4 23.2L44 24.6L36.2 30.8L32 27L32 13Z"
            fill="rgba(255,255,255,0.42)"
          />
          <circle cx="15" cy="14" r="2" fill="#fef08a" />
          <circle cx="51" cy="48" r="1.8" fill="#fef08a" />
        </svg>
      );

    case "cake":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-cake`} x1="14" y1="30" x2="50" y2="55" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#92400e" />
              <stop offset="100%" stopColor="#451a03" />
            </linearGradient>
            <linearGradient id={`${uid}-ice`} x1="14" y1="24" x2="50" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#fde68a" />
            </linearGradient>
          </defs>
          {/* Plate */}
          <ellipse cx="32" cy="54" rx="24" ry="5" fill="#cbd5e1" />
          <ellipse cx="32" cy="53" rx="21" ry="3.5" fill="#f8fafc" />
          {/* Cake base */}
          <rect x="13" y="30" width="38" height="23" rx="5" fill={`url(#${uid}-cake)`} />
          {/* Berry stripe */}
          <rect x="13" y="42" width="38" height="4" fill="#c1121f" />
          {/* Dripping icing */}
          <path
            d="M13 31C13 27 17 25 22 25H42C47 25 51 27 51 31V35C48 35 47 39 44 39C41 39 40 34 37 34C34 34 33 40 30 40C27 40 26 34 23 34C20 34 19 38 16 38C14 38 13 36 13 35V31Z"
            fill={`url(#${uid}-ice)`}
          />
          {/* Holly leaves */}
          <ellipse cx="26" cy="24" rx="5" ry="2.5" transform="rotate(-24 26 24)" fill="#10b981" />
          <ellipse cx="38" cy="24" rx="5" ry="2.5" transform="rotate(24 38 24)" fill="#059669" />
          {/* Candle */}
          <rect x="29.5" y="13" width="5" height="12" rx="2" fill="#f4c430" />
          {/* Flame */}
          <path d="M32 5C34.5 8.5 35.2 10.7 32 13C28.8 10.7 29.5 8.5 32 5Z" fill="#fb923c" />
          <path d="M32 7.8C33.3 9.7 33.5 11 32 12.2C30.5 11 30.7 9.7 32 7.8Z" fill="#fef08a" />
          {/* Cherries */}
          <circle cx="29" cy="25" r="2.6" fill="#e11d48" />
          <circle cx="35" cy="25" r="2.6" fill="#c1121f" />
        </svg>
      );

    case "coffee":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-mug`} x1="12" y1="24" x2="46" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#991b1b" />
            </linearGradient>
          </defs>
          {/* Steam wisps */}
          <path d="M23 19C21 15 24 12 22 9" stroke="#fde68a" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
          <path d="M30 18C28 14 32 11 29.5 7" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
          <path d="M37 19C35 15 38 12 36 9" stroke="#fde68a" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
          {/* Handle */}
          <path
            d="M44 29H48.5C52.6 29 55.5 32.1 55.5 36.2C55.5 40.3 52.6 43.5 48.5 43.5H44"
            stroke="#f4c430"
            strokeWidth="4.8"
            strokeLinecap="round"
          />
          {/* Saucer */}
          <ellipse cx="29" cy="54" rx="20" ry="4" fill="#cbd5e1" />
          {/* Mug body */}
          <path
            d="M12 25H46V43C46 49 41.2 53 35.2 53H22.8C16.8 53 12 49 12 43V25Z"
            fill={`url(#${uid}-mug)`}
          />
          {/* Coffee surface */}
          <ellipse cx="29" cy="25" rx="17" ry="4.6" fill="#fef3c7" />
          <ellipse cx="29" cy="25" rx="14" ry="3.2" fill="#78350f" />
          {/* Marshmallows */}
          <rect x="23" y="22.8" width="5.5" height="3.6" rx="1.6" fill="#ffffff" />
          <rect x="30" y="23.2" width="5" height="3.4" rx="1.5" fill="#fffbeb" />
          {/* Gold snowflake emblem */}
          <circle cx="29" cy="39" r="3.5" fill="#f4c430" />
          <rect x="16" y="31" width="3" height="13" rx="1.5" fill="rgba(255,255,255,0.28)" />
        </svg>
      );

    case "candy":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-cane`} x1="16" y1="10" x2="48" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#f1f5f9" />
            </linearGradient>
          </defs>
          <path
            d="M20 24C20 15.2 27 9 35.5 9C44 9 49 14.8 49 22.8C49 27.6 46.8 31.2 44 35.2L30.5 54"
            stroke={`url(#${uid}-cane)`}
            strokeWidth="10.5"
            strokeLinecap="round"
          />
          <path
            d="M20.5 22.5C21 18.8 22.8 15.5 25.6 13.2"
            stroke="#e11d48"
            strokeWidth="10.5"
            strokeLinecap="butt"
          />
          <path
            d="M35.2 9C39.6 9 43.3 10.7 45.8 13.6"
            stroke="#c1121f"
            strokeWidth="10.5"
            strokeLinecap="butt"
          />
          <path
            d="M48.5 24.5C47.8 28 46.1 31.4 43.8 35"
            stroke="#e11d48"
            strokeWidth="10.5"
            strokeLinecap="butt"
          />
          <path
            d="M38.8 42.3L33.8 49.4"
            stroke="#c1121f"
            strokeWidth="10.5"
            strokeLinecap="butt"
          />
          {/* Small emerald ribbon bow */}
          <path d="M40 31L31 28L34 36L40 31Z" fill="#10b981" />
          <path d="M40 31L49 27L47 36L40 31Z" fill="#059669" />
          <circle cx="40" cy="31.5" r="3" fill="#f4c430" />
        </svg>
      );

    case "bell":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-bell`} x1="16" y1="14" x2="48" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="48%" stopColor="#f4c430" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          {/* Clapper */}
          <circle cx="32" cy="52" r="5.5" fill="#d97706" />
          <circle cx="30.5" cy="50.5" r="2" fill="#fde68a" />
          {/* Top ring */}
          <circle cx="32" cy="12" r="4.5" stroke="#f4c430" strokeWidth="3" />
          {/* Bell dome */}
          <path
            d="M32 15C21.5 15 16 23.2 16 33.8C16 40.5 12.2 44.2 10.5 46C9.7 46.9 10.3 48.5 11.6 48.5H52.4C53.7 48.5 54.3 46.9 53.5 46C51.8 44.2 48 40.5 48 33.8C48 23.2 42.5 15 32 15Z"
            fill={`url(#${uid}-bell)`}
          />
          {/* Crimson bow at crown */}
          <path d="M32 17L22 12L24 21L32 17Z" fill="#e11d48" />
          <path d="M32 17L42 12L40 21L32 17Z" fill="#c1121f" />
          <circle cx="32" cy="17.5" r="3" fill="#fda4af" />
          {/* Gloss shine */}
          <path
            d="M23 25C21 29 20.5 34 20 39"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Rim highlight */}
          <rect x="13" y="45" width="38" height="2.4" rx="1.2" fill="rgba(255,255,255,0.35)" />
        </svg>
      );
  }
}

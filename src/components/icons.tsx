const base = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export const ChartIcon = () => (
  <svg {...base}>
    <path d="M5 20V11M12 20V4M19 20v-6" />
  </svg>
);

export const ExpandIcon = () => (
  <svg {...base}>
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </svg>
);

export const ThemeIcon = () => (
  <svg {...base}>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" stroke="none" />
  </svg>
);

export const CopyIcon = () => (
  <svg {...base} width={15} height={15}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15V5a1 1 0 0 1 1-1h9" />
  </svg>
);

export const CheckIcon = () => (
  <svg {...base} width={15} height={15}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export const SlidersIcon = () => (
  <svg {...base}>
    <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="10" cy="17" r="2" />
  </svg>
);

export const BackIcon = () => (
  <svg {...base}>
    <path d="M14 6l-6 6 6 6" />
  </svg>
);

export const EyeIcon = () => (
  <svg {...base} width={15} height={15}>
    <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" />
    <circle cx="12" cy="12" r="2.6" />
  </svg>
);

export const FontIcon = () => (
  <svg {...base}>
    <path d="M4 19l5.5-14L15 19M6.2 14h6.6M17 19V9m-2 0h4" />
  </svg>
);

export const HelpIcon = () => (
  <svg {...base}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6" />
    <circle cx="12" cy="16.9" r="0.4" fill="currentColor" />
  </svg>
);

export const CloseIcon = () => (
  <svg {...base}>
    <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
  </svg>
);

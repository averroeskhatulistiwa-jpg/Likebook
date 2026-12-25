// Ikon garis 24x24, satu ketebalan, supaya seragam di toko dan dashboard.
const P: Record<string, React.ReactNode> = {
  home: <path d="M4 11.5 12 4l8 7.5V20h-5.5v-5.5h-5V20H4z" />,
  book: <path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11" />,
  receipt: <path d="M6 3.5h12V21l-3-2-3 2-3-2-3 2zM9.5 8.5h5M9.5 12.5h5" />,
  users: <><circle cx="9" cy="8.5" r="3.5" /><path d="M3 20c0-3.6 2.7-5.5 6-5.5s6 1.900 6 5.500M15.500 5.300a3.500 3.500 0 0 1 0 6.400M17.500 15c2.200.7 3.500 2.400 3.500 5" /></>,
  chart: <path d="M4 4v16h16M8 16v-4M12.500 16V8M17 16v-6" />,
  megaphone: <path d="M4 10v4h3.500L15 18.500v-13L7.500 10zM18 9.500c1.300 1.400 1.300 3.600 0 5" />,
  ticket: <path d="M3.500 7h17v3.500a1.500 1.500 0 0 0 0 3V17h-17v-3.500a1.500 1.500 0 0 0 0-3zM14 7v2.500M14 14.500V17" />,
  mail: <path d="M3.500 6h17v12h-17zM4 6.500l8 6.500 8-6.500" />,
  wallet: <path d="M4 7.500V18h16V7.500zM4 7.500 16 4v3.500M16 12.750h.010" />,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M12 3.500v3M12 17.500v3M3.500 12h3M17.500 12h3M6 6l2.100 2.100M15.900 15.900 18 18M18 6l-2.100 2.100M8.100 15.900 6 18" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M18.400 5.600l-1.800 1.800M7.400 16.600l-1.800 1.800" /></>,
  moon: <path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z" />,
  search: <><circle cx="10.500" cy="10.500" r="6" /><path d="m15 15 5 5" /></>,
  left: <path d="M19 12H5M11 6l-6 6 6 6" />,
  right: <path d="M5 12h14M13 6l6 6-6 6" />,
  pause: <path d="M9 6v12M15 6v12" />,
  play: <path d="M8 5.500v13l10-6.500z" />,
  check: <path d="m5 12.500 4.500 4.500L19 7.500" />,
};

export default function Icon({ name }: { name: keyof typeof P | string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {P[name]}
    </svg>
  );
}

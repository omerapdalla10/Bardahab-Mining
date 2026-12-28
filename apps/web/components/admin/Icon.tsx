const paths = {
  dashboard: "M4 4h6v7H4zM14 4h6v4h-6zM14 12h6v8h-6zM4 15h6v5H4z",
  inquiries: "M4 6h16v12H4zM4 7l8 6 8-6",
  pages: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  minerals: "M6 4h12l3 5-9 11L3 9zM3 9h18",
  projects: "M4 20l10-10M9 5c4-2 8 0 11 4M14 4l6 6",
  media: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01",
  settings: "M4 8h10M18 8h2M4 16h2M10 16h10M14 6v4h4V6zM6 14v4h4v-4z",
  users: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-4 12-4 12 0M16 5a3 3 0 0 1 0 6M18 15c2 1 3 2 3 5",
  activity: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
  menu: "M4 7h16M4 12h16M4 17h16",
  language: "M3 5h10M8 3v2c0 5-2 8-5 10M6 9c1 3 3 5 6 6M13 21l4-10 4 10M14.5 17h5",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4",
  external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
  arrow: "M5 12h14M13 6l6 6-6 6",
  chevron: "M6 9l6 6 6-6",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
  check: "M5 13l4 4L19 7",
  alert: "M12 4 2 20h20zM12 10v4M12 17v.5",
  signout: "M10 4H4v16h6M16 8l4 4-4 4M20 12H9",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}

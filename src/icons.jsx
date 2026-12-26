const PATHS = {
  plus: 'M8 3v10M3 8h10',
  undo: 'M6 3L3 6l3 3M3 6h6a4 4 0 010 8H7',
  download: 'M8 2.5v8M4.8 7.5L8 10.7l3.2-3.2M3 13.5h10',
  up: 'M8 13V3M3.8 7.2L8 3l4.2 4.2',
  menu: 'M2.5 4.5h11M2.5 8h11M2.5 11.5h11',
  rename: 'M10.5 3l2.5 2.5L6 12.500l-3 .5.5-3z',
  remove: 'M3 4.500h10M6.500 4.500V3h3v1.500M4.500 4.500l.5 8.500h6l.5-8.500',
  success: 'M3 8.500l3.300 3.300L13 5',
  failed: 'M4 4l8 8M12 4l-8 8',
  waiting: 'M13.500 8a5.500 5.500 0 11-11 0 5.500 5.500 0 0111 0M8 5v3l2 1.500',
  route: 'M3 8h4l5-4M7 8l5 4',
  neutral: 'M3 8h10',
}

export default function Icon({ name, size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  )
}

// Un pequeño vocabulario de iconos mantiene el laboratorio sin dependencias visuales.
const paths = {
  bank: 'm3 9 9-6 9 6z M5 11v7m5-7v7m4-7v7m5-7v7M3 21h18',
  wallet: 'M3 7h17v13H3z M4 7V5l13-2v4m-2 6h6v4h-6z',
  layers: 'm3 8 9-5 9 5-9 5z M3 12l9 5 9-5M3 16l9 5 9-5',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  send: 'M12 20V4m-6 6 6-6 6 6',
  new: 'M4 5h10M4 5v15h15V10m-9 4 1-4 7-7 3 3-7 7z',
  chat: 'M3 4h18v13H9l-6 4z',
  bag: 'M4 8h16l1 13H3z M8 9V7a4 4 0 0 1 8 0v2',
  cart: 'M2 4h3l3 12h10l3-9H6m3 13h1m6 0h1',
  transfer: 'M3 8h16l-4-4m6 12H5l4 4',
  shield: 'M12 2 3 6v6c0 5 5 8 9 10 4-2 9-5 9-10V6z M12 7v6m0 3v1',
  spark: 'm12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z',
  chevron: 'm6 9 6 6 6-6',
}
export type IconName = keyof typeof paths
export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

export const scroll = {
  p: 0,
  x: 0,
  n: 0,
  drag: { x: 0, y: 0, active: false },
  reduced: false,
  labelBox: null as HTMLElement | null,
  labels: {} as Partial<Record<string, HTMLElement | null>>,
}

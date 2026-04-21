export const toQuarterly = (m: number[]) => [
  m.slice(0, 3).reduce((a, b) => a + b, 0),
  m.slice(3, 6).reduce((a, b) => a + b, 0),
  m.slice(6, 9).reduce((a, b) => a + b, 0),
  m.slice(9, 12).reduce((a, b) => a + b, 0),
];

// Shared geometry of the RGS monogram (6-lift grid, 10-unit module)
export type Tube = [number, number, number, number];

export const TUBES: Tube[] = [
  // R
  [0, 0, 0, 60],
  [0, 0, 30, 0],
  [30, 0, 30, 30],
  [0, 30, 30, 30],
  [12, 30, 30, 60],
  // G
  [46, 0, 76, 0],
  [46, 0, 46, 60],
  [46, 60, 76, 60],
  [76, 32, 76, 60],
  [62, 32, 76, 32],
  // S
  [92, 0, 122, 0],
  [92, 0, 92, 30],
  [92, 30, 122, 30],
  [122, 30, 122, 60],
  [92, 60, 122, 60],
];

export const COUPLERS: [number, number][] = [
  [0, 0],
  [30, 0],
  [0, 30],
  [30, 30],
  [46, 0],
  [46, 60],
  [76, 32],
  [92, 0],
  [92, 30],
  [122, 30],
  [122, 60],
];


/** Figure の type:'svg' で使える作図関数の名前（アプリ側の FigureView が描く）。params の決まりは components/figures/svgFigures.tsx の先頭に書いてある */
export const FIG_NAMES = [
  'numberline', // 数直線
  'angle', // 角（1つ）
  'angles', // 角をならべる（大きさくらべ）
  'lines', // 直線（平行・垂直）
  'grid', // 方眼の図形（面積・まわり）
  'cubes', // つみ木の見取り図
  'net', // 立方体の展開図
  'symm', // 線対称
  'clock', // 時計
  'scale', // 目もり（メスシリンダー・はかり）
  'rulerRead', // 定規で測った線分（ものさしの絵）
  'fracbar', // 分数のぼう
  'truck', // 予備
] as const;
export type FigName = (typeof FIG_NAMES)[number];

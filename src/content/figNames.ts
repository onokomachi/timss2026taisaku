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
  // ---- ヒントの 図（components/figures/hintFigs.tsx。params の決まりも そこの先頭） ----
  'dotsq', // おはじきの 正方形が 大きくなる ならび
  'tape', // テープ図（部分と 全体・くらべる）
  'groups', // 同じ数ずつの まとまり
  'jump', // 数直線の 上を とぶ 矢印
  'rect', // 辺の長さの ついた 長方形
  'overlap', // 重ねて つないだ テープ
  'flow', // 入れる→する→出る の ながれ（もどる 矢印つき）
  'balance', // 左右が つりあう てんびん
  'hund', // 100ますの 図（小数・分数）
  'solid', // 立体の 見取り図
  'shapes', // 平面の 図形（対称の軸・直角の しるし）
  'solidnet', // 立体の 展開図（組み立てられる／られない）
  // ---- 理科の 図（components/figures/sciFigs.tsx。params の決まりも そこの先頭） ----
  'circuit', // 回路（電池・豆電球の 絵。5つまで ならべる）
  'lever', // てこ・シーソー
] as const;
export type FigName = (typeof FIG_NAMES)[number];

/**
 * まちがいの「型」の名前（PRISM が項目ごとに「多いまちがい」として数える）。
 *
 * Item.diagnose の miss には、ここの「キー」（英小文字・ハイフン）を書く。
 * 記録に残るのは「値」（ひらがなと漢字の短い名前）。子どもの答えの値や問題の数字は入れない。
 * 変えるときは PRISM の表示とすでに集まった記録がずれないよう、足すだけにする（名前を変えない）。
 * 記録されるのは「その問題の最初のまちがい」だけ（kit の RoundRecorder.mistake）。
 */
export const MISS = {
  // 整数
  'borrow-forget': '繰り下がりのわすれ',
  'carry-forget': '繰り上がりのわすれ',
  'col-diff': '大きい方から小さい方をひいた',
  'place-shift': '位のとりちがえ',
  'zero-slip': '0の位置のずれ',
  'compare-order': '上の位から比べていない',
  'compare-len': '数字の多さだけで比べた',
  'unit-count': '単位のかぞえまちがい',
  'numline-scale': '数直線の目もりの読みちがい',
  'op-confuse': '式の記号のえらびまちがい',
  'remainder-ignore': 'あまりの扱いまちがい',
  'remainder-big': 'あまりを答えにした',
  'partial-shift': 'かけ算の位ずらしわすれ',
  'mul-carry': 'かけ算の繰り上がりまちがい',
  'round-floor': '切り捨てにした',
  'round-ceil': '切り上げにした',
  'round-place': '四捨五入の位のまちがい',
  'estimate-exact': '見つもりの丸めまちがい',
  'odd-even': '偶数と奇数のとりちがえ',
  'mult-factor': '倍数と約数のとりちがえ',
  'inverse-order': '逆算の順番まちがい',
  'inverse-op': '逆算の記号まちがい',
  'op-order': '計算の順番のまちがい',
  'combine-miss': '条件のくみあわせまちがい',
  'cond-miss': '条件の見おとし',
  // 式と関係
  'equal-sign': '等号を答えの合図にした',
  'pattern-step': 'きまりのとびの読みまちがい',
  'pattern-mult': 'たし算とかけ算のとりちがえ',
  'ops-slot': '記号のあてはめまちがい',
  'add-only': 'たしただけで答えた',
  'step-miss': '手順のとちゅうでまちがい',
  // 分数・小数
  'frac-num-only': '分子だけで大小を比べた',
  'frac-denom-add': '分母もたした',
  'frac-denom-big': '分母が大きいほど大きいとした',
  'frac-whole': '全体の分け方を見ていない',
  'dec-align': '小数点の位置のずれ',
  'dec-length': '桁の多さで大小を決めた',
  'dec-frac': '小数と分数のむすびつけ',
  // 測定
  'len-unit': '長さの単位のとりちがえ',
  'ruler-zero': '定規の0からはかっていない',
  'ruler-unit': '定規の単位の読みちがい',
  'ruler-scale': '目もりのかぞえまちがい',
  'time-60': '60進法のまちがい',
  'time-borrow': '時間のくり下げまちがい',
  'scale-read': '目もり1つ分の読みちがい',
  'mass-unit': '重さの単位のとりちがえ',
  'area-perim': '面積とまわりのとりちがえ',
  'perim-half': 'まわりの半分で止まった',
  'cube-hidden': 'かくれた つみ木の数えもれ',
  'half-square': '半分の方眼のあつかい',
  'vol-area': '体積と面積のとりちがえ',
  // 図形
  'angle-arm': '辺の長さで角を比べた',
  'angle-straight': '一直線の角のまちがい',
  'perp-par': '平行と垂直のとりちがえ',
  'sym-axis': '対称の軸の見つけまちがい',
  'sym-point': '対応する点のとりちがえ',
  'radius-diam': '半径と直径のとりちがえ',
  'solid-name': '立体の名前のとりちがえ',
  'solid-count': '辺・頂点・面の数えまちがい',
  'net-opposite': '展開図の向かい合う面のまちがい',
  // データ
  'graph-scale': 'グラフの目もりの読みちがい',
  'graph-bar': '別の棒を読んだ',
  'pie-percent': '円グラフの割合の読みちがい',
  'picto-per': '絵グラフの1つ分の読みちがい',
  'table-total': '表の合計のまちがい',
  'rep-mismatch': '表とグラフのくいちがい',
  'rep-choice': 'あらわし方のえらびまちがい',
  'data-diff': 'ちがいと合計のとりちがえ',
  // 共通
  'counting': 'かぞえまちがい',
  'reason-miss': '理由のえらびまちがい',
  'ruler-slip': '定規のあて方のずれ',
  'clock-hands': '時計の長針と短針のとりちがえ',
  'other': 'その他',
} as const;

export type MissKey = keyof typeof MISS;

/** 記録に残す名前（キー → ひらがな・漢字の名前）。知らないキーはそのまま（理科の問題が足したキーなど） */
export function missLabel(key: string | undefined | null): string {
  if (!key) return MISS.other;
  return (MISS as Record<string, string>)[key] ?? key;
}

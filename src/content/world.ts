/**
 * 世界の小学4年生のデータ（TIMSS 2023 小4・58か国の公式の表から そのまま写したもの。変えない）。
 * 出典：IEA's Trends in International Mathematics and Science Study – TIMSS 2023, Exhibit 1.1.4（算数）・2.1.4（理科）。https://timss2023.org/results
 * 数は「その段階（以上）に とどいた 子が 100人の うち 何人か」。順は ステージ1（400点）→2（475）→3（550）→4（625）。
 * mid は International Median（国を ならべたときの まん中の値）。「世界の子ども全体の割合」では ない。
 */
export type Subject = 'math' | 'sci';
export interface WorldCountry { id: string; name: string; math: readonly number[]; sci: readonly number[]; /** 平均点 [算数, 理科]（Exhibit 1.1.1・2.1.1）。mid は 58か国の平均 */ avg: readonly [number, number] }

export const WORLD_COUNTRIES: readonly WorldCountry[] = [
  { id: 'sg', name: 'シンガポール', math: [98, 93, 79, 49], sci: [98, 93, 78, 44], avg: [615, 607] },
  { id: 'tw', name: '台湾', math: [100, 97, 81, 40], sci: [99, 91, 64, 23], avg: [607, 573] },
  { id: 'kr', name: '韓国', math: [99, 93, 75, 36], sci: [98, 93, 70, 28], avg: [594, 583] },
  { id: 'hk', name: '香港', math: [98, 91, 74, 38], sci: [94, 81, 51, 17], avg: [594, 545] },
  { id: 'jp', name: '日本', math: [99, 95, 73, 32], sci: [98, 88, 54, 15], avg: [591, 555] },
  { id: 'gb', name: 'イングランド', math: [94, 80, 53, 22], sci: [96, 85, 55, 19], avg: [552, 556] },
  { id: 'au', name: 'オーストラリア', math: [91, 72, 41, 13], sci: [95, 83, 52, 17], avg: [525, 550] },
  { id: 'us', name: 'アメリカ', math: [87, 68, 39, 13], sci: [91, 75, 46, 15], avg: [517, 532] },
  { id: 'fi', name: 'フィンランド', math: [94, 76, 42, 11], sci: [95, 82, 50, 13], avg: [529, 542] },
  { id: 'de', name: 'ドイツ', math: [94, 75, 38, 8], sci: [91, 70, 36, 9], avg: [524, 515] },
  { id: 'mid', name: '世界の まん中の 国', math: [91, 70, 35, 7], sci: [90, 70, 31, 7], avg: [503, 494] },
];

/** 日本の 平均点の 順位（58か国の中。Exhibit 1.1.1・2.1.1：算数591点・理科555点） */
export const JAPAN_RANK = { math: 5, sci: 6 } as const;
export const WORLD_SOURCE = "出典：IEA's Trends in International Mathematics and Science Study – TIMSS 2023（timss2023.org）";

/** TIMSS の 国際ベンチマーク（Low・Intermediate・High・Advanced）を ステージ1〜4 と よぶ。can は 公式の説明を 小4の言葉に みじかくしたもの */
export const STAGES = [
  { no: 1, at: 400, name: 'スタート', can: { math: '3けたの たし算・ひき算や、かんたんな 図形・グラフが わかる', sci: '身近な 動物・植物や ものの せいしつを 知っている' } },
  { no: 2, at: 475, name: 'チャレンジ', can: { math: '3けた×1けたや □の 式が とけて、長さを 正しく はかれる', sci: '生き物・電気・力の きほんを 知っていて、使える' } },
  { no: 3, at: 550, name: 'エキスパート', can: { math: '4けたの 計算・倍数・小数を 使って、いろいろな 場面の 問題が とける', sci: '食べる・食べられるの つながりや、昼と夜の わけを せつめい できる' } },
  { no: 4, at: 625, name: 'ワールドクラス', can: { math: 'いくつもの 手順の 問題を、じょうほうを えらんで とける', sci: '正しい 実験の しかたを 考えて、結果から わけを 言える' } },
] as const;

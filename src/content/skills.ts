/**
 * スキル表＝記録の名前（skillId）の正本。カタログの skill_id と同じ文字列。前に何も足さない。
 * 1スキル＝TIMSS 2027 小4 の枠組みのトピック1つ（docs/research/ の原文）。
 * jp は学習指導要領との対応（DESIGN.md 1章。F3：要確認）。
 */
import type { SkillDef } from './types';

const S = (
  id: string, subject: 'math' | 'sci', module: string, label: string, desc: string,
  timss: string, jp: 'learned' | 'later', jpNote: string,
): SkillDef => ({ id, subject, module, label, desc, timss, jp, jpNote });

export const MATH_MODULES: Record<string, string> = {
  wn: '整数', eq: '式と きまり', fd: '分数と 小数', ms: 'はかる', gm: '図形', dt: 'データ',
};
export const SCI_MODULES: Record<string, string> = {
  bl: '生き物の からだ', bc: '生き物と かんきょう', bh: 'けんこうと かんさつ',
  pm: 'もののせいしつ', pe: '光・音・電気・ねつ', pf: '力と じしゃく',
  es: '地球の すがた', ss: '地球と 宇宙',
};

export const SKILLS: SkillDef[] = [
  // ---- 算数（20） ----
  S('wn-place', 'math', 'wn', '大きな 数と 位', '6けたまでの数を よむ・くらべる・数直線', 'WN1 representations, compare up to 6 digits, place value', 'learned', '小4 大きな数'),
  S('wn-addsub', 'math', 'wn', '4けたの たし算・ひき算', '4けたまでの 計算と 文章題', 'WN2 add and subtract up to 4-digit', 'learned', '小3'),
  S('wn-muldiv', 'math', 'wn', 'かけ算・わり算', '3けた×1けた・2けた×2けた・3けた÷1けた（あまり）', 'WN3 multiply/divide incl. remainder', 'learned', '小3〜4'),
  S('wn-props', 'math', 'wn', '数の せいしつ・見つもり', '偶数と奇数・倍数・約数・がい数・見つもり', 'WN4 odd/even, multiples/factors, rounding, estimate', 'later', '偶数奇数・倍数約数は小5（がい数は小4）'),
  S('wn-combine', 'math', 'wn', '数の なぞとき', '位・偶数奇数・計算を 組み合わせて 考える', 'WN5 combine properties/operations', 'later', '組み合わせは未習の考え方を含む'),
  S('eq-missing', 'math', 'eq', '□に 入る 数', '□に あてはまる 数や 記号を 見つける', 'EQ1 missing number or operation', 'learned', '小3 □を使った式'),
  S('eq-model', 'math', 'eq', '場面を 式に', 'お話に 合う 式を えらぶ・つくる', 'EQ2 expressions for problem situations', 'learned', '小3〜4'),
  S('eq-pattern', 'math', 'eq', 'きまりを 見つける', '数の ならびの きまりを 見つけて つづける', 'EQ3 relationships in patterns', 'learned', '小4 変わり方'),
  S('fd-fraction', 'math', 'fd', '分数', '分数の いみ・大きさくらべ・同じ分母の たし算ひき算', 'FD1 fractions incl. compare unlike denominators', 'later', '異分母の大小は小5'),
  S('fd-decimal', 'math', 'fd', '小数', '小数第2位まで・小数と分数・小数の たし算ひき算', 'FD2 decimals to 2 places, relate to fractions', 'later', '小数と分数の関係は小5'),
  S('ms-length', 'math', 'ms', '長さ', 'mm・cm・m・km を はかる・見つもる・計算する', 'MS1 measure, estimate, add/subtract lengths', 'learned', '小3（画面の定規は新しい）'),
  S('ms-units', 'math', 'ms', '重さ・かさ・時間', 'g・kg・mL・L・時間の 計算と 目もりの よみ', 'MS2 mass, volume, time; read scales', 'learned', '小2〜3'),
  S('ms-area', 'math', 'ms', 'まわり・面積・体積', 'まわりの長さ・長方形の面積・つみ木の 体積', 'MS3 perimeter, area, volume with cubes', 'later', '体積は小5'),
  S('gm-lines', 'math', 'gm', '直線と 角', '平行・垂直・直角・角の 大きさくらべ', 'GM1 parallel/perpendicular, angles', 'learned', '小4'),
  S('gm-shapes', 'math', 'gm', '平面の 図形', '円・三角形・四角形・線対称', 'GM2 2D shapes incl. line symmetry', 'later', '線対称は小6'),
  S('gm-solids', 'math', 'gm', '立体', '立方体・直方体・円柱・円すい・球・展開図', 'GM3 3D objects and 2D representations', 'later', '円柱・円すいは小5〜中1'),
  S('dt-read', 'math', 'dt', 'グラフを よむ', '表・絵グラフ・棒・折れ線・円グラフを よむ', 'DT1 read tables and graphs', 'later', '円グラフは小5'),
  S('dt-make', 'math', 'dt', 'グラフを つくる', '表や グラフを 完成させる', 'DT2 create/complete tables and graphs', 'learned', '小3〜4'),
  S('dt-compare', 'math', 'dt', 'あらわし方を くらべる', '同じ データの 表と グラフを つなぐ', 'DT3 compare representations of same dataset', 'learned', '小3〜4'),
  S('dt-multi', 'math', 'dt', '2つの データ', '2つ以上の データを くらべる・合わせる', 'DT4 combine/compare datasets', 'learned', '小4'),

  // ---- 理科（31） ----
  S('bl-living', 'sci', 'bl', '生き物と そうでない もの', '生き物の とくちょう・生きるのに ひつような もの', 'B1.1 living vs nonliving, needs', 'learned', '小3（一部）'),
  S('bl-groups', 'sci', 'bl', '動物の なかま', 'ほ乳類・鳥・は虫類・両生類・魚・こん虫', 'B1.2 major groups of living things', 'later', 'なかま分けは中1'),
  S('bl-parts', 'sci', 'bl', 'からだの つくり', '植物の 部分・骨と きん肉・心ぞうと はい', 'B1.3 functions of major structures', 'later', '骨と筋肉は小4、心臓と肺は小6'),
  S('bl-energy', 'sci', 'bl', '食べ物と 養分', '植物は 日光で 養分を つくる・動物は 食べる・体の 反応', 'B1.4 plants make food; responses', 'later', '小6'),
  S('bc-lifecycle', 'sci', 'bc', '生き物の 一生', 'こん虫・カエル・植物の 一生', 'B2.1 life cycles', 'learned', '小3（カエルは未習）'),
  S('bc-heredity', 'sci', 'bc', 'ふえ方・にる', '親と 子が にる・たねや たまごで ふえる', 'B2.2 inheritance and reproduction', 'later', '小5'),
  S('bc-adapt', 'sci', 'bc', 'すみかに 合った からだ', 'ほご色・冬みん・さばくや 寒い 所の 生き物', 'B3.1 adaptations for survival', 'later', '季節と生き物（小4）の一部のみ'),
  S('bc-ecosys', 'sci', 'bc', 'いろいろな しぜん', '森・さばく・海・川・池の 生き物', 'B4.1 common ecosystems', 'later', '未習'),
  S('bc-foodchain', 'sci', 'bc', '食べる・食べられる', '食物れんさ・食べ物や すみかの とりあい', 'B4.2 food chains, competition', 'later', '小6'),
  S('bc-human', 'sci', 'bc', '人と しぜん', 'よごれ・ほごの 取り組み', 'B4.3 human impact on ecosystems', 'later', '小6'),
  S('bh-disease', 'sci', 'bh', '病気の よぼう', '病気の うつり方と ふせぎ方', 'B5.1 transmission and prevention of diseases', 'later', '保健 小6'),
  S('bh-health', 'sci', 'bh', 'けんこうな 生活', '食事・運動・すいみん', 'B5.2 maintaining good health', 'learned', '保健 小3'),
  S('bh-tools', 'sci', 'bh', 'かんさつの 道具', '虫めがね・けんび鏡・温度計の つかい方', 'B6.1 equipment in biological investigations', 'learned', '小3〜4（けんび鏡は小5）'),
  S('pm-states', 'sci', 'pm', '固体・液体・気体', '水の すがたの 変化・じょう発・水てき', 'P1.1 states of matter', 'learned', '小4 水のすがた'),
  S('pm-props', 'sci', 'pm', 'せいしつで 分ける', 'じしゃく・電気・水に とける・うく しずむ', 'P1.2 physical properties for classifying', 'later', 'とけるは小5'),
  S('pm-changes', 'sci', 'pm', '身近な 変化', 'とける・こおる・さびる・もえる・こげる', 'P1.3 physical and chemical changes', 'later', '燃焼は小6'),
  S('pe-energy', 'sci', 'pe', 'エネルギーの つかい道', '電気・燃料・太陽・風の つかい方', 'P2.1 uses of energy', 'later', '未習（一部）'),
  S('pe-heat', 'sci', 'pe', 'あたためる・ひやす', 'ねつの つたわり方・温度と 体積', 'P2.2 heating and cooling', 'learned', '小4'),
  S('pe-light', 'sci', 'pe', '光', 'はね返る・かげ・見える しくみ', 'P3.1 light', 'learned', '小3'),
  S('pe-sound', 'sci', 'pe', '音', 'ふるえ・つたわり方・大きさ', 'P3.2 sound', 'learned', '小3'),
  S('pe-electric', 'sci', 'pe', '電気の 通り道', '回路・豆電球・直列と へい列', 'P4.1 electricity and simple devices', 'learned', '小3〜4'),
  S('pf-magnet', 'sci', 'pf', 'じしゃく', 'N極・S極・引き合う・しりぞけ合う', 'P4.2 magnetic attraction and repulsion', 'learned', '小3'),
  S('pf-force', 'sci', 'pf', '力と 動き', '重力・まさつ・おす 引く', 'P5.1 forces and motion', 'later', '風とゴムは小3、重力・摩擦は未習'),
  S('pf-machine', 'sci', 'pf', 'てこと 道具', 'てこ・しゃ面・かっ車', 'P5.2 simple machines', 'later', 'てこは小6'),
  S('pf-tools', 'sci', 'pf', '実けんの 道具', 'ばねばかり・温度計・方位じしん', 'P6.1 equipment in physical science investigations', 'learned', '小3〜4'),
  S('es-surface', 'sci', 'es', '地面と 水', '陸と 海・川・地面の すがた', 'E1.1 Earth surface features', 'later', '小5 流れる水'),
  S('es-history', 'sci', 'es', '化石と 大地の れきし', '化石から 分かること', 'E1.2 Earth history, fossils', 'later', '小6'),
  S('es-weather', 'sci', 'es', '天気と 気こう', '天気の 変わり方・場所による 気こう', 'E2.1 weather and climates', 'later', '天気は小4〜5、気候は未習'),
  S('es-resources', 'sci', 'es', 'しげん', '水・鉱物・石油や 石炭・大切に つかう', 'E3.1 Earth resources', 'later', '社会（一部）'),
  S('ss-solar', 'sci', 'ss', '太陽・月・わく星', '太陽系・月の 満ち欠け', 'E4.1 objects in the Solar System', 'later', '月は小4・6、太陽系は中3'),
  S('ss-motion', 'sci', 'ss', '地球の 動き', '自転と 昼夜・公転と 季節・かげの 動き', 'E4.2 Earth motion and patterns', 'later', '中3（かげは小3）'),
];

export const SKILL_BY_ID: Record<string, SkillDef> = Object.fromEntries(SKILLS.map((s) => [s.id, s]));

// 丸数字配列（0 は使わない）
const CIRCLED = ["","①","②","③","④","⑤","⑥","⑦","⑧","⑨","⑩","⑪","⑫","⑬","⑭","⑮"];

// 人物ごとのファイル表示名マッピング（Notion 元ファイル名に対応）
export const PERSON_FILE_NAMES: Record<string, Record<string, string>> = {
  // 中村直承：Notion サブページ名そのまま
  "01_nakamura": {
    "01_jake":         "Jake（ロボット研究）",
    "02_chiho-sousei": "地方創生",
    "03_crowdfunding": "クラファン失敗",
    "04_shogi":        "将棋",
    "05_sfc":          "SFCで学びたいこと",
    "06_eigo-benron":  "英語弁論大会",
    "07_ojichan":      "対談",
    "08_tshirt":       "Tシャツ作成",
  },
  // 篠部虹人：①〜④⑦⑧⑨（⑤⑥はGDrive埋め込みで取得不可）
  "02_shinobe": {
    "01": "任意提出資料①",
    "02": "任意提出資料②",
    "03": "任意提出資料③",
    "04": "任意提出資料④",
    "05": "任意提出資料⑦",
    "06": "任意提出資料⑧",
    "07": "任意提出資料⑨",
  },
  // 山田雄生：①②はGDrive埋め込みで取得不可、③〜⑤のみ
  "03_yamada-yuki": {
    "01": "任意提出資料③（留学・勉強・課外活動等）",
    "02": "任意提出資料④",
    "03": "任意提出資料⑤（学業編）",
  },
  // 國本涼太：Notion元ファイル名が 1.pdf,2.pdf,4.pdf,5.pdf（③なし）
  "04_kunimoto": {
    "01": "資料①",
    "02": "資料②",
    "03": "資料④",
    "04": "資料⑤",
  },
  // 土門達洋
  "05_domon": {
    "01": "任意提出１",
    "02": "任意提出書類２",
  },
  // 田坂絋太郎
  "08_tasaka": {
    "01": "研究活動",
    "02": "外部活動",
    "03": "インド生活",
    "04": "英語",
  },
  // 山城力：ZIPは展開してポートフォリオとしてアップ
  "10_yamashiro": {
    "01_portfolio": "私の演劇人生",
    "02":           "幼少期の冒険",
  },
  // 藤原春愛：説明付きファイル名から主要部分を抽出
  "11_fujiwara": {
    "01": "ワークショップの開催",
    "02": "声楽の全国大会で入賞",
    "03": "ミュージカルの主役を務めた経験",
    "04": "音楽部での活動実績",
    "05": "ミュージカル製作・演出の経験",
    "06": "音楽科学を通じた観光発展",
    "07": "習い事で培った経験",
    "08": "様々な分野での活動",
  },
  // 大河原颯
  "12_ogawara": {
    "01": "研究資料",
    "02": "Achievement資料",
  },
  // 吉村隆志
  "14_yoshimura": {
    "01": "インタビュー",
    "02": "企画書",
    "03": "資格",
    "04": "大学講義",
    "05": "探求活動",
    "06": "部活動",
  },
  // 山田 周
  "15_yamada-shu": {
    "01": "任意①",
    "02": "任意②",
    "03": "任意③",
    "04": "任意④",
    "05": "任意⑤",
  },
  // 山根小夏
  "16_yamane": {
    "01": "任意提出資料① ミルタン",
    "02": "任意提出資料③ ランドセル",
    "03": "任意提出資料④ レゴ",
    "04": "任意提出資料⑤ 英語",
    "05": "任意提出資料⑦ ガールスカウト",
  },
  // 岡本真子
  "20_okamoto-mako": {
    "01": "資料① You&i Space（災害支援アプリ）",
    "02": "資料② AMDA中学高校生会",
    "03": "資料③ 生徒会長9年間",
    "04": "資料④ 12の挑戦",
    "05": "資料⑤ 人間性",
  },
  // 齋藤真衣：元ファイル名が番号のみ
  "19_saito-mai": {
    "01": "任意提出資料①",
    "02": "任意提出資料②",
    "03": "任意提出資料③",
    "04": "任意提出資料④",
  },
  // 外所もみじ
  "17_tonosho": {
    "01": "資料1 研究テーマ",
    "02": "資料2 RM・視察活動",
    "03": "資料3 OD・ビジネス活動",
    "04": "資料4 コンテスト・学園内活動",
  },
};

// Supabase Storage は日本語パスを受け付けないので ASCII → 表示名にマッピング
export const NAME_MAP: Record<string, string> = {
  // 志望理由書
  "01_nakamura-naotsugi": "中村直承",
  "02_shinobe-nijito":    "篠部虹人",
  "03_yamada-yusei":      "山田雄生",
  "04_kunimoto-ryota":    "國本涼太",
  "05_domon-tatsuhiro":   "土門達洋",
  "06_takashima-yuta":    "高嶋雄太",
  "07_takeda-kazuharu":   "竹田一遥",
  "08_tasaka-kotaro":     "田坂絋太郎",
  "09_sasada-naohiro":    "笹田尚寛",
  "10_yamashiro-chikara": "山城力",
  "11_fujiwara-harua":    "藤原春愛",
  "12_okawara-so":        "大河原颯",
  "13_nakao-hitoshi":     "中尾仁",
  "14_yoshimura-takashi": "吉村隆志",
  "15_yamada-shu":        "山田周",
  // 任意提出資料（人物フォルダ名 — statement と重複しないキーのみ）
  "01_nakamura":    "中村直承",
  "02_shinobe":     "篠部虹人",
  "03_yamada-yuki": "山田雄生",
  "04_kunimoto":    "國本涼太",
  "05_domon":       "土門達洋",
  "08_tasaka":      "田坂絋太郎",
  "10_yamashiro":   "山城力",
  "11_fujiwara":    "藤原春愛",
  "12_ogawara":     "大河原颯",
  "14_yoshimura":   "吉村隆志",
  // 新規生徒
  "16_yamane-konatsu":    "山根小夏",
  "17_tonosho-momiji":    "外所もみじ",
  "18_mizutani-shunsuke": "水谷俊介",
  "19_saito-mai":         "齋藤真衣",
  "20_okamoto-mako":      "岡本真子",
  "16_yamane":            "山根小夏",
  "17_tonosho":           "外所もみじ",
};

// 任意提出資料の人物フォルダ一覧（Supabase のサブフォルダ構造）
export const OPTIONAL_PERSONS = [
  "01_nakamura", "02_shinobe", "03_yamada-yuki", "04_kunimoto",
  "05_domon", "08_tasaka", "10_yamashiro", "11_fujiwara",
  "12_ogawara", "14_yoshimura", "15_yamada-shu",
  "16_yamane", "17_tonosho", "19_saito-mai", "20_okamoto-mako",
];

// ファイル表示名：人物ごとのマッピング → 任意提出資料①② → 素のベース名
export function fileDisplayName(filename: string, person?: string): string {
  const base = filename.replace(/\.[^/.]+$/, "");
  // 人物別マッピング優先
  if (person && PERSON_FILE_NAMES[person]?.[base]) return PERSON_FILE_NAMES[person][base];
  // 汎用フォールバック（"01" → "任意提出資料①"）
  const num = parseInt(base, 10);
  if (!isNaN(num)) return `任意提出資料${CIRCLED[num] ?? num}`;
  return base;
}

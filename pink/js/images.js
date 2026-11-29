/*
 * イラスト素材の一元管理ファイル
 *
 * ・イラストを差し替えたいときは、このファイルの IMAGE_PATHS だけを書き換える。
 * ・どの画面でどのイラストを使うか／表示するかどうかは SCREEN_IMAGES で管理する。
 * ・HTML や他の JavaScript ファイルを直接書き換える必要はない。
 *
 * assets/images/            … 提供いただいた元のイラスト素材（.jpg、白背景、未加工）
 * assets/images/transparent/ … 背景透過・トリミング済みの素材（.png）。すべての画面はこちらを参照する。
 *
 * 表紙以外のイラスト配置は正式確定ではなく、仮配置です。
 */

const IMAGE_PATHS = {
  // 背景透過・トリミング済み（全画面で使用するのはこちら）
  computer: "assets/images/transparent/パソコン.png",
  pointer: "assets/images/transparent/ポインター持ってる.png",
  maruCard: "assets/images/transparent/マルカード.png",
  joy: "assets/images/transparent/喜び.png",
  pointing: "assets/images/transparent/指さし.png",
  smile: "assets/images/transparent/笑顔.png",
  parentChild: "assets/images/transparent/親子.png",
  idea: "assets/images/transparent/ひらめき.png",

  // 元の素材（.jpg、白背景、未加工・未使用）。差し替え時の参照用に残してあります。
  computerRaw: "assets/images/パソコン.jpg",
  pointerRaw: "assets/images/ポインター持ってる.jpg",
  maruCardRaw: "assets/images/マルカード.jpg",
  joyRaw: "assets/images/喜び.jpg",
  pointingRaw: "assets/images/指さし.jpg",
  smileRaw: "assets/images/笑顔.jpg",
  parentChildRaw: "assets/images/親子.jpg",
  ideaRaw: "assets/images/ひらめき.jpg",
};

// display を false にすると、そのイラストは該当画面に表示されません。
const SCREEN_IMAGES = {
  cover: { key: "computer", alt: "パソコンを操作する女性のイラスト", display: true },
  intro: { key: "pointer", alt: "ポイントを指し示す女性のイラスト", display: true },
  question1: { key: "smile", alt: "笑顔の女性のイラスト", display: true },
  question2: { key: "pointing", alt: "指をさして説明する女性のイラスト", display: true },
  question3: { key: "parentChild", alt: "親子のイラスト", display: true },
  question4: { key: "idea", alt: "ひらめいた表情の女性のイラスト", display: true },
  question5: { key: "maruCard", alt: "カードを持つ女性のイラスト", display: true },
  resultIntro: { key: "joy", alt: "喜ぶ女性のイラスト", display: true },
  resultStrength: { key: "idea", alt: "ひらめいた表情の女性のイラスト", display: true },
  resultCaution: { key: "pointer", alt: "ポイントを指し示す女性のイラスト", display: true },
  resultWork: { key: "computer", alt: "パソコンを操作する女性のイラスト", display: false },
  resultCareer: { key: "joy", alt: "喜ぶ女性のイラスト", display: true },
  resultFirstStep: { key: "pointing", alt: "指をさして説明する女性のイラスト", display: true },
  resultMessage: { key: "parentChild", alt: "親子のイラスト", display: true },
};

function getImageSrc(screenKey) {
  const config = SCREEN_IMAGES[screenKey];
  if (!config || !config.display) return null;
  return IMAGE_PATHS[config.key] || null;
}

function getImageAlt(screenKey) {
  const config = SCREEN_IMAGES[screenKey];
  return config ? config.alt : "";
}

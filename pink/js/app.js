/*
 * 画面遷移・ボタン操作・回答保持を担当するファイル
 *
 * ・質問データは questions.js
 * ・診断結果の文章は results.js
 * ・診断ロジックは diagnosis.js
 * ・イラストの出し分けは images.js
 * をそれぞれ参照する。このファイルは「画面をどう動かすか」のみを扱う。
 */

(function () {
  "use strict";

  const state = {
    currentQuestionIndex: 0,
    answers: new Array(QUESTIONS.length).fill(null), // 各要素: { questionId, label } | null
  };

  const screens = {
    cover: document.getElementById("screen-cover"),
    intro: document.getElementById("screen-intro"),
    question: document.getElementById("screen-question"),
    result: document.getElementById("screen-result"),
  };

  function showScreen(name) {
    Object.values(screens).forEach((el) => el.classList.add("is-hidden"));
    const target = screens[name];
    target.classList.remove("is-hidden");
    // 各画面は自身の中でスクロールするため、切り替え時はその画面の先頭を表示する
    target.scrollTop = 0;
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }

  function setImage(imgEl, screenKey) {
    const src = getImageSrc(screenKey);
    if (!src) {
      imgEl.style.display = "none";
      return;
    }
    imgEl.style.display = "";
    imgEl.src = src;
    imgEl.alt = getImageAlt(screenKey);
  }

  /* ---------------- 表紙・案内画面の初期化 ---------------- */
  function initStaticScreens() {
    setImage(document.getElementById("cover-image"), "cover");
    setImage(document.getElementById("intro-image"), "intro");
  }

  /* ---------------- 質問画面の描画 ---------------- */
  function renderQuestion() {
    const index = state.currentQuestionIndex;
    const q = QUESTIONS[index];
    const total = QUESTIONS.length;

    document.getElementById("question-counter").textContent =
      "QUESTION " + String(q.id).padStart(2, "0") + " / " + String(total).padStart(2, "0");

    const progressPercent = Math.round((q.id / total) * 100);
    document.getElementById("progress-bar-fill").style.width = progressPercent + "%";

    document.getElementById("question-intro").textContent = q.intro || "";
    document.getElementById("question-heading").textContent = q.heading;
    document.getElementById("question-body").textContent = q.body;
    document.getElementById("question-note").textContent = q.note;
    setImage(document.getElementById("question-image"), q.imageKey);

    const optionsWrap = document.getElementById("question-options");
    optionsWrap.innerHTML = "";

    const currentAnswer = state.answers[index];

    q.options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option";
      btn.setAttribute("role", "radio");
      btn.setAttribute("data-label", opt.label);

      const isSelected = currentAnswer && currentAnswer.label === opt.label;
      btn.setAttribute("aria-checked", isSelected ? "true" : "false");
      if (isSelected) btn.classList.add("is-selected");

      const letterSpan = document.createElement("span");
      letterSpan.className = "option-letter";
      letterSpan.textContent = opt.label;

      const textSpan = document.createElement("span");
      textSpan.className = "option-text";
      textSpan.textContent = opt.text;

      btn.appendChild(letterSpan);
      btn.appendChild(textSpan);

      btn.addEventListener("click", () => {
        state.answers[index] = { questionId: q.id, label: opt.label };
        renderQuestion();
      });

      optionsWrap.appendChild(btn);
    });

    const btnNext = document.getElementById("btn-next");
    btnNext.disabled = !currentAnswer;
    btnNext.textContent = q.buttonText;

    const btnPrev = document.getElementById("btn-prev");
    btnPrev.style.visibility = index === 0 ? "hidden" : "visible";
    // 第1問は「戻る」非表示時も表示枠を保持するため、ボタンの並び順を入れ替えて
    // 見た目の配置（次へボタンが左側）を他の質問から変更しないようにする。
    btnPrev.style.order = index === 0 ? "1" : "0";
  }

  function goToQuestion(index) {
    state.currentQuestionIndex = index;
    showScreen("question");
    renderQuestion();
  }

  function handleNext() {
    const index = state.currentQuestionIndex;
    if (!state.answers[index]) return; // 未選択では進めない

    if (index < QUESTIONS.length - 1) {
      goToQuestion(index + 1);
    } else {
      renderResult();
      showScreen("result");
    }
  }

  function handlePrev() {
    const index = state.currentQuestionIndex;
    if (index > 0) {
      goToQuestion(index - 1);
    }
  }

  /* ---------------- 診断結果画面の描画 ---------------- */
  function paragraphsToHtml(paragraphs) {
    return paragraphs.map((p) => "<p>" + escapeHtml(p) + "</p>").join("");
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  const WORK_ICONS = {
    improve: "📈",
    ai: "💡",
    mail: "💌",
  };

  function renderResult() {
    const result = diagnose(state.answers);

    document.getElementById("result-sample-badge").textContent = result.sampleBadge;

    // 冒頭（1行目と2〜3行目の間だけ少し余白を空けて表示する）
    const introLines = result.intro.text.split("\n");
    const introTextEl = document.getElementById("result-intro-text");
    introTextEl.innerHTML =
      '<span class="result-intro-first-line">' + escapeHtml(introLines[0]) + "</span>" +
      introLines.slice(1).map(escapeHtml).join("<br>");
    setImage(document.getElementById("result-intro-image"), result.intro.imageKey);

    // ① タイプ
    document.getElementById("result-type-heading").textContent = result.typeSection.heading;
    document.getElementById("result-main-type-label").textContent = result.typeSection.mainType.label;
    document.getElementById("result-main-type-name").textContent = result.typeSection.mainType.name;
    document.getElementById("result-main-type-desc").textContent = result.typeSection.mainType.description;
    document.getElementById("result-sub-type-label").textContent = result.typeSection.subType.label;
    document.getElementById("result-sub-type-name").textContent = result.typeSection.subType.name;
    document.getElementById("result-sub-type-desc").textContent = result.typeSection.subType.description;

    // ② 強み
    document.getElementById("result-strength-heading").textContent = result.strength.heading;
    document.getElementById("result-strength-paragraphs").innerHTML = paragraphsToHtml(result.strength.paragraphs);
    document.getElementById("result-strength-emphasis").textContent = result.strength.emphasis;
    setImage(document.getElementById("result-strength-image"), result.strength.imageKey);

    // ③ 注意点
    document.getElementById("result-caution-heading").textContent = result.caution.heading;
    document.getElementById("result-caution-paragraphs").innerHTML = paragraphsToHtml(result.caution.paragraphs);
    setImage(document.getElementById("result-caution-image"), result.caution.imageKey);

    // ④ 向いている業務
    document.getElementById("result-work-heading").textContent = result.recommendedWork.heading;
    const workImg = document.getElementById("result-work-image");
    const workImgWrap = document.getElementById("result-work-illustration-wrap");
    const workSrc = getImageSrc(result.recommendedWork.imageKey);
    if (workSrc) {
      workImgWrap.style.display = "";
      setImage(workImg, result.recommendedWork.imageKey);
    } else {
      workImgWrap.style.display = "none";
    }

    const workItemsWrap = document.getElementById("result-work-items");
    workItemsWrap.innerHTML = "";
    result.recommendedWork.items.forEach((item) => {
      const itemEl = document.createElement("div");
      itemEl.className = "work-item";
      itemEl.innerHTML =
        '<div class="work-item-icon">' + (WORK_ICONS[item.icon] || "📝") + "</div>" +
        '<div class="work-item-content">' +
        '<p class="work-item-number">' + escapeHtml(item.number) + "</p>" +
        '<p class="work-item-title">' + escapeHtml(item.title) + "</p>" +
        '<p class="work-item-text">' + escapeHtml(item.text) + "</p>" +
        "</div>";
      workItemsWrap.appendChild(itemEl);
    });

    // ⑤ キャリアヒント
    document.getElementById("result-career-heading").textContent = result.careerHint.heading;
    const careerFlowWrap = document.getElementById("result-career-flow");
    careerFlowWrap.innerHTML =
      '<div class="career-flow-box career-flow-box--current">' +
      '<p class="career-flow-label">' + escapeHtml(result.careerHint.currentLabel) + "</p>" +
      '<p class="career-flow-type">' + escapeHtml(result.careerHint.currentType) + "</p>" +
      "</div>" +
      '<div class="career-flow-arrow">↓</div>' +
      '<div class="career-flow-box career-flow-box--future">' +
      '<p class="career-flow-label">' + escapeHtml(result.careerHint.futureLabel) + "</p>" +
      '<p class="career-flow-type">' + escapeHtml(result.careerHint.futureType) + "</p>" +
      "</div>";
    document.getElementById("result-career-paragraphs").innerHTML = paragraphsToHtml(result.careerHint.paragraphs);
    setImage(document.getElementById("result-career-image"), result.careerHint.imageKey);

    // ⑥ 最初の一歩
    document.getElementById("result-firststep-heading").textContent = result.firstStep.heading;
    document.getElementById("result-firststep-lead").textContent = result.firstStep.leadText;
    document.getElementById("result-gift-label").textContent = result.firstStep.giftLabel;
    document.getElementById("result-gift-name").textContent = result.firstStep.giftName;
    document.getElementById("result-challenge-heading").textContent = result.firstStep.challengeHeading;
    document.getElementById("result-challenge-text").textContent = result.firstStep.challengeText;
    document.getElementById("result-challenge-note").textContent = result.firstStep.challengeNote;
    setImage(document.getElementById("result-firststep-image"), result.firstStep.imageKey);

    const lineBtn = document.getElementById("btn-line");
    lineBtn.textContent = result.firstStep.buttonText;
    if (result.firstStep.lineUrl) {
      lineBtn.disabled = false;
      lineBtn.onclick = () => window.open(result.firstStep.lineUrl, "_blank", "noopener");
    } else {
      // 正式なLINE登録URLが未確定のため、ボタンは無効状態にしておく。
      lineBtn.disabled = true;
      lineBtn.onclick = null;
    }

    // ⑦ 最後のメッセージ
    document.getElementById("result-message-paragraphs").innerHTML = paragraphsToHtml(result.finalMessage.paragraphs);
    setImage(document.getElementById("result-message-image"), result.finalMessage.imageKey);
    document.getElementById("btn-retry").textContent = result.finalMessage.retryButtonText;
  }

  /* ---------------- リセット ---------------- */
  function resetAndGoToCover() {
    state.currentQuestionIndex = 0;
    state.answers = new Array(QUESTIONS.length).fill(null);
    showScreen("cover");
  }

  /* ---------------- イベント登録 ---------------- */
  function bindEvents() {
    document.getElementById("btn-start").addEventListener("click", () => {
      showScreen("intro");
    });

    document.getElementById("btn-to-question").addEventListener("click", () => {
      goToQuestion(0);
    });

    document.getElementById("btn-next").addEventListener("click", handleNext);
    document.getElementById("btn-prev").addEventListener("click", handlePrev);

    document.getElementById("btn-retry").addEventListener("click", resetAndGoToCover);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initStaticScreens();
    bindEvents();
    showScreen("cover");
  });
})();

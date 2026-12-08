(function () {
  "use strict";
  var currentScript = document.currentScript;
  var appOrigin = currentScript && currentScript.dataset ? currentScript.dataset.appOrigin : "";
  var assetBase = appOrigin + "/mathlive/0.111.4";
  var roots = [];
  var sessionId = "";
  var canSubmit = false;
  var resumeDrafts = {};
  var checkpointTimer = null;

  if (!/^https:\/\//.test(appOrigin) && !/^http:\/\/localhost(?::\d+)?$/.test(appOrigin) && !/^http:\/\/127\.0\.0\.1(?::\d+)?$/.test(appOrigin)) return;
  if (window.parent === window) return;

  if (window.MathfieldElement) {
    window.MathfieldElement.fontsDirectory = assetBase + "/fonts";
    window.MathfieldElement.soundsDirectory = assetBase + "/sounds";
  }
  var localMathKeyboard = null;
  if (window.MathLive && typeof window.MathLive.initVirtualKeyboardInCurrentBrowsingContext === "function") {
    localMathKeyboard = window.MathLive.initVirtualKeyboardInCurrentBrowsingContext();
  }
  if (!localMathKeyboard && window.mathVirtualKeyboard) localMathKeyboard = window.mathVirtualKeyboard;
  if (localMathKeyboard) localMathKeyboard.container = document.body;
  function showMathKeyboard() {
    if (localMathKeyboard) localMathKeyboard.show();
    else if (window.mathVirtualKeyboard) window.mathVirtualKeyboard.show();
  }


  var style = document.createElement("style");
  style.textContent = [
    "[data-cadas-essay-composer-root]{margin:16px 0;padding:16px;border:1px solid #d9e2ef;border-radius:14px;background:#fff;color:#17324d}",
    ".cadas-essay-toolbar,.cadas-essay-block-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}",
    ".cadas-essay-toolbar{margin-bottom:12px;position:sticky;top:0;z-index:2147483000;background:#fff;padding:8px 0;border-radius:8px}",
    ".cadas-essay-composer-root button{border:1px solid #cbd7e5;border-radius:9px;padding:9px 12px;background:#f5f8fc;color:#17324d;font:600 13px system-ui;cursor:pointer}",
    ".cadas-essay-composer-root button.primary{background:#173f55;color:#fff;border-color:#173f55}",
    ".cadas-essay-block{margin:12px 0;padding:12px;border:1px solid #e3eaf2;border-radius:12px}",
    ".cadas-essay-block label{display:block;margin:0 0 7px;font:700 12px system-ui;color:#52677b}",
    ".cadas-essay-block textarea{display:block;width:100%;min-height:84px;resize:vertical;border:1px solid #cbd7e5;border-radius:9px;padding:11px;font:15px/1.6 system-ui;color:#17324d;background:#fff}",
    ".cadas-essay-block math-field{display:block;width:100%;min-height:58px;padding:12px;border:1px solid #cbd7e5;border-radius:9px;background:#fff;font-size:1.25rem}",
    ".cadas-essay-block-actions{justify-content:flex-end;margin-top:8px}",
    ".cadas-essay-status{min-height:20px;margin:8px 0;color:#52677b;font:12px/1.5 system-ui}",
    ".cadas-essay-feedback{margin:10px 0;padding:12px;border-radius:10px;background:#f1f6fa;color:#17324d;font:13px/1.6 system-ui;white-space:pre-wrap}",
    "@media(max-width:560px){[data-cadas-essay-composer-root]{padding:12px}.cadas-essay-toolbar button{flex:1 1 auto}.cadas-essay-block math-field{font-size:1.1rem}}"
  ].join("");
  document.head.appendChild(style);

  function makeId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID().replace(/-/g, "");
    return "b" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
  }
  function send(message) {
    if (!sessionId) return;
    window.parent.postMessage(message, appOrigin);
  }
  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }
  function normalizeResponse(value) {
    if (value && value.schema_version === "cadas.free_essay.v1" && Array.isArray(value.content)) {
      var normalized = value.content.filter(function (block) {
        return block && typeof block === "object" &&
          ((block.type === "math" && typeof block.latex === "string") ||
           (block.type === "text" && typeof block.text === "string"));
      }).slice(0, 50).map(function (block) {
        var id = typeof block.id === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(block.id) ? block.id : makeId();
        return block.type === "math"
          ? { id: id, type: "math", latex: block.latex, display: block.display === "inline" ? "inline" : "block" }
          : { id: id, type: "text", text: block.text };
      });
      return { schema_version: "cadas.free_essay.v1", revision: 1, content: normalized.length ? normalized : [{ id: makeId(), type: "text", text: "" }] };
    }
    if (value && typeof value.text === "string") {
      return { schema_version: "cadas.free_essay.v1", revision: 1, content: [{ id: makeId(), type: "text", text: value.text }] };
    }
    if (value && typeof value.draftText === "string") {
      return { schema_version: "cadas.free_essay.v1", revision: 1, content: [{ id: makeId(), type: "text", text: value.draftText }] };
    }
    return { schema_version: "cadas.free_essay.v1", revision: 1, content: [{ id: makeId(), type: "text", text: "" }] };
  }
  function responseFor(root) {
    return {
      schema_version: "cadas.free_essay.v1",
      revision: 1,
      content: root.blocks.map(function (block) {
        return block.type === "math"
          ? { id: block.id, type: "math", latex: block.latex, display: block.display || "block" }
          : { id: block.id, type: "text", text: block.text };
      })
    };
  }
  function syncAllDrafts() {
    if (!canSubmit || !sessionId) return;
    roots.forEach(function (root) { resumeDrafts[root.questionId] = responseFor(root); });
    send({ type: "CADAS_CHECKPOINT", drafts: clone(resumeDrafts) });
  }
  function scheduleCheckpoint() {
    if (checkpointTimer) window.clearTimeout(checkpointTimer);
    checkpointTimer = window.setTimeout(syncAllDrafts, 500);
  }
  function setStatus(root, message) {
    root.status.textContent = message;
  }
  function addBlock(root, type) {
    if (root.blocks.length >= 50) { setStatus(root, "Maksimal 50 blok jawaban."); return; }
    root.blocks.push(type === "math"
      ? { id: makeId(), type: "math", latex: "", display: "block" }
      : { id: makeId(), type: "text", text: "" });
    render(root);
    scheduleCheckpoint();
  }
  function moveBlock(root, index, direction) {
    var target = index + direction;
    if (target < 0 || target >= root.blocks.length) return;
    var moved = root.blocks.splice(index, 1)[0];
    root.blocks.splice(target, 0, moved);
    render(root);
    scheduleCheckpoint();
  }
  function removeBlock(root, index) {
    if (root.blocks.length === 1) root.blocks[0] = { id: makeId(), type: "text", text: "" };
    else root.blocks.splice(index, 1);
    render(root);
    scheduleCheckpoint();
  }
  function render(root) {
    root.blockHost.replaceChildren();
    root.blocks.forEach(function (block, index) {
      var card = document.createElement("section");
      card.className = "cadas-essay-block";
      var label = document.createElement("label");
      label.textContent = block.type === "math" ? "Ekspresi matematika" : "Paragraf jawaban";
      card.appendChild(label);
      if (block.type === "math") {
        var math = document.createElement("math-field");
        math.setAttribute("aria-label", "Ekspresi matematika " + (index + 1));
        math.setAttribute("math-virtual-keyboard-policy", "sandboxed");
        math.setAttribute("smart-fence", "");
        math.value = block.latex;
        math.addEventListener("input", function (event) {
          event.stopPropagation();
          block.latex = math.value;
          scheduleCheckpoint();
        });
        var touchInput = (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) || navigator.maxTouchPoints > 0;
        math.addEventListener("focus", function () {
          if (touchInput) showMathKeyboard();
        });
        math.addEventListener("focusin", function () {
          if (touchInput) showMathKeyboard();
        });
        card.appendChild(math);
      } else {
        var text = document.createElement("textarea");
        text.setAttribute("aria-label", "Paragraf jawaban " + (index + 1));
        text.placeholder = "Tuliskan penjelasan atau langkah penyelesaian...";
        text.maxLength = 10000;
        text.value = block.text;
        text.addEventListener("input", function (event) {
          event.stopPropagation();
          block.text = text.value;
          scheduleCheckpoint();
        });
        card.appendChild(text);
      }
      var actions = document.createElement("div");
      actions.className = "cadas-essay-block-actions";
      var up = document.createElement("button");
      up.type = "button"; up.textContent = "Naik"; up.disabled = index === 0;
      up.addEventListener("click", function () { moveBlock(root, index, -1); });
      var down = document.createElement("button");
      down.type = "button"; down.textContent = "Turun"; down.disabled = index === root.blocks.length - 1;
      down.addEventListener("click", function () { moveBlock(root, index, 1); });
      var remove = document.createElement("button");
      remove.type = "button"; remove.textContent = "Hapus blok";
      remove.addEventListener("click", function () { removeBlock(root, index); });
      actions.append(up, down, remove);
      card.appendChild(actions);
      root.blockHost.appendChild(card);
    });
  }
  function createComposer(marker) {
    if (!marker.dataset.questionId) return;
    var root = {
      questionId: marker.dataset.questionId,
      blocks: [{ id: makeId(), type: "text", text: "" }],
      status: document.createElement("p"),
      feedback: document.createElement("p"),
      blockHost: document.createElement("div"),
      submit: document.createElement("button")
    };
    var panel = document.createElement("section");
    panel.dataset.cadasEssayComposerRoot = "true";
    var toolbar = document.createElement("div");
    toolbar.className = "cadas-essay-toolbar";
    var addText = document.createElement("button");
    addText.type = "button"; addText.textContent = "+ Paragraf";
    addText.addEventListener("click", function () { addBlock(root, "text"); });
    var addMath = document.createElement("button");
    addMath.type = "button"; addMath.textContent = "+ Rumus";
    addMath.addEventListener("click", function () { addBlock(root, "math"); });
    var keyboardToggle = document.createElement("button");
    keyboardToggle.type = "button"; keyboardToggle.textContent = "Papan rumus";
    keyboardToggle.addEventListener("click", function () {
      if (!localMathKeyboard && !window.mathVirtualKeyboard) return;
      var keyboard = localMathKeyboard || window.mathVirtualKeyboard;
      if (keyboard.visible) keyboard.hide();
      else keyboard.show();
    });
    toolbar.append(addText, addMath, keyboardToggle);
    root.keyboardToggle = keyboardToggle;
    root.status.className = "cadas-essay-status";
    root.status.setAttribute("aria-live", "polite");
    root.feedback.className = "cadas-essay-feedback";
    root.feedback.setAttribute("aria-live", "polite");
    root.feedback.hidden = true;
    root.submit.type = "button";
    root.submit.className = "primary";
    root.submit.textContent = "Kirim jawaban esai";
    root.submit.addEventListener("click", function () {
      if (!canSubmit) return;
      var response = responseFor(root);
      var hasContent = response.content.some(function (block) {
        return block.type === "text" ? block.text.trim().length > 0 : block.latex.trim().length > 0;
      });
      if (!hasContent) { setStatus(root, "Isi jawaban atau rumus terlebih dahulu."); return; }
      if (response.content.some(function (block) { return block.type === "text" ? block.text.length > 10000 : block.latex.length > 2000; })) {
        setStatus(root, "Satu paragraf maksimal 10.000 karakter dan satu rumus maksimal 2.000 karakter.");
        return;
      }
      if (new TextEncoder().encode(JSON.stringify(response)).length > 20000) {
        setStatus(root, "Jawaban terlalu panjang. Ringkas jawaban sebelum mengirim.");
        return;
      }
      resumeDrafts[root.questionId] = response;
      send({ type: "CADAS_SUBMISSION", questionId: root.questionId, idempotencyKey: makeId(), response: response });
      send({ type: "CADAS_CHECKPOINT", drafts: clone(resumeDrafts) });
      setStatus(root, "Jawaban dikirim. Menunggu konfirmasi penyimpanan...");
    });
    panel.append(toolbar, root.blockHost, root.status, root.feedback, root.submit);
    marker.hidden = true;
    marker.insertAdjacentElement("afterend", panel);
    root.panel = panel;
    root.setEnabled = function (enabled) {
      root.panel.querySelectorAll("button,textarea,math-field").forEach(function (control) {
        if (control === root.keyboardToggle) return;
        control.disabled = !enabled;
      });
    };
    render(root);
    var card = marker.closest(".card");
    var oldSave = card && card.querySelector(".save");
    if (oldSave) oldSave.hidden = true;
    roots.push(root);
  }

  document.querySelectorAll("[data-cadas-essay-composer]").forEach(createComposer);

  window.addEventListener("message", function (event) {
    if (event.source !== window.parent || event.origin !== appOrigin || !event.data || typeof event.data !== "object") return;
    if (event.data.type === "CADAS_DRAFTS_SYNC") {
      if (event.data.drafts && typeof event.data.drafts === "object" && !Array.isArray(event.data.drafts)) {
        resumeDrafts = clone(event.data.drafts);
      }
      return;
    }
    if (event.data.type === "CADAS_INIT") {
      sessionId = String(event.data.sessionId || "");
      canSubmit = event.data.canSubmit !== false;
      var state = event.data.resumeState || {};
      var answers = Array.isArray(state.answers) ? state.answers : [];
      resumeDrafts = state.drafts && typeof state.drafts === "object" ? clone(state.drafts) : {};
      roots.forEach(function (root) {
        var saved = null;
        answers.forEach(function (answer) { if (answer && answer.question_id === root.questionId) saved = answer.response; });
        if (Object.prototype.hasOwnProperty.call(resumeDrafts, root.questionId)) saved = resumeDrafts[root.questionId];
        root.blocks = normalizeResponse(saved).content;
        render(root);
        root.setEnabled(canSubmit);
        setStatus(root, saved ? "Draft atau jawaban sebelumnya dipulihkan." : "Teks dan rumus tersimpan otomatis selama sesi berlangsung.");
      });
    } else if (event.data.type === "CADAS_ASSESSMENT_RESULT") {
      var result = event.data.result && typeof event.data.result === "object" ? event.data.result : {};
      roots.forEach(function (root) {
        if (root.questionId !== event.data.questionId) return;
        root.feedback.hidden = false;
        if (result.status === "assessed" && typeof result.feedback === "string") {
          root.feedback.textContent = "Umpan balik penilaian awal: " + result.feedback;
          setStatus(root, "Penilaian awal selesai. Guru tetap dapat meninjau hasil.");
        } else if (result.status === "needs_review" || result.status === "unsupported") {
          root.feedback.textContent = "Jawaban tersimpan. Bagian tertentu memerlukan pemeriksaan guru.";
          setStatus(root, "Jawaban diterima dan menunggu verifikasi guru.");
        } else {
          root.feedback.textContent = "Jawaban tersimpan. Evaluator belum tersedia; jawaban tetap dapat ditinjau guru.";
          setStatus(root, "Jawaban tersimpan.");
        }
      });
    } else if (event.data.type === "CADAS_SUBMITTED") {
      canSubmit = false;
      roots.forEach(function (root) {
        root.setEnabled(false);
        setStatus(root, "Sesi telah dikirim. Jawaban sekarang hanya dapat dibaca.");
      });
    }
  });

  var completeButton = document.getElementById("complete");
  if (completeButton) completeButton.addEventListener("click", function () {
    syncAllDrafts();
    canSubmit = false;
    roots.forEach(function (root) { root.setEnabled(false); });
  }, true);
  roots.forEach(function (root) {
    root.panel.addEventListener("focusout", function () { if (canSubmit) scheduleCheckpoint(); });
  });
})();
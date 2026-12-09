import { readFile, mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { dirname, resolve } from "node:path";
import { validateCanonicalManifest } from "../src/lib/learning-contract.js";

const [inputArg, outputArg] = process.argv.slice(2);
if (!inputArg || !outputArg) throw new Error("Usage: npm run material:generate -- <canonical.json> <output.html>");
const raw = JSON.parse(await readFile(resolve(inputArg), "utf8")) as unknown;
const parsed = validateCanonicalManifest(raw);
if (!parsed.success) {
  process.stderr.write(JSON.stringify(parsed.error.issues, null, 2) + "\n");
  process.exitCode = 1;
  throw new Error("Canonical Lesson Data validation failed; no HTML generated.");
}
const manifest = parsed.data;
const json = JSON.stringify(manifest).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
const title = escapeHtml(String((manifest as Record<string, unknown>).title ?? manifest.packageCode));
const videoMeta = (manifest as Record<string, unknown>).video;
const videoId = videoMeta && typeof videoMeta === "object" && "videoId" in videoMeta
  ? String((videoMeta as {videoId:unknown}).videoId ?? "")
  : "";
const videoTitle = videoMeta && typeof videoMeta === "object" && "title" in videoMeta
  ? escapeHtml(String((videoMeta as {title:unknown}).title ?? "Video pembelajaran"))
  : "Video pembelajaran";
const videoBlock = /^[A-Za-z0-9_-]{11}$/.test(videoId)
  ? "<section class='video-wrap'><h2>" + videoTitle + "</h2><iframe src='https://www.youtube-nocookie.com/embed/" + videoId + "' title='" + videoTitle + "' loading='lazy' allow='accelerometer; autoplay; encrypted-media; picture-in-picture' allowfullscreen></iframe></section>"
  : "";
const questions = manifest.questions.map((q, i) => {
  const options = (q.options ?? []).map(o => "<label><input type='" + (q.responseType === "single_choice" ? "radio" : "checkbox") + "' name='q" + i + "' value='" + escapeHtml(o.id) + "'> " + escapeHtml(o.text) + "</label>").join("");
  const choices = (q.options ?? []).map(o => "<span class='choice-id'><strong>" + escapeHtml(o.id) + "</strong> · " + escapeHtml(o.text) + "</span>").join("");
  const control = q.responseType === "long_text" ? "<div data-cadas-essay-composer data-question-id='" + escapeHtml(q.id) + "'></div>" : q.responseType === "matching"
    ? "<p>Masukkan pasangan ID pilihan dengan format ID-kiri=ID-kanan, satu pasangan per baris.</p>" + choices + "<textarea id='a" + i + "' rows='4'></textarea>"
    : q.responseType === "ordering"
      ? "<p>Masukkan ID pilihan sesuai urutan yang benar, satu ID per baris.</p>" + choices + "<textarea id='a" + i + "' rows='4'></textarea>"
      : options || (q.responseType === "numeric" ? "<input type='number' id='a" + i + "'>" : q.responseType === "boolean" ? "<label><input type='radio' name='q" + i + "' value='true'> Benar</label><label><input type='radio' name='q" + i + "' value='false'> Salah</label>" : "<textarea id='a" + i + "' rows='4'></textarea>");
  return "<article class='card' data-index='" + i + "'><h2>Soal " + (i + 1) + "</h2><p>" + escapeHtml(q.prompt) + "</p>" + control + (q.responseType === "long_text" ? "" : "<button type='button' class='save'>Kirim jawaban</button>") + "<p class='feedback' role='status' aria-live='polite'></p></article>";
}).join("");
const runtimeScript = `(() => {
  const manifest = JSON.parse(document.getElementById("cadas-manifest").textContent || "{}");
  const status = document.getElementById("status");
  const complete = document.getElementById("complete");
  let canSubmit = false;
  let sessionId = "";
  let drafts = {};
  let draftTimer = null;
  const submitted = new Set();
  const send = message => parent.postMessage(message, "*");
  const controls = [...document.querySelectorAll("input,textarea,button")];
  controls.forEach(element => { element.disabled = true; });
  function emitViewedEvents() {
    if (!canSubmit) return;
    manifest.questions.forEach(question => {
      send({ type: "CADAS_EVENT", eventId: makeId(), eventType: "question.viewed", payload: { questionId: question.id } });
    });
  }
  const makeId = () => {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
    const bytes = new Uint8Array(16);
    if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") crypto.getRandomValues(bytes);
    else for (let index = 0; index < bytes.length; index++) bytes[index] = Math.floor(Math.random() * 256);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = [...bytes].map(value => value.toString(16).padStart(2, "0")).join("");
    return hex.slice(0, 8) + "-" + hex.slice(8, 12) + "-" + hex.slice(12, 16) + "-" + hex.slice(16, 20) + "-" + hex.slice(20);
  };

  function applyResponse(question, response) {
    if (question.responseType === "long_text") return;
    const index = manifest.questions.findIndex(item => item.id === question.id);
    const card = document.querySelector('.card[data-index="' + index + '"]');
    if (!card || !response) return;
    if (question.responseType === "single_choice") {
      const input = [...card.querySelectorAll('input[type="radio"]')].find(item => item.value === response.selectedOption);
      if (input) input.checked = true;
    } else if (question.responseType === "multiple_choice") {
      const selected = Array.isArray(response.selectedOptions) ? response.selectedOptions : [];
      card.querySelectorAll('input[type="checkbox"]').forEach(input => { input.checked = selected.includes(input.value); });
    } else if (question.responseType === "boolean") {
      const input = [...card.querySelectorAll('input[type="radio"]')].find(item => String(item.value) === String(response.value));
      if (input) input.checked = true;
    } else if (question.responseType === "matching") {
      const input = card.querySelector("textarea");
      if (input) input.value = Object.entries(response.matches ?? {}).map(([left,right]) => left + "=" + right).join("\\n");
    } else if (question.responseType === "ordering") {
      const input = card.querySelector("textarea");
      if (input) input.value = (response.order ?? []).join("\\n");
    } else {
      const input = card.querySelector("input[type=number],textarea");
      if (input) input.value = String(response.value ?? response.text ?? "");
    }
  }

  function renderAssessment(questionId, assessment, aiEvaluation) {
    const index = manifest.questions.findIndex(item => item.id === questionId);
    if (index < 0) return;
    const card = document.querySelector('.card[data-index="' + index + '"]');
    const feedback = card?.querySelector(".feedback");
    if (!feedback) return;
    const outcome = assessment && typeof assessment.outcome === "string" ? assessment.outcome : "";
    const aiStatus = aiEvaluation && typeof aiEvaluation.status === "string" ? aiEvaluation.status : "";
    const message = aiEvaluation && typeof aiEvaluation.feedback === "string"
      ? aiEvaluation.feedback
      : assessment && assessment.rationale && typeof assessment.rationale.feedback === "string"
        ? assessment.rationale.feedback
        : "";
    if (outcome === "correct") {
      submitted.add(questionId);
      feedback.dataset.outcome = "correct";
      feedback.textContent = message || "Benar. Jawabanmu sudah memenuhi kriteria soal ini.";
    } else {
      submitted.delete(questionId);
      feedback.dataset.outcome = outcome || aiStatus || "pending";
      const labels = {
        partially_correct: "Jawaban belum lengkap. Periksa kembali dan coba lagi pada soal ini.",
        incorrect: "Jawaban belum tepat. Pelajari petunjuk lalu perbaiki jawaban pada soal ini.",
        needs_review: "Jawaban memerlukan pemeriksaan guru. Soal ini belum dinyatakan selesai.",
        unverified: "Jawaban belum dapat diverifikasi. Periksa kembali dan coba lagi.",
      };
      feedback.textContent = message || labels[outcome] || (aiStatus === "unavailable"
        ? "Penilaian belum tersedia. Jawaban tersimpan, tetapi soal belum dinyatakan selesai."
        : "Jawaban tersimpan. Silakan periksa dan lanjutkan perbaikan pada soal ini.");
    }
  }

  function applyDraft(question, draft) {
    if (question.responseType === "long_text") return;
    if (draft && typeof draft.draftText === "string") {
      const index = manifest.questions.findIndex(item => item.id === question.id);
      const card = document.querySelector('.card[data-index="' + index + '"]');
      const input = card?.querySelector("input[type=number],textarea");
      if (input) input.value = draft.draftText;
    } else {
      applyResponse(question, draft);
    }
  }

  function readDraft(question, card) {
    if (question.responseType === "long_text") return null;
    if (question.responseType === "single_choice") {
      const value = card.querySelector('input[type="radio"]:checked')?.value;
      return value ? { selectedOption: value } : null;
    }
    if (question.responseType === "multiple_choice") {
      const values = [...card.querySelectorAll('input[type="checkbox"]:checked')].map(input => input.value);
      return values.length ? { selectedOptions: values } : null;
    }
    if (question.responseType === "boolean") {
      const value = card.querySelector('input[type="radio"]:checked')?.value;
      return value === undefined ? null : { value: value === "true" };
    }
    const input = card.querySelector("input[type=number],textarea");
    return input && input.value !== "" ? { draftText: input.value } : null;
  }

  function scheduleCheckpoint(immediate = false) {
    if (draftTimer) clearTimeout(draftTimer);
    const save = () => {
      const next = { ...drafts };
      document.querySelectorAll(".card").forEach(card => {
        const question = manifest.questions[Number(card.dataset.index)];
        if (!question || question.responseType === "long_text" || submitted.has(question.id)) return;
        const draft = readDraft(question, card);
        if (draft === null) delete next[question.id];
        else next[question.id] = draft;
      });
      drafts = next;
      if (sessionId) send({ type: "CADAS_CHECKPOINT", drafts });
    };
    if (immediate) save();
    else draftTimer = setTimeout(save, 600);
  }

  window.addEventListener("message", event => {
    if (event.source !== parent || !event.data) return;
    if (event.data.type === "CADAS_DRAFTS_SYNC") {
      if (event.data.drafts && typeof event.data.drafts === "object" && !Array.isArray(event.data.drafts)) {
        drafts = { ...event.data.drafts };
      }
      return;
    }
    if (event.data.type === "CADAS_ASSESSMENT_RESULT") {
      if (typeof event.data.questionId === "string") {
        renderAssessment(event.data.questionId, event.data.assessment ?? null, event.data.aiEvaluation ?? null);
      }
      return;
    }
    if (event.data.type === "CADAS_SUBMITTED") {
      canSubmit = false;
      controls.forEach(element => { element.disabled = true; });
      status.textContent = "Sesi sudah terkirim. Jawaban ditampilkan dalam mode baca saja.";
      return;
    }
    if (event.data.type !== "CADAS_INIT") return;
    const init = event.data;
    sessionId = init.sessionId;
    canSubmit = init.canSubmit !== false;
    controls.forEach(element => { element.disabled = !canSubmit; });
    const answers = init.resumeState && Array.isArray(init.resumeState.answers) ? init.resumeState.answers : [];
    for (const answer of answers) {
      const question = manifest.questions.find(item => item.id === answer.question_id);
      if (question) {
        applyResponse(question, answer.response);
        submitted.add(question.id);
        if (answer.assessment) renderAssessment(question.id, answer.assessment, null);
      }
    }
    drafts = init.resumeState && init.resumeState.drafts && typeof init.resumeState.drafts === "object"
      ? { ...init.resumeState.drafts }
      : {};
    for (const [questionId, draft] of Object.entries(drafts)) {
      const question = manifest.questions.find(item => item.id === questionId);
      if (question) {
        applyDraft(question, draft);
        submitted.delete(questionId);
      }
    }
    emitViewedEvents();
    if (!canSubmit) {
      status.textContent = "Sesi ini sudah dikirim. Jawaban ditampilkan dalam mode baca saja.";
    } else if (answers.length || Object.keys(drafts).length) {
      status.textContent = "Jawaban dan progres tersimpan sebelumnya telah dipulihkan. Kamu dapat melanjutkan.";
    }
  });

  for (const eventName of ["copy", "cut", "paste", "contextmenu"]) {
    document.addEventListener(eventName, event => {
    if (event.target && event.target.closest && event.target.closest("[data-cadas-essay-composer-root]")) return;
    event.preventDefault();
  });
  }
  document.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && ["c", "v", "x"].includes(event.key.toLowerCase()) &&
      !(event.target && event.target.closest && event.target.closest("[data-cadas-essay-composer-root]"))) event.preventDefault();
  });

  document.querySelectorAll(".card").forEach(card => {
    const index = Number(card.dataset.index);
    const question = manifest.questions[index];
    card.addEventListener("input", () => {
      if (question.responseType === "long_text" || !canSubmit) return;
      submitted.delete(question.id);
      scheduleCheckpoint();
    });
    card.addEventListener("change", () => {
      if (question.responseType === "long_text" || !canSubmit) return;
      submitted.delete(question.id);
      scheduleCheckpoint();
    });
    const saveButton = card.querySelector(".save");
    if (saveButton) saveButton.addEventListener("click", () => {
      if (!canSubmit) return;
      let response = {};
      if (question.responseType === "single_choice") {
        const value = card.querySelector("input:checked")?.value;
        if (!value) { status.textContent = "Pilih jawaban."; return; }
        response = { selectedOption: value };
      } else if (question.responseType === "multiple_choice") {
        response = { selectedOptions: [...card.querySelectorAll("input:checked")].map(input => input.value) };
        if (!response.selectedOptions.length) { status.textContent = "Pilih jawaban."; return; }
      } else if (question.responseType === "numeric") {
        response = { value: card.querySelector("input").value };
      } else if (question.responseType === "boolean") {
        const value = card.querySelector("input:checked")?.value;
        if (value === undefined) { status.textContent = "Pilih jawaban."; return; }
        response = { value: value === "true" };
      } else if (question.responseType === "matching") {
        const matches = Object.fromEntries(card.querySelector("textarea").value.split("\\n").map(line => line.trim()).filter(Boolean).map(line => line.split("=").map(value => value.trim())).filter(pair => pair.length === 2 && pair[0] && pair[1]));
        if (!Object.keys(matches).length) { status.textContent = "Isi pasangan ID kiri dan kanan."; return; }
        response = { matches };
      } else if (question.responseType === "ordering") {
        const order = card.querySelector("textarea").value.split(/[\\n,]+/).map(value => value.trim()).filter(Boolean);
        if (!order.length) { status.textContent = "Masukkan urutan ID pilihan."; return; }
        response = { order };
      } else {
        response = { text: card.querySelector("textarea").value };
      }
      send({ type: "CADAS_SUBMISSION", questionId: question.id, idempotencyKey: makeId(), response });
      submitted.add(question.id);
      delete drafts[question.id];
      scheduleCheckpoint(true);
      status.textContent = "Jawaban dikirim untuk disimpan.";
    });
  });

  window.addEventListener("pagehide", () => {
    if (canSubmit) scheduleCheckpoint(true);
  });

  complete.addEventListener("click", () => {
    if (!canSubmit) return;
    if (draftTimer) clearTimeout(draftTimer);
    scheduleCheckpoint(true);
    canSubmit = false;
    controls.forEach(element => { element.disabled = true; });
    send({ type: "CADAS_COMPLETE", eventId: makeId() });
    status.textContent = "Sesi dikirim.";
  });
})();`;
const style = ":root{font-family:Inter,system-ui,sans-serif;color:#172554;background:#f5f8ff}body{margin:0;padding:24px}.wrap{max-width:850px;margin:auto}.hero{background:linear-gradient(120deg,#10245c,#244b9b);color:white;padding:28px;border-radius:22px}.card{background:white;border:1px solid #dbe5f5;border-radius:18px;padding:22px;margin:18px 0}.feedback{min-height:1.4em;font-weight:650;color:#334155}.feedback[data-outcome=\"correct\"]{color:#166534}.feedback[data-outcome=\"incorrect\"],.feedback[data-outcome=\"partially_correct\"]{color:#b45309}.feedback[data-outcome=\"needs_review\"]{color:#7c3aed}.video-wrap{background:white;border:1px solid #dbe5f5;border-radius:18px;padding:18px;margin:18px 0}.video-wrap iframe{width:100%;aspect-ratio:16/9;border:0;border-radius:12px}label{display:block;padding:12px;border:1px solid #d7e1f1;border-radius:12px;margin:9px 0}button{background:#f6b900;border:0;border-radius:12px;padding:12px 20px;font-weight:800;color:#14275a;cursor:pointer}button:disabled,input:disabled,textarea:disabled{opacity:.6;cursor:not-allowed}textarea,input[type=number]{padding:12px;width:95%}";
const sha256 = (value: string) => createHash("sha256").update(value, "utf8").digest("base64");
const csp = `default-src 'none'; script-src 'sha256-${sha256(runtimeScript)}'; style-src 'sha256-${sha256(style)}'; frame-src https://www.youtube-nocookie.com; base-uri 'none'; form-action 'none'; object-src 'none'`;
const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta http-equiv="Content-Security-Policy" content="${csp}"><style>${style}</style></head><body><main class="wrap"><header class="hero"><small>CADAS · CARA CERDAS</small><h1>${title}</h1><p>Kerjakan dengan teliti. Jawaban tersimpan melalui ruang belajar CADAS.</p></header>${videoBlock}<section id="questions">${questions}</section><p id="status" aria-live="polite"></p><button id="complete">Selesaikan sesi</button></main><script type="application/cadas+json" id="cadas-manifest">${json}</script><script>${runtimeScript}</script></body></html>`;
const output = resolve(outputArg);
await mkdir(dirname(output), { recursive: true });
await writeFile(output, html, "utf8");
process.stdout.write(JSON.stringify({output,packageCode:manifest.packageCode,version:manifest.version,questions:manifest.questions.length,bytes:Buffer.byteLength(html)},null,2)+"\n");
function escapeHtml(value:string) { return value.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c] ?? c)); }

import { readFile, mkdir, writeFile } from "node:fs/promises";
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
const questions = manifest.questions.map((q, i) => {
  const options = (q.options ?? []).map(o => "<label><input type='" + (q.responseType === "single_choice" ? "radio" : "checkbox") + "' name='q" + i + "' value='" + escapeHtml(o.id) + "'> " + escapeHtml(o.text) + "</label>").join("");
  const control = options || (q.responseType === "numeric" ? "<input type='number' id='a" + i + "'>" : q.responseType === "boolean" ? "<label><input type='radio' name='q" + i + "' value='true'> Benar</label><label><input type='radio' name='q" + i + "' value='false'> Salah</label>" : "<textarea id='a" + i + "' rows='4'></textarea>");
  return "<article class='card' data-index='" + i + "'><h2>Soal " + (i + 1) + "</h2><p>" + escapeHtml(q.prompt) + "</p>" + control + "<button type='button' class='save'>Simpan jawaban</button></article>";
}).join("");
const html = "<!doctype html><html lang='id'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>" + title + "</title><style>:root{font-family:Inter,system-ui,sans-serif;color:#172554;background:#f5f8ff}body{margin:0;padding:24px}.wrap{max-width:850px;margin:auto}.hero{background:linear-gradient(120deg,#10245c,#244b9b);color:white;padding:28px;border-radius:22px}.card{background:white;border:1px solid #dbe5f5;border-radius:18px;padding:22px;margin:18px 0}label{display:block;padding:12px;border:1px solid #d7e1f1;border-radius:12px;margin:9px 0}button{background:#f6b900;border:0;border-radius:12px;padding:12px 20px;font-weight:800;color:#14275a;cursor:pointer}textarea,input[type=number]{padding:12px;width:95%}</style></head><body><main class='wrap'><header class='hero'><small>CADAS · CARA CERDAS</small><h1>" + title + "</h1><p>Kerjakan dengan teliti. Jawaban tersimpan melalui ruang belajar CADAS.</p></header><section id='questions'>" + questions + "</section><p id='status' aria-live='polite'></p><button id='complete'>Selesaikan sesi</button></main><script type='application/cadas+json' id='cadas-manifest'>" + json + "</script><script>(()=>{const m=JSON.parse(document.getElementById('cadas-manifest').textContent);const send=x=>parent.postMessage(x,'*');const status=document.getElementById('status');document.querySelectorAll('.card').forEach(card=>{const i=Number(card.dataset.index),q=m.questions[i];send({type:'CADAS_EVENT',eventType:'question.viewed',payload:{questionId:q.id}});card.querySelector('.save').addEventListener('click',()=>{let response={};if(q.responseType==='single_choice'){const v=card.querySelector('input:checked')?.value;if(!v){status.textContent='Pilih jawaban.';return}response={selectedOption:v}}else if(q.responseType==='multiple_choice'){response={selectedOptions:[...card.querySelectorAll('input:checked')].map(x=>x.value)};if(!response.selectedOptions.length){status.textContent='Pilih jawaban.';return}}else if(q.responseType==='numeric'){response={value:card.querySelector('input').value}}else if(q.responseType==='boolean'){const v=card.querySelector('input:checked')?.value;if(v===undefined){status.textContent='Pilih jawaban.';return}response={value:v==='true'}}else{response={text:card.querySelector('textarea').value}}send({type:'CADAS_SUBMISSION',questionId:q.id,response});status.textContent='Jawaban dikirim untuk disimpan.'})});document.getElementById('complete').addEventListener('click',()=>{send({type:'CADAS_COMPLETE'});status.textContent='Sesi dikirim.'})})();</script></body></html>";
const output = resolve(outputArg);
await mkdir(dirname(output), { recursive: true });
await writeFile(output, html, "utf8");
process.stdout.write(JSON.stringify({output,packageCode:manifest.packageCode,version:manifest.version,questions:manifest.questions.length,bytes:Buffer.byteLength(html)},null,2)+"\n");
function escapeHtml(value:string) { return value.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c] ?? c)); }

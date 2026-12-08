import { describe, expect, it } from "vitest";
import { injectComposerRuntime } from "./package-composer";

const origin = "https://cadas-cara-cerdas.vercel.app";

describe("Composer package runtime injection", () => {
  it("injects pinned MathLive and Composer scripts before the closing head tag", () => {
    const html = "<!doctype html><html><head><title>Lesson</title></head><body>Lesson</body></html>";
    const result = injectComposerRuntime(html, origin);
    expect(result.indexOf("/mathlive/0.111.4/mathlive.min.js")).toBeLessThan(result.indexOf("</head>"));
    expect(result.indexOf("/cadas-free-essay-composer.v1.js")).toBeLessThan(result.indexOf("</head>"));
    expect(result).toContain('data-cadas-composer-runtime="mathlive"');
    expect(result).toContain('data-cadas-composer-runtime="composer"');
    expect(result).toContain('data-app-origin="' + origin + '"');
  });

  it("is idempotent when the same package is processed more than once", () => {
    const html = "<html><head></head><body><div data-cadas-essay-composer></div></body></html>";
    const once = injectComposerRuntime(html, origin);
    const twice = injectComposerRuntime(once, origin);
    expect(twice).toBe(once);
    expect((twice.match(/data-cadas-composer-runtime="mathlive"/g) ?? [])).toHaveLength(1);
    expect((twice.match(/data-cadas-composer-runtime="composer"/g) ?? [])).toHaveLength(1);
  });

  it("replaces stale injected origins instead of leaving duplicate runtimes", () => {
    const oldOrigin = "https://old.example.test";
    const html = injectComposerRuntime("<html><head></head><body></body></html>", oldOrigin);
    const result = injectComposerRuntime(html, origin);
    expect(result).not.toContain(oldOrigin);
    expect(result).toContain(origin);
    expect((result.match(/data-cadas-composer-runtime="mathlive"/g) ?? [])).toHaveLength(1);
    expect((result.match(/data-cadas-composer-runtime="composer"/g) ?? [])).toHaveLength(1);
  });

  it("supports valid lesson fragments without a head element", () => {
    const result = injectComposerRuntime("<main>Lesson</main>", origin);
    expect(result.startsWith('<script defer src="' + origin + '/mathlive/0.111.4/mathlive.min.js"')).toBe(true);
    expect(result).toContain("<main>Lesson</main>");
  });

  it("does not alter lesson content outside the injected tags", () => {
    const body = '<main><p>Materi siswa</p><div data-cadas-essay-composer data-question-id="Q01"></div></main>';
    const result = injectComposerRuntime("<html><head></head><body>" + body + "</body></html>", origin);
    expect(result).toContain(body);
  });
});

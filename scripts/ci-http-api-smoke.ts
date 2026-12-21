      await page.getByRole("heading", { name: item.heading, exact: true }).first().waitFor();
      if (item.label === "teacher" && backtestMode === "browser") {
        // The assignment title is also repeated in each review-answer summary.
        // Pin the assertion to the assignment card heading to avoid Playwright strict-mode ambiguity.
        await page.getByRole("heading", { name: "CI G05 Bridge Assignment", exact: true }).waitFor();
        await page.getByRole("heading", { name: "Dashboard Latihan Soal Trial", exact: true }).waitFor();
        const trialCandidate = page.locator("article.trial-candidate").filter({ hasText: "CI G05 Bridge Package" });
        await trialCandidate.getByRole("button", { name: "Buka & uji HTML" }).click();
        await page.locator('iframe.learning-frame[src*="/ci-registered-material.html"]').waitFor();
        const trialFrame = page.frames().find((frame: any) => frame.url().includes("/ci-registered-material.html"));
        assert(!!trialFrame, "teacher trial dashboard opens the bridge-enabled G05 HTML");
        await trialFrame!.waitForLoadState("domcontentloaded");
        await page.evaluate(() => {
          const browserWindow = globalThis as any;
          const browserDocument = browserWindow.document;
          browserWindow.__trialMessageTrace = [];
          browserWindow.addEventListener("message", (event: any) => {
            if (event.data?.type === "CADAS_EVENT" || event.data?.type === "CADAS_SUBMISSION") {
              const frame = browserDocument.querySelector("iframe.learning-frame");
              browserWindow.__trialMessageTrace.push({ type: event.data.type, eventType: event.data.eventType, origin: event.origin, sourceMatches: event.source === frame?.contentWindow });
            }
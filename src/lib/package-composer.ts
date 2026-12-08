export function injectComposerRuntime(html: string, appOrigin: string): string {
  const origin = new URL(appOrigin).origin;
  const mathLiveTag =
    '<script defer src="' + origin + '/mathlive/0.111.4/mathlive.min.js" data-cadas-composer-runtime="mathlive"></script>';
  const composerTag =
    '<script defer src="' + origin + '/cadas-free-essay-composer.v1.js" data-cadas-composer-runtime="composer" data-app-origin="' + origin + '"></script>';

  // Remove previously injected CADAS tags regardless of the prior app origin or
  // attribute ordering. This makes regeneration/re-upload idempotent.
  const cleanHtml = html.replace(
    /[ \t\r\n]*<script\b(?=[^>]*\bdata-cadas-composer-runtime=["'](?:mathlive|composer)["'])[^>]*>\s*<\/script>[ \t\r\n]*/gi,
    "",
  );
  const tags = mathLiveTag + "\n" + composerTag + "\n";
  const headEnd = cleanHtml.toLowerCase().lastIndexOf("</head>");
  return headEnd < 0
    ? tags + cleanHtml
    : cleanHtml.slice(0, headEnd) + tags + cleanHtml.slice(headEnd);
}

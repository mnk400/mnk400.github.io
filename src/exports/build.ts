// Builds one manifest entry into the response its endpoint serves. Runs at
// build time only: every export endpoint is prerendered.

import { compile } from 'sass';
import { build } from 'rolldown';
import { extname, join } from 'node:path';
import type { ExportEntry } from './manifest.ts';

// Kept in the output so a copy in another project says where it came from.
// `site` is the endpoint's Astro site URL, so it follows SITE_URL like
// /exports/manifest.json does.
function banner(entry: ExportEntry, site: URL): string {
  const origin = site.origin;
  return `/*! ${origin}${entry.path} · built from ${entry.source} · guide: ${origin}/assets/export-guide.txt */\n`;
}

export async function buildExport(entry: ExportEntry, site: URL): Promise<Response> {
  const file = join(process.cwd(), entry.source);

  switch (extname(entry.source)) {
    case '.scss': {
      // No charset: compressed output would otherwise open with a BOM on any
      // non-ASCII text, which stops being a BOM once the banner precedes it
      // and breaks the first rule. The Content-Type header carries UTF-8.
      const { css } = compile(file, { style: 'compressed', charset: false });
      return new Response(banner(entry, site) + css, {
        headers: { 'Content-Type': 'text/css; charset=utf-8' },
      });
    }

    case '.ts':
    case '.js': {
      const { output } = await build({
        input: file,
        write: false,
        logLevel: 'warn',
        // Sources are site modules, so they have exports of their own. A
        // script runs rather than being imported: those stay unnamed.
        checks: { missingNameOptionForIifeExport: false },
        output: { format: 'iife', minify: true },
      });
      if (output.length !== 1 || output[0].type !== 'chunk') {
        throw new Error(`${entry.source} must bundle to one script (got ${output.length} files)`);
      }
      return new Response(banner(entry, site) + output[0].code, {
        headers: { 'Content-Type': 'text/javascript; charset=utf-8' },
      });
    }

    default:
      throw new Error(`Can't export ${entry.source}: only .scss, .ts and .js sources are supported`);
  }
}

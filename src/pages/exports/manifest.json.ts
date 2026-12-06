import type { APIRoute } from 'astro';
import { exportsManifest } from '../../exports/manifest.ts';

export const prerender = true;

// Machine-readable list of every export, for agents and scripts in other
// projects. The prose reference is /assets/export-guide.txt.
export const GET: APIRoute = ({ site }) => {
  const origin = site!.origin;
  const body = {
    guide: `${origin}/assets/export-guide.txt`,
    exports: exportsManifest.map(({ path, source, description, requires = [] }) => ({
      url: origin + path,
      source,
      description,
      requires: requires.map((p) => origin + p),
    })),
  };

  return new Response(JSON.stringify(body, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};

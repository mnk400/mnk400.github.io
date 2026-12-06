import type { APIRoute, GetStaticPaths } from 'astro';
import { exportsManifest, findExport, LEGACY_PATHS } from '../../exports/manifest.ts';
import { buildExport } from '../../exports/build.ts';

export const prerender = true;

const PREFIX = '/exports/';

export const getStaticPaths: GetStaticPaths = () => {
  // Anything this route can't serve would never ship: catch it here, by name.
  for (const { path } of exportsManifest) {
    if (LEGACY_PATHS.includes(path)) continue;
    if (!path.startsWith(PREFIX) || path.slice(PREFIX.length).includes('/')) {
      throw new Error(`Export ${path} must sit directly under ${PREFIX}, no subfolders (src/exports/manifest.ts)`);
    }
  }

  return exportsManifest
    .filter(({ path }) => path.startsWith(PREFIX))
    .map(({ path }) => ({ params: { file: path.slice(PREFIX.length) } }));
};

export const GET: APIRoute = ({ params, site }) => buildExport(findExport(PREFIX + params.file), site!);

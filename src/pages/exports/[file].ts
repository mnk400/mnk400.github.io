import type { APIRoute, GetStaticPaths } from 'astro';
import { exportsManifest, findExport } from '../../exports/manifest.ts';
import { buildExport } from '../../exports/build.ts';

export const prerender = true;

// Every export but /style/export.css, which predates /exports/ and has its own
// route. A path this route can't serve would never ship, so it fails the build.
export const getStaticPaths: GetStaticPaths = () =>
  exportsManifest
    .filter(({ path }) => path !== '/style/export.css')
    .map(({ path }) => {
      const file = path.replace(/^\/exports\//, '');
      if (file === path || file.includes('/')) {
        throw new Error(`Export ${path} must sit directly under /exports/ (src/exports/manifest.ts)`);
      }
      return { params: { file } };
    });

export const GET: APIRoute = ({ params, site }) => buildExport(findExport(`/exports/${params.file}`), site!);

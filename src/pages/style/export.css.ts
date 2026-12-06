import type { APIRoute } from 'astro';
import { findExport } from '../../exports/manifest.ts';
import { buildExport } from '../../exports/build.ts';

export const prerender = true;

// The original export, kept at its first URL. Registered in
// src/exports/manifest.ts like every other export.
export const GET: APIRoute = ({ site }) => buildExport(findExport('/style/export.css'), site!);

import { parseGpx } from './gpxParser';
import { parseTcx } from './tcxParser';
import { parseFitFile } from './fitParser';
import type { ParsedActivity } from '../types';

export async function parseFile(file: File): Promise<ParsedActivity> {
  const ext = file.name.split('.').pop()?.toLowerCase();

  if (ext === 'gpx') {
    const text = await file.text();
    return parseGpx(text, file.name);
  }

  if (ext === 'tcx') {
    const text = await file.text();
    return parseTcx(text, file.name);
  }

  if (ext === 'fit') {
    const buffer = await file.arrayBuffer();
    return parseFitFile(buffer, file.name);
  }

  throw new Error(`Unsupported file format: .${ext}`);
}

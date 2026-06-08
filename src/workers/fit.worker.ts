import { parseFitFile } from '../parsers/fitParser';

self.onmessage = async (e: MessageEvent<{ buffer: ArrayBuffer; fileName: string }>) => {
  try {
    const result = await parseFitFile(e.data.buffer, e.data.fileName);
    self.postMessage({ success: true, data: result });
  } catch (err) {
    self.postMessage({ success: false, error: String(err) });
  }
};

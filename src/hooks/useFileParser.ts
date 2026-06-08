import { useCallback } from 'react';
import { parseFile } from '../parsers';
import type { ParsedActivity } from '../types';

interface UseFileParserReturn {
  handleFile: (file: File) => Promise<ParsedActivity>;
  isParsing: boolean;
  error: string | null;
}

export function useFileParser(): UseFileParserReturn {
  const handleFile = useCallback(async (file: File): Promise<ParsedActivity> => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    const supported = ['gpx', 'tcx', 'fit'];
    if (!supported.includes(ext ?? '')) {
      throw new Error(`不支持的文件格式: .${ext}，请上传 .GPX、.TCX 或 .FIT 文件`);
    }
    return parseFile(file);
  }, []);

  return { handleFile, isParsing: false, error: null };
}

import { useCallback, useState, type DragEvent, type ChangeEvent } from 'react';
import { useAppContext } from '../../context/AppContext';
import { parseFile } from '../../parsers';

export function FileUpload() {
  const { setActivity, setIsLoading, setError } = useAppContext();
  const [isDragOver, setIsDragOver] = useState(false);

  const processFile = useCallback(async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!['gpx', 'tcx', 'fit'].includes(ext ?? '')) {
      setError(`不支持的文件格式: .${ext}，请上传 .GPX、.TCX 或 .FIT 文件`);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await parseFile(file);
      setActivity(result);
    } catch (err) {
      setError(`解析失败: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsLoading(false);
    }
  }, [setActivity, setIsLoading, setError]);

  const handleDrop = useCallback((e: DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleFileInput = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  }, [processFile]);

  return (
    <div
      className={`file-upload ${isDragOver ? 'drag-over' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
    >
      <div className="file-upload-content">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" />
        </svg>
        <h2>拖放 GPS 文件到这里</h2>
        <p>支持 .GPX / .TCX / .FIT 格式（IGPSPORT 导出）</p>
        <label className="file-upload-btn">
          选择文件
          <input
            type="file"
            accept=".gpx,.tcx,.fit"
            onChange={handleFileInput}
            hidden
          />
        </label>
      </div>
    </div>
  );
}

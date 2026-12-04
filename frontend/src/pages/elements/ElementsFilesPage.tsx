import React, { useState } from 'react';
import { API_BASE_URL } from '../../api/client';
import { ElementPracticeShell } from '../../components/ElementPracticeShell';
import { useApp } from '../../context/AppContext';

interface UploadedSummary {
  name: string;
  size: number;
  type: string;
}

export const ElementsFilesPage: React.FC = () => {
  const { targetEnv } = useApp();
  const [singleFile, setSingleFile] = useState<UploadedSummary | null>(null);
  const [multiFiles, setMultiFiles] = useState<UploadedSummary[]>([]);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string>('');
  const [imageName, setImageName] = useState('');
  const [pdfFile, setPdfFile] = useState<UploadedSummary | null>(null);
  const [dropFiles, setDropFiles] = useState<UploadedSummary[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [validatedFile, setValidatedFile] = useState<UploadedSummary | null>(null);
  const [downloadLog, setDownloadLog] = useState('No sample file downloaded yet');

  const handleReset = () => {
    setSingleFile(null);
    setMultiFiles([]);
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setImagePreviewUrl('');
    setImageName('');
    setPdfFile(null);
    setDropFiles([]);
    setIsDragging(false);
    setValidationError('');
    setValidatedFile(null);
    setDownloadLog('No sample file downloaded yet');
  };

  const toSummary = (file: File): UploadedSummary => ({
    name: file.name,
    size: file.size,
    type: file.type || 'unknown'
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setImagePreviewUrl(URL.createObjectURL(file));
    setImageName(file.name);
  };

  const handleValidatedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = ['text/plain', 'application/json', 'text/csv', 'application/pdf'];
    const extAllowed = /\.(txt|json|csv|pdf)$/i.test(file.name);
    if (!allowed.includes(file.type) && !extAllowed) {
      setValidationError(`Invalid file type "${file.name}". Only .txt, .json, .csv, or .pdf allowed.`);
      setValidatedFile(null);
      return;
    }
    if (file.size > 512 * 1024) {
      setValidationError(`File "${file.name}" exceeds 512 KB limit (${Math.round(file.size / 1024)} KB).`);
      setValidatedFile(null);
      return;
    }
    setValidationError('');
    setValidatedFile(toSummary(file));
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const list = Array.from(e.dataTransfer.files || []);
    if (list.length > 0) {
      setDropFiles(list.map(toSummary));
    }
  };

  return (
    <ElementPracticeShell
      slug="elements-files"
      title="File Operations (Upload & Download)"
      description="Practice Playwright setInputFiles() for single/multiple uploads, image previews, PDF filters, drag-and-drop dropzones, file size/type validation, and page.waitForEvent('download')."
      instructions={[
        'Use await page.getByTestId("file-single").setInputFiles("path/to/file.txt") for single uploads.',
        'Pass an array of paths or buffers to file-multiple to test multi-file selection.',
        'Wrap download clicks in Promise.all([page.waitForEvent("download"), page.getByTestId("download-csv").click()]).'
      ]}
      expectedBehavior="Uploaded filenames/sizes render accurately, invalid files trigger clear error messages, and download links trigger real backend file responses."
      onReset={handleReset}
    >
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          {/* Single File */}
          <div className="rounded-xl border border-slate-200 p-4">
            <label htmlFor="file-single" className="block text-sm font-bold text-slate-900">
              1. Single File Upload
            </label>
            <input
              id="file-single"
              type="file"
              data-testid="file-single"
              onChange={(e) => setSingleFile(e.target.files?.[0] ? toSummary(e.target.files[0]) : null)}
              className="mt-2 block w-full text-xs text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:font-semibold file:text-brand-700"
            />
            {singleFile && (
              <p data-testid="file-single-result" className="mt-2 text-xs text-emerald-700">
                Uploaded: <strong>{singleFile.name}</strong> ({singleFile.size} bytes)
              </p>
            )}
          </div>

          {/* Multiple Files */}
          <div className="rounded-xl border border-slate-200 p-4">
            <label htmlFor="file-multiple" className="block text-sm font-bold text-slate-900">
              2. Multiple File Upload
            </label>
            <input
              id="file-multiple"
              type="file"
              multiple
              data-testid="file-multiple"
              onChange={(e) => setMultiFiles(Array.from(e.target.files || []).map(toSummary))}
              className="mt-2 block w-full text-xs text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:font-semibold file:text-indigo-700"
            />
            {multiFiles.length > 0 && (
              <ul data-testid="file-multiple-result" className="mt-2 space-y-1 text-xs text-slate-700">
                {multiFiles.map((f, idx) => (
                  <li key={idx}>
                    {f.name} ({f.size} B)
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Image Preview */}
          <div className="rounded-xl border border-slate-200 p-4">
            <label htmlFor="file-image" className="block text-sm font-bold text-slate-900">
              3. Image Upload with Live Preview
            </label>
            <input
              id="file-image"
              type="file"
              accept="image/*"
              data-testid="file-image"
              onChange={handleImageChange}
              className="mt-2 block w-full text-xs text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-amber-50 file:px-3 file:py-1.5 file:font-semibold file:text-amber-700"
            />
            {imagePreviewUrl && (
              <div className="mt-3 flex items-center gap-3">
                <img
                  src={imagePreviewUrl}
                  alt={imageName}
                  data-testid="file-image-preview"
                  className="h-14 w-14 rounded-lg border border-slate-200 object-cover"
                />
                <span data-testid="file-image-name" className="text-xs font-medium text-slate-700">
                  {imageName}
                </span>
              </div>
            )}
          </div>

          {/* PDF Upload */}
          <div className="rounded-xl border border-slate-200 p-4">
            <label htmlFor="file-pdf" className="block text-sm font-bold text-slate-900">
              4. PDF Document Upload (`.pdf`)
            </label>
            <input
              id="file-pdf"
              type="file"
              accept="application/pdf,.pdf"
              data-testid="file-pdf"
              onChange={(e) => setPdfFile(e.target.files?.[0] ? toSummary(e.target.files[0]) : null)}
              className="mt-2 block w-full text-xs text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-purple-50 file:px-3 file:py-1.5 file:font-semibold file:text-purple-700"
            />
            {pdfFile && (
              <p data-testid="file-pdf-result" className="mt-2 text-xs text-purple-800">
                PDF Ready: <strong>{pdfFile.name}</strong>
              </p>
            )}
          </div>
        </div>

        {/* Drag & Drop Dropzone */}
        <div
          data-testid="file-dropzone"
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`rounded-xl border-2 border-dashed p-6 text-center transition ${
            isDragging ? 'border-brand-500 bg-brand-50' : 'border-slate-300 bg-slate-50'
          }`}
        >
          <p className="text-sm font-semibold text-slate-800">5. Drag & Drop Files Here</p>
          <p className="mt-1 text-xs text-slate-500">
            Drop files from OS or simulate DataTransfer drop event in Playwright.
          </p>
          {dropFiles.length > 0 && (
            <p data-testid="file-drop-result" className="mt-2 text-xs font-semibold text-emerald-700">
              Dropped {dropFiles.length} file(s): {dropFiles.map((f) => f.name).join(', ')}
            </p>
          )}
        </div>

        {/* Type & Size Validation */}
        <div className="rounded-xl border border-slate-200 p-4">
          <label htmlFor="file-validated" className="block text-sm font-bold text-slate-900">
            6. Validated File Upload (Allowed: .txt, .json, .csv, .pdf | Max 512 KB)
          </label>
          <input
            id="file-validated"
            type="file"
            data-testid="file-validated"
            onChange={handleValidatedChange}
            className="mt-2 block w-full text-xs text-slate-700"
          />
          {validationError && (
            <p data-testid="file-validation-error" className="mt-2 text-xs font-semibold text-rose-600">
              {validationError}
            </p>
          )}
          {validatedFile && (
            <p data-testid="file-validation-success" className="mt-2 text-xs font-semibold text-emerald-700">
              Accepted: {validatedFile.name} ({validatedFile.size} bytes)
            </p>
          )}
        </div>

        {/* Sample Downloads */}
        <div className="rounded-xl border border-slate-200 p-4">
          <h3 className="text-sm font-bold text-slate-900">7. Backend File Downloads ({targetEnv})</h3>
          <div className="mt-3 flex flex-wrap gap-3">
            {(['txt', 'json', 'csv'] as const).map((fmt) => (
              <a
                key={fmt}
                href={`${API_BASE_URL}/playground/download-sample?type=${fmt}`}
                download={`rbg-sample-${targetEnv.toLowerCase()}.${fmt}`}
                data-testid={`download-${fmt}`}
                onClick={() => setDownloadLog(`Download requested for rbg-sample.${fmt}`)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold uppercase text-slate-800 hover:bg-slate-50"
              >
                Download .{fmt} Sample
              </a>
            ))}
          </div>
          <p data-testid="download-status" className="mt-2 text-xs text-slate-600">
            {downloadLog}
          </p>
        </div>
      </div>
    </ElementPracticeShell>
  );
};


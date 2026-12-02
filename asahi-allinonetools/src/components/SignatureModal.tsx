import React, { useEffect, useRef, useState } from 'react';
import { Check, Eraser, PenLine, Type, Upload, X } from 'lucide-react';

interface SignatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (dataUrl: string) => void;
  initialName?: string;
}

type SignatureTab = 'draw' | 'type' | 'upload';

const INK_COLORS = [
  { label: 'Obsidian Ink', value: '#0F172A' },
  { label: 'Asahimas Blue', value: '#0F4C81' },
  { label: 'Crimson Ink', value: '#E5322D' },
];

const SIGNATURE_FONTS = [
  { id: 'cursive', label: 'Executive Script', font: 'italic 54px "Brush Script MT", "Segoe Script", Georgia, cursive' },
  { id: 'serif', label: 'Classic Serif', font: 'italic 44px Georgia, "Times New Roman", serif' },
  { id: 'modern', label: 'Clean Signature', font: 'italic 600 42px "Trebuchet MS", sans-serif' },
  { id: 'mono', label: 'Stamp Initials', font: 'bold 38px "Courier New", monospace' },
];

export const SignatureModal: React.FC<SignatureModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialName = 'Ir. Hendra Wijaya',
}) => {
  const [activeTab, setActiveTab] = useState<SignatureTab>('draw');
  const [inkColor, setInkColor] = useState('#0F4C81');
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [hasDrawn, setHasDrawn] = useState(false);

  const [typedName, setTypedName] = useState(initialName);
  const [selectedFontIdx, setSelectedFontIdx] = useState(0);
  const [uploadedDataUrl, setUploadedDataUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const typeCanvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    if (initialName && !typedName) {
      setTypedName(initialName);
    }
  }, [isOpen, initialName]);

  // Render typed signature preview onto transparent PNG canvas
  useEffect(() => {
    if (!isOpen || activeTab !== 'type') return;
    const canvas = typeCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const display = typedName.trim() || 'Authorized Signatory';
    const fontDef = SIGNATURE_FONTS[selectedFontIdx] ?? SIGNATURE_FONTS[0];

    ctx.save();
    ctx.font = fontDef.font;
    ctx.fillStyle = inkColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(display, canvas.width / 2, canvas.height / 2);

    // Subtle underline flourish
    const textW = Math.min(canvas.width - 60, ctx.measureText(display).width);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2 - textW / 2, canvas.height / 2 + 28);
    ctx.quadraticCurveTo(
      canvas.width / 2,
      canvas.height / 2 + 22,
      canvas.width / 2 + textW / 2,
      canvas.height / 2 + 29
    );
    ctx.stroke();
    ctx.restore();
  }, [isOpen, activeTab, typedName, selectedFontIdx, inkColor]);

  if (!isOpen) return null;

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    isDrawingRef.current = true;
    lastPointRef.current = pt;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = inkColor;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, strokeWidth / 2, 0, Math.PI * 2);
      ctx.fill();
      setHasDrawn(true);
      setErrorMsg(null);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx || !lastPointRef.current) return;

    const pt = getCanvasPoint(e);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = strokeWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();

    lastPointRef.current = pt;
    setHasDrawn(true);
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const clearDrawCanvas = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHasDrawn(false);
  };

  const handleUploadImage = (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 560;
        const maxH = 220;
        const scale = Math.min(maxW / img.width, maxH / img.height, 1);
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setUploadedDataUrl(canvas.toDataURL('image/png'));
      };
      img.onerror = () => setErrorMsg('Could not decode image. Please select a PNG or JPG file.');
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleApply = () => {
    setErrorMsg(null);
    if (activeTab === 'draw') {
      if (!hasDrawn || !drawCanvasRef.current) {
        setErrorMsg('Please draw your signature on the pad first, or switch to Type / Upload.');
        return;
      }
      onSave(drawCanvasRef.current.toDataURL('image/png'));
      onClose();
      return;
    }

    if (activeTab === 'type') {
      if (!typedName.trim() || !typeCanvasRef.current) {
        setErrorMsg('Please enter your signature name.');
        return;
      }
      onSave(typeCanvasRef.current.toDataURL('image/png'));
      onClose();
      return;
    }

    if (!uploadedDataUrl) {
      setErrorMsg('Please upload a PNG or JPG signature image first.');
      return;
    }
    onSave(uploadedDataUrl);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#111827]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Set Your Digital Signature
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Rendered onto crisp transparent PNG for embedding onto PDF documents.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 dark:border-slate-800 dark:bg-slate-900/50">
          {[
            { id: 'draw' as SignatureTab, label: 'Draw', icon: PenLine },
            { id: 'type' as SignatureTab, label: 'Type', icon: Type },
            { id: 'upload' as SignatureTab, label: 'Upload', icon: Upload },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setErrorMsg(null);
                }}
                className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
                  active
                    ? 'border-[#E5322D] text-[#E5322D]'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-6">
          {/* Ink Color Bar (Draw + Type) */}
          {activeTab !== 'upload' && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Ink Color:
                </span>
                {INK_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setInkColor(c.value)}
                    title={c.label}
                    className={`flex h-7 w-7 items-center justify-center rounded-full border-2 transition-transform ${
                      inkColor === c.value
                        ? 'scale-110 border-slate-900 dark:border-white'
                        : 'border-transparent opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: c.value }}
                  >
                    {inkColor === c.value && <Check className="h-3.5 w-3.5 text-white" />}
                  </button>
                ))}
              </div>

              {activeTab === 'draw' && (
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                    <span>Stroke</span>
                    <input
                      type="range"
                      min={2}
                      max={7}
                      value={strokeWidth}
                      onChange={(e) => setStrokeWidth(Number(e.target.value))}
                      className="w-20 accent-[#E5322D]"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={clearDrawCanvas}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Eraser className="h-3.5 w-3.5" />
                    <span>Clear</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* DRAW TAB */}
          {activeTab === 'draw' && (
            <div className="relative overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-white dark:border-slate-600">
              <canvas
                ref={drawCanvasRef}
                width={640}
                height={220}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="h-52 w-full cursor-crosshair touch-none"
              />
              {!hasDrawn && (
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-slate-400">
                  <PenLine className="mb-1.5 h-6 w-6 opacity-60" />
                  <span className="text-xs font-medium">
                    Sign here with mouse, stylus, or touch
                  </span>
                </div>
              )}
              <div className="pointer-events-none absolute bottom-5 left-8 right-8 border-b border-slate-200" />
            </div>
          )}

          {/* TYPE TAB */}
          {activeTab === 'type' && (
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Full Name / Initials
                </label>
                <input
                  type="text"
                  value={typedName}
                  onChange={(e) => setTypedName(e.target.value)}
                  placeholder="Enter your name..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0F4C81] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {SIGNATURE_FONTS.map((f, idx) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSelectedFontIdx(idx)}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                      selectedFontIdx === idx
                        ? 'border-[#E5322D] bg-red-50 text-[#E5322D] dark:bg-red-950/30'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-700">
                <canvas ref={typeCanvasRef} width={640} height={160} className="h-36 w-full" />
              </div>
            </div>
          )}

          {/* UPLOAD TAB */}
          {activeTab === 'upload' && (
            <div className="space-y-4">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center transition-colors hover:border-[#0F4C81] hover:bg-blue-50/30 dark:border-slate-700 dark:bg-slate-900/40">
                <Upload className="mb-2 h-8 w-8 text-[#0F4C81] dark:text-blue-400" />
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Click to upload signature image (PNG / JPG)
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  Transparent PNG works best for stamping onto documents
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => handleUploadImage(e.target.files?.[0])}
                />
              </label>

              {uploadedDataUrl && (
                <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700">
                  <img
                    src={uploadedDataUrl}
                    alt="Uploaded signature preview"
                    className="max-h-32 object-contain"
                  />
                </div>
              )}
            </div>
          )}

          {errorMsg && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-950/40 dark:text-red-300">
              {errorMsg}
            </p>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/50">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="inline-flex items-center gap-2 rounded-xl bg-[#E5322D] px-5 py-2 text-sm font-bold text-white shadow-sm hover:bg-[#C8231E]"
          >
            <Check className="h-4 w-4" />
            <span>Apply Signature</span>
          </button>
        </div>
      </div>
    </div>
  );
};

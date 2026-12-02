import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FC } from 'react';
import { Crop, Upload, Check } from 'lucide-react';

interface PhotoBannerCropperProps {
  onCroppedImage: (dataUrl: string) => void;
  initialDataUrl?: string;
}

const ASPECT_PRESETS = [
  { id: 'wide', label: 'Wide Banner (16:5)', width: 1200, height: 375 },
  { id: 'card', label: 'Spotlight Card (16:9)', width: 1200, height: 675 },
  { id: 'slim', label: 'Slim Strip (4:1)', width: 1200, height: 300 },
];

export const PhotoBannerCropper: FC<PhotoBannerCropperProps> = ({
  onCroppedImage,
  initialDataUrl,
}) => {
  const [rawImageSrc, setRawImageSrc] = useState<string>(initialDataUrl || '');
  const [presetId, setPresetId] = useState<string>('wide');
  const [zoom, setZoom] = useState<number>(1);
  const [offsetX, setOffsetX] = useState<number>(50);
  const [offsetY, setOffsetY] = useState<number>(50);
  const [croppedSaved, setCroppedSaved] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loadedImgRef = useRef<HTMLImageElement | null>(null);

  const preset =
    ASPECT_PRESETS.find((p) => p.id === presetId) || ASPECT_PRESETS[0];

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    const img = loadedImgRef.current;
    if (!canvas || !img) return;

    canvas.width = preset.width;
    canvas.height = preset.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const baseScale = Math.max(
      canvas.width / img.naturalWidth,
      canvas.height / img.naturalHeight
    );
    const scale = baseScale * zoom;
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;

    const maxOverflowX = Math.max(0, drawW - canvas.width);
    const maxOverflowY = Math.max(0, drawH - canvas.height);

    const x = -maxOverflowX * (offsetX / 100);
    const y = -maxOverflowY * (offsetY / 100);

    ctx.drawImage(img, x, y, drawW, drawH);
  };

  useEffect(() => {
    if (!rawImageSrc) return undefined;
    const img = new Image();
    img.onload = () => {
      loadedImgRef.current = img;
      drawCanvas();
    };
    img.src = rawImageSrc;
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawImageSrc]);

  useEffect(() => {
    if (loadedImgRef.current) {
      drawCanvas();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoom, offsetX, offsetY, presetId]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawImageSrc(reader.result);
        setZoom(1);
        setOffsetX(50);
        setOffsetY(50);
        setCroppedSaved(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApplyCrop = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawCanvas();
    const resultUrl = canvas.toDataURL('image/jpeg', 0.88);
    onCroppedImage(resultUrl);
    setCroppedSaved(true);
  };

  return (
    <div className="p-4 rounded-xl bg-black/50 border border-white/10 space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2 font-bold text-white">
          <Crop className="w-4 h-4 text-emerald-400" />
          <span>Upload &amp; Crop Photo Banner</span>
        </div>

        <label className="px-3 py-1.5 rounded-lg bg-white text-black font-extrabold inline-flex items-center space-x-1.5 cursor-pointer hover:bg-zinc-200">
          <Upload className="w-3.5 h-3.5" />
          <span>Upload Picture</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>

      {rawImageSrc && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {ASPECT_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPresetId(p.id);
                  setCroppedSaved(false);
                }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                  presetId === p.id
                    ? 'bg-emerald-500 text-zinc-950 font-bold'
                    : 'bg-zinc-900 text-zinc-300 border border-white/10'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="rounded-xl overflow-hidden border border-white/15 bg-zinc-950">
            <canvas ref={canvasRef} className="w-full h-auto block max-h-56 object-contain" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px] text-zinc-300">
            <label className="space-y-1">
              <span>Zoom ({zoom.toFixed(2)}x)</span>
              <input
                type="range"
                min="1"
                max="2.5"
                step="0.05"
                value={zoom}
                onChange={(e) => {
                  setZoom(Number(e.target.value));
                  setCroppedSaved(false);
                }}
                className="w-full"
              />
            </label>
            <label className="space-y-1">
              <span>Pan X ({offsetX}%)</span>
              <input
                type="range"
                min="0"
                max="100"
                value={offsetX}
                onChange={(e) => {
                  setOffsetX(Number(e.target.value));
                  setCroppedSaved(false);
                }}
                className="w-full"
              />
            </label>
            <label className="space-y-1">
              <span>Pan Y ({offsetY}%)</span>
              <input
                type="range"
                min="0"
                max="100"
                value={offsetY}
                onChange={(e) => {
                  setOffsetY(Number(e.target.value));
                  setCroppedSaved(false);
                }}
                className="w-full"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={handleApplyCrop}
            className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-xs inline-flex items-center space-x-1.5 cursor-pointer"
          >
            {croppedSaved && <Check className="w-3.5 h-3.5" />}
            <span>{croppedSaved ? 'Crop Applied & Ready' : 'Apply Crop to Banner'}</span>
          </button>
        </div>
      )}
    </div>
  );
};

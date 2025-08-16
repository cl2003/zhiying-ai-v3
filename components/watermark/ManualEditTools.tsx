'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useI18n } from '@/lib/i18n/hooks';

interface EditPoint {
  x: number;
  y: number;
  type: 'clone' | 'heal' | 'blur';
  size: number;
}

interface ManualEditToolsProps {
  imageUrl: string;
  onSave: (editedImageData: ImageData) => void;
  onCancel: () => void;
}

export function ManualEditTools({
  imageUrl,
  onSave,
  onCancel,
}: ManualEditToolsProps) {
  const { t } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [currentTool, setCurrentTool] = useState<'clone' | 'heal' | 'blur'>(
    'heal'
  );
  const [brushSize, setBrushSize] = useState(20);
  const [editHistory, setEditHistory] = useState<EditPoint[]>([]);
  const [canUndo, setCanUndo] = useState(false);

  useEffect(() => {
    loadImage();
  }, [imageUrl]);

  const loadImage = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
    };
    img.src = imageUrl;
  }, [imageUrl]);

  const getMousePosition = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };

      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;

      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY,
      };
    },
    []
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      setIsEditing(true);
      const pos = getMousePosition(e);
      applyTool(pos.x, pos.y);
    },
    [getMousePosition, currentTool, brushSize]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isEditing) return;

      const pos = getMousePosition(e);
      applyTool(pos.x, pos.y);
    },
    [isEditing, getMousePosition, currentTool, brushSize]
  );

  const handleMouseUp = useCallback(() => {
    setIsEditing(false);
  }, []);

  const applyTool = useCallback(
    (x: number, y: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const editPoint: EditPoint = { x, y, type: currentTool, size: brushSize };

      switch (currentTool) {
        case 'heal':
          applyHealTool(ctx, x, y, brushSize);
          break;
        case 'clone':
          applyCloneTool(ctx, x, y, brushSize);
          break;
        case 'blur':
          applyBlurTool(ctx, x, y, brushSize);
          break;
      }

      setEditHistory((prev) => [...prev, editPoint]);
      setCanUndo(true);
    },
    [currentTool, brushSize]
  );

  const applyHealTool = useCallback(
    (ctx: CanvasRenderingContext2D, x: number, y: number, size: number) => {
      const imageData = ctx.getImageData(
        x - size,
        y - size,
        size * 2,
        size * 2
      );
      const data = imageData.data;

      // 简单的修复算法：使用周围像素的平均值
      for (let i = 0; i < data.length; i += 4) {
        const pixelX = (i / 4) % (size * 2);
        const pixelY = Math.floor(i / 4 / (size * 2));

        const distanceFromCenter = Math.sqrt(
          (pixelX - size) ** 2 + (pixelY - size) ** 2
        );

        if (distanceFromCenter <= size / 2) {
          // 获取周围像素的平均颜色
          const surroundingPixels = getSurroundingPixels(
            data,
            pixelX,
            pixelY,
            size * 2,
            size * 2
          );
          if (surroundingPixels.length > 0) {
            const avgR =
              surroundingPixels.reduce((sum, p) => sum + p.r, 0) /
              surroundingPixels.length;
            const avgG =
              surroundingPixels.reduce((sum, p) => sum + p.g, 0) /
              surroundingPixels.length;
            const avgB =
              surroundingPixels.reduce((sum, p) => sum + p.b, 0) /
              surroundingPixels.length;

            data[i] = avgR;
            data[i + 1] = avgG;
            data[i + 2] = avgB;
          }
        }
      }

      ctx.putImageData(imageData, x - size, y - size);
    },
    []
  );

  const applyCloneTool = useCallback(
    (ctx: CanvasRenderingContext2D, x: number, y: number, size: number) => {
      // 简单的克隆工具：从附近区域复制像素
      const sourceX = x + size * 2;
      const sourceY = y;

      if (sourceX + size < ctx.canvas.width) {
        const sourceImageData = ctx.getImageData(sourceX, sourceY, size, size);
        ctx.putImageData(sourceImageData, x - size / 2, y - size / 2);
      }
    },
    []
  );

  const applyBlurTool = useCallback(
    (ctx: CanvasRenderingContext2D, x: number, y: number, size: number) => {
      const imageData = ctx.getImageData(
        x - size,
        y - size,
        size * 2,
        size * 2
      );
      const data = imageData.data;
      const width = size * 2;
      const height = size * 2;

      // 应用高斯模糊
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const idx = (y * width + x) * 4;

          // 3x3 高斯核
          let r = 0,
            g = 0,
            b = 0;
          const kernel = [1, 2, 1, 2, 4, 2, 1, 2, 1];
          const kernelSum = 16;

          for (let ky = -1; ky <= 1; ky++) {
            for (let kx = -1; kx <= 1; kx++) {
              const kernelIdx = (ky + 1) * 3 + (kx + 1);
              const pixelIdx = ((y + ky) * width + (x + kx)) * 4;

              r += data[pixelIdx] * kernel[kernelIdx];
              g += data[pixelIdx + 1] * kernel[kernelIdx];
              b += data[pixelIdx + 2] * kernel[kernelIdx];
            }
          }

          data[idx] = r / kernelSum;
          data[idx + 1] = g / kernelSum;
          data[idx + 2] = b / kernelSum;
        }
      }

      ctx.putImageData(imageData, x - size, y - size);
    },
    []
  );

  const getSurroundingPixels = (
    data: Uint8ClampedArray,
    x: number,
    y: number,
    width: number,
    height: number
  ) => {
    const pixels: Array<{ r: number; g: number; b: number }> = [];

    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const nx = x + dx;
        const ny = y + dy;

        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
          const idx = (ny * width + nx) * 4;
          pixels.push({
            r: data[idx],
            g: data[idx + 1],
            b: data[idx + 2],
          });
        }
      }
    }

    return pixels;
  };

  const handleUndo = useCallback(() => {
    if (editHistory.length === 0) return;

    // 重新加载原始图像并重新应用除最后一个编辑外的所有编辑
    const canvas = canvasRef.current;
    if (!canvas) return;

    const newHistory = editHistory.slice(0, -1);
    setEditHistory(newHistory);
    setCanUndo(newHistory.length > 0);

    // 重新加载图像
    loadImage();

    // 重新应用编辑历史
    setTimeout(() => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      newHistory.forEach((edit) => {
        switch (edit.type) {
          case 'heal':
            applyHealTool(ctx, edit.x, edit.y, edit.size);
            break;
          case 'clone':
            applyCloneTool(ctx, edit.x, edit.y, edit.size);
            break;
          case 'blur':
            applyBlurTool(ctx, edit.x, edit.y, edit.size);
            break;
        }
      });
    }, 100);
  }, [editHistory, loadImage, applyHealTool, applyCloneTool, applyBlurTool]);

  const handleSave = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    onSave(imageData);
  }, [onSave]);

  const handleReset = useCallback(() => {
    setEditHistory([]);
    setCanUndo(false);
    loadImage();
  }, [loadImage]);

  return (
    <div className="flex flex-col space-y-4">
      {/* 工具栏 */}
      <div className="flex items-center justify-between rounded-lg bg-gray-100 p-4">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium">
              {t('watermark.edit.tool')}:
            </label>
            <select
              value={currentTool}
              onChange={(e) =>
                setCurrentTool(e.target.value as 'clone' | 'heal' | 'blur')
              }
              className="rounded-md border border-gray-300 px-3 py-1 text-sm"
            >
              <option value="heal">{t('watermark.edit.healTool')}</option>
              <option value="clone">{t('watermark.edit.cloneTool')}</option>
              <option value="blur">{t('watermark.edit.blurTool')}</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium">
              {t('watermark.edit.brushSize')}:
            </label>
            <input
              type="range"
              min="5"
              max="50"
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className="w-20"
            />
            <span className="text-sm text-gray-600">{brushSize}px</span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleUndo}
            disabled={!canUndo}
            className="rounded-md bg-gray-500 px-3 py-1 text-sm text-white hover:bg-gray-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t('watermark.edit.undo')}
          </button>
          <button
            onClick={handleReset}
            className="rounded-md bg-red-500 px-3 py-1 text-sm text-white hover:bg-red-600"
          >
            {t('watermark.edit.reset')}
          </button>
        </div>
      </div>

      {/* 画布区域 */}
      <div className="flex justify-center">
        <div className="relative overflow-hidden rounded-lg border border-gray-300">
          <canvas
            ref={canvasRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className="max-h-96 max-w-full cursor-crosshair"
            style={{ cursor: isEditing ? 'crosshair' : 'pointer' }}
          />

          {/* 工具提示 */}
          <div className="absolute left-2 top-2 rounded bg-black bg-opacity-70 px-2 py-1 text-xs text-white">
            {t('watermark.edit.toolHint', {
              tool: t(`watermark.edit.${currentTool}Tool`),
            })}
          </div>
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="flex justify-end space-x-3">
        <button
          onClick={onCancel}
          className="rounded-lg bg-gray-500 px-4 py-2 text-white hover:bg-gray-600"
        >
          {t('common.cancel')}
        </button>
        <button
          onClick={handleSave}
          className="rounded-lg bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
        >
          {t('common.save')}
        </button>
      </div>

      {/* 编辑说明 */}
      <div className="rounded-lg bg-blue-50 p-3 text-sm text-gray-600">
        <p className="mb-1 font-medium">{t('watermark.edit.instructions')}:</p>
        <ul className="list-inside list-disc space-y-1">
          <li>{t('watermark.edit.healInstruction')}</li>
          <li>{t('watermark.edit.cloneInstruction')}</li>
          <li>{t('watermark.edit.blurInstruction')}</li>
        </ul>
      </div>
    </div>
  );
}

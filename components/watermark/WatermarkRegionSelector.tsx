/**
 * Watermark Region Selector Component
 * Allows users to manually select and adjust watermark regions
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { WatermarkRegion } from '@/lib/services/watermark-detection';
import { useI18n } from '@/lib/i18n/hooks';

interface WatermarkRegionSelectorProps {
  imageUrl: string;
  regions: WatermarkRegion[];
  onRegionsChange: (regions: WatermarkRegion[]) => void;
  allowManualSelection?: boolean;
  className?: string;
}

interface SelectionState {
  isSelecting: boolean;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
}

interface ResizeHandle {
  regionId: string;
  handle: 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'e' | 'w';
}

export function WatermarkRegionSelector({
  imageUrl,
  regions,
  onRegionsChange,
  allowManualSelection = true,
  className = '',
}: WatermarkRegionSelectorProps) {
  const { t } = useI18n();
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageDimensions, setImageDimensions] = useState({
    width: 0,
    height: 0,
  });
  const [displayDimensions, setDisplayDimensions] = useState({
    width: 0,
    height: 0,
  });
  const [selectionState, setSelectionState] = useState<SelectionState | null>(
    null
  );
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const [resizeHandle, setResizeHandle] = useState<ResizeHandle | null>(null);
  const [tool, setTool] = useState<'select' | 'rectangle' | 'delete'>('select');

  useEffect(() => {
    const updateDimensions = () => {
      if (imageRef.current && containerRef.current) {
        const img = imageRef.current;
        setDisplayDimensions({
          width: img.clientWidth,
          height: img.clientHeight,
        });
      }
    };

    const resizeObserver = new ResizeObserver(updateDimensions);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => resizeObserver.disconnect();
  }, [imageLoaded]);

  const handleImageLoad = () => {
    if (imageRef.current) {
      setImageDimensions({
        width: imageRef.current.naturalWidth,
        height: imageRef.current.naturalHeight,
      });
      setImageLoaded(true);
    }
  };

  const getImageCoordinates = useCallback(
    (clientX: number, clientY: number) => {
      if (!imageRef.current || !imageLoaded) return { x: 0, y: 0 };

      const rect = imageRef.current.getBoundingClientRect();
      const scaleX = imageDimensions.width / displayDimensions.width;
      const scaleY = imageDimensions.height / displayDimensions.height;

      return {
        x: Math.max(
          0,
          Math.min(imageDimensions.width, (clientX - rect.left) * scaleX)
        ),
        y: Math.max(
          0,
          Math.min(imageDimensions.height, (clientY - rect.top) * scaleY)
        ),
      };
    },
    [imageLoaded, imageDimensions, displayDimensions]
  );

  const getDisplayCoordinates = useCallback(
    (imageX: number, imageY: number) => {
      if (
        !imageLoaded ||
        imageDimensions.width === 0 ||
        displayDimensions.width === 0
      ) {
        return { x: 0, y: 0 };
      }

      const scaleX = displayDimensions.width / imageDimensions.width;
      const scaleY = displayDimensions.height / imageDimensions.height;

      return {
        x: imageX * scaleX,
        y: imageY * scaleY,
      };
    },
    [imageLoaded, imageDimensions, displayDimensions]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (!allowManualSelection || !imageLoaded) return;

      const { x, y } = getImageCoordinates(e.clientX, e.clientY);

      if (tool === 'rectangle') {
        setSelectionState({
          isSelecting: true,
          startX: x,
          startY: y,
          currentX: x,
          currentY: y,
        });
      } else if (tool === 'select') {
        // Check if clicking on existing region
        const clickedRegion = regions.find(
          (region) =>
            x >= region.x &&
            x <= region.x + region.width &&
            y >= region.y &&
            y <= region.y + region.height
        );

        if (clickedRegion) {
          setSelectedRegionId(clickedRegion.id);
        } else {
          setSelectedRegionId(null);
        }
      }
    },
    [allowManualSelection, imageLoaded, getImageCoordinates, tool, regions]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!selectionState || !imageLoaded) return;

      const { x, y } = getImageCoordinates(e.clientX, e.clientY);

      setSelectionState((prev) =>
        prev
          ? {
              ...prev,
              currentX: x,
              currentY: y,
            }
          : null
      );
    },
    [selectionState, imageLoaded, getImageCoordinates]
  );

  const handleMouseUp = useCallback(() => {
    if (!selectionState || !imageLoaded) return;

    const { startX, startY, currentX, currentY } = selectionState;
    const minX = Math.min(startX, currentX);
    const minY = Math.min(startY, currentY);
    const width = Math.abs(currentX - startX);
    const height = Math.abs(currentY - startY);

    // Only create region if it's large enough
    if (width > 10 && height > 10) {
      const newRegion: WatermarkRegion = {
        id: `manual_${Date.now()}`,
        x: minX,
        y: minY,
        width,
        height,
        confidence: 1.0,
        type: 'unknown',
        description: 'Manually selected region',
      };

      onRegionsChange([...regions, newRegion]);
    }

    setSelectionState(null);
  }, [selectionState, imageLoaded, regions, onRegionsChange]);

  const deleteRegion = useCallback(
    (regionId: string) => {
      onRegionsChange(regions.filter((r) => r.id !== regionId));
      if (selectedRegionId === regionId) {
        setSelectedRegionId(null);
      }
    },
    [regions, onRegionsChange, selectedRegionId]
  );

  const updateRegion = useCallback(
    (regionId: string, updates: Partial<WatermarkRegion>) => {
      onRegionsChange(
        regions.map((r) => (r.id === regionId ? { ...r, ...updates } : r))
      );
    },
    [regions, onRegionsChange]
  );

  const getRegionStyle = (region: WatermarkRegion): React.CSSProperties => {
    if (
      !imageLoaded ||
      imageDimensions.width === 0 ||
      displayDimensions.width === 0
    ) {
      return { display: 'none' };
    }

    const { x, y } = getDisplayCoordinates(region.x, region.y);
    const scaleX = displayDimensions.width / imageDimensions.width;
    const scaleY = displayDimensions.height / imageDimensions.height;

    const isSelected = selectedRegionId === region.id;

    return {
      position: 'absolute',
      left: `${x}px`,
      top: `${y}px`,
      width: `${region.width * scaleX}px`,
      height: `${region.height * scaleY}px`,
      border: `2px ${isSelected ? 'solid' : 'dashed'} ${getRegionColor(region.type)}`,
      backgroundColor: `${getRegionColor(region.type)}20`,
      cursor: tool === 'delete' ? 'crosshair' : 'move',
      zIndex: isSelected ? 20 : 10,
    };
  };

  const getSelectionStyle = (): React.CSSProperties => {
    if (!selectionState || !imageLoaded) {
      return { display: 'none' };
    }

    const { startX, startY, currentX, currentY } = selectionState;
    const { x: startDisplayX, y: startDisplayY } = getDisplayCoordinates(
      startX,
      startY
    );
    const { x: currentDisplayX, y: currentDisplayY } = getDisplayCoordinates(
      currentX,
      currentY
    );

    const minX = Math.min(startDisplayX, currentDisplayX);
    const minY = Math.min(startDisplayY, currentDisplayY);
    const width = Math.abs(currentDisplayX - startDisplayX);
    const height = Math.abs(currentDisplayY - startDisplayY);

    return {
      position: 'absolute',
      left: `${minX}px`,
      top: `${minY}px`,
      width: `${width}px`,
      height: `${height}px`,
      border: '2px dashed #8b5cf6',
      backgroundColor: 'rgba(139, 92, 246, 0.1)',
      pointerEvents: 'none',
      zIndex: 30,
    };
  };

  const getRegionColor = (type: WatermarkRegion['type']): string => {
    switch (type) {
      case 'text':
        return '#ef4444';
      case 'logo':
        return '#3b82f6';
      case 'pattern':
        return '#10b981';
      default:
        return '#8b5cf6';
    }
  };

  const getRegionIcon = (type: WatermarkRegion['type']): string => {
    switch (type) {
      case 'text':
        return 'fas fa-font';
      case 'logo':
        return 'fas fa-image';
      case 'pattern':
        return 'fas fa-th';
      default:
        return 'fas fa-question';
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Toolbar */}
      {allowManualSelection && (
        <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-700">
              {t('watermark.selector.tools')}:
            </span>
            <div className="flex rounded-lg border border-gray-300 bg-white">
              <button
                onClick={() => setTool('select')}
                className={`px-3 py-1 text-sm ${
                  tool === 'select'
                    ? 'bg-purple-100 text-purple-700'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <i className="fas fa-mouse-pointer mr-1"></i>
                {t('watermark.selector.tools.select')}
              </button>
              <button
                onClick={() => setTool('rectangle')}
                className={`px-3 py-1 text-sm ${
                  tool === 'rectangle'
                    ? 'bg-purple-100 text-purple-700'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <i className="fas fa-square mr-1"></i>
                {t('watermark.selector.tools.rectangle')}
              </button>
              <button
                onClick={() => setTool('delete')}
                className={`px-3 py-1 text-sm ${
                  tool === 'delete'
                    ? 'bg-red-100 text-red-700'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <i className="fas fa-eraser mr-1"></i>
                {t('watermark.selector.tools.delete')}
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <span>
              {t('watermark.selector.regions')}: {regions.length}
            </span>
            {regions.length > 0 && (
              <button
                onClick={() => onRegionsChange([])}
                className="text-red-600 hover:text-red-700"
              >
                <i className="fas fa-trash mr-1"></i>
                {t('watermark.selector.clearAll')}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Image with regions */}
      <div ref={containerRef} className="relative inline-block">
        <img
          ref={imageRef}
          src={imageUrl}
          alt="Image with watermark regions"
          className="h-auto max-w-full cursor-crosshair"
          onLoad={handleImageLoad}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          draggable={false}
        />

        {/* Existing regions */}
        {imageLoaded &&
          regions.map((region) => {
            const isSelected = selectedRegionId === region.id;

            return (
              <div
                key={region.id}
                style={getRegionStyle(region)}
                onClick={(e) => {
                  e.stopPropagation();
                  if (tool === 'delete') {
                    deleteRegion(region.id);
                  } else if (tool === 'select') {
                    setSelectedRegionId(region.id);
                  }
                }}
                className="group"
              >
                {/* Region label */}
                <div
                  className={`absolute -top-6 left-0 rounded px-2 py-1 text-xs text-white ${
                    isSelected ? 'bg-gray-900' : 'bg-gray-700'
                  } whitespace-nowrap opacity-0 transition-opacity group-hover:opacity-100`}
                >
                  <i className={`${getRegionIcon(region.type)} mr-1`}></i>
                  {region.type} ({Math.round(region.confidence * 100)}%)
                </div>

                {/* Selection indicator */}
                {isSelected && (
                  <div className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-purple-500">
                    <i className="fas fa-check text-xs text-white"></i>
                  </div>
                )}

                {/* Delete button */}
                {tool === 'delete' && (
                  <div className="absolute inset-0 flex items-center justify-center rounded bg-red-500 bg-opacity-75">
                    <i className="fas fa-times text-xl text-white"></i>
                  </div>
                )}

                {/* Resize handles for selected region */}
                {isSelected && tool === 'select' && (
                  <>
                    {/* Corner handles */}
                    <div className="absolute -left-1 -top-1 h-3 w-3 cursor-nw-resize rounded-full border border-white bg-purple-500"></div>
                    <div className="absolute -right-1 -top-1 h-3 w-3 cursor-ne-resize rounded-full border border-white bg-purple-500"></div>
                    <div className="absolute -bottom-1 -left-1 h-3 w-3 cursor-sw-resize rounded-full border border-white bg-purple-500"></div>
                    <div className="absolute -bottom-1 -right-1 h-3 w-3 cursor-se-resize rounded-full border border-white bg-purple-500"></div>

                    {/* Edge handles */}
                    <div className="absolute -top-1 left-1/2 h-3 w-3 -translate-x-1/2 cursor-n-resize rounded-full border border-white bg-purple-500"></div>
                    <div className="absolute -bottom-1 left-1/2 h-3 w-3 -translate-x-1/2 cursor-s-resize rounded-full border border-white bg-purple-500"></div>
                    <div className="absolute -left-1 top-1/2 h-3 w-3 -translate-y-1/2 cursor-w-resize rounded-full border border-white bg-purple-500"></div>
                    <div className="absolute -right-1 top-1/2 h-3 w-3 -translate-y-1/2 cursor-e-resize rounded-full border border-white bg-purple-500"></div>
                  </>
                )}
              </div>
            );
          })}

        {/* Current selection */}
        {selectionState && <div style={getSelectionStyle()}></div>}

        {/* Instructions overlay */}
        {allowManualSelection && regions.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center rounded bg-black bg-opacity-50 p-4 text-center text-white">
            <div>
              <i className="fas fa-hand-pointer mb-2 text-2xl"></i>
              <p className="text-sm">
                {tool === 'rectangle'
                  ? t('watermark.selector.instructions.rectangle')
                  : tool === 'select'
                    ? t('watermark.selector.instructions.select')
                    : t('watermark.selector.instructions.delete')}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Region list */}
      {regions.length > 0 && (
        <div className="rounded-lg bg-gray-50 p-4">
          <h4 className="mb-3 text-sm font-medium text-gray-700">
            {t('watermark.selector.regionList')} ({regions.length})
          </h4>
          <div className="space-y-2">
            {regions.map((region, index) => (
              <div
                key={region.id}
                className={`flex items-center justify-between rounded p-2 text-sm ${
                  selectedRegionId === region.id
                    ? 'border border-purple-300 bg-purple-100'
                    : 'border border-gray-200 bg-white'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <div
                    className="h-4 w-4 rounded border-2"
                    style={{
                      borderColor: getRegionColor(region.type),
                      backgroundColor: `${getRegionColor(region.type)}40`,
                    }}
                  ></div>
                  <i
                    className={`${getRegionIcon(region.type)} text-gray-600`}
                  ></i>
                  <span className="font-medium text-gray-900">
                    {t('watermark.selector.region')} {index + 1}
                  </span>
                  <span className="text-gray-500">
                    ({region.width}×{region.height})
                  </span>
                  <span className="text-xs text-gray-400">
                    {Math.round(region.confidence * 100)}%
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() =>
                      setSelectedRegionId(
                        selectedRegionId === region.id ? null : region.id
                      )
                    }
                    className="text-purple-600 hover:text-purple-700"
                  >
                    <i className="fas fa-eye"></i>
                  </button>
                  <button
                    onClick={() => deleteRegion(region.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <i className="fas fa-trash"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

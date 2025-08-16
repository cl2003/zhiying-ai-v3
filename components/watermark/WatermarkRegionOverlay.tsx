/**
 * Watermark Region Overlay Component
 * Displays detected watermark regions on top of an image
 */

import React, { useState, useRef, useEffect } from 'react';
import { WatermarkRegion } from '@/lib/services/watermark-detection';

interface WatermarkRegionOverlayProps {
  imageUrl: string;
  regions: WatermarkRegion[];
  selectedRegions: WatermarkRegion[];
  onRegionSelect?: (region: WatermarkRegion) => void;
  onRegionDeselect?: (regionId: string) => void;
  onRegionToggle?: (region: WatermarkRegion) => void;
  showConfidence?: boolean;
  interactive?: boolean;
  className?: string;
}

export function WatermarkRegionOverlay({
  imageUrl,
  regions,
  selectedRegions,
  onRegionSelect,
  onRegionDeselect,
  onRegionToggle,
  showConfidence = true,
  interactive = true,
  className = '',
}: WatermarkRegionOverlayProps) {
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

  useEffect(() => {
    const updateDimensions = () => {
      if (imageRef.current && containerRef.current) {
        const img = imageRef.current;
        const container = containerRef.current;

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

  const handleRegionClick = (
    region: WatermarkRegion,
    event: React.MouseEvent
  ) => {
    if (!interactive) return;

    event.stopPropagation();

    if (onRegionToggle) {
      onRegionToggle(region);
    } else {
      const isSelected = selectedRegions.some((r) => r.id === region.id);
      if (isSelected && onRegionDeselect) {
        onRegionDeselect(region.id);
      } else if (!isSelected && onRegionSelect) {
        onRegionSelect(region);
      }
    }
  };

  const getRegionStyle = (region: WatermarkRegion): React.CSSProperties => {
    if (
      !imageLoaded ||
      imageDimensions.width === 0 ||
      displayDimensions.width === 0
    ) {
      return { display: 'none' };
    }

    const scaleX = displayDimensions.width / imageDimensions.width;
    const scaleY = displayDimensions.height / imageDimensions.height;

    const isSelected = selectedRegions.some((r) => r.id === region.id);

    return {
      position: 'absolute',
      left: `${region.x * scaleX}px`,
      top: `${region.y * scaleY}px`,
      width: `${region.width * scaleX}px`,
      height: `${region.height * scaleY}px`,
      border: `2px ${isSelected ? 'solid' : 'dashed'} ${getRegionColor(region.type)}`,
      backgroundColor: `${getRegionColor(region.type)}20`,
      cursor: interactive ? 'pointer' : 'default',
      transition: 'all 0.2s ease',
      zIndex: isSelected ? 20 : 10,
    };
  };

  const getRegionColor = (type: WatermarkRegion['type']): string => {
    switch (type) {
      case 'text':
        return '#ef4444'; // red
      case 'logo':
        return '#3b82f6'; // blue
      case 'pattern':
        return '#10b981'; // green
      default:
        return '#8b5cf6'; // purple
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
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      <img
        ref={imageRef}
        src={imageUrl}
        alt="Image with watermark regions"
        className="h-auto max-w-full"
        onLoad={handleImageLoad}
      />

      {imageLoaded &&
        regions.map((region) => {
          const isSelected = selectedRegions.some((r) => r.id === region.id);

          return (
            <div
              key={region.id}
              style={getRegionStyle(region)}
              onClick={(e) => handleRegionClick(region, e)}
              className={`group ${interactive ? 'hover:shadow-lg' : ''}`}
              title={
                region.description ||
                `${region.type} watermark (${Math.round(region.confidence * 100)}% confidence)`
              }
            >
              {/* Region label */}
              <div
                className={`absolute -top-6 left-0 rounded px-2 py-1 text-xs text-white ${
                  isSelected ? 'bg-gray-900' : 'bg-gray-700'
                } whitespace-nowrap opacity-0 transition-opacity group-hover:opacity-100`}
              >
                <i className={`${getRegionIcon(region.type)} mr-1`}></i>
                {region.type}
                {showConfidence && (
                  <span className="ml-1">
                    ({Math.round(region.confidence * 100)}%)
                  </span>
                )}
              </div>

              {/* Selection indicator */}
              {isSelected && (
                <div className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-green-500">
                  <i className="fas fa-check text-xs text-white"></i>
                </div>
              )}

              {/* Region type icon */}
              <div
                className={`absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full text-xs text-white ${
                  isSelected ? 'bg-gray-900' : 'bg-gray-700'
                } opacity-75`}
              >
                <i className={getRegionIcon(region.type)}></i>
              </div>
            </div>
          );
        })}

      {/* Legend */}
      {regions.length > 0 && (
        <div className="absolute bottom-2 left-2 space-y-1 rounded bg-black bg-opacity-75 p-2 text-xs text-white">
          <div className="mb-1 font-semibold">Detected Watermarks:</div>
          {[...new Set(regions.map((r) => r.type))].map((type) => (
            <div key={type} className="flex items-center space-x-2">
              <div
                className="h-3 w-3 rounded-sm border-2"
                style={{
                  borderColor: getRegionColor(type),
                  backgroundColor: `${getRegionColor(type)}40`,
                }}
              ></div>
              <i className={`${getRegionIcon(type)} w-3`}></i>
              <span className="capitalize">{type}</span>
              <span className="text-gray-300">
                ({regions.filter((r) => r.type === type).length})
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Instructions */}
      {interactive && regions.length > 0 && (
        <div className="absolute right-2 top-2 max-w-48 rounded bg-black bg-opacity-75 p-2 text-xs text-white">
          <div className="mb-1 font-semibold">Instructions:</div>
          <div>Click regions to select/deselect them for removal</div>
        </div>
      )}
    </div>
  );
}

// Simplified version for just showing regions without interaction
export function WatermarkRegionDisplay({
  imageUrl,
  regions,
  className = '',
}: {
  imageUrl: string;
  regions: WatermarkRegion[];
  className?: string;
}) {
  return (
    <WatermarkRegionOverlay
      imageUrl={imageUrl}
      regions={regions}
      selectedRegions={[]}
      interactive={false}
      className={className}
    />
  );
}

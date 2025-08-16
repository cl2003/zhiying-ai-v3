/**
 * Watermark Processing Hook
 * Handles watermark detection and removal operations
 */

import { useState, useCallback } from 'react';
import {
  WatermarkDetectionResult,
  WatermarkRegion,
  DetectionOptions,
} from '@/lib/services/watermark-detection';
import {
  RemovalResult,
  RemovalOptions,
  RemovalProgress,
} from '@/lib/services/watermark-removal';

export interface WatermarkProcessingState {
  // Detection state
  isDetecting: boolean;
  detectionResult: WatermarkDetectionResult | null;
  detectionError: string | null;

  // Removal state
  isRemoving: boolean;
  removalResult: RemovalResult | null;
  removalProgress: RemovalProgress | null;
  removalError: string | null;

  // General state
  selectedRegions: WatermarkRegion[];
  processedImageUrl: string | null;
}

export interface WatermarkProcessingActions {
  detectWatermarks: (
    file: File,
    options?: Partial<DetectionOptions>
  ) => Promise<void>;
  removeWatermarks: (
    file: File,
    regions: WatermarkRegion[],
    options?: Partial<RemovalOptions>
  ) => Promise<void>;
  selectRegion: (region: WatermarkRegion) => void;
  deselectRegion: (regionId: string) => void;
  toggleRegionSelection: (region: WatermarkRegion) => void;
  clearSelection: () => void;
  reset: () => void;
}

const initialState: WatermarkProcessingState = {
  isDetecting: false,
  detectionResult: null,
  detectionError: null,
  isRemoving: false,
  removalResult: null,
  removalProgress: null,
  removalError: null,
  selectedRegions: [],
  processedImageUrl: null,
};

export function useWatermarkProcessing(): WatermarkProcessingState &
  WatermarkProcessingActions {
  const [state, setState] = useState<WatermarkProcessingState>(initialState);

  const detectWatermarks = useCallback(
    async (file: File, options: Partial<DetectionOptions> = {}) => {
      setState((prev) => ({
        ...prev,
        isDetecting: true,
        detectionError: null,
        detectionResult: null,
      }));

      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('options', JSON.stringify(options));

        const response = await fetch('/api/watermark/detect', {
          method: 'POST',
          body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Detection failed');
        }

        setState((prev) => ({
          ...prev,
          isDetecting: false,
          detectionResult: data.data,
          selectedRegions: [], // Reset selection when new detection is done
        }));
      } catch (error) {
        setState((prev) => ({
          ...prev,
          isDetecting: false,
          detectionError:
            error instanceof Error ? error.message : 'Detection failed',
        }));
      }
    },
    []
  );

  const removeWatermarks = useCallback(
    async (
      file: File,
      regions: WatermarkRegion[],
      options: Partial<RemovalOptions> = {}
    ) => {
      setState((prev) => ({
        ...prev,
        isRemoving: true,
        removalError: null,
        removalResult: null,
        removalProgress: null,
      }));

      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append(
          'requestData',
          JSON.stringify({
            regions,
            ...options,
          })
        );

        const response = await fetch('/api/watermark/remove', {
          method: 'POST',
          body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Removal failed');
        }

        setState((prev) => ({
          ...prev,
          isRemoving: false,
          removalResult: data.data,
          processedImageUrl: data.data.processedImageUrl,
        }));
      } catch (error) {
        setState((prev) => ({
          ...prev,
          isRemoving: false,
          removalError:
            error instanceof Error ? error.message : 'Removal failed',
        }));
      }
    },
    []
  );

  const selectRegion = useCallback((region: WatermarkRegion) => {
    setState((prev) => ({
      ...prev,
      selectedRegions: [
        ...prev.selectedRegions.filter((r) => r.id !== region.id),
        region,
      ],
    }));
  }, []);

  const deselectRegion = useCallback((regionId: string) => {
    setState((prev) => ({
      ...prev,
      selectedRegions: prev.selectedRegions.filter((r) => r.id !== regionId),
    }));
  }, []);

  const toggleRegionSelection = useCallback((region: WatermarkRegion) => {
    setState((prev) => {
      const isSelected = prev.selectedRegions.some((r) => r.id === region.id);
      if (isSelected) {
        return {
          ...prev,
          selectedRegions: prev.selectedRegions.filter(
            (r) => r.id !== region.id
          ),
        };
      } else {
        return {
          ...prev,
          selectedRegions: [...prev.selectedRegions, region],
        };
      }
    });
  }, []);

  const clearSelection = useCallback(() => {
    setState((prev) => ({
      ...prev,
      selectedRegions: [],
    }));
  }, []);

  const reset = useCallback(() => {
    setState(initialState);
  }, []);

  return {
    ...state,
    detectWatermarks,
    removeWatermarks,
    selectRegion,
    deselectRegion,
    toggleRegionSelection,
    clearSelection,
    reset,
  };
}

// Helper hook for watermark processing with quota management
export function useWatermarkProcessingWithQuota() {
  const processing = useWatermarkProcessing();
  const [quotaUsed, setQuotaUsed] = useState(0);
  const [dailyLimit] = useState(10); // This would come from user context

  const processWithQuotaCheck = useCallback(
    async (
      file: File,
      regions: WatermarkRegion[],
      options?: Partial<RemovalOptions>
    ) => {
      if (quotaUsed >= dailyLimit) {
        throw new Error('Daily quota exceeded. Please upgrade to continue.');
      }

      await processing.removeWatermarks(file, regions, options);

      if (processing.removalResult?.success) {
        setQuotaUsed((prev) => prev + 1);
      }
    },
    [processing, quotaUsed, dailyLimit]
  );

  return {
    ...processing,
    processWithQuotaCheck,
    quotaUsed,
    quotaRemaining: Math.max(0, dailyLimit - quotaUsed),
    dailyLimit,
    isQuotaExceeded: quotaUsed >= dailyLimit,
  };
}

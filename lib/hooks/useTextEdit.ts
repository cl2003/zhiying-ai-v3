import { useState, useCallback } from 'react';
import { TextEditOperation, TEXT_EDIT_TYPE } from '@/lib/constants/text-edit';

interface DetectedText {
  id: string;
  text: string;
  position: { top: string; left: string; width: string; height: string };
  confidence: number;
  bbox: number[];
  isModified?: boolean; // 标记是否被修改过
}

interface ProcessingOptions {
  fontMatchAccuracy?: number;
  textRemovalPrecision?: number;
  backgroundBlending?: number;
  autoFontDetection?: boolean;
  preserveTextStyle?: boolean;
  smartInpainting?: boolean;
}

interface UseTextEditResult {
  // 状态
  isDetecting: boolean;
  isProcessing: boolean;
  detectedTexts: DetectedText[];
  selectedTextId: string | null;
  editOperations: TextEditOperation[];

  // 方法
  detectText: (file: File) => Promise<void>;
  selectText: (textId: string) => void;
  addEditOperation: (operation: TextEditOperation) => void;
  removeEditOperation: (operationId: string) => void;
  updateEditOperation: (
    operationId: string,
    updates: Partial<TextEditOperation>
  ) => void;
  processTextEdit: (
    file: File,
    options?: ProcessingOptions
  ) => Promise<string | null>;
  clearOperations: () => void;

  // 便捷方法
  replaceText: (textId: string, newText: string, style?: any) => void;
  addText: (
    position: { x: number; y: number; width: number; height: number },
    text: string,
    style?: any
  ) => void;
  deleteText: (textId: string) => void;

  // 状态
  error: string | null;
  currentEditingText: DetectedText | null;
}

export function useTextEdit(): UseTextEditResult {
  const [isDetecting, setIsDetecting] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [detectedTexts, setDetectedTexts] = useState<DetectedText[]>([]);
  const [selectedTextId, setSelectedTextId] = useState<string | null>(null);
  const [editOperations, setEditOperations] = useState<TextEditOperation[]>([]);
  const [error, setError] = useState<string | null>(null);

  const currentEditingText =
    detectedTexts.find((text) => text.id === selectedTextId) || null;

  const detectText = useCallback(async (file: File) => {
    setIsDetecting(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('languages', 'ch_sim,en');

      const response = await fetch('/api/text-edit/detect', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setDetectedTexts(data.results);
        setError(null);
      } else {
        throw new Error(data.error || '文字识别失败');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '文字识别失败';
      setError(errorMessage);
      console.error('Text detection error:', err);
    } finally {
      setIsDetecting(false);
    }
  }, []);

  const selectText = useCallback((textId: string) => {
    setSelectedTextId(textId);
  }, []);

  const addEditOperation = useCallback((operation: TextEditOperation) => {
    setEditOperations((prev) => [...prev, operation]);
  }, []);

  const removeEditOperation = useCallback((operationId: string) => {
    setEditOperations((prev) => prev.filter((op) => op.id !== operationId));
  }, []);

  const updateEditOperation = useCallback(
    (operationId: string, updates: Partial<TextEditOperation>) => {
      setEditOperations((prev) =>
        prev.map((op) => (op.id === operationId ? { ...op, ...updates } : op))
      );
    },
    []
  );

  const processTextEdit = useCallback(
    async (
      file: File,
      options: ProcessingOptions = {}
    ): Promise<string | null> => {
      if (editOperations.length === 0) {
        setError('没有编辑操作需要处理');
        return null;
      }

      setIsProcessing(true);
      setError(null);

      try {
        const formData = new FormData();
        formData.append('image', file);
        formData.append('editData', JSON.stringify(editOperations));

        // 添加处理选项
        Object.entries(options).forEach(([key, value]) => {
          formData.append(key, String(value));
        });

        const response = await fetch('/api/text-edit/process', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (data.success) {
          setError(null);
          return data.result_url;
        } else {
          throw new Error(data.error || '文字编辑处理失败');
        }
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : '文字编辑处理失败';
        setError(errorMessage);
        console.error('Text processing error:', err);
        return null;
      } finally {
        setIsProcessing(false);
      }
    },
    [editOperations]
  );

  const clearOperations = useCallback(() => {
    setEditOperations([]);
    setSelectedTextId(null);
  }, []);

  // 便捷方法
  const replaceText = useCallback(
    (textId: string, newText: string, style?: any) => {
      const targetText = detectedTexts.find((text) => text.id === textId);
      if (!targetText) return;

      // 更新detectedTexts中的文字内容，以便在UI中显示修改后的文字
      setDetectedTexts((prev) =>
        prev.map((text) =>
          text.id === textId
            ? { ...text, text: newText, isModified: true }
            : text
        )
      );

      const operation: TextEditOperation = {
        id: `replace_${textId}_${Date.now()}`,
        type: TEXT_EDIT_TYPE.REPLACE,
        originalText: targetText.text,
        newText,
        position: {
          x: targetText.bbox[0],
          y: targetText.bbox[1],
          width: targetText.bbox[2] - targetText.bbox[0],
          height: targetText.bbox[3] - targetText.bbox[1],
        },
        bbox: targetText.bbox, // 添加bbox信息供后端处理使用
        style,
      };

      addEditOperation(operation);
    },
    [detectedTexts, addEditOperation]
  );

  const addText = useCallback(
    (
      position: { x: number; y: number; width: number; height: number },
      text: string,
      style?: any
    ) => {
      const operation: TextEditOperation = {
        id: `add_${Date.now()}`,
        type: TEXT_EDIT_TYPE.ADD,
        newText: text,
        position,
        style,
      };

      addEditOperation(operation);
    },
    [addEditOperation]
  );

  const deleteText = useCallback(
    (textId: string) => {
      const targetText = detectedTexts.find((text) => text.id === textId);
      if (!targetText) return;

      const operation: TextEditOperation = {
        id: `delete_${textId}_${Date.now()}`,
        type: TEXT_EDIT_TYPE.DELETE,
        originalText: targetText.text,
        position: {
          x: targetText.bbox[0],
          y: targetText.bbox[1],
          width: targetText.bbox[2] - targetText.bbox[0],
          height: targetText.bbox[3] - targetText.bbox[1],
        },
      };

      addEditOperation(operation);
    },
    [detectedTexts, addEditOperation]
  );

  return {
    // 状态
    isDetecting,
    isProcessing,
    detectedTexts,
    selectedTextId,
    editOperations,
    error,
    currentEditingText,

    // 方法
    detectText,
    selectText,
    addEditOperation,
    removeEditOperation,
    updateEditOperation,
    processTextEdit,
    clearOperations,

    // 便捷方法
    replaceText,
    addText,
    deleteText,
  };
}

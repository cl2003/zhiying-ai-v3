import { NextRequest, NextResponse } from 'next/server';
import { TextEditOperation } from '@/lib/constants/text-edit';

// Python服务配置
const PYTHON_SERVICE_URL =
  process.env.PYTHON_SERVICE_URL || 'http://127.0.0.1:8000';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('image') as File;
    const editDataStr = formData.get('editData') as string;
    const fontMatchAccuracy = formData.get('fontMatchAccuracy') as string;
    const textRemovalPrecision = formData.get('textRemovalPrecision') as string;
    const backgroundBlending = formData.get('backgroundBlending') as string;
    const autoFontDetection = formData.get('autoFontDetection') as string;
    const preserveTextStyle = formData.get('preserveTextStyle') as string;
    const smartInpainting = formData.get('smartInpainting') as string;

    if (!file || !editDataStr) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    const editData: TextEditOperation[] = JSON.parse(editDataStr);

    const options = {
      fontMatchAccuracy: parseInt(fontMatchAccuracy) || 85,
      textRemovalPrecision: parseInt(textRemovalPrecision) || 90,
      backgroundBlending: parseInt(backgroundBlending) || 80,
      autoFontDetection: autoFontDetection === 'true',
      preserveTextStyle: preserveTextStyle === 'true',
      smartInpainting: smartInpainting === 'true',
    };

    // 直接调用Python服务进行处理
    return await tryPythonService(file, editData, options);
  } catch (error) {
    console.error('Text processing error:', error);
    return NextResponse.json(
      {
        error: 'Text processing failed',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

async function tryPythonService(
  file: File,
  editData: TextEditOperation[],
  options: any
) {
  try {
    // 检查Python服务是否可用
    const healthCheck = await fetch(`${PYTHON_SERVICE_URL}/health`, {
      method: 'GET',
      signal: AbortSignal.timeout(5000),
    });

    if (!healthCheck.ok) {
      throw new Error('Python service not available');
    }

    // 调用Python服务进行文字编辑
    const pythonFormData = new FormData();
    pythonFormData.append('image', file);
    pythonFormData.append('editData', JSON.stringify(editData));

    // 添加其他参数
    Object.entries(options).forEach(([key, value]) => {
      pythonFormData.append(key, String(value));
    });

    const response = await fetch(`${PYTHON_SERVICE_URL}/api/process`, {
      method: 'POST',
      body: pythonFormData,
    });

    if (!response.ok) {
      throw new Error(`Python service error: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json({
      ...data,
      mode: 'python_service',
    });
  } catch (error) {
    console.warn('Python服务也不可用，使用模拟处理:', error);
    return getMockProcessingResult(editData, options);
  }
}

function getMockProcessingResult(editData: TextEditOperation[], options: any) {
  // 模拟处理结果（当服务不可用时使用）
  const mockResult = {
    success: true,
    result_url: '/api/mock/processed-image.jpg',
    operations: editData,
    detected_texts: [
      {
        id: '1',
        text: '示例处理结果',
        position: { top: '20%', left: '15%', width: '200px', height: '40px' },
        confidence: 0.95,
      },
    ],
    processing_time: 3000,
    mode: 'mock',
    message: '使用模拟数据 - 服务不可用',
    options_used: options,
  };

  return NextResponse.json(mockResult);
}

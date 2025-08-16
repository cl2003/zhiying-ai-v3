import { NextRequest, NextResponse } from 'next/server';
import { textEditService } from '@/lib/services/text-edit';

// Python服务配置
const PYTHON_SERVICE_URL =
  process.env.PYTHON_SERVICE_URL || 'http://127.0.0.1:8000';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('image') as File;
    const ocrType = formData.get('ocrType') as string;
    const languages = formData.get('languages') as string;

    if (!file) {
      return NextResponse.json(
        { error: 'No image file provided' },
        { status: 400 }
      );
    }

    try {
      // 首先尝试使用百度OCR服务进行文字识别
      const result = await textEditService.detectText(file);

      if (result.success) {
        return NextResponse.json({
          success: true,
          results: result.results,
          totalDetected: result.results.length,
          mode: 'baidu_ocr',
          ocrType: result.usedOCRType,
          confidence: result.confidence,
          message: '百度OCR识别成功',
        });
      } else {
        console.warn('百度OCR识别失败，尝试Python服务:', result.error);
        // 如果百度OCR失败，尝试Python服务
        return await tryPythonService(formData);
      }
    } catch (error) {
      console.warn('百度OCR服务异常，尝试Python服务:', error);
      // 如果百度OCR异常，尝试Python服务
      return await tryPythonService(formData);
    }
  } catch (error) {
    console.error('Text detection error:', error);
    return NextResponse.json(
      {
        error: 'Text detection failed',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

async function tryPythonService(formData: FormData) {
  try {
    // 检查Python服务是否可用
    const healthCheck = await fetch(`${PYTHON_SERVICE_URL}/health`, {
      method: 'GET',
      signal: AbortSignal.timeout(5000),
    });

    if (!healthCheck.ok) {
      throw new Error('Python service not available');
    }

    // 调用Python服务进行文字检测
    const pythonFormData = new FormData();
    pythonFormData.append('image', formData.get('image') as File);
    pythonFormData.append(
      'languages',
      formData.get('languages') || 'ch_sim,en'
    );

    const response = await fetch(`${PYTHON_SERVICE_URL}/api/detect`, {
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
    console.warn('Python服务也不可用，使用模拟数据:', error);
    return getMockDetectionResults();
  }
}

function getMockDetectionResults() {
  // 模拟检测结果（当Python服务不可用时使用）
  const mockResults = [
    {
      id: '1',
      text: '这是示例文字',
      position: { top: '20%', left: '15%', width: '200px', height: '40px' },
      confidence: 0.95,
      bbox: [150, 200, 350, 240],
    },
    {
      id: '2',
      text: '可以直接编辑',
      position: { top: '35%', left: '25%', width: '180px', height: '35px' },
      confidence: 0.92,
      bbox: [250, 350, 430, 385],
    },
    {
      id: '3',
      text: 'AI智能匹配字体',
      position: { top: '50%', left: '20%', width: '220px', height: '38px' },
      confidence: 0.98,
      bbox: [200, 500, 420, 538],
    },
    {
      id: '4',
      text: '效果自然真实',
      position: { top: '65%', left: '30%', width: '160px', height: '32px' },
      confidence: 0.89,
      bbox: [300, 650, 460, 682],
    },
    {
      id: '5',
      text: '点击即可修改',
      position: { top: '80%', left: '40%', width: '170px', height: '30px' },
      confidence: 0.94,
      bbox: [400, 800, 570, 830],
    },
  ];

  return NextResponse.json({
    success: true,
    results: mockResults,
    totalDetected: mockResults.length,
    mode: 'mock',
    message: 'Using mock data - Python service not available',
  });
}

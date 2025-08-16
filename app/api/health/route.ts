import { NextRequest, NextResponse } from 'next/server';
import { AIWatermarkRemovalService } from '@/lib/services/ai-watermark-removal';

export async function GET() {
  // 检查API密钥状态
  const apiKeys = AIWatermarkRemovalService.validateApiKeys();

  // 特别检查Replicate token
  const replicateToken = process.env.REPLICATE_API_TOKEN;
  const hasValidReplicateToken = replicateToken && replicateToken.length > 0;

  return NextResponse.json({
    success: true,
    data: {
      status: 'ok',
      message: '智影AI助手服务正常运行',
      timestamp: new Date().toISOString(),
      version: '3.0.0',
      apiKeys: {
        huggingface: apiKeys.huggingface || false,
        replicate: hasValidReplicateToken,
        openai: apiKeys.openai || false,
      },
      aiConfig: {
        primaryProvider: hasValidReplicateToken
          ? 'replicate'
          : apiKeys.huggingface
            ? 'huggingface'
            : 'local',
        method: hasValidReplicateToken
          ? 'ldm'
          : apiKeys.huggingface
            ? 'lama'
            : 'inpainting',
        quality: 'balanced',
      },
      features: {
        aiWatermarkRemoval: hasValidReplicateToken || apiKeys.huggingface,
        basicProcessing: true,
        translation: true,
        textEditing: true,
      },
    },
  });
}

export async function POST() {
  return NextResponse.json({
    status: 'ok',
    message: 'API 服务可用',
  });
}

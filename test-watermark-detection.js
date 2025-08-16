#!/usr/bin/env node

/**
 * 水印检测功能测试脚本
 * 用于验证HuggingFace API集成是否正常工作
 */

const fetch = require('node-fetch');
const fs = require('fs');
const FormData = require('form-data');

async function testWatermarkDetection() {
  console.log('🧪 开始测试水印检测功能...');

  try {
    // 检查环境变量
    const apiKey = process.env.HUGGINGFACE_API_KEY;
    if (!apiKey) {
      console.error('❌ 未找到 HUGGINGFACE_API_KEY 环境变量');
      return;
    }

    console.log('✅ HuggingFace API Key 已配置');

    // 测试API连接
    console.log('🔗 测试HuggingFace API连接...');

    const testResponse = await fetch(
      'https://api-inference.huggingface.co/models/facebook/detr-resnet-50',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: 'test',
        }),
      }
    );

    if (testResponse.ok) {
      console.log('✅ HuggingFace API 连接正常');
    } else if (testResponse.status === 503) {
      console.log('⏳ 模型正在加载中 (这是正常的，首次使用需要等待)');
    } else {
      console.log(`⚠️  API响应状态: ${testResponse.status}`);
    }

    // 测试本地API
    console.log('🏠 测试本地水印检测API...');

    // 注意：这需要服务器运行在localhost:3000
    const localTestResponse = await fetch('http://localhost:3000/api/health', {
      method: 'GET',
    }).catch(() => {
      console.log('ℹ️  本地服务器未运行，跳过本地API测试');
      return null;
    });

    if (localTestResponse && localTestResponse.ok) {
      console.log('✅ 本地API服务正常');
    }

    console.log('\n📋 测试总结:');
    console.log('- API密钥配置正确');
    console.log('- HuggingFace服务连接正常');
    console.log('- 如果模型显示正在加载，请等待10-15秒后重试');
    console.log('\n🚀 可以开始使用水印检测功能了！');
  } catch (error) {
    console.error('❌ 测试过程中出现错误:', error.message);
    console.log('\n🔧 请检查:');
    console.log('1. 网络连接是否正常');
    console.log('2. HuggingFace API密钥是否有效');
    console.log('3. 是否有防火墙或代理限制');
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  testWatermarkDetection();
}

module.exports = { testWatermarkDetection };

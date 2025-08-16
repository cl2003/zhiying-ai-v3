#!/usr/bin/env node

/**
 * HuggingFace 模型权限验证脚本
 * 用于测试API密钥和模型访问权限
 */

const HUGGINGFACE_API_KEY =
  process.env.HUGGINGFACE_API_KEY || 'your_api_key_here';

// 需要测试的模型列表
const MODELS_TO_TEST = [
  {
    name: 'DETR对象检测模型',
    model: 'facebook/detr-resnet-50',
    required: true,
    description: '用于检测Logo和图形水印',
  },
  {
    name: 'Stable Diffusion修复模型',
    model: 'runwayml/stable-diffusion-inpainting',
    required: true,
    description: '用于AI去水印和图像修复',
  },
  {
    name: 'TrOCR文本识别模型',
    model: 'microsoft/trocr-base-printed',
    required: false,
    description: '用于识别文字水印内容',
  },
  {
    name: 'SAM图像分割模型',
    model: 'facebook/sam-vit-base',
    required: false,
    description: '用于精确水印区域分割',
  },
];

/**
 * 测试单个模型的访问权限
 */
async function testModelAccess(modelInfo) {
  const { name, model, required, description } = modelInfo;

  try {
    console.log(`\n🔍 测试 ${name}...`);
    console.log(`   模型: ${model}`);
    console.log(`   用途: ${description}`);
    console.log(`   必需: ${required ? '是' : '否'}`);

    // 发送测试请求
    const response = await fetch(
      `https://api-inference.huggingface.co/models/${model}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${HUGGINGFACE_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: 'test',
        }),
      }
    );

    const result = await response.json();

    if (response.ok) {
      console.log(`   ✅ 状态: 可访问`);
      if (result.error && result.error.includes('loading')) {
        console.log(`   ⏳ 注意: 模型正在加载中，首次使用可能需要等待`);
      }
      return { success: true, model, name };
    } else {
      console.log(`   ❌ 状态: 访问失败`);
      console.log(`   错误: ${result.error || response.statusText}`);

      if (response.status === 403) {
        console.log(
          `   💡 建议: 请访问 https://huggingface.co/${model} 并接受使用条款`
        );
      } else if (response.status === 401) {
        console.log(`   💡 建议: 请检查API密钥是否正确`);
      }

      return {
        success: false,
        model,
        name,
        error: result.error || response.statusText,
      };
    }
  } catch (error) {
    console.log(`   ❌ 状态: 网络错误`);
    console.log(`   错误: ${error.message}`);
    return { success: false, model, name, error: error.message };
  }
}

/**
 * 测试API密钥有效性
 */
async function testApiKey() {
  console.log('🔑 测试API密钥有效性...');

  try {
    const response = await fetch('https://huggingface.co/api/whoami', {
      headers: {
        Authorization: `Bearer ${HUGGINGFACE_API_KEY}`,
      },
    });

    if (response.ok) {
      const userInfo = await response.json();
      console.log(`   ✅ API密钥有效`);
      console.log(`   👤 用户: ${userInfo.name || userInfo.id}`);
      console.log(`   📧 邮箱: ${userInfo.email || '未公开'}`);
      return true;
    } else {
      console.log(`   ❌ API密钥无效`);
      console.log(`   错误: ${response.status} ${response.statusText}`);
      return false;
    }
  } catch (error) {
    console.log(`   ❌ 网络错误: ${error.message}`);
    return false;
  }
}

/**
 * 主测试函数
 */
async function runPermissionTest() {
  console.log('🚀 HuggingFace 模型权限验证开始');
  console.log('='.repeat(50));

  // 测试API密钥
  const keyValid = await testApiKey();
  if (!keyValid) {
    console.log('\n❌ API密钥验证失败，请检查配置');
    return;
  }

  // 测试模型访问权限
  console.log('\n📋 开始测试模型访问权限...');
  const results = [];

  for (const modelInfo of MODELS_TO_TEST) {
    const result = await testModelAccess(modelInfo);
    results.push(result);

    // 避免请求过于频繁
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  // 汇总结果
  console.log('\n📊 测试结果汇总:');
  console.log('='.repeat(50));

  const successful = results.filter((r) => r.success);
  const failed = results.filter((r) => !r.success);

  console.log(`✅ 可访问模型: ${successful.length}/${results.length}`);
  successful.forEach((r) => {
    console.log(`   - ${r.name}`);
  });

  if (failed.length > 0) {
    console.log(`\n❌ 无法访问的模型: ${failed.length}`);
    failed.forEach((r) => {
      console.log(`   - ${r.name}: ${r.error}`);
    });
  }

  // 给出建议
  console.log('\n💡 下一步建议:');
  if (failed.length === 0) {
    console.log('   🎉 所有模型都可以正常访问！您可以开始使用AI去水印功能了。');
  } else {
    console.log(
      '   1. 对于403错误的模型，请访问对应的HuggingFace页面并接受使用条款'
    );
    console.log('   2. 对于401错误，请检查API密钥权限设置');
    console.log('   3. 对于加载中的模型，请耐心等待几分钟后重试');
    console.log('   4. 确保您的HuggingFace账户已验证邮箱');
  }

  console.log('\n🔗 有用的链接:');
  console.log('   - HuggingFace设置: https://huggingface.co/settings');
  console.log('   - Token管理: https://huggingface.co/settings/tokens');
  console.log('   - API文档: https://huggingface.co/docs/api-inference');
}

// 如果作为脚本直接运行
if (require.main === module) {
  runPermissionTest().catch(console.error);
}

module.exports = { testModelAccess, testApiKey, runPermissionTest };

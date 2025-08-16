/**
 * 简化版HuggingFace权限测试 - 使用内置模块
 */

const https = require('https');

const API_KEY = process.env.HUGGINGFACE_API_KEY || 'your_api_key_here';

function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const req = https.request(
      url,
      {
        method: options.method || 'GET',
        headers: options.headers || {},
        timeout: 10000,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            const jsonData = data ? JSON.parse(data) : null;
            resolve({
              status: res.statusCode,
              data: jsonData,
              ok: res.statusCode >= 200 && res.statusCode < 300,
            });
          } catch (e) {
            resolve({
              status: res.statusCode,
              data: data,
              ok: res.statusCode >= 200 && res.statusCode < 300,
            });
          }
        });
      }
    );

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    req.end();
  });
}

async function testBasicAccess() {
  console.log('🔑 测试HuggingFace API基础访问...\n');

  try {
    const response = await makeRequest('https://huggingface.co/api/whoami', {
      headers: {
        Authorization: `Bearer ${API_KEY}`,
      },
    });

    if (response.ok) {
      const userInfo = response.data;
      console.log('✅ API密钥验证成功！');
      console.log(`   用户: ${userInfo?.name || userInfo?.id || '未知'}`);
      console.log(`   类型: ${userInfo?.type || '个人账户'}`);
      return true;
    } else {
      console.log(`❌ API密钥验证失败: ${response.status}`);
      return false;
    }
  } catch (error) {
    console.log(`❌ 网络错误: ${error.message}`);
    return false;
  }
}

async function testModelEndpoint(modelName, displayName) {
  console.log(`\n🔍 测试 ${displayName}...`);

  try {
    const response = await makeRequest(
      `https://api-inference.huggingface.co/models/${modelName}`,
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
        },
      }
    );

    if (response.ok) {
      console.log(`   ✅ 模型可访问: ${modelName}`);
      return true;
    } else if (response.status === 403) {
      console.log(`   ⚠️  需要接受使用条款: ${modelName}`);
      console.log(`   🔗 请访问: https://huggingface.co/${modelName}`);
      return false;
    } else {
      console.log(`   ❌ 访问失败 (${response.status}): ${modelName}`);
      return false;
    }
  } catch (error) {
    console.log(`   ❌ 网络错误: ${error.message}`);
    return false;
  }
}

async function main() {
  console.log('🚀 HuggingFace 权限快速验证\n');

  // 测试基础API访问
  const basicAccess = await testBasicAccess();
  if (!basicAccess) {
    console.log('\n❌ 基础API访问失败，请检查API密钥');
    return;
  }

  // 测试关键模型
  const models = [
    ['facebook/detr-resnet-50', '对象检测模型'],
    ['runwayml/stable-diffusion-inpainting', 'Stable Diffusion修复模型'],
    ['microsoft/trocr-base-printed', '文本识别模型'],
  ];

  let successCount = 0;
  for (const [model, name] of models) {
    const success = await testModelEndpoint(model, name);
    if (success) successCount++;
    await new Promise((resolve) => setTimeout(resolve, 1000)); // 避免频率限制
  }

  console.log('\n📊 测试结果:');
  console.log(`   ✅ 可用模型: ${successCount}/${models.length}`);

  if (successCount === models.length) {
    console.log('\n🎉 所有模型都可以访问，可以开始使用AI去水印功能！');
  } else {
    console.log('\n💡 部分模型需要额外配置:');
    console.log('   1. 访问显示"需要接受使用条款"的模型页面');
    console.log('   2. 点击"Access Repository"或"Agree and Access"');
    console.log('   3. 填写简单表单并提交');
    console.log('   4. 通常几分钟内会自动批准');
  }

  console.log('\n🔗 重要链接:');
  console.log(
    '   - Stable Diffusion模型: https://huggingface.co/runwayml/stable-diffusion-inpainting'
  );
  console.log('   - API设置: https://huggingface.co/settings/tokens');
}

main().catch(console.error);

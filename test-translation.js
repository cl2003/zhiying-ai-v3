// 测试翻译功能
const axios = require('axios');

async function testTranslation() {
  console.log('🧪 测试翻译功能...\n');

  try {
    // 测试文本翻译
    console.log('1. 测试文本翻译 (中文 -> 英文)');
    const testText = '你好世界，这是一个测试';

    const response = await axios.post(
      'http://localhost:3000/api/translate/text',
      {
        text: testText,
        sourceLanguage: 'auto',
        targetLanguage: 'en',
      }
    );

    if (response.data.success) {
      console.log('✅ 翻译成功:');
      console.log(`原文: ${testText}`);
      console.log(`译文: ${response.data.data.translatedText}`);
      console.log(`检测语言: ${response.data.data.detectedLanguage}`);
      console.log(`使用服务: ${response.data.data.service}`);
      console.log(
        `置信度: ${Math.round(response.data.data.confidence * 100)}%`
      );
    } else {
      console.log('❌ 翻译失败:', response.data.error);
    }

    console.log('\n2. 测试语言检测');
    const detectResponse = await axios.post(
      'http://localhost:3000/api/translate/detect',
      {
        text: testText,
      }
    );

    if (detectResponse.data.success) {
      console.log('✅ 语言检测成功:');
      console.log(`检测结果: ${detectResponse.data.data.language}`);
      console.log(
        `置信度: ${Math.round(detectResponse.data.data.confidence * 100)}%`
      );
    } else {
      console.log('❌ 语言检测失败:', detectResponse.data.error);
    }
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('❌ 无法连接到服务器');
      console.log('请确保开发服务器正在运行：npm run dev');
    } else {
      console.log('❌ 测试失败:', error.message);
    }
  }
}

// 运行测试
testTranslation();

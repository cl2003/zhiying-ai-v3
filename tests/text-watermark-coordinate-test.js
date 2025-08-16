/**
 * 文字水印识别和去除功能测试工具 - 包含坐标精度测试
 * 使用方法：在浏览器控制台中运行此脚本
 */

// 测试坐标转换精度
function testCoordinateAccuracy() {
  console.log('🎯 测试坐标转换精度...');

  // 检查图片元素
  const imgElement = document.querySelector('img[alt="上传的图片"]');
  if (!imgElement) {
    console.error('❌ 未找到图片元素');
    return;
  }

  const naturalWidth = imgElement.naturalWidth;
  const naturalHeight = imgElement.naturalHeight;
  const displayWidth = imgElement.clientWidth;
  const displayHeight = imgElement.clientHeight;

  console.log('📏 图片尺寸信息:', {
    natural: `${naturalWidth}x${naturalHeight}`,
    display: `${displayWidth}x${displayHeight}`,
    scaleX: displayWidth / naturalWidth,
    scaleY: displayHeight / naturalHeight,
  });

  // 检查识别框位置
  const markers = document.querySelectorAll('.marker-area');
  if (markers.length > 0) {
    console.log('🔍 检测到的标记框:', markers.length);
    markers.forEach((marker, index) => {
      const rect = marker.getBoundingClientRect();
      const imgRect = imgElement.getBoundingClientRect();

      console.log(`📍 标记框 ${index + 1}:`, {
        position: marker.style.cssText,
        relativeToImage: {
          x: rect.left - imgRect.left,
          y: rect.top - imgRect.top,
          width: rect.width,
          height: rect.height,
        },
      });
    });
  } else {
    console.log('📍 未找到标记框，请先进行文字识别');
  }
}

// 测试点击精度
function testClickAccuracy() {
  console.log('👆 测试点击精度...');
  console.log('请在图片上的文字位置点击，然后检查标记框是否准确覆盖文字');

  const imgElement = document.querySelector('img[alt="上传的图片"]');
  if (!imgElement) {
    console.error('❌ 未找到图片元素');
    return;
  }

  // 添加临时点击监听器
  const clickHandler = (e) => {
    const rect = imgElement.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    console.log('👆 点击位置 (相对于图片):', {
      x: Math.round(x),
      y: Math.round(y),
      percentage: {
        x: ((x / rect.width) * 100).toFixed(1) + '%',
        y: ((y / rect.height) * 100).toFixed(1) + '%',
      },
    });

    // 移除监听器
    imgElement.removeEventListener('click', clickHandler);
    console.log('✅ 点击测试完成');
  };

  imgElement.addEventListener('click', clickHandler);
  console.log('💡 请点击图片上的任意位置...');
}

// 测试文字识别功能
async function testTextDetection() {
  console.log('🔍 开始测试文字识别功能...');

  // 创建测试用的图片文件
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 200;
  const ctx = canvas.getContext('2d');

  // 绘制背景
  ctx.fillStyle = '#f0f0f0';
  ctx.fillRect(0, 0, 400, 200);

  // 绘制测试文字
  ctx.font = '24px Arial';
  ctx.fillStyle = '#333';
  ctx.fillText('测试水印文字', 50, 50);
  ctx.fillText('AI智能识别', 50, 100);
  ctx.fillText('Test Watermark', 50, 150);

  // 转换为Blob
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        console.log('✅ 测试图片创建成功');
        resolve(blob);
      },
      'image/jpeg',
      0.8
    );
  });
}

// 测试API调用
async function testWatermarkRemoval() {
  try {
    console.log('🚀 开始测试文字水印去除API...');

    // 创建测试图片
    const testImage = await testTextDetection();

    // 模拟OCR识别结果
    const mockTextRegions = [
      {
        id: 'test_text_1',
        x: 50,
        y: 30,
        width: 150,
        height: 30,
        confidence: 0.95,
        text: '测试水印文字',
        type: 'text',
      },
      {
        id: 'test_text_2',
        x: 50,
        y: 80,
        width: 120,
        height: 30,
        confidence: 0.92,
        text: 'AI智能识别',
        type: 'text',
      },
    ];

    // 准备请求数据
    const formData = new FormData();
    formData.append('file', testImage, 'test-image.jpg');

    const requestData = {
      regions: mockTextRegions,
      method: 'inpainting',
      preserveBackground: true,
      iterations: 1,
    };

    formData.append('requestData', JSON.stringify(requestData));

    // 发送请求
    console.log('📤 发送API请求...');
    const response = await fetch('/api/watermark/remove-text', {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();

    if (result.success) {
      console.log('✅ 文字水印去除成功！');
      console.log('📊 处理详情:', result.data?.processingDetails);
      console.log('💬 消息:', result.data?.message);

      // 如果有处理结果，显示在页面上
      if (result.data?.processedImageUrl) {
        const img = document.createElement('img');
        img.src = result.data.processedImageUrl;
        img.style.maxWidth = '300px';
        img.style.border = '2px solid #4CAF50';
        img.style.margin = '10px';
        document.body.appendChild(img);
        console.log('🖼️ 处理结果已显示在页面上');
      }
    } else {
      console.error('❌ 文字水印去除失败:', result.error);
    }

    return result;
  } catch (error) {
    console.error('💥 测试过程中发生错误:', error);
    return null;
  }
}

// 测试页面功能完整性
function testPageFunctionality() {
  console.log('🔧 检查页面功能完整性...');

  const checks = [
    {
      name: '识别文字按钮',
      element: 'button:contains("识别文字")',
      expected: true,
    },
    {
      name: '开始去水印按钮',
      element: 'button:contains("开始去水印")',
      expected: true,
    },
    {
      name: '图片显示区域',
      element: 'img[alt="上传的图片"]',
      expected: true,
    },
    {
      name: '智能模式选择',
      element: 'button:contains("智能模式")',
      expected: true,
    },
  ];

  checks.forEach((check) => {
    const elements = document.querySelectorAll(check.element);
    const found = elements.length > 0;
    console.log(
      `${found ? '✅' : '❌'} ${check.name}: ${found ? '存在' : '缺失'}`
    );
  });
}

// 运行完整测试套件（包含坐标精度测试）
async function runAllTests() {
  console.log('🧪 开始运行完整测试套件...');
  console.log('='.repeat(50));

  // 测试1: 页面功能
  testPageFunctionality();
  console.log('');

  // 测试2: 坐标精度
  testCoordinateAccuracy();
  console.log('');

  // 测试3: 点击精度（可选）
  console.log('💡 如需测试点击精度，请运行: testClickAccuracy()');
  console.log('');

  // 测试4: API功能
  await testWatermarkRemoval();
  console.log('');

  console.log('='.repeat(50));
  console.log('🎉 测试完成！');
}

// 导出测试函数供外部调用
if (typeof window !== 'undefined') {
  window.testTextWatermarkRemoval = {
    testTextDetection,
    testWatermarkRemoval,
    testPageFunctionality,
    testCoordinateAccuracy,
    testClickAccuracy,
    runAllTests,
  };

  console.log('🔧 文字水印功能测试工具已加载（包含坐标精度测试）');
  console.log('💡 使用方法:');
  console.log(
    '  - window.testTextWatermarkRemoval.runAllTests() // 运行完整测试'
  );
  console.log(
    '  - window.testTextWatermarkRemoval.testCoordinateAccuracy() // 测试坐标精度'
  );
  console.log(
    '  - window.testTextWatermarkRemoval.testClickAccuracy() // 测试点击精度'
  );
  console.log(
    '  - window.testTextWatermarkRemoval.testWatermarkRemoval() // 仅测试API'
  );
}

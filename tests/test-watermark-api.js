/**
 * 水印去除API测试脚本
 */

// 测试水印去除API
async function testWatermarkRemovalAPI() {
  console.log('开始测试水印去除API...');

  try {
    // 1. 测试健康检查
    console.log('\n1. 测试Python API健康检查...');
    const healthResponse = await fetch('http://localhost:8001/health');
    const healthData = await healthResponse.json();
    console.log('健康检查结果:', healthData);

    // 2. 创建测试数据
    console.log('\n2. 准备测试数据...');
    const testRegions = [
      {
        id: 'test-1',
        x: 100,
        y: 100,
        width: 200,
        height: 50,
        confidence: 0.95,
        text: '测试水印文字',
        type: 'text',
      },
    ];

    const requestData = {
      regions: testRegions,
      method: 'inpainting',
      preserveBackground: true,
      iterations: 1,
    };

    // 3. 创建一个简单的测试图片（1x1像素的PNG）
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');

    // 绘制一个简单的测试图像
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, 400, 300);
    ctx.fillStyle = '#333';
    ctx.font = '20px Arial';
    ctx.fillText('测试水印文字', 100, 120);

    canvas.toBlob(async (blob) => {
      try {
        console.log('\n3. 调用水印去除API...');

        const formData = new FormData();
        formData.append('file', blob, 'test-image.png');
        formData.append('requestData', JSON.stringify(requestData));

        console.log('发送请求到: /api/watermark/remove-text');
        console.log('请求数据:', {
          fileName: 'test-image.png',
          regions: testRegions.length,
          method: requestData.method,
        });

        const response = await fetch('/api/watermark/remove-text', {
          method: 'POST',
          body: formData,
        });

        console.log('响应状态:', response.status, response.statusText);

        if (!response.ok) {
          const errorText = await response.text();
          console.error('API错误响应:', errorText);
          return;
        }

        const result = await response.json();
        console.log('\n4. API响应结果:');
        console.log('Success:', result.success);

        if (result.success && result.data) {
          console.log(
            '处理后图片URL类型:',
            typeof result.data.processedImageUrl
          );
          console.log(
            '处理后图片URL长度:',
            result.data.processedImageUrl?.length
          );
          console.log(
            '是否为base64:',
            result.data.processedImageUrl?.startsWith('data:image/')
          );
          console.log('消息:', result.data.message);

          // 测试图片是否可以正常显示
          if (result.data.processedImageUrl?.startsWith('data:image/')) {
            console.log('\n5. 测试图片显示...');
            const testImg = new Image();
            testImg.onload = () => {
              console.log('✅ 处理后图片可以正常加载');
              console.log('图片尺寸:', testImg.width, 'x', testImg.height);
            };
            testImg.onerror = (e) => {
              console.error('❌ 处理后图片加载失败:', e);
            };
            testImg.src = result.data.processedImageUrl;
          } else {
            console.error('❌ 处理后图片URL格式不正确');
          }
        } else {
          console.error('❌ API返回成功但没有数据:', result);
        }
      } catch (error) {
        console.error('❌ 测试失败:', error);
      }
    }, 'image/png');
  } catch (error) {
    console.error('❌ 测试失败:', error);
  }
}

// 在控制台中运行测试
console.log('水印去除API测试工具已加载');
console.log('运行 testWatermarkRemovalAPI() 开始测试');

// 如果在浏览器环境中，可以直接运行
if (typeof window !== 'undefined') {
  window.testWatermarkRemovalAPI = testWatermarkRemovalAPI;
}

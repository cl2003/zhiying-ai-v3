/**
 * 百度OCR API测试脚本
 * 用于测试百度OCR API的驾照和护照识别功能
 */

// 导入依赖
const fs = require('fs');
const path = require('path');
const axios = require('axios');

// API凭证
const API_KEY = 'xfKglwfzsRaAl6ep6ZFwjOqg';
const SECRET_KEY = '5hpkdgNX5ZXocJyjtgmTFFw7uQbDkkwP';

// API端点
const TOKEN_URL = 'https://aip.baidubce.com/oauth/2.0/token';
const LICENSE_URL = 'https://aip.baidubce.com/rest/2.0/ocr/v1/driving_license';
const PASSPORT_URL = 'https://aip.baidubce.com/rest/2.0/ocr/v1/passport';
const IDCARD_URL = 'https://aip.baidubce.com/rest/2.0/ocr/v1/idcard';

// 获取访问令牌
async function getAccessToken() {
  try {
    const params = new URLSearchParams();
    params.append('grant_type', 'client_credentials');
    params.append('client_id', API_KEY);
    params.append('client_secret', SECRET_KEY);

    const response = await axios.post(TOKEN_URL, params);

    if (response.data && response.data.access_token) {
      console.log('成功获取访问令牌');
      return response.data.access_token;
    } else {
      throw new Error('获取访问令牌失败: ' + JSON.stringify(response.data));
    }
  } catch (error) {
    console.error('获取访问令牌出错:', error.message);
    throw error;
  }
}

// 读取图片并转换为Base64
function getImageBase64(imagePath) {
  try {
    const image = fs.readFileSync(imagePath);
    return Buffer.from(image).toString('base64');
  } catch (error) {
    console.error('读取图片失败:', error.message);
    throw error;
  }
}

// 识别驾照
async function recognizeLicense(accessToken, imagePath) {
  try {
    const imageBase64 = getImageBase64(imagePath);

    const params = new URLSearchParams();
    params.append('image', imageBase64);

    const response = await axios.post(
      `${LICENSE_URL}?access_token=${accessToken}`,
      params,
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      }
    );

    return response.data;
  } catch (error) {
    console.error('驾照识别失败:', error.message);
    throw error;
  }
}

// 识别护照
async function recognizePassport(accessToken, imagePath) {
  try {
    const imageBase64 = getImageBase64(imagePath);

    const params = new URLSearchParams();
    params.append('image', imageBase64);

    const response = await axios.post(
      `${PASSPORT_URL}?access_token=${accessToken}`,
      params,
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      }
    );

    return response.data;
  } catch (error) {
    console.error('护照识别失败:', error.message);
    throw error;
  }
}

// 识别身份证
async function recognizeIdCard(accessToken, imagePath, side = 'front') {
  try {
    const imageBase64 = getImageBase64(imagePath);

    // 验证参数
    if (side !== 'front' && side !== 'back') {
      throw new Error('身份证面类型必须是 "front"(正面) 或 "back"(背面)');
    }

    const params = new URLSearchParams();
    params.append('image', imageBase64);
    params.append('id_card_side', side); // front-正面，back-背面
    params.append('detect_direction', 'true'); // 检测图像方向
    params.append('detect_risk', 'true'); // 检测身份证风险（是否使用复印件、翻拍、PS等）

    console.log(`正在识别身份证${side === 'front' ? '正面' : '背面'}...`);

    const response = await axios.post(
      `${IDCARD_URL}?access_token=${accessToken}`,
      params,
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      }
    );

    return response.data;
  } catch (error) {
    console.error('身份证识别失败:', error.message);
    throw error;
  }
}

// 主函数
async function main() {
  try {
    // 获取命令行参数
    const args = process.argv.slice(2);
    if (args.length < 2) {
      console.log('用法: node test-baidu-ocr.js <文档类型> <图片路径> [选项]');
      console.log('文档类型: license, passport, idcard');
      console.log('选项:');
      console.log(
        '  对于身份证(idcard): front(正面) 或 back(背面), 默认为front'
      );
      return;
    }

    const docType = args[0].toLowerCase();
    const imagePath = args[1];
    // 额外选项
    const options = args[2] || '';

    if (!fs.existsSync(imagePath)) {
      console.error('图片文件不存在:', imagePath);
      return;
    }

    // 获取访问令牌
    const accessToken = await getAccessToken();

    // 根据文档类型调用不同的识别API
    let result;
    switch (docType) {
      case 'license':
        console.log('开始识别驾照...');
        result = await recognizeLicense(accessToken, imagePath);
        break;
      case 'passport':
        console.log('开始识别护照...');
        result = await recognizePassport(accessToken, imagePath);
        break;
      case 'idcard':
        console.log('开始识别身份证...');
        // 检查是否指定了身份证面部类型
        const side = options === 'back' ? 'back' : 'front';
        result = await recognizeIdCard(accessToken, imagePath, side);
        break;
      default:
        console.error('不支持的文档类型:', docType);
        return;
    }

    // 输出结果
    console.log('识别结果:');
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('程序执行错误:', error.message);
  }
}

// 执行主函数
main();

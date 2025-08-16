// 专门为驾照和护照定义的翻译模板
import { TranslationTemplate } from '@/lib/constants/translation-templates';

export const DOCUMENT_TEMPLATES: TranslationTemplate[] = [
  {
    id: 'license-template',
    name: '驾照翻译模板',
    description: '中国驾驶证国际翻译模板，支持多国签证和国际驾照申请',
    category: 'license',
    sourceLanguage: 'zh',
    targetLanguage: 'en',
    documentTypes: ['license'],
    requirements: [
      '符合国际驾照翻译标准',
      '包含翻译者声明',
      '标准格式排版',
      '包含原文与译文对照',
    ],
    formatTemplate: `
CERTIFIED TRANSLATION OF DRIVING LICENSE

This is to certify that the following is a true and accurate translation of a Chinese Driving License.

=== ORIGINAL CONTENT ===
姓名: {name}
证号: {licenseNumber}
准驾车型: {vehicleType}
有效期限: {validFrom} - {validTo}
发证机关: {issuingAuthority}
住址: {address}
出生日期: {dateOfBirth}
性别: {gender}
国籍: {nationality}

=== ENGLISH TRANSLATION ===
Name: {name_en}
License Number: {licenseNumber}
Vehicle Type: {vehicleType_en}
Valid Period: {validFrom_en} - {validTo_en}
Issuing Authority: {issuingAuthority_en}
Address: {address_en}
Date of Birth: {dateOfBirth_en}
Gender: {gender_en}
Nationality: {nationality_en}

This translation is certified to be accurate and complete to the best of my knowledge and belief.

Translator: {translator_name}
Date: {date}
    `,
    icon: 'fas fa-id-card',
    color: 'green',
  },
  {
    id: 'passport-template',
    name: '护照翻译模板',
    description: '中国护照国际翻译模板，支持签证申请和国际旅行',
    category: 'passport',
    sourceLanguage: 'zh',
    targetLanguage: 'en',
    documentTypes: ['passport'],
    requirements: [
      '符合国际翻译标准',
      '包含翻译者声明',
      '护照信息完整翻译',
      '机读码解析',
    ],
    formatTemplate: `
CERTIFIED TRANSLATION OF PASSPORT

This is to certify that the following is a true and accurate translation of a Chinese Passport.

=== ORIGINAL CONTENT ===
姓名: {name}
英文姓名: {nameEn}
护照号码: {passportNumber}
国籍: {nationality}
出生日期: {dateOfBirth}
性别: {sex}
出生地点: {placeOfBirth}
签发日期: {dateOfIssue}
有效期至: {expiryDate}
签发地点: {issuingAuthority}
护照类型: {passportType}

=== ENGLISH TRANSLATION ===
Name: {name_en}
Name in English: {nameEn}
Passport Number: {passportNumber}
Nationality: {nationality_en}
Date of Birth: {dateOfBirth_en}
Gender: {sex_en}
Place of Birth: {placeOfBirth_en}
Date of Issue: {dateOfIssue_en}
Date of Expiry: {expiryDate_en}
Place of Issue: {issuingAuthority_en}
Type of Passport: {passportType_en}

This translation is certified to be accurate and complete to the best of my knowledge and belief.

Translator: {translator_name}
Date: {date}
    `,
    icon: 'fas fa-passport',
    color: 'blue',
  },
  {
    id: 'idcard-template',
    name: '身份证翻译模板',
    description: '中国身份证国际翻译模板，支持签证和国际身份认证',
    category: 'idcard',
    sourceLanguage: 'zh',
    targetLanguage: 'en',
    documentTypes: ['idcard'],
    requirements: ['符合国际翻译标准', '包含翻译者声明', '身份证信息完整翻译'],
    formatTemplate: `
CERTIFIED TRANSLATION OF IDENTITY CARD

This is to certify that the following is a true and accurate translation of a Chinese Identity Card.

=== ORIGINAL CONTENT ===
姓名: {name}
性别: {gender}
民族: {nationality}
出生日期: {birthDate}
住址: {address}
公民身份号码: {idNumber}

=== ENGLISH TRANSLATION ===
Name: {name_en}
Gender: {gender_en}
Ethnicity: {nationality_en}
Date of Birth: {birthDate_en}
Address: {address_en}
ID Number: {idNumber}

This translation is certified to be accurate and complete to the best of my knowledge and belief.

Translator: {translator_name}
Date: {date}
    `,
    icon: 'fas fa-id-card',
    color: 'red',
  },
];

export default DOCUMENT_TEMPLATES;

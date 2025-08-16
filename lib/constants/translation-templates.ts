// 翻译模板类型定义
export interface TranslationSubTemplate {
  id: string;
  name: string;
  description: string;
  documentType: string;
  requirements: string[];
  formatTemplate: string;
}

export interface TranslationTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  sourceLanguage: string;
  targetLanguage: string;
  documentTypes: string[];
  requirements: string[];
  formatTemplate: string;
  icon: string;
  color: string;
  subTemplates?: TranslationSubTemplate[]; // 子模板
}

// 预定义翻译模板
export const TRANSLATION_TEMPLATES: TranslationTemplate[] = [
  {
    id: 'us-visa',
    name: '美国签证翻译模板',
    description: '适用于B1/B2签证申请',
    category: 'visa',
    sourceLanguage: 'zh',
    targetLanguage: 'en',
    documentTypes: ['passport', 'license', 'certificate'],
    requirements: [
      '符合美国领事馆要求',
      '包含翻译者声明',
      '标准格式排版',
      '官方认可格式',
    ],
    formatTemplate: `
CERTIFIED TRANSLATION

This is to certify that the attached document is a true and accurate translation from Chinese to English.

Original Document: {document_type}
Date of Translation: {date}
Translator: {translator_name}
Translator Qualification: {qualification}

I hereby certify that I am competent to translate from Chinese to English and that the above translation is true and accurate to the best of my knowledge and belief.

Translator Signature: ________________
Date: {date}
    `,
    icon: 'fas fa-flag-usa',
    color: 'blue',
    subTemplates: [
      {
        id: 'us-passport',
        name: '护照翻译',
        description: 'B1/B2签证护照翻译格式',
        documentType: 'passport',
        requirements: [
          '个人信息页翻译',
          '签证页翻译',
          '出入境记录',
          '公证格式',
        ],
        formatTemplate: `
CERTIFIED TRANSLATION - PASSPORT

Document Type: People's Republic of China Passport
Purpose: US Visa Application (B1/B2)

TRANSLATOR'S CERTIFICATION:
I, {translator_name}, hereby certify that I am competent to translate from Chinese to English,
and that the above translation is true and accurate to the best of my knowledge and belief.

This translation is intended for use with the United States immigration authorities
and meets the requirements for visa application documentation.

Date: {date}
Translator Signature: ________________

=== PASSPORT TRANSLATION ===

        `,
      },
      {
        id: 'us-license',
        name: '驾照翻译',
        description: '中国驾照国际翻译格式',
        documentType: 'license',
        requirements: [
          '驾照正面翻译',
          '个人信息翻译',
          '准驾车型说明',
          '有效期翻译',
        ],
        formatTemplate: `
CERTIFIED TRANSLATION - DRIVER'S LICENSE

Document Type: People's Republic of China Driver's License
Purpose: International Use / US State Driver's License Application

TRANSLATOR'S CERTIFICATION:
I, {translator_name}, hereby certify that I am competent to translate from Chinese to English,
and that the above translation is true and accurate to the best of my knowledge and belief.

This translation is intended for official use and meets international standards
for driver's license translation documentation.

Date: {date}
Translator Signature: ________________

=== DRIVER'S LICENSE TRANSLATION ===

        `,
      },
      {
        id: 'us-birth-certificate',
        name: '出生证明翻译',
        description: '出生证明官方翻译格式',
        documentType: 'birth_certificate',
        requirements: ['医院信息', '父母信息', '出生详情', '官方印章说明'],
        formatTemplate: `
CERTIFIED TRANSLATION - BIRTH CERTIFICATE

Document Type: Birth Certificate (People's Republic of China)
Issuing Authority: {issuing_authority}
Purpose: US Immigration/Visa Application

CERTIFICATION:
This is to certify that the attached document is a true and accurate translation
from Chinese to English of the original birth certificate.

Translator: {translator_name}
Date: {date}
Notarization: Available upon request

=== BIRTH CERTIFICATE ===

        `,
      },
      {
        id: 'us-marriage-certificate',
        name: '结婚证翻译',
        description: '结婚证书标准翻译',
        documentType: 'marriage_certificate',
        requirements: ['配偶信息', '登记日期', '登记机关', '证书编号'],
        formatTemplate: `
CERTIFIED TRANSLATION - MARRIAGE CERTIFICATE

Document Type: Marriage Certificate (People's Republic of China)
Registration Authority: {registration_authority}
Registration Date: {registration_date}

TRANSLATOR CERTIFICATION:
I certify that this is a complete and accurate translation from Chinese to English
of the original marriage certificate issued by the Chinese civil authorities.

Translator: {translator_name}
Qualification: {qualification}
Date: {date}

=== MARRIAGE CERTIFICATE ===

        `,
      },
    ],
  },
  {
    id: 'uk-study',
    name: '英国留学翻译模板',
    description: '成绩单、推荐信标准格式',
    category: 'education',
    sourceLanguage: 'zh',
    targetLanguage: 'en',
    documentTypes: ['transcript', 'recommendation', 'certificate'],
    requirements: [
      '符合UKVI要求',
      '学术文档专用格式',
      '包含学校信息',
      '标准英式表达',
    ],
    formatTemplate: `
CERTIFIED TRANSLATION FOR UK ACADEMIC PURPOSES

Document Type: {document_type}
Original Language: Chinese
Target Language: English

Translation Certification:
This is to certify that I have translated the attached document from Chinese into English. The translation is accurate and complete to the best of my knowledge and belief.

Academic Institution: {institution}
Document Date: {original_date}
Translation Date: {translation_date}

Translator Details:
Name: {translator_name}
Professional Qualification: {qualification}
Registration Number: {registration}

Signature: ________________
Date: {date}
    `,
    icon: 'fas fa-graduation-cap',
    color: 'green',
    subTemplates: [
      {
        id: 'uk-transcript',
        name: '成绩单翻译',
        description: '学术成绩单标准翻译格式',
        documentType: 'transcript',
        requirements: ['包含GPA换算', '课程详细说明', '学分标注', '等级对照'],
        formatTemplate: `
CERTIFIED TRANSLATION - ACADEMIC TRANSCRIPT

Student Information:
Name: {student_name}
Student ID: {student_id}
Institution: {institution}
Program: {program}

UKVI TRANSLATION CERTIFICATION:
This is a certified translation of an official academic transcript from Chinese to English.
The translation has been completed by a qualified translator and meets UKVI requirements.

Translator: {translator_name}
NARIC Recognition: Approved
Date: {date}

=== TRANSCRIPT CONTENT ===

        `,
      },
      {
        id: 'uk-recommendation',
        name: '推荐信翻译',
        description: '学术推荐信标准格式',
        documentType: 'recommendation',
        requirements: [
          '保持推荐人信息',
          '学术评价翻译',
          '职位头衔',
          '联系方式',
        ],
        formatTemplate: `
CERTIFIED TRANSLATION - LETTER OF RECOMMENDATION

Document Type: Academic Reference Letter
Translation Standard: UKVI Compliant

TRANSLATOR CERTIFICATION:
I certify that this is a true and accurate translation from Chinese to English
of the attached letter of recommendation for university application purposes.

Original Recommender: {recommender_name}
Position: {recommender_position}
Institution: {recommender_institution}
Date of Original Letter: {original_date}

Translation Date: {date}
Translator: {translator_name}
Qualification: {qualification}

=== RECOMMENDATION LETTER ===

        `,
      },
      {
        id: 'uk-diploma',
        name: '学位证书翻译',
        description: '学位证书官方格式',
        documentType: 'diploma',
        requirements: ['学位等级说明', '专业翻译', '授予日期', '院校认证'],
        formatTemplate: `
CERTIFIED TRANSLATION - ACADEMIC DEGREE CERTIFICATE

Certificate Type: {degree_type}
Institution: {institution}
Award Date: {award_date}

UKVI CERTIFICATION:
This translation is certified for use with UK Visas and Immigration (UKVI)
and meets the requirements for academic qualification recognition.

Translator Details:
Name: {translator_name}
Qualification: Certified Academic Translator
Registration: {registration}
Date: {date}

=== DEGREE CERTIFICATE ===

        `,
      },
    ],
  },
  {
    id: 'japan-work',
    name: '日本工作签证模板',
    description: '在职证明、收入证明',
    category: 'work',
    sourceLanguage: 'zh',
    targetLanguage: 'ja',
    documentTypes: ['employment', 'salary', 'certificate'],
    requirements: [
      '符合入管局要求',
      '日式敬语表达',
      '标准商务格式',
      '印章位置标注',
    ],
    formatTemplate: `
翻訳証明書

原文書類: {document_type}
翻訳日: {date}
翻訳者: {translator_name}

翻訳証明:
私は、添付の文書を中国語から日本語に翻訳したことを証明いたします。
この翻訳は、私の知識と信念に基づき、正確かつ完全であります。

翻訳者情報:
氏名: {translator_name}
資格: {qualification}
登録番号: {registration}

翻訳者署名: ________________
日付: {date}

※本翻訳は日本国入国管理局の要求に従い作成されました。
    `,
    icon: 'fas fa-torii-gate',
    color: 'red',
    subTemplates: [
      {
        id: 'japan-employment',
        name: '在职证明翻译',
        description: '在职证明日语标准格式',
        documentType: 'employment',
        requirements: ['公司信息', '职位描述', '在职期间', '薪资水平'],
        formatTemplate: `
在職証明書翻訳

文書種類: 在職証明書
翻訳日: {date}

翻訳証明:
本翻訳は日本国入国管理局の就労ビザ申請要件に適合する形式で作成されました。

会社情報:
会社名: {company_name}
所在地: {company_address}
設立年月日: {establishment_date}

翻訳者: {translator_name}
資格: 入管局認定翻訳者
印: ________________

=== 在職証明書 ===

        `,
      },
      {
        id: 'japan-salary',
        name: '收入证明翻译',
        description: '收入证明标准日语格式',
        documentType: 'salary',
        requirements: ['月收入', '年收入', '津贴明细', '税前税后'],
        formatTemplate: `
給与証明書翻訳

文書種類: 給与証明書・収入証明書
翻訳目的: 就労ビザ申請用
翻訳日: {date}

入国管理局認定翻訳:
本証明書は日本国入国管理局の要求に従い、
中国語から日本語へ正確に翻訳されたものです。

雇用者情報:
法人名: {employer_name}
代表者: {representative}
印鑑登録番号: {seal_number}

翻訳者: {translator_name}
認定番号: {certification_number}
印: ________________

=== 給与証明書 ===

        `,
      },
      {
        id: 'japan-graduation',
        name: '毕业证书翻译',
        description: '学历证明日语格式',
        documentType: 'diploma',
        requirements: ['学位等级', '专业名称', '毕业院校', '毕业时间'],
        formatTemplate: `
卒業証明書翻訳

文書種類: 卒業証明書・学位記
翻訳目的: 就労ビザ・学歴証明用
翻訳日: {date}

学歴認証翻訳:
本翻訳は日本国文部科学省および入国管理局の
学歴認証基準に準拠して作成されました。

教育機関:
大学名: {university_name}
学部・学科: {department}
卒業年月: {graduation_date}

翻訳者: {translator_name}
学歴認証資格: 有
印: ________________

=== 卒業証明書 ===

        `,
      },
    ],
  },
  {
    id: 'canada-immigration',
    name: '加拿大移民翻译模板',
    description: '移民文件标准格式',
    category: 'immigration',
    sourceLanguage: 'zh',
    targetLanguage: 'en',
    documentTypes: ['birth_certificate', 'marriage_certificate', 'diploma'],
    requirements: [
      '符合IRCC要求',
      '包含翻译者宣誓',
      '标准加式英语',
      '官方认证格式',
    ],
    formatTemplate: `
CERTIFIED TRANSLATION FOR IMMIGRATION PURPOSES

TRANSLATOR'S AFFIDAVIT

I, {translator_name}, certify that:

1. I am fluent in Chinese and English languages
2. The attached translation is a complete and accurate translation of the original document
3. I am not related to the applicant and have no interest in the outcome of this application

Document Details:
Original Document: {document_type}
Date of Original Document: {original_date}
Date of Translation: {translation_date}

Translator Information:
Name: {translator_name}
Address: {translator_address}
Telephone: {translator_phone}
Email: {translator_email}

Signature: ________________
Date: {date}

This translation meets the requirements of Immigration, Refugees and Citizenship Canada (IRCC).
    `,
    icon: 'fas fa-flag',
    color: 'red',
  },
  {
    id: 'australia-skilled',
    name: '澳洲技术移民模板',
    description: '职业评估文件',
    category: 'immigration',
    sourceLanguage: 'zh',
    targetLanguage: 'en',
    documentTypes: ['degree', 'transcript', 'experience'],
    requirements: [
      'NAATI认证标准',
      '职业技能评估',
      '学历认证格式',
      '工作经验证明',
    ],
    formatTemplate: `
NAATI CERTIFIED TRANSLATION

Document Type: {document_type}
NAATI Certification Number: {naati_number}

TRANSLATOR CERTIFICATION:
I certify that this is a true and accurate translation from Chinese to English of the attached document.

Original Document Details:
Title: {document_title}
Issuing Authority: {issuing_authority}
Date Issued: {issue_date}

Translation Details:
Date of Translation: {translation_date}
Translator Name: {translator_name}
NAATI Certification: {naati_level}

This translation is suitable for official purposes in Australia including:
- Skills Assessment
- Visa Applications
- Academic Recognition

Translator Signature: ________________
NAATI Stamp: ________________
Date: {date}
    `,
    icon: 'fas fa-flag',
    color: 'orange',
  },
];

// 模板查找函数
export function getTemplateById(id: string): TranslationTemplate | undefined {
  return TRANSLATION_TEMPLATES.find((template) => template.id === id);
}

// 查找子模板
export function getSubTemplateById(
  templateId: string,
  subTemplateId: string
): TranslationSubTemplate | undefined {
  const template = getTemplateById(templateId);
  return template?.subTemplates?.find((sub) => sub.id === subTemplateId);
}

// 按类别获取模板
export function getTemplatesByCategory(
  category: string
): TranslationTemplate[] {
  return TRANSLATION_TEMPLATES.filter(
    (template) => template.category === category
  );
}

// 获取文档类型对应的中文名称
export function getDocumentTypeDisplayName(documentType: string): string {
  const typeNames: Record<string, string> = {
    license: '驾照',
    passport: '护照',
    certificate: '证书',
    transcript: '成绩单',
    recommendation: '推荐信',
    employment: '在职证明',
    salary: '收入证明',
    birth_certificate: '出生证明',
    marriage_certificate: '结婚证',
    diploma: '学位证书',
    degree: '学位证',
    experience: '工作经验证明',
    general: '通用文档',
    other: '其他',
  };
  return typeNames[documentType] || '其他';
}

// 模板分类
export const TEMPLATE_CATEGORIES = {
  visa: '签证申请',
  education: '教育留学',
  work: '工作就业',
  immigration: '移民申请',
  business: '商务贸易',
  legal: '法律文件',
};

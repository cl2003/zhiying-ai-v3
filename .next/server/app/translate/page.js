(()=>{var e={};e.id=5981,e.ids=[5981],e.modules={72934:e=>{"use strict";e.exports=require("next/dist/client/components/action-async-storage.external.js")},54580:e=>{"use strict";e.exports=require("next/dist/client/components/request-async-storage.external.js")},45869:e=>{"use strict";e.exports=require("next/dist/client/components/static-generation-async-storage.external.js")},20399:e=>{"use strict";e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},62606:(e,t,a)=>{"use strict";a.r(t),a.d(t,{GlobalError:()=>n.a,__next_app__:()=>x,originalPathname:()=>m,pages:()=>o,routeModule:()=>g,tree:()=>d}),a(61978),a(77564),a(96560);var s=a(23191),r=a(88716),i=a(37922),n=a.n(i),l=a(95231),c={};for(let e in l)0>["default","tree","pages","GlobalError","originalPathname","__next_app__","routeModule"].indexOf(e)&&(c[e]=()=>l[e]);a.d(t,c);let d=["",{children:["translate",{children:["__PAGE__",{},{page:[()=>Promise.resolve().then(a.bind(a,61978)),"D:\\桌面\\智影AI助手\\zhiying-ai-v3\\app\\translate\\page.tsx"]}]},{}]},{layout:[()=>Promise.resolve().then(a.bind(a,77564)),"D:\\桌面\\智影AI助手\\zhiying-ai-v3\\app\\layout.tsx"],"not-found":[()=>Promise.resolve().then(a.bind(a,96560)),"D:\\桌面\\智影AI助手\\zhiying-ai-v3\\app\\not-found.tsx"]}],o=["D:\\桌面\\智影AI助手\\zhiying-ai-v3\\app\\translate\\page.tsx"],m="/translate/page",x={require:a,loadChunk:()=>Promise.resolve()},g=new s.AppPageRouteModule({definition:{kind:r.x.APP_PAGE,page:"/translate/page",pathname:"/translate",bundlePath:"",filename:"",appPaths:[]},userland:{loaderTree:d}})},19457:(e,t,a)=>{Promise.resolve().then(a.bind(a,45685))},45685:(e,t,a)=>{"use strict";a.r(t),a.d(t,{default:()=>m});var s=a(10326),r=a(17577),i=a(90434),n=a(73926);let l=[{id:"us-visa",name:"美国签证翻译模板",description:"适用于B1/B2签证申请",category:"visa",sourceLanguage:"zh",targetLanguage:"en",documentTypes:["passport","license","certificate"],requirements:["符合美国领事馆要求","包含翻译者声明","标准格式排版","官方认可格式"],formatTemplate:`
CERTIFIED TRANSLATION

This is to certify that the attached document is a true and accurate translation from Chinese to English.

Original Document: {document_type}
Date of Translation: {date}
Translator: {translator_name}
Translator Qualification: {qualification}

I hereby certify that I am competent to translate from Chinese to English and that the above translation is true and accurate to the best of my knowledge and belief.

Translator Signature: ________________
Date: {date}
    `,icon:"fas fa-flag-usa",color:"blue",subTemplates:[{id:"us-passport",name:"护照翻译",description:"B1/B2签证护照翻译格式",documentType:"passport",requirements:["个人信息页翻译","签证页翻译","出入境记录","公证格式"],formatTemplate:`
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

        `},{id:"us-license",name:"驾照翻译",description:"中国驾照国际翻译格式",documentType:"license",requirements:["驾照正面翻译","个人信息翻译","准驾车型说明","有效期翻译"],formatTemplate:`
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

        `},{id:"us-birth-certificate",name:"出生证明翻译",description:"出生证明官方翻译格式",documentType:"birth_certificate",requirements:["医院信息","父母信息","出生详情","官方印章说明"],formatTemplate:`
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

        `},{id:"us-marriage-certificate",name:"结婚证翻译",description:"结婚证书标准翻译",documentType:"marriage_certificate",requirements:["配偶信息","登记日期","登记机关","证书编号"],formatTemplate:`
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

        `}]},{id:"uk-study",name:"英国留学翻译模板",description:"成绩单、推荐信标准格式",category:"education",sourceLanguage:"zh",targetLanguage:"en",documentTypes:["transcript","recommendation","certificate"],requirements:["符合UKVI要求","学术文档专用格式","包含学校信息","标准英式表达"],formatTemplate:`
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
    `,icon:"fas fa-graduation-cap",color:"green",subTemplates:[{id:"uk-transcript",name:"成绩单翻译",description:"学术成绩单标准翻译格式",documentType:"transcript",requirements:["包含GPA换算","课程详细说明","学分标注","等级对照"],formatTemplate:`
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

        `},{id:"uk-recommendation",name:"推荐信翻译",description:"学术推荐信标准格式",documentType:"recommendation",requirements:["保持推荐人信息","学术评价翻译","职位头衔","联系方式"],formatTemplate:`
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

        `},{id:"uk-diploma",name:"学位证书翻译",description:"学位证书官方格式",documentType:"diploma",requirements:["学位等级说明","专业翻译","授予日期","院校认证"],formatTemplate:`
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

        `}]},{id:"japan-work",name:"日本工作签证模板",description:"在职证明、收入证明",category:"work",sourceLanguage:"zh",targetLanguage:"ja",documentTypes:["employment","salary","certificate"],requirements:["符合入管局要求","日式敬语表达","标准商务格式","印章位置标注"],formatTemplate:`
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
    `,icon:"fas fa-torii-gate",color:"red",subTemplates:[{id:"japan-employment",name:"在职证明翻译",description:"在职证明日语标准格式",documentType:"employment",requirements:["公司信息","职位描述","在职期间","薪资水平"],formatTemplate:`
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

        `},{id:"japan-salary",name:"收入证明翻译",description:"收入证明标准日语格式",documentType:"salary",requirements:["月收入","年收入","津贴明细","税前税后"],formatTemplate:`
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

        `},{id:"japan-graduation",name:"毕业证书翻译",description:"学历证明日语格式",documentType:"diploma",requirements:["学位等级","专业名称","毕业院校","毕业时间"],formatTemplate:`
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

        `}]},{id:"canada-immigration",name:"加拿大移民翻译模板",description:"移民文件标准格式",category:"immigration",sourceLanguage:"zh",targetLanguage:"en",documentTypes:["birth_certificate","marriage_certificate","diploma"],requirements:["符合IRCC要求","包含翻译者宣誓","标准加式英语","官方认证格式"],formatTemplate:`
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
    `,icon:"fas fa-flag",color:"red"},{id:"australia-skilled",name:"澳洲技术移民模板",description:"职业评估文件",category:"immigration",sourceLanguage:"zh",targetLanguage:"en",documentTypes:["degree","transcript","experience"],requirements:["NAATI认证标准","职业技能评估","学历认证格式","工作经验证明"],formatTemplate:`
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
    `,icon:"fas fa-flag",color:"orange"}];function c(e){return({license:"驾照",passport:"护照",certificate:"证书",transcript:"成绩单",recommendation:"推荐信",employment:"在职证明",salary:"收入证明",birth_certificate:"出生证明",marriage_certificate:"结婚证",diploma:"学位证书",degree:"学位证",experience:"工作经验证明",general:"通用文档",other:"其他"})[e]||"其他"}let d=[{id:"license-template",name:"驾照翻译模板",description:"中国驾驶证国际翻译模板，支持多国签证和国际驾照申请",category:"license",sourceLanguage:"zh",targetLanguage:"en",documentTypes:["license"],requirements:["符合国际驾照翻译标准","包含翻译者声明","标准格式排版","包含原文与译文对照"],formatTemplate:`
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
    `,icon:"fas fa-id-card",color:"green"},{id:"passport-template",name:"护照翻译模板",description:"中国护照国际翻译模板，支持签证申请和国际旅行",category:"passport",sourceLanguage:"zh",targetLanguage:"en",documentTypes:["passport"],requirements:["符合国际翻译标准","包含翻译者声明","护照信息完整翻译","机读码解析"],formatTemplate:`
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
    `,icon:"fas fa-passport",color:"blue"},{id:"idcard-template",name:"身份证翻译模板",description:"中国身份证国际翻译模板，支持签证和国际身份认证",category:"idcard",sourceLanguage:"zh",targetLanguage:"en",documentTypes:["idcard"],requirements:["符合国际翻译标准","包含翻译者声明","身份证信息完整翻译"],formatTemplate:`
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
    `,icon:"fas fa-id-card",color:"red"}];var o=a(96977);function m(){var e;let t;let{showSuccess:a,showError:m,showWarning:x,showInfo:g}=(0,o.p)(),[h,u]=(0,r.useState)(null),[f,p]=(0,r.useState)("auto"),[N,b]=(0,r.useState)("en"),[j,y]=(0,r.useState)("license"),[v,T]=(0,r.useState)(10),[_,w]=(0,r.useState)(!1),[I,C]=(0,r.useState)(!1),[A,E]=(0,r.useState)(!1),[R,S]=(0,r.useState)(!1),[D,k]=(0,r.useState)(null),[L,O]=(0,r.useState)(null),[P,$]=(0,r.useState)(!1),[F,q]=(0,r.useState)(!1),[z,M]=(0,r.useState)(30),[B,U]=(0,r.useState)(30),[G,V]=(0,r.useState)(null),[K,H]=(0,r.useState)(!1),[Q,W]=(0,r.useState)("准备中..."),[J,X]=(0,r.useState)(!1),[Y,Z]=(0,r.useState)(!1),[ee,et]=(0,r.useState)(!1),[ea,es]=(0,r.useState)(!1),[er,ei]=(0,r.useState)(!1),[en,el]=(0,r.useState)(""),[ec,ed]=(0,r.useState)([]),eo=(0,r.useRef)(null),em=e=>({auto:"自动检测",zh:"中文","zh-CN":"简体中文","zh-TW":"繁体中文",en:"英语",ja:"日语",ko:"韩语",fr:"法语",de:"德语",es:"西班牙语",ru:"俄语",ar:"阿拉伯语",th:"泰语"})[e]||e.toUpperCase(),ex=e=>{let t=Date.now()-e,a=Math.floor(t/6e4),s=Math.floor(t/36e5),r=Math.floor(t/864e5);return a<60?`${a}分钟前`:s<24?`${s}小时前`:1===r?"昨天":`${r}天前`},eg=e=>({license:"fas fa-id-card",passport:"fas fa-passport",transcript:"fas fa-graduation-cap",certificate:"fas fa-certificate",birth_certificate:"fas fa-baby",marriage_certificate:"fas fa-heart",other:"fas fa-file-alt"})[e]||"fas fa-file-alt",eh=e=>{},eu=e=>{p(e.sourceLanguage),b(e.targetLanguage),V({translatedText:e.translatedText,extractedText:e.originalText,sourceLanguage:e.sourceLanguage,targetLanguage:e.targetLanguage,confidence:e.confidence||.95,service:"cached",template:e.template,metadata:{originalFileName:e.fileName,fileSize:e.fileSize,wordCount:e.translatedText.split(/\s+/).length,characterCount:e.translatedText.length,processingTime:0},downloadUrl:null}),C(!0),ei(!1),el("");let t=document.createElement("div");t.className="fixed top-4 right-4 z-50 rounded bg-blue-500 px-4 py-2 text-white text-sm shadow-lg",t.textContent="已加载历史翻译记录",document.body.appendChild(t),setTimeout(()=>document.body.removeChild(t),2e3)},ef=async(e="pdf")=>{if(!G){ep("请先完成翻译再下载","error");return}try{let t=document.getElementById("download-dropdown");t&&t.classList.add("hidden"),ep("正在准备下载...","info");let a=eE(),s=G.translatedText!==a;if(s){let t={...G,translatedText:a,sourceLanguage:G.sourceLanguage||f,targetLanguage:G.targetLanguage||N,isEdited:!0,editedAt:new Date().toISOString(),downloadOptions:{keepOriginalFormat:J,useOfficialTemplate:Y,addCertificationStamp:ee}},r=await fetch("/api/download/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({translationData:t,format:e,originalFileName:h?.file.name||"document"})});if(!r.ok){let e=await r.json();throw Error(e.error||"Failed to generate download file")}let i=(await r.json()).downloadUrl,n=document.createElement("a");n.href=i;let l=new Date().toISOString().slice(0,10),c=G.template?`_${G.template}`:"",d="";J&&(d+="_格式保持"),Y&&(d+="_官方模板"),ee&&(d+="_认证版"),s&&(d+="_已编辑"),n.download=`翻译文档_${l}${c}${d}.${e}`,n.style.display="none",document.body.appendChild(n),n.click(),document.body.removeChild(n),ep(`文档下载成功 (${e.toUpperCase()})`,"success");return}let r=G.downloadUrl;if(!r){ep("下载链接不可用，请重新翻译","error");return}let i=r;"pdf"!==e&&(i=r.replace(".pdf",`.${e}`));let n=await fetch(i,{method:"HEAD"});if(!n.ok)throw Error(`文件不存在或服务器错误 (${n.status})`);let l=document.createElement("a");l.href=i;let c=new Date().toISOString().slice(0,10),d=G.template?`_${G.template}`:"",o="";J&&(o+="_格式保持"),Y&&(o+="_官方模板"),ee&&(o+="_认证版"),l.download=`翻译文档_${c}${d}${o}.${e}`,l.style.display="none",document.body.appendChild(l),l.click(),document.body.removeChild(l),ep(`文档下载成功 (${e.toUpperCase()})`,"success")}catch(e){console.error("Download failed:",e),ep(e instanceof Error?e.message:"下载失败，请稍后重试","error")}},ep=(e,t)=>{let a=document.querySelector(".download-notification");a&&a.remove();let s=document.createElement("div");s.className="download-notification fixed top-4 right-4 z-[10000] rounded-lg px-6 py-3 text-white shadow-xl transform transition-all duration-300 translate-x-full",s.className+=` ${({success:"bg-green-500",error:"bg-red-500",info:"bg-blue-500"})[t]}`,s.innerHTML=`
      <div class="flex items-center">
        <i class="${({success:"fas fa-check-circle",error:"fas fa-exclamation-circle",info:"fas fa-info-circle"})[t]} mr-2"></i>
        <span>${e}</span>
      </div>
    `,document.body.appendChild(s),setTimeout(()=>{s.classList.remove("translate-x-full")},100),setTimeout(()=>{s.classList.add("translate-x-full"),setTimeout(()=>{document.body.contains(s)&&document.body.removeChild(s)},300)},"error"===t?5e3:3e3)},eN=e=>{if(k(e),O(null),p(e.sourceLanguage),b(e.targetLanguage),q(!0),S(!1),e.subTemplates&&e.subTemplates.length>0)$(!0);else if(e.documentTypes.length>0){let t=e.documentTypes[0];t!==j&&g(`该模板推荐使用"${c(t)}"文档类型`)}},eb=e=>{O(e),e.documentType!==j&&g(`该子模板推荐使用"${c(e.documentType)}"文档类型`),$(!1)},ej=()=>{k(null),O(null),q(!1)},ey=()=>!["license","passport","idcard","transcript"].includes(j),ev=(0,r.useCallback)(e=>{let t=e[0];if(t){if(t.size>10485760){m("文件大小不能超过10MB，升级专业版支持50MB文件");return}u({file:t,preview:URL.createObjectURL(t),id:Date.now().toString()})}},[]),eT=(0,r.useCallback)(e=>{e.preventDefault(),w(!1),ev(e.dataTransfer.files)},[ev]),e_=(0,r.useCallback)(e=>{e.preventDefault(),w(!0)},[]),ew=(0,r.useCallback)(e=>{e.preventDefault(),w(!1)},[]),eI=(0,r.useCallback)(e=>{e.target.files&&ev(e.target.files)},[ev]),eC=async()=>{if(!h)return;if(v<=0){x("今日翻译次数已用完，请明天再试或升级专业版");return}H(!0),E(!0),W("准备翻译...");let e=Math.max(10,Math.min(60,Math.ceil(h.file.size/102400)));U(e),M(e);let t=null;try{let a=new FormData;if(a.append("file",h.file),a.append("sourceLanguage",f),a.append("targetLanguage",N),a.append("documentType",j),a.append("keepOriginalFormat",J.toString()),a.append("useOfficialTemplate",Y.toString()),a.append("addCertificationStamp",ee.toString()),F&&D)a.append("templateId",D.id),a.append("useTemplate","true"),L&&a.append("subTemplateId",L.id);else{let e=d.find(e=>e.documentTypes.includes(j));e&&(a.append("templateId",e.id),a.append("documentTemplateId",e.id),a.append("useDocumentTemplate","true"))}console.log("Starting translation with:",{fileName:h.file.name,sourceLanguage:f,targetLanguage:N,documentType:j,estimatedTime:e}),W("文档解析中..."),t=setInterval(()=>{M(a=>{if(a<=1)return t&&clearInterval(t),W("翻译完成中..."),0;let s=(e-a)/e;return s<.3?W("文档解析中..."):s<.7?W("AI翻译中..."):W("生成译文中..."),a-1})},1e3);let s=await fetch("/api/translate/document",{method:"POST",body:a}),r=await s.json();if(t&&clearInterval(t),W("翻译完成！"),M(0),await new Promise(e=>setTimeout(e,800)),!s.ok||!r.success)throw Error(r.error||"Translation failed");if(console.log("Translation completed successfully:",r),V(r.data),E(!1),C(!0),T(e=>e-1),ei(!1),el(""),h&&r.data){let e={id:Date.now().toString(),fileName:h.file.name,sourceLanguage:f,targetLanguage:N,originalText:r.data.extractedText||"",translatedText:r.data.translatedText||"",timestamp:Date.now(),template:D?.name,confidence:r.data.confidence,fileType:h.file.type,fileSize:h.file.size};eh(e)}sessionStorage.setItem("translationResult",JSON.stringify(r.data))}catch(a){console.error("Translation error:",a),t&&clearInterval(t),E(!1);let e=a instanceof Error?a.message:"翻译失败，请重试";m(`翻译失败: ${e}`)}finally{H(!1)}},eA=()=>{u(null),eo.current&&(eo.current.value="")},eE=()=>{if(!G?.translatedText)return"";let e=G.translatedText;return Y&&(e=`【官方翻译模板】

${e}

---
本翻译采用官方认证模板，确保格式规范性和专业性。`),e},eR=e=>{j!==e&&(y(e),g(`已选择文档类型: ${c(e)}`),"idcard"===e?(X(!0),console.log(`已选择文档类型: ${e}`)):"license"===e?console.log(`已选择文档类型: ${e}`):"passport"===e&&console.log(`已选择文档类型: ${e}`))};return(0,s.jsxs)("div",{className:"min-h-screen bg-gray-50",children:[s.jsx("nav",{className:"fixed top-0 z-50 w-full border-b border-gray-100 bg-white/80 backdrop-blur-md",children:s.jsx("div",{className:"mx-auto max-w-7xl px-4 sm:px-6 lg:px-8",children:(0,s.jsxs)("div",{className:"flex h-16 items-center justify-between",children:[(0,s.jsxs)("div",{className:"flex items-center",children:[s.jsx(i.default,{href:"/",className:"mr-4 text-gray-500 hover:text-gray-700",children:s.jsx("i",{className:"fas fa-arrow-left text-lg"})}),(0,s.jsxs)("div",{className:"flex items-center space-x-2",children:[s.jsx("i",{className:"fas fa-language text-xl text-blue-600"}),s.jsx("span",{className:"text-lg font-semibold text-gray-900",children:"AI智能翻译"})]})]}),(0,s.jsxs)("div",{className:"flex items-center space-x-4",children:[s.jsx("span",{className:"free-badge rounded-full px-3 py-1 text-xs text-white",children:"永久免费"}),(0,s.jsxs)("div",{className:"text-right",children:[s.jsx("p",{className:"text-xs text-gray-500",children:"今日剩余"}),(0,s.jsxs)("p",{className:"text-sm font-semibold text-gray-900",children:[s.jsx("span",{children:v}),s.jsx("span",{children:"次"})]})]}),s.jsx(i.default,{href:"/pricing",className:"text-sm font-medium text-gray-600 hover:text-indigo-600",children:"升级专业版"}),s.jsx(i.default,{href:"/login",className:"text-sm text-gray-500 hover:text-indigo-600",children:s.jsx("i",{className:"fas fa-user-circle text-xl"})})]})]})})}),(0,s.jsxs)("main",{className:"pb-10 pt-20",children:[s.jsx(n.Z,{}),(0,s.jsxs)("div",{className:"mx-auto max-w-7xl px-4 sm:px-6 lg:px-8",children:[(0,s.jsxs)("div",{className:"mb-8",children:[s.jsx("h1",{className:"mb-2 text-3xl font-bold text-gray-900",children:"AI智能翻译"}),s.jsx("p",{className:"text-gray-600",children:"支持150+语言，完美保持原始格式，专为证件和文档优化"})]}),(0,s.jsxs)("div",{className:"grid grid-cols-1 gap-8 lg:grid-cols-3",children:[(0,s.jsxs)("div",{className:"space-y-6 lg:col-span-2",children:[(0,s.jsxs)("div",{className:"rounded-2xl bg-white p-6 shadow-lg",children:[s.jsx("h3",{className:"mb-4 text-lg font-semibold text-gray-900",children:"上传文件"}),(0,s.jsxs)("div",{className:`upload-area cursor-pointer rounded-xl p-8 text-center ${_?"dragging":""}`,onDrop:eT,onDragOver:e_,onDragLeave:ew,onClick:()=>!h&&eo.current?.click(),children:[s.jsx("input",{ref:eo,type:"file",className:"hidden",accept:".pdf,.jpg,.jpeg,.png,.doc,.docx",onChange:eI}),h?(0,s.jsxs)("div",{className:"flex items-center justify-between rounded-lg bg-gray-50 p-3",children:[(0,s.jsxs)("div",{className:"flex items-center",children:[s.jsx("i",{className:"fas fa-file-pdf mr-3 text-red-500"}),(0,s.jsxs)("div",{children:[s.jsx("p",{className:"text-sm font-medium text-gray-900",children:h.file.name}),(0,s.jsxs)("p",{className:"text-xs text-gray-500",children:[(h.file.size/1024/1024).toFixed(1)," ","MB"]})]})]}),s.jsx("button",{className:"text-gray-400 hover:text-red-500",onClick:e=>{e.stopPropagation(),eA()},children:s.jsx("i",{className:"fas fa-times"})})]}):(0,s.jsxs)(s.Fragment,{children:[s.jsx("i",{className:"fas fa-cloud-upload-alt mb-4 text-5xl text-gray-400"}),s.jsx("p",{className:"mb-2 font-medium text-gray-700",children:"拖拽文件到此处或点击上传"}),s.jsx("p",{className:"text-sm text-gray-500",children:"支持 PDF、JPG、PNG、DOC、DOCX 格式，最大 10MB"}),(0,s.jsxs)("p",{className:"mt-1 text-xs text-green-600",children:[s.jsx("i",{className:"fas fa-check mr-1"}),"已配置百度OCR，支持图片文字识别"]})]})]})]}),(0,s.jsxs)("div",{className:"rounded-2xl bg-white p-6 shadow-lg",children:[s.jsx("h3",{className:"mb-4 text-lg font-semibold text-gray-900",children:"翻译设置"}),(0,s.jsxs)("div",{className:"mb-6 grid grid-cols-1 gap-4 md:grid-cols-2",children:[(0,s.jsxs)("div",{children:[s.jsx("label",{className:"mb-2 block text-sm font-medium text-gray-700",children:"源语言"}),(0,s.jsxs)("select",{value:f,onChange:e=>p(e.target.value),className:"w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-transparent focus:ring-2 focus:ring-indigo-500",children:[s.jsx("option",{value:"auto",children:"自动检测"}),s.jsx("option",{value:"zh",children:"中文"}),s.jsx("option",{value:"en",children:"英语"}),s.jsx("option",{value:"ja",children:"日语"}),s.jsx("option",{value:"ko",children:"韩语"}),s.jsx("option",{value:"fr",children:"法语"}),s.jsx("option",{value:"de",children:"德语"}),s.jsx("option",{value:"es",children:"西班牙语"})]})]}),(0,s.jsxs)("div",{children:[s.jsx("label",{className:"mb-2 block text-sm font-medium text-gray-700",children:"目标语言"}),(0,s.jsxs)("select",{value:N,onChange:e=>b(e.target.value),className:"w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-transparent focus:ring-2 focus:ring-indigo-500",children:[s.jsx("option",{value:"en",children:"英语"}),s.jsx("option",{value:"zh",children:"中文"}),s.jsx("option",{value:"ja",children:"日语"}),s.jsx("option",{value:"ko",children:"韩语"}),s.jsx("option",{value:"fr",children:"法语"}),s.jsx("option",{value:"de",children:"德语"}),s.jsx("option",{value:"es",children:"西班牙语"})]})]})]}),(0,s.jsxs)("div",{className:"mb-6",children:[(0,s.jsxs)("label",{className:"mb-2 block text-sm font-medium text-gray-700",children:["文档类型",D&&L&&(0,s.jsxs)("span",{className:"ml-2 text-sm text-indigo-600",children:["(模板推荐:"," ",c(L.documentType),")"]})]}),(0,s.jsxs)("div",{className:"grid grid-cols-2 gap-3 md:grid-cols-4",children:[(0,s.jsxs)("button",{onClick:()=>eR("license"),className:`hover-scale rounded-lg border-2 px-4 py-3 text-sm font-medium transition-all ${"license"===j?"border-indigo-500 bg-indigo-50 text-indigo-600":"border-gray-300 text-gray-700 hover:border-indigo-500 hover:text-indigo-600"}`,children:[s.jsx("i",{className:"fas fa-id-card mr-1"}),"驾照",s.jsx("div",{className:"mt-1 text-xs text-gray-500",children:"智能识别驾照信息"})]}),(0,s.jsxs)("button",{onClick:()=>eR("passport"),className:`hover-scale rounded-lg ${"passport"===j?"border-2":"border"} px-4 py-3 text-sm font-medium transition-all hover:border-indigo-500 hover:text-indigo-600 ${"passport"===j?"border-indigo-500 bg-indigo-50 text-indigo-600":"border-gray-300 text-gray-700"}`,children:[s.jsx("i",{className:"fas fa-passport mr-1"}),"护照",s.jsx("div",{className:"mt-1 text-xs text-gray-500",children:"智能识别护照信息"})]}),(0,s.jsxs)("button",{onClick:()=>eR("idcard"),className:`hover-scale rounded-lg ${"idcard"===j?"border-2":"border"} px-4 py-3 text-sm font-medium transition-all hover:border-indigo-500 hover:text-indigo-600 ${"idcard"===j?"border-indigo-500 bg-indigo-50 text-indigo-600":"border-gray-300 text-gray-700"}`,children:[s.jsx("i",{className:"fas fa-id-badge mr-1"}),"身份证",s.jsx("div",{className:"mt-1 text-xs text-gray-500",children:"智能识别身份证信息"})]}),(0,s.jsxs)("button",{onClick:()=>eR("transcript"),className:`hover-scale rounded-lg ${"transcript"===j?"border-2":"border"} px-4 py-3 text-sm font-medium transition-all hover:border-indigo-500 hover:text-indigo-600 ${"transcript"===j?"border-indigo-500 bg-indigo-50 text-indigo-600":"border-gray-300 text-gray-700"}`,children:[s.jsx("i",{className:"fas fa-graduation-cap mr-1"}),"成绩单"]}),(0,s.jsxs)("button",{onClick:()=>eR("other"),className:`hover-scale rounded-lg ${"other"===j||ey()?"border-2":"border"} px-4 py-3 text-sm font-medium transition-all hover:border-indigo-500 hover:text-indigo-600 ${"other"===j||ey()?"border-indigo-500 bg-indigo-50 text-indigo-600":"border-gray-300 text-gray-700"}`,children:[s.jsx("i",{className:"fas fa-file-alt mr-1"}),"其他",ey()&&"other"!==j&&(0,s.jsxs)("div",{className:"mt-1 text-xs text-indigo-600",children:["当前: ",c(j)]})]})]})]}),(0,s.jsxs)("div",{className:"space-y-3",children:[(0,s.jsxs)("label",{className:"flex cursor-pointer items-center",children:[s.jsx("input",{type:"checkbox",checked:J,onChange:e=>X(e.target.checked),className:"h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500"}),s.jsx("span",{className:"ml-2 text-gray-700",children:"保持原文档格式"})]}),(0,s.jsxs)("label",{className:"flex cursor-pointer items-center",children:[s.jsx("input",{type:"checkbox",checked:Y,onChange:e=>Z(e.target.checked),className:"h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500"}),s.jsx("span",{className:"ml-2 text-gray-700",children:"使用官方翻译模板"})]}),(0,s.jsxs)("label",{className:"flex cursor-pointer items-center",children:[s.jsx("input",{type:"checkbox",checked:ee,onChange:e=>{if(e.target.checked){es(!0);return}et(e.target.checked)},className:"h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500"}),s.jsx("span",{className:"ml-2 text-gray-700",children:"添加翻译认证印章"}),s.jsx("span",{className:"ml-1 inline-flex items-center rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-800",children:"专业版"})]})]})]}),s.jsx("button",{onClick:eC,disabled:!h||K,className:"gradient-bg hover-scale w-full rounded-xl py-4 text-lg font-medium text-white shadow-xl disabled:cursor-not-allowed disabled:opacity-50",children:K?(0,s.jsxs)(s.Fragment,{children:[s.jsx("i",{className:"fas fa-spinner fa-spin mr-2"}),"正在翻译..."]}):(0,s.jsxs)(s.Fragment,{children:[s.jsx("i",{className:"fas fa-language mr-2"}),"开始翻译"]})})]}),(0,s.jsxs)("div",{className:"space-y-6",children:[(0,s.jsxs)("div",{className:"rounded-2xl bg-white p-6 shadow-lg",children:[(0,s.jsxs)("h3",{className:"mb-4 text-lg font-semibold text-gray-900",children:[s.jsx("i",{className:"fas fa-info-circle mr-2 text-indigo-600"}),"使用说明"]}),(0,s.jsxs)("ul",{className:"space-y-3 text-sm text-gray-600",children:[(0,s.jsxs)("li",{className:"flex items-start",children:[s.jsx("i",{className:"fas fa-check-circle mr-2 mt-0.5 text-green-500"}),s.jsx("span",{children:"支持图片OCR识别，自动提取文字进行翻译"})]}),(0,s.jsxs)("li",{className:"flex items-start",children:[s.jsx("i",{className:"fas fa-check-circle mr-2 mt-0.5 text-green-500"}),s.jsx("span",{children:"AI智能识别文档类型，自动优化翻译结果"})]}),(0,s.jsxs)("li",{className:"flex items-start",children:[s.jsx("i",{className:"fas fa-check-circle mr-2 mt-0.5 text-green-500"}),s.jsx("span",{children:"官方翻译模板符合各国签证要求"})]}),(0,s.jsxs)("li",{className:"flex items-start",children:[s.jsx("i",{className:"fas fa-check-circle mr-2 mt-0.5 text-green-500"}),s.jsx("span",{children:"翻译结果支持在线预览和编辑"})]})]})]}),(0,s.jsxs)("div",{className:"rounded-2xl bg-white p-6 shadow-lg",children:[(0,s.jsxs)("div",{className:"mb-4 flex items-center justify-between",children:[(0,s.jsxs)("h3",{className:"text-lg font-semibold text-gray-900",children:[s.jsx("i",{className:"fas fa-bookmark mr-2 text-indigo-600"}),"常用模板",D&&(0,s.jsxs)("span",{className:"ml-2 text-sm font-normal text-indigo-600",children:["已选择: ",D.name,L&&` - ${L.name}`]})]}),s.jsx("button",{onClick:()=>S(!0),className:"text-sm text-indigo-600 hover:text-indigo-700",children:"查看全部"})]}),s.jsx("div",{className:"space-y-3",children:l.slice(0,3).map(e=>s.jsx("button",{onClick:()=>eN(e),className:`group w-full rounded-lg p-3 text-left transition-colors hover:bg-gray-50 ${D?.id===e.id?"border-2 border-indigo-200 bg-indigo-50":"border border-gray-200"}`,children:(0,s.jsxs)("div",{className:"flex items-center justify-between",children:[(0,s.jsxs)("div",{className:"flex items-center",children:[s.jsx("i",{className:`${e.icon} mr-3 ${"blue"===e.color?"text-blue-600":"green"===e.color?"text-green-600":"red"===e.color?"text-red-600":"orange"===e.color?"text-orange-600":"text-gray-600"}`}),(0,s.jsxs)("div",{children:[(0,s.jsxs)("p",{className:`font-medium ${D?.id===e.id?"text-indigo-900":"text-gray-900"}`,children:[e.name,D?.id===e.id&&s.jsx("i",{className:"fas fa-check ml-2 text-indigo-600"})]}),(0,s.jsxs)("p",{className:`text-xs ${D?.id===e.id?"text-indigo-600":"text-gray-500"}`,children:[e.description,D?.id===e.id&&L&&(0,s.jsxs)("span",{className:"mt-1 block font-medium",children:["已选: ",L.name]})]})]})]}),(0,s.jsxs)("div",{className:"flex items-center",children:[D?.id===e.id?s.jsx("div",{onClick:e=>{e.stopPropagation(),ej()},className:"mr-2 cursor-pointer text-indigo-600 hover:text-indigo-700",children:s.jsx("i",{className:"fas fa-times"})}):null,s.jsx("i",{className:"fas fa-chevron-right text-gray-400 group-hover:text-indigo-600"})]})]})},e.id))})]}),(0,s.jsxs)("div",{className:"rounded-2xl bg-white p-6 shadow-lg",children:[(0,s.jsxs)("h3",{className:"mb-4 text-lg font-semibold text-gray-900",children:[s.jsx("i",{className:"fas fa-history mr-2 text-indigo-600"}),"最近翻译"]}),s.jsx("div",{className:"space-y-3",children:ec.length>0?ec.slice(0,2).map(e=>(0,s.jsxs)("div",{className:"cursor-pointer rounded-lg p-3 transition-colors hover:bg-gray-50",onClick:()=>eu(e),children:[(0,s.jsxs)("div",{className:"mb-1 flex items-center justify-between",children:[s.jsx("p",{className:"text-sm font-medium text-gray-900",children:e.fileName}),s.jsx("span",{className:"text-xs text-gray-500",children:ex(e.timestamp)})]}),(0,s.jsxs)("div",{className:"flex items-center text-xs text-gray-500",children:[s.jsx("i",{className:"fas fa-check-circle mr-1 text-green-500"}),s.jsx("span",{children:"翻译完成"})]})]},e.id)):(0,s.jsxs)("div",{className:"py-4 text-center text-gray-500",children:[s.jsx("i",{className:"fas fa-history mb-2 text-2xl opacity-50"}),s.jsx("p",{className:"text-sm",children:"暂无翻译记录"})]})})]})]})]})]})]}),A&&s.jsx("div",{className:"fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50",children:s.jsx("div",{className:"slide-in mx-4 w-full max-w-md rounded-3xl bg-white p-8",children:(0,s.jsxs)("div",{className:"text-center",children:[s.jsx("div",{className:"gradient-bg mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full",children:s.jsx("i",{className:"fas fa-language text-3xl text-white"})}),s.jsx("h3",{className:"mb-2 text-2xl font-bold text-gray-900",children:"正在翻译中..."}),s.jsx("p",{className:"mb-6 text-gray-600",children:Q}),(0,s.jsxs)("div",{className:"mb-4",children:[s.jsx("div",{className:"mb-2 text-center text-sm text-gray-600",children:s.jsx("span",{children:"翻译进度"})}),s.jsx("div",{className:"h-3 w-full rounded-full bg-gray-200",children:s.jsx("div",{className:"gradient-bg h-3 rounded-full transition-all duration-1000 ease-linear",style:{width:`${B>0?(B-z)/B*100:0}%`}})})]}),s.jsx("p",{className:"text-sm text-gray-500",children:z>0?`预计剩余时间：${z}秒`:"处理完成，正在生成结果..."})]})})}),I&&s.jsx("div",{className:"fixed inset-0 z-50 bg-black bg-opacity-50 p-4 backdrop-blur-sm",children:s.jsx("div",{className:"flex h-full items-center justify-center",children:(0,s.jsxs)("div",{className:"slide-in max-h-[95vh] w-full max-w-6xl overflow-hidden rounded-2xl bg-white shadow-2xl",children:[s.jsx("div",{className:"gradient-bg p-4 text-white",children:(0,s.jsxs)("div",{className:"flex items-center justify-between",children:[(0,s.jsxs)("div",{className:"flex items-center space-x-4",children:[s.jsx("div",{className:"flex h-12 w-12 items-center justify-center rounded-full bg-white bg-opacity-20",children:s.jsx("i",{className:"fas fa-language text-xl"})}),(0,s.jsxs)("div",{children:[s.jsx("h3",{className:"text-xl font-bold",children:"翻译完成"}),(0,s.jsxs)("div",{className:"flex items-center space-x-4 text-sm opacity-90",children:[G?.template&&(0,s.jsxs)("span",{className:"flex items-center rounded-full bg-white bg-opacity-20 px-3 py-1 text-xs",children:[s.jsx("i",{className:"fas fa-certificate mr-1"}),G.template]}),(0,s.jsxs)("span",{className:"flex items-center rounded-full bg-white bg-opacity-20 px-3 py-1 text-xs",children:[s.jsx("i",{className:`${eg(j)} mr-1`}),c(j)]}),(0,s.jsxs)("span",{className:"flex items-center",children:[s.jsx("i",{className:"fas fa-star mr-1"}),"准确度:"," ",G?.confidence?Math.round(100*G.confidence):95,"%"]}),(0,s.jsxs)("span",{className:"flex items-center",children:[s.jsx("i",{className:"fas fa-file-word mr-1"}),G?.metadata?.wordCount||0," 词"]})]})]})]}),s.jsx("button",{onClick:()=>{C(!1),ei(!1),el("")},className:"rounded-full bg-white bg-opacity-20 p-2 transition-colors hover:bg-opacity-30",children:s.jsx("i",{className:"fas fa-times"})})]})}),(0,s.jsxs)("div",{className:"flex h-[calc(95vh-200px)] flex-col lg:flex-row",children:[(0,s.jsxs)("div",{className:"flex-1 border-r border-gray-200 p-4",children:[(0,s.jsxs)("div",{className:"mb-3 flex items-center justify-between",children:[(0,s.jsxs)("div",{className:"flex items-center",children:[s.jsx("div",{className:"mr-3 flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100",children:s.jsx("i",{className:"fas fa-file-alt text-blue-600"})}),(0,s.jsxs)("div",{children:[s.jsx("h4",{className:"text-sm font-semibold text-gray-900",children:"原文档"}),G?.detectedLanguage&&(0,s.jsxs)("span",{className:"text-xs text-gray-500",children:[em(G.detectedLanguage)," ","\xb7",G.metadata?.characterCount||0," ","字符"]})]})]}),s.jsx("button",{onClick:()=>{navigator.clipboard.writeText(G?.extractedText||"");let e=document.createElement("div");e.className="fixed top-4 right-4 z-50 rounded bg-green-500 px-3 py-2 text-white text-sm shadow-lg",e.textContent="原文已复制",document.body.appendChild(e),setTimeout(()=>document.body.removeChild(e),2e3)},className:"rounded-lg bg-blue-50 p-2 text-blue-600 transition-colors hover:bg-blue-100",title:"复制原文",children:s.jsx("i",{className:"fas fa-copy text-sm"})})]}),s.jsx("div",{className:"h-[calc(100%-60px)] overflow-auto rounded-xl border border-gray-200 bg-gradient-to-br from-gray-50 to-white p-4",children:h?.file.type.startsWith("image/")?(0,s.jsxs)("div",{className:"text-center",children:[s.jsx("img",{src:h.preview,alt:"原文档",className:"mx-auto max-h-full rounded-lg shadow-sm"}),s.jsx("p",{className:"mt-2 text-xs text-gray-500",children:"原始图片文档"})]}):(0,s.jsxs)("div",{className:"space-y-3",children:[s.jsx("div",{className:"rounded-lg bg-white p-4 shadow-sm",children:s.jsx("pre",{className:"whitespace-pre-wrap text-sm leading-relaxed text-gray-800",children:G?.extractedText||"正在提取文本..."})}),G?.metadata&&s.jsx("div",{className:"rounded-lg bg-blue-50 p-3",children:(0,s.jsxs)("div",{className:"flex items-center text-xs text-blue-700",children:[s.jsx("i",{className:"fas fa-info-circle mr-2"}),"文档信息:"," ",G.metadata.originalFileName,"(",(G.metadata.fileSize/1024/1024).toFixed(2),"MB)"]})})]})})]}),(0,s.jsxs)("div",{className:"flex-1 p-4",children:[(0,s.jsxs)("div",{className:"mb-3 flex items-center justify-between",children:[(0,s.jsxs)("div",{className:"flex items-center",children:[s.jsx("div",{className:"mr-3 flex h-8 w-8 items-center justify-center rounded-lg bg-green-100",children:s.jsx("i",{className:"fas fa-language text-green-600"})}),(0,s.jsxs)("div",{children:[s.jsx("h4",{className:"text-sm font-semibold text-gray-900",children:"翻译结果"}),(0,s.jsxs)("span",{className:"text-xs text-gray-500",children:[em(N)," \xb7",G?.confidence?Math.round(100*G.confidence):95,"% 准确度"]})]})]}),(0,s.jsxs)("div",{className:"flex space-x-2",children:[s.jsx("button",{onClick:()=>{let e=er?en:eE();navigator.clipboard.writeText(e);let t=document.createElement("div");t.className="fixed top-4 right-4 z-50 rounded bg-green-500 px-3 py-2 text-white text-sm shadow-lg",t.textContent="译文已复制",document.body.appendChild(t),setTimeout(()=>document.body.removeChild(t),2e3)},className:"rounded-lg bg-green-50 p-2 text-green-600 transition-colors hover:bg-green-100",title:"复制译文",children:s.jsx("i",{className:"fas fa-copy text-sm"})}),s.jsx("button",{onClick:()=>{er?(G&&V({...G,translatedText:en}),ei(!1)):(el(eE()),ei(!0))},className:`rounded-lg p-2 text-sm transition-colors ${er?"bg-blue-50 text-blue-600 hover:bg-blue-100":"bg-green-50 text-green-600 hover:bg-green-100"}`,title:er?"保存编辑":"编辑译文",children:s.jsx("i",{className:`fas ${er?"fa-save":"fa-edit"} text-sm`})}),er&&s.jsx("button",{onClick:()=>{ei(!1),el("")},className:"rounded-lg bg-gray-50 p-2 text-gray-600 transition-colors hover:bg-gray-100",title:"取消编辑",children:s.jsx("i",{className:"fas fa-times text-sm"})})]})]}),s.jsx("div",{className:"h-[calc(100%-60px)] overflow-auto rounded-xl border border-gray-200 bg-gradient-to-br from-green-50 to-white p-4",children:(0,s.jsxs)("div",{className:"space-y-4",children:[(0,s.jsxs)("div",{className:"rounded-lg bg-white p-4 shadow-sm",children:[er&&(0,s.jsxs)("div",{className:"mb-3 flex items-center rounded-lg bg-blue-50 p-3",children:[s.jsx("i",{className:"fas fa-edit mr-2 text-blue-600"}),s.jsx("span",{className:"text-sm text-blue-800",children:"正在编辑模式 - 点击保存按钮确认修改，或点击取消按钮恢复原文"})]}),s.jsx("div",{className:"prose max-w-none",children:er?s.jsx("textarea",{value:en,onChange:e=>el(e.target.value),className:"resize-vertical min-h-[200px] w-full rounded-lg border border-gray-300 p-3 text-sm leading-relaxed text-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500",placeholder:"在此编辑翻译结果..."}):s.jsx("div",{className:"whitespace-pre-wrap text-sm leading-relaxed text-gray-800",children:(t=G?.translatedText||"翻译中...","license"===j&&G?.translatedText?t=(e=>{let t=new Date().toLocaleDateString("en-US");return`
CERTIFIED TRANSLATION - DRIVER'S LICENSE

Document Type: People's Republic of China Driver's License
Translation Date: ${t}
Purpose: International Use / Official Documentation

TRANSLATOR'S CERTIFICATION:
This is to certify that this is a true and accurate translation from Chinese to English
of the original driver's license issued by the Chinese authorities.

=== DRIVER'S LICENSE TRANSLATION ===

${e}

=== END OF TRANSLATION ===

Translator Certification:
This translation has been completed by a qualified translator and meets
international standards for official document translation.

Date: ${t}
Translation Service: 智影AI翻译服务
    `.trim()})(t):"passport"===j&&G?.translatedText&&(t=(e=>{let t=new Date().toLocaleDateString("en-US");return`
CERTIFIED TRANSLATION - PASSPORT

Document Type: People's Republic of China Passport
Translation Date: ${t}
Purpose: Visa Application / International Travel

TRANSLATOR'S CERTIFICATION:
This is to certify that this is a true and accurate translation from Chinese to English
of the original passport issued by the Ministry of Public Security of the People's Republic of China.

=== PASSPORT TRANSLATION ===

${e}

=== END OF TRANSLATION ===

Translator Certification:
This translation has been completed by a qualified translator and meets
the requirements for visa application and international travel documentation.

Date: ${t}
Translation Service: 智影AI翻译服务
    `.trim()})(t)),J&&G?.translatedText&&(t=G.translatedText),Y&&G?.translatedText&&(t=`【官方翻译模板】

${t}

---
本翻译采用官方认证模板，确保格式规范性和专业性。`),t)})}),ee&&s.jsx("div",{className:"mt-6 flex justify-center",children:(0,s.jsxs)("div",{className:"relative",children:[s.jsx("div",{className:"rounded-full border-4 border-red-600 bg-white p-6 shadow-lg",children:(0,s.jsxs)("div",{className:"text-center",children:[s.jsx("div",{className:"text-lg font-bold text-red-600",children:"官方认证"}),s.jsx("div",{className:"text-xs text-red-600",children:"CERTIFIED TRANSLATION"}),s.jsx("div",{className:"mt-1 text-xs text-gray-600",children:"智影AI翻译"}),s.jsx("div",{className:"text-xs text-gray-600",children:new Date().toLocaleDateString()})]})}),s.jsx("div",{className:"absolute -bottom-2 -right-2 rounded-full bg-yellow-400 p-2",children:s.jsx("i",{className:"fas fa-crown text-xs text-white"})})]})})]}),("license"===j||"passport"===j)&&(0,s.jsxs)("div",{className:"rounded-lg border border-amber-200 bg-amber-50 p-4",children:[(0,s.jsxs)("h5",{className:"mb-3 flex items-center text-sm font-semibold text-amber-800",children:[s.jsx("i",{className:`${eg(j)} mr-2`}),c(j),"专业翻译模板"]}),(0,s.jsxs)("div",{className:"space-y-3",children:[(0,s.jsxs)("div",{className:"rounded-lg bg-white p-3 shadow-sm",children:[s.jsx("h6",{className:"mb-2 text-xs font-medium text-amber-700",children:"模板特色："}),(0,s.jsxs)("div",{className:"grid gap-2 text-xs text-amber-600 md:grid-cols-2",children:["license"===j&&(0,s.jsxs)(s.Fragment,{children:[(0,s.jsxs)("div",{className:"flex items-center",children:[s.jsx("i",{className:"fas fa-check-circle mr-1 text-green-500"}),s.jsx("span",{children:"符合国际驾照翻译标准"})]}),(0,s.jsxs)("div",{className:"flex items-center",children:[s.jsx("i",{className:"fas fa-check-circle mr-1 text-green-500"}),s.jsx("span",{children:"包含准驾车型说明"})]}),(0,s.jsxs)("div",{className:"flex items-center",children:[s.jsx("i",{className:"fas fa-check-circle mr-1 text-green-500"}),s.jsx("span",{children:"官方认证格式"})]}),(0,s.jsxs)("div",{className:"flex items-center",children:[s.jsx("i",{className:"fas fa-check-circle mr-1 text-green-500"}),s.jsx("span",{children:"适用于海外驾照申请"})]})]}),"passport"===j&&(0,s.jsxs)(s.Fragment,{children:[(0,s.jsxs)("div",{className:"flex items-center",children:[s.jsx("i",{className:"fas fa-check-circle mr-1 text-green-500"}),s.jsx("span",{children:"符合签证申请要求"})]}),(0,s.jsxs)("div",{className:"flex items-center",children:[s.jsx("i",{className:"fas fa-check-circle mr-1 text-green-500"}),s.jsx("span",{children:"包含个人信息页翻译"})]}),(0,s.jsxs)("div",{className:"flex items-center",children:[s.jsx("i",{className:"fas fa-check-circle mr-1 text-green-500"}),s.jsx("span",{children:"领事馆认可格式"})]}),(0,s.jsxs)("div",{className:"flex items-center",children:[s.jsx("i",{className:"fas fa-check-circle mr-1 text-green-500"}),s.jsx("span",{children:"适用于各国签证申请"})]})]})]})]}),(0,s.jsxs)("div",{className:"flex items-center justify-between rounded-lg bg-amber-100 p-3",children:[(0,s.jsxs)("div",{className:"flex items-center text-xs text-amber-700",children:[s.jsx("i",{className:"fas fa-certificate mr-2"}),s.jsx("span",{children:"已应用专业翻译模板，确保格式规范性"})]}),s.jsx("span",{className:"rounded-full bg-amber-200 px-2 py-1 text-xs font-medium text-amber-800",children:"专业版"})]})]})]}),(J||Y||ee)&&(0,s.jsxs)("div",{className:"rounded-lg border border-indigo-200 bg-indigo-50 p-4",children:[(0,s.jsxs)("h5",{className:"mb-3 flex items-center text-sm font-semibold text-indigo-800",children:[s.jsx("i",{className:"fas fa-cogs mr-2"}),"应用的翻译选项"]}),(0,s.jsxs)("div",{className:"space-y-2",children:[J&&(0,s.jsxs)("div",{className:"flex items-center text-sm text-indigo-700",children:[s.jsx("i",{className:"fas fa-check-circle mr-2 text-green-500"}),s.jsx("span",{children:"保持原文档格式"})]}),Y&&(0,s.jsxs)("div",{className:"flex items-center text-sm text-indigo-700",children:[s.jsx("i",{className:"fas fa-check-circle mr-2 text-green-500"}),s.jsx("span",{children:"使用官方翻译模板"})]}),ee&&(0,s.jsxs)("div",{className:"flex items-center text-sm text-indigo-700",children:[s.jsx("i",{className:"fas fa-check-circle mr-2 text-yellow-500"}),s.jsx("span",{children:"添加翻译认证印章"}),s.jsx("span",{className:"ml-2 inline-flex items-center rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-800",children:"专业版"})]})]})]}),G?.quality&&(0,s.jsxs)("div",{className:"rounded-lg border border-green-200 bg-green-50 p-4",children:[(0,s.jsxs)("h5",{className:"mb-3 flex items-center text-sm font-semibold text-green-800",children:[s.jsx("i",{className:"fas fa-chart-line mr-2"}),"翻译质量评估"]}),(0,s.jsxs)("div",{className:"grid gap-3 md:grid-cols-3",children:[(0,s.jsxs)("div",{className:"text-center",children:[s.jsx("div",{className:"mb-1 text-xs text-green-700",children:"准确度"}),(0,s.jsxs)("div",{className:"text-lg font-bold text-green-800",children:[Math.round(100*(G.quality.accuracy||.9)),"%"]})]}),(0,s.jsxs)("div",{className:"text-center",children:[s.jsx("div",{className:"mb-1 text-xs text-green-700",children:"完整度"}),(0,s.jsxs)("div",{className:"text-lg font-bold text-green-800",children:[Math.round(100*(G.quality.completeness||.95)),"%"]})]}),(0,s.jsxs)("div",{className:"text-center",children:[s.jsx("div",{className:"mb-1 text-xs text-green-700",children:"流畅度"}),(0,s.jsxs)("div",{className:"text-lg font-bold text-green-800",children:[Math.round(100*(G.confidence||.92)),"%"]})]})]})]}),G?.service&&s.jsx("div",{className:"rounded-lg border border-blue-200 bg-blue-50 p-3",children:(0,s.jsxs)("div",{className:"flex items-center justify-between text-sm",children:[(0,s.jsxs)("div",{className:"flex items-center text-blue-700",children:[s.jsx("i",{className:"fas fa-robot mr-2"}),(0,s.jsxs)("span",{className:"font-medium",children:["翻译引擎:"," ",{baidu:"百度翻译",google:"Google翻译","google-free":"Google翻译",deepl:"DeepL翻译",mymemory:"MyMemory翻译",fallback:"本地翻译引擎"}[e=G.service]||e]}),h?.file.type.startsWith("image/")&&s.jsx("span",{className:"ml-2 rounded bg-blue-100 px-2 py-1 text-xs text-blue-600",children:"图像识别: 百度OCR"})]}),(0,s.jsxs)("div",{className:"flex items-center space-x-3 text-xs text-blue-600",children:[G.metadata?.wordCount&&(0,s.jsxs)("span",{children:[s.jsx("i",{className:"fas fa-file-word mr-1"}),G.metadata.wordCount," 词"]}),G.metadata?.processingTime&&(0,s.jsxs)("span",{children:[s.jsx("i",{className:"fas fa-clock mr-1"}),Math.round(G.metadata.processingTime/1e3),"s"]})]})]})})]})})]})]}),(0,s.jsxs)("div",{className:"border-t bg-gradient-to-r from-gray-50 to-gray-100 p-4",children:[(0,s.jsxs)("div",{className:"flex items-center justify-between",children:[(0,s.jsxs)("div",{className:"flex items-center space-x-3",children:[(0,s.jsxs)("div",{className:"flex items-center text-sm text-gray-600",children:[s.jsx("i",{className:"fas fa-check-circle mr-2 text-green-500"}),s.jsx("span",{children:"翻译已完成"})]}),G?.template&&(0,s.jsxs)("div",{className:"flex items-center text-sm text-blue-600",children:[s.jsx("i",{className:"fas fa-bookmark mr-1"}),(0,s.jsxs)("span",{children:["使用模板: ",G.template]})]})]}),(0,s.jsxs)("div",{className:"flex flex-wrap gap-3",children:[(0,s.jsxs)("button",{onClick:()=>{let e=window.location.href;navigator.clipboard.writeText(e);let t=document.createElement("div");t.className="fixed top-4 right-4 z-50 rounded bg-green-500 px-3 py-2 text-white text-sm shadow-lg",t.textContent="分享链接已复制",document.body.appendChild(t),setTimeout(()=>document.body.removeChild(t),2e3)},className:"flex items-center rounded-lg bg-gray-200 px-4 py-2 text-sm text-gray-700 transition-all hover:bg-gray-300 hover:shadow-sm",children:[s.jsx("i",{className:"fas fa-share-alt mr-2 text-indigo-600"}),"分享链接"]}),(0,s.jsxs)("div",{className:"relative",children:[(0,s.jsxs)("button",{onClick:e=>{e.stopPropagation();let t=document.getElementById("download-dropdown");t&&t.classList.toggle("hidden")},className:"gradient-bg flex items-center rounded-lg px-5 py-2 text-sm text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl",children:[s.jsx("i",{className:"fas fa-download mr-2"}),"下载文档",s.jsx("i",{className:"fas fa-chevron-up ml-2 text-xs"})]}),s.jsx("div",{id:"download-dropdown",className:"absolute bottom-full right-0 z-[70] mb-2 hidden w-72 rounded-xl border border-gray-200 bg-white shadow-2xl",style:{zIndex:70},children:(0,s.jsxs)("div",{className:"p-4",children:[(0,s.jsxs)("div",{className:"mb-3 text-center",children:[s.jsx("h5",{className:"text-sm font-semibold text-gray-900",children:"选择下载格式"}),s.jsx("p",{className:"text-xs text-gray-500",children:"根据您的需要选择合适的文档格式"})]}),(0,s.jsxs)("div",{className:"space-y-2",children:[(0,s.jsxs)("button",{onClick:e=>{e.stopPropagation(),ef("pdf"),document.getElementById("download-dropdown")?.classList.add("hidden")},className:"flex min-h-[4rem] w-full items-center rounded-lg border border-red-200 bg-red-50 p-3 text-left transition-all hover:border-red-300 hover:bg-red-100 hover:shadow-sm",children:[s.jsx("div",{className:"mr-3 flex h-10 w-10 items-center justify-center rounded-lg bg-red-100",children:s.jsx("i",{className:"fas fa-file-pdf text-red-600"})}),(0,s.jsxs)("div",{className:"flex-1",children:[s.jsx("div",{className:"font-medium text-gray-900",children:"PDF 格式"}),s.jsx("div",{className:"text-xs text-gray-600",children:"标准文档格式，适合打印"})]}),s.jsx("i",{className:"fas fa-arrow-right text-gray-400"})]}),(0,s.jsxs)("button",{onClick:e=>{e.stopPropagation(),ef("docx"),document.getElementById("download-dropdown")?.classList.add("hidden")},className:"flex min-h-[4rem] w-full items-center rounded-lg border border-blue-200 bg-blue-50 p-3 text-left transition-all hover:border-blue-300 hover:bg-blue-100 hover:shadow-sm",children:[s.jsx("div",{className:"mr-3 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100",children:s.jsx("i",{className:"fas fa-file-word text-blue-600"})}),(0,s.jsxs)("div",{className:"flex-1",children:[s.jsx("div",{className:"font-medium text-gray-900",children:"Word 文档"}),s.jsx("div",{className:"text-xs text-gray-600",children:"可编辑格式，便于修改"})]}),s.jsx("i",{className:"fas fa-arrow-right text-gray-400"})]}),(0,s.jsxs)("button",{onClick:e=>{e.stopPropagation(),ef("txt"),document.getElementById("download-dropdown")?.classList.add("hidden")},className:"flex min-h-[4rem] w-full items-center rounded-lg border border-gray-200 bg-gray-50 p-3 text-left transition-all hover:border-gray-300 hover:bg-gray-100 hover:shadow-sm",children:[s.jsx("div",{className:"mr-3 flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100",children:s.jsx("i",{className:"fas fa-file-alt text-gray-600"})}),(0,s.jsxs)("div",{className:"flex-1",children:[s.jsx("div",{className:"font-medium text-gray-900",children:"纯文本"}),s.jsx("div",{className:"text-xs text-gray-600",children:"轻量格式，兼容性好"})]}),s.jsx("i",{className:"fas fa-arrow-right text-gray-400"})]}),G?.template&&(0,s.jsxs)("button",{onClick:e=>{e.stopPropagation(),ef("pdf"),document.getElementById("download-dropdown")?.classList.add("hidden")},className:"flex min-h-[4rem] w-full items-center rounded-lg border border-green-200 bg-green-50 p-3 text-left transition-all hover:border-green-300 hover:bg-green-100 hover:shadow-sm",children:[s.jsx("div",{className:"mr-3 flex h-10 w-10 items-center justify-center rounded-lg bg-green-100",children:s.jsx("i",{className:"fas fa-certificate text-green-600"})}),(0,s.jsxs)("div",{className:"flex-1",children:[s.jsx("div",{className:"font-medium text-gray-900",children:"认证格式"}),(0,s.jsxs)("div",{className:"text-xs text-gray-600",children:["包含 ",G.template," 模板"]})]}),s.jsx("i",{className:"fas fa-arrow-right text-gray-400"})]})]})]})})]})]})]}),s.jsx("div",{className:"mt-4 rounded-xl bg-gradient-to-r from-blue-50 to-green-50 p-3",children:(0,s.jsxs)("div",{className:"flex items-center justify-center space-x-6 text-xs",children:[(0,s.jsxs)("div",{className:"flex items-center text-blue-700",children:[s.jsx("i",{className:"fas fa-check-circle mr-2 text-green-500"}),s.jsx("span",{children:"翻译已完成并自动保存"})]}),(0,s.jsxs)("div",{className:"flex items-center text-gray-600",children:[s.jsx("i",{className:"fas fa-shield-alt mr-1 text-blue-500"}),s.jsx("span",{children:"数据安全加密"})]}),(0,s.jsxs)("div",{className:"flex items-center text-gray-600",children:[s.jsx("i",{className:"fas fa-clock mr-1 text-purple-500"}),s.jsx("span",{children:"7天内可重新下载"})]})]})})]})]})})}),I&&s.jsx("div",{className:"fixed inset-0 z-30",onClick:()=>{let e=document.getElementById("download-dropdown");e&&!e.classList.contains("hidden")&&e.classList.add("hidden")}}),R&&s.jsx("div",{className:"fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50",children:(0,s.jsxs)("div",{className:"max-h-[80vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-xl",children:[(0,s.jsxs)("div",{className:"flex items-center justify-between border-b p-6",children:[(0,s.jsxs)("h3",{className:"text-xl font-semibold text-gray-900",children:[s.jsx("i",{className:"fas fa-bookmark mr-2 text-indigo-600"}),"选择翻译模板"]}),s.jsx("button",{onClick:()=>S(!1),className:"rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600",children:s.jsx("i",{className:"fas fa-times"})})]}),s.jsx("div",{className:"max-h-96 overflow-y-auto p-6",children:s.jsx("div",{className:"grid gap-4 md:grid-cols-2",children:l.map(e=>(0,s.jsxs)("div",{className:`group cursor-pointer rounded-xl border-2 p-4 transition-all hover:border-indigo-300 hover:shadow-md ${D?.id===e.id?"border-indigo-500 bg-indigo-50":"border-gray-200"}`,onClick:()=>eN(e),children:[(0,s.jsxs)("div",{className:"mb-3 flex items-center",children:[s.jsx("div",{className:`mr-3 flex h-10 w-10 items-center justify-center rounded-lg ${"blue"===e.color?"bg-blue-100":"green"===e.color?"bg-green-100":"red"===e.color?"bg-red-100":"orange"===e.color?"bg-orange-100":"bg-gray-100"}`,children:s.jsx("i",{className:`${e.icon} ${"blue"===e.color?"text-blue-600":"green"===e.color?"text-green-600":"red"===e.color?"text-red-600":"orange"===e.color?"text-orange-600":"text-gray-600"}`})}),(0,s.jsxs)("div",{children:[s.jsx("h4",{className:"font-semibold text-gray-900",children:e.name}),s.jsx("p",{className:"text-sm text-gray-600",children:e.description})]})]}),s.jsx("div",{className:"mb-3 flex items-center text-sm text-gray-600",children:(0,s.jsxs)("span",{className:"mr-4",children:[s.jsx("i",{className:"fas fa-language mr-1"}),"zh"===e.sourceLanguage?"中文":e.sourceLanguage.toUpperCase()," ","→"," ","en"===e.targetLanguage?"英语":"ja"===e.targetLanguage?"日语":e.targetLanguage.toUpperCase()]})}),(0,s.jsxs)("div",{className:"mb-3",children:[s.jsx("p",{className:"mb-2 text-sm font-medium text-gray-700",children:"模板特点："}),s.jsx("div",{className:"flex flex-wrap gap-1",children:e.requirements.slice(0,3).map((e,t)=>s.jsx("span",{className:"rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600",children:e},t))})]}),(0,s.jsxs)("div",{className:"flex items-center justify-between",children:[(0,s.jsxs)("span",{className:"mr-3 flex-1 text-xs text-gray-500",children:["适用文档: ",e.documentTypes.join("、")]}),s.jsx("button",{className:`min-w-[4rem] whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors ${D?.id===e.id?"bg-indigo-600 text-white":"bg-gray-100 text-gray-700 group-hover:bg-indigo-100 group-hover:text-indigo-700"}`,children:D?.id===e.id?"已选择":"选择"})]})]},e.id))})}),s.jsx("div",{className:"border-t bg-gray-50 px-6 py-4",children:(0,s.jsxs)("div",{className:"flex items-center justify-between",children:[(0,s.jsxs)("p",{className:"text-sm text-gray-600",children:[s.jsx("i",{className:"fas fa-info-circle mr-1"}),"模板会自动设置语言对和格式要求"]}),s.jsx("button",{onClick:()=>S(!1),className:"rounded-lg bg-gray-200 px-4 py-2 text-gray-700 hover:bg-gray-300",children:"关闭"})]})})]})}),P&&D&&D.subTemplates&&s.jsx("div",{className:"fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50",children:(0,s.jsxs)("div",{className:"max-h-[80vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-xl",children:[(0,s.jsxs)("div",{className:"flex items-center justify-between border-b p-6",children:[(0,s.jsxs)("h3",{className:"text-xl font-semibold text-gray-900",children:[s.jsx("i",{className:`${D.icon} mr-2 text-indigo-600`}),"选择 ",D.name," 子类型"]}),s.jsx("button",{onClick:()=>$(!1),className:"rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600",children:s.jsx("i",{className:"fas fa-times"})})]}),s.jsx("div",{className:"max-h-96 overflow-y-auto p-6",children:s.jsx("div",{className:"grid gap-4",children:D.subTemplates.map(e=>(0,s.jsxs)("div",{className:`group cursor-pointer rounded-xl border-2 p-4 transition-all hover:border-indigo-300 hover:shadow-md ${L?.id===e.id?"border-indigo-500 bg-indigo-50":"border-gray-200"}`,onClick:()=>eb(e),children:[(0,s.jsxs)("div",{className:"mb-3 flex items-center justify-between",children:[(0,s.jsxs)("div",{children:[s.jsx("h4",{className:"font-semibold text-gray-900",children:e.name}),s.jsx("p",{className:"text-sm text-gray-600",children:e.description})]}),s.jsx("span",{className:"rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700",children:c(e.documentType)})]}),(0,s.jsxs)("div",{className:"mb-3",children:[s.jsx("p",{className:"mb-2 text-sm font-medium text-gray-700",children:"特殊要求："}),s.jsx("div",{className:"flex flex-wrap gap-1",children:e.requirements.map((e,t)=>s.jsx("span",{className:"rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600",children:e},t))})]}),s.jsx("div",{className:"flex items-center justify-end",children:s.jsx("button",{className:`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${L?.id===e.id?"bg-indigo-600 text-white":"bg-gray-100 text-gray-700 group-hover:bg-indigo-100 group-hover:text-indigo-700"}`,children:L?.id===e.id?"已选择":"选择"})})]},e.id))})}),s.jsx("div",{className:"border-t bg-gray-50 px-6 py-4",children:(0,s.jsxs)("div",{className:"flex items-center justify-between",children:[(0,s.jsxs)("p",{className:"text-sm text-gray-600",children:[s.jsx("i",{className:"fas fa-info-circle mr-1"}),"选择具体的翻译类型以获得最佳翻译效果"]}),s.jsx("div",{className:"flex space-x-3",children:s.jsx("button",{onClick:()=>$(!1),className:"rounded-lg bg-gray-200 px-4 py-2 text-gray-700 hover:bg-gray-300",children:"稍后选择"})})]})})]})}),ea&&s.jsx("div",{className:"fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50",children:s.jsx("div",{className:"slide-in mx-4 w-full max-w-md rounded-3xl bg-white p-8",children:(0,s.jsxs)("div",{className:"text-center",children:[s.jsx("div",{className:"mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-r from-yellow-400 to-orange-500",children:s.jsx("i",{className:"fas fa-crown text-3xl text-white"})}),s.jsx("h3",{className:"mb-2 text-2xl font-bold text-gray-900",children:"升级到专业版"}),s.jsx("p",{className:"mb-6 text-gray-600",children:"翻译认证印章功能仅限专业版用户使用"}),(0,s.jsxs)("div",{className:"mb-6 text-left",children:[s.jsx("h4",{className:"mb-3 text-lg font-semibold text-gray-900",children:"专业版特权"}),(0,s.jsxs)("ul",{className:"space-y-2 text-sm text-gray-600",children:[(0,s.jsxs)("li",{className:"flex items-center",children:[s.jsx("i",{className:"fas fa-check-circle mr-2 text-green-500"}),s.jsx("span",{children:"添加官方翻译认证印章"})]}),(0,s.jsxs)("li",{className:"flex items-center",children:[s.jsx("i",{className:"fas fa-check-circle mr-2 text-green-500"}),s.jsx("span",{children:"无限次翻译"})]}),(0,s.jsxs)("li",{className:"flex items-center",children:[s.jsx("i",{className:"fas fa-check-circle mr-2 text-green-500"}),s.jsx("span",{children:"优先处理速度"})]}),(0,s.jsxs)("li",{className:"flex items-center",children:[s.jsx("i",{className:"fas fa-check-circle mr-2 text-green-500"}),s.jsx("span",{children:"专业翻译模板"})]}),(0,s.jsxs)("li",{className:"flex items-center",children:[s.jsx("i",{className:"fas fa-check-circle mr-2 text-green-500"}),s.jsx("span",{children:"24/7技术支持"})]})]})]}),(0,s.jsxs)("div",{className:"flex space-x-3",children:[s.jsx("button",{onClick:()=>es(!1),className:"flex-1 rounded-lg bg-gray-200 px-4 py-3 text-gray-700 transition-colors hover:bg-gray-300",children:"稍后升级"}),s.jsx(i.default,{href:"/pricing",className:"flex-1 rounded-lg bg-gradient-to-r from-yellow-400 to-orange-500 px-4 py-3 text-center font-medium text-white transition-all hover:from-yellow-500 hover:to-orange-600",onClick:()=>es(!1),children:"立即升级"})]})]})})})]})}},90434:(e,t,a)=>{"use strict";a.d(t,{default:()=>r.a});var s=a(79404),r=a.n(s)},35047:(e,t,a)=>{"use strict";var s=a(77389);a.o(s,"usePathname")&&a.d(t,{usePathname:function(){return s.usePathname}}),a.o(s,"useRouter")&&a.d(t,{useRouter:function(){return s.useRouter}}),a.o(s,"useSearchParams")&&a.d(t,{useSearchParams:function(){return s.useSearchParams}})},61978:(e,t,a)=>{"use strict";a.r(t),a.d(t,{default:()=>s});let s=(0,a(68570).createProxy)(String.raw`D:\桌面\智影AI助手\zhiying-ai-v3\app\translate\page.tsx#default`)}};var t=require("../../webpack-runtime.js");t.C(e);var a=e=>t(t.s=e),s=t.X(0,[9276,9185,9983],()=>a(62606));module.exports=s})();
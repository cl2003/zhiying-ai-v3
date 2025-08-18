"use strict";(()=>{var e={};e.id=8186,e.ids=[8186],e.modules={20399:e=>{e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},30517:e=>{e.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},85901:(e,t,r)=>{r.r(t),r.d(t,{originalPathname:()=>g,patchFetch:()=>m,requestAsyncStorage:()=>d,routeModule:()=>c,serverHooks:()=>u,staticGenerationAsyncStorage:()=>l});var a={};r.r(a),r.d(a,{GET:()=>s});var n=r(49303),o=r(88716),w=r(60670),p=r(87070);async function s(e){try{let t,r,a;let{searchParams:n}=new URL(e.url),o=n.get("taskId"),w=n.get("format"),s=n.get("translatedText"),c=n.get("originalText")||"",d=n.get("sourceLanguage")||"",l=n.get("targetLanguage")||"";if(console.log("Direct download request:",{taskId:o,format:w,hasTranslatedText:!!s}),!o||!w||!s)return new p.NextResponse("Missing required parameters",{status:400});switch(w.toLowerCase()){case"txt":t=function(e,t,r,a){let n=new Date().toLocaleString("zh-CN");return`智影AI助手 - 翻译结果
生成时间: ${n}
翻译方向: ${r} → ${a}

${"=".repeat(50)}

原文内容:
${t||"(无原文内容)"}

翻译结果:
${e}

${"=".repeat(50)}

感谢使用智影AI助手！
`}(s,c,d,l),r="text/plain; charset=utf-8",a=`translation_${o}.txt`;break;case"pdf":t=function(e,t,r,a){let n=new Date().toLocaleString("zh-CN");return`智影AI助手 - 翻译结果

生成时间: ${n}
翻译方向: ${r} → ${a}

原文内容:
${t||"(无原文内容)"}

翻译结果:
${e}

感谢使用智影AI助手！`}(s,c,d,l),r="application/pdf",a=`translation_${o}.pdf`;break;case"docx":t=function(e,t,r,a){let n=new Date().toLocaleString("zh-CN");return`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:pPr><w:jc w:val="center"/></w:pPr>
      <w:r><w:rPr><w:b/><w:sz w:val="24"/></w:rPr><w:t>智影AI助手 - 翻译结果</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:t>生成时间: ${i(n)}</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:t>翻译方向: ${i(r)} → ${i(a)}</w:t></w:r>
    </w:p>
    <w:p><w:r><w:t></w:t></w:r></w:p>
    <w:p>
      <w:r><w:rPr><w:b/></w:rPr><w:t>原文内容:</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:t>${i(t||"(无原文内容)")}</w:t></w:r>
    </w:p>
    <w:p><w:r><w:t></w:t></w:r></w:p>
    <w:p>
      <w:r><w:rPr><w:b/></w:rPr><w:t>翻译结果:</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:t>${i(e)}</w:t></w:r>
    </w:p>
    <w:p><w:r><w:t></w:t></w:r></w:p>
    <w:p>
      <w:r><w:rPr><w:i/></w:rPr><w:t>感谢使用智影AI助手！</w:t></w:r>
    </w:p>
  </w:body>
</w:document>`}(s,c,d,l),r="application/vnd.openxmlformats-officedocument.wordprocessingml.document",a=`translation_${o}.docx`;break;default:return new p.NextResponse("Unsupported format",{status:400})}return new p.NextResponse(t,{status:200,headers:{"Content-Type":r,"Content-Disposition":`attachment; filename="${a}"`,"Cache-Control":"no-cache, no-store, must-revalidate",Pragma:"no-cache",Expires:"0"}})}catch(e){return console.error("Direct download error:",e),new p.NextResponse("Download failed",{status:500})}}function i(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;")}let c=new n.AppRouteRouteModule({definition:{kind:o.x.APP_ROUTE,page:"/api/download/direct/route",pathname:"/api/download/direct",filename:"route",bundlePath:"app/api/download/direct/route"},resolvedPagePath:"D:\\桌面\\智影AI助手\\zhiying-ai-v3\\app\\api\\download\\direct\\route.ts",nextConfigOutput:"",userland:a}),{requestAsyncStorage:d,staticGenerationAsyncStorage:l,serverHooks:u}=c,g="/api/download/direct/route";function m(){return(0,w.patchFetch)({serverHooks:u,staticGenerationAsyncStorage:l})}}};var t=require("../../../../webpack-runtime.js");t.C(e);var r=e=>t(t.s=e),a=t.X(0,[9276,5972],()=>r(85901));module.exports=a})();
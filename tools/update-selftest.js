const fs=require('fs');
const src=fs.readFileSync('js/app.js','utf8');
function slice(a,b){const s=src.indexOf(a),e=src.indexOf(b);if(s<0||e<0||e<s)throw new Error('slice missing: '+a);return src.slice(s,e);}
const ver=slice('function parseVer','// 用系统浏览器打开链接');
const apk=slice('function releaseApkUrl','function showUpdateDialog');
const m=new Function("const UPDATE_PAGE='https://x/r';\n"+ver+apk+"\nreturn {parseVer:parseVer,isNewerVer:isNewerVer,releaseApkUrl:releaseApkUrl};")();
const cases=[['v1.9','1.9.0',false],['v1.10','1.9.0',true],['v2.0','1.9.0',true],['v1.8','1.9.0',false],['v1.9','1.10.0',false],['1.9.0','1.9.0',false],['v1.9.1','1.9.0',true]];
let bad=0;
for(const [l,c,exp] of cases){const got=m.isNewerVer(l,c);if(got!==exp){bad++;console.log('FAIL',l,c,'exp',exp,'got',got);}}
console.log('version compare:',(cases.length-bad)+'/'+cases.length,'passed');
const rel={tag_name:'v1.9',assets:[{name:'notes.txt',browser_download_url:'https://x/notes.txt'},{name:'WPS.APK',browser_download_url:'https://x/WPS.apk'}],html_url:'https://x/r'};
console.log('apk url ->',m.releaseApkUrl(rel));
console.log('no-asset fallback ->',m.releaseApkUrl({tag_name:'v9',assets:[],html_url:'https://x/r'}));
const https=require('https');
https.get({hostname:'api.github.com',path:'/repos/Zerometa428/wps-study-helper/releases/latest',headers:{'User-Agent':'wps-check','Accept':'application/vnd.github+json'}},r=>{let d='';r.on('data',c=>d+=c);r.on('end',()=>{const j=JSON.parse(d);const tag=String(j.tag_name||'').replace(/^v/i,'');console.log('live tag',j.tag_name,'newer than 1.9.0?',m.isNewerVer(tag,'1.9.0'),'apk:',m.releaseApkUrl(j));});}).on('error',e=>console.log('api error',e.message));

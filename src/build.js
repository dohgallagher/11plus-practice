// Builds ../index.html (one self-contained file, ES5 so older iPads can run it).
// Usage: node build.js [--data-icon]   (needs @babel/core and @babel/preset-env)
const fs=require('fs'),path=require('path'),babel=require(process.env.BABEL_CORE||'@babel/core');
const d=__dirname,r=f=>fs.readFileSync(path.join(d,f),'utf8');
const src='{\n//GEN-START\n'+r('shapes.js')+'\n'+r('shapes3.js')+'\nconst BANK='+r('bank.json').trim()+';\n'+r('verbal.js')+'\n'+r('verbal4.js')+'\n'+r('app.js')+'\n}';
const out=babel.transformSync(src,{presets:[[process.env.BABEL_PRESET||'@babel/preset-env',{targets:{ios:'9'},modules:false}]],compact:false,comments:true,sourceType:'script'}).code;
const icon=process.argv.includes('--data-icon')
  ?`<link rel="apple-touch-icon" href="data:image/png;base64,${fs.readFileSync(path.join(d,'icon.png')).toString('base64')}">`
  :'<link rel="apple-touch-icon" href="icon.png"><link rel="icon" type="image/png" href="icon.png">';
const M=['January','February','March','April','May','June','July','August','September','October','November','December'],dt=new Date(),stamp=dt.getDate()+' '+M[dt.getMonth()]+' '+dt.getFullYear();
const page=r('page.html').replace('%UPDATED%',stamp).replace('%ICON%',icon).replace('%SCRIPT%',()=>out);
fs.writeFileSync(process.argv[3]||path.join(d,'..','index.html'),page);
if(process.env.MODERN_OUT)fs.writeFileSync(process.env.MODERN_OUT,src);
console.log('built',page.length,'bytes');

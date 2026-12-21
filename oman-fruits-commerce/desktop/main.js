const {app,BrowserWindow,ipcMain,shell,Notification,safeStorage} = require('electron');
const path=require('node:path'),fs=require('node:fs');
let mainWindow=null;
const DEFAULT_API='https://br-shiny-bar-bai0acic-omanapi.compute.c-8.eu-central-1.aws.neon.tech'; // Verified owned Neon HTTPS order API.
const configFile=()=>path.join(app.getPath('userData'),'staff-config.json');
function readConfig(){try{const x=JSON.parse(fs.readFileSync(configFile(),'utf8'));return {url:x.url||DEFAULT_API,encryptedToken:x.encryptedToken||''}}catch{return {url:DEFAULT_API,encryptedToken:''}}}
function saveConfig(data){fs.mkdirSync(path.dirname(configFile()),{recursive:true});fs.writeFileSync(configFile(),JSON.stringify(data),{mode:0o600})}
function validApiUrl(input){try{const u=new URL(input);return u.protocol==='https:'&&u.username===''&&u.password===''&&!u.hash&&u.pathname==='/'?u.origin:null}catch{return null}}
app.whenReady().then(()=>{
  ipcMain.handle('settings:read',()=>({url:readConfig().url,sessionSaved:!!readConfig().encryptedToken,secureStore:safeStorage.isEncryptionAvailable()}));
  ipcMain.handle('settings:url',(_e,url)=>{const valid=validApiUrl(url);if(!valid)throw Error('عنوان خدمة الطلبات يجب أن يبدأ بـ HTTPS دون مسار أو كلمة مرور');const x=readConfig();saveConfig({...x,url:valid,encryptedToken:''});return valid});
  ipcMain.handle('session:save',(_e,token)=>{const x=readConfig();if(!token){saveConfig({...x,encryptedToken:''});return false}if(!safeStorage.isEncryptionAvailable())return false;saveConfig({...x,encryptedToken:safeStorage.encryptString(String(token)).toString('base64')});return true});
  ipcMain.handle('session:read',()=>{const x=readConfig();if(!x.encryptedToken||!safeStorage.isEncryptionAvailable())return '';try{return safeStorage.decryptString(Buffer.from(x.encryptedToken,'base64'))}catch{return ''}});
  ipcMain.handle('catalog:bundled',()=>{try{return JSON.parse(fs.readFileSync(path.join(__dirname,'catalog.json'),'utf8'))}catch{return {products:[]}}});
  ipcMain.handle('orders:notify',(_e,data)=>{if(Notification.isSupported()){new Notification({title:'عمان | طلب جديد',body:String(data||'وصل طلب جديد من العملاء').slice(0,160)}).show();return true}return false});
  ipcMain.handle('external:open',(_e,url)=>{if(typeof url!=='string'||!/^https:\/\/(wa\.me|github\.com|q8-ux\.github\.io)\//.test(url))throw Error('external URL not allowed');return shell.openExternal(url)});
  mainWindow=new BrowserWindow({width:1550,height:970,minWidth:1000,minHeight:670,backgroundColor:'#f6f8f3',show:false,webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false,sandbox:true,webviewTag:false}});
  mainWindow.setMenuBarVisibility(false);
  mainWindow.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  mainWindow.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith('file://'))e.preventDefault()});
  mainWindow.once('ready-to-show',()=>mainWindow.show());
  mainWindow.loadFile(path.join(__dirname,'index.html'));
});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit()});

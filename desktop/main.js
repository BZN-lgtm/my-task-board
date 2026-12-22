const {app,BrowserWindow,Menu,Tray,Notification,ipcMain,nativeImage,powerMonitor,screen,session,shell}=require('electron'),path=require('path'),fs=require('fs');
const ID='com.bilal.taskboard',NAME='My Task Board',WIN=process.platform==='win32',icon=path.join(__dirname,'icon.png');
app.setAppUserModelId(ID);
const first=app.requestSingleInstanceLock();if(!first)app.quit();
let win,tray,quitting=false,notes=new Set();
const cfgFile=()=>path.join(app.getPath('userData'),'settings.json');
let cfg={autostart:true,every:2,told:false};
const saveCfg=()=>{try{fs.writeFileSync(cfgFile(),JSON.stringify(cfg))}catch(e){console.error(e)}};
// start with Windows (only for the installed app)
const applyStart=()=>{if(WIN&&app.isPackaged)app.setLoginItemSettings({openAtLogin:cfg.autostart,path:process.execPath,args:['--startup'],name:NAME})};
// Windows shows notifications only for apps whose Start menu shortcut carries the app id
function shortcut(){if(!WIN||!app.isPackaged)return;const f=path.join(app.getPath('appData'),'Microsoft/Windows/Start Menu/Programs',NAME+'.lnk');
  try{shell.writeShortcutLink(f,fs.existsSync(f)?'update':'create',{target:process.execPath,appUserModelId:ID,description:NAME})}catch(e){console.error(e)}}
function show(){if(!win)return;if(win.isMinimized())win.restore();win.show();win.focus()}
function notify({title,body}){if(!Notification.isSupported())return;const n=new Notification({title:String(title).slice(0,120),body:String(body||'').slice(0,400),icon});notes.add(n);n.on('click',()=>{show();notes.delete(n)});n.on('close',()=>notes.delete(n));n.show()}
function create(){
  const a=screen.getPrimaryDisplay().workArea;
  win=new BrowserWindow({width:Math.min(1400,a.width),height:Math.min(820,a.height),minWidth:380,minHeight:480,title:NAME,icon,backgroundColor:'#bccbff',show:false,
    webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true,nodeIntegration:false,backgroundThrottling:false}});
  win.once('ready-to-show',show);
  // the only extra window is the small always-on-top list
  win.webContents.setWindowOpenHandler(({url})=>url==='about:blank'?{action:'allow',overrideBrowserWindowOptions:{width:370,height:480,minWidth:300,minHeight:220,x:a.x+a.width-390,y:a.y+a.height-500,alwaysOnTop:true,title:'My tasks',icon,backgroundColor:'#bccbff',autoHideMenuBar:true}}:{action:'deny'});
  win.webContents.on('will-navigate',e=>e.preventDefault());
  // closing keeps the app near the clock, so reminders still come
  win.on('close',e=>{if(quitting)return;e.preventDefault();win.hide();if(!cfg.told){cfg.told=true;saveCfg();notify({title:'My Task Board is still running',body:'It stays near the clock to remind you. Right-click its icon there to quit.'})}});
  win.on('closed',()=>{win=null});
  win.loadFile(path.join(__dirname,'board.html'))}
app.on('second-instance',show);
app.on('before-quit',()=>{quitting=true});
app.on('window-all-closed',()=>app.quit());
ipcMain.on('config',e=>{e.returnValue={autostart:cfg.autostart,every:cfg.every,startup:process.argv.includes('--startup')}});
ipcMain.on('save',(e,c)=>{cfg.autostart=!!c.autostart;cfg.every=[0,1,2,4].includes(c.every)?c.every:2;saveCfg();applyStart()});
ipcMain.on('notify',(e,n)=>notify(n));ipcMain.on('show',show);
if(first)app.whenReady().then(()=>{Menu.setApplicationMenu(null);
  try{Object.assign(cfg,JSON.parse(fs.readFileSync(cfgFile(),'utf8')))}catch{saveCfg()}
  // fully offline: refuse every network request
  session.defaultSession.webRequest.onBeforeRequest((d,cb)=>cb({cancel:/^(https?|wss?|ftp):/i.test(d.url)}));
  shortcut();applyStart();create();
  try{tray=new Tray(nativeImage.createFromPath(icon).resize({width:16,height:16}));tray.setToolTip(NAME);tray.on('click',show);tray.setContextMenu(Menu.buildFromTemplate([{label:'Open my board',click:show},{label:'Quit',click:()=>app.quit()}]))}catch(e){console.error(e)}
  const wake=()=>win?.webContents.send('wake');powerMonitor.on('resume',wake);powerMonitor.on('unlock-screen',wake)});

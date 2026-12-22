const {contextBridge,ipcRenderer:i}=require('electron'),c=i.sendSync('config');
contextBridge.exposeInMainWorld('taskBoardApp',{config:{autostart:c.autostart,every:c.every},startup:c.startup,save:x=>i.send('save',x),notify:x=>i.send('notify',x),show:()=>i.send('show'),onWake:f=>i.on('wake',()=>f())});

const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('omanApp',{
 settings:()=>ipcRenderer.invoke('settings:read'),
 setApiUrl:url=>ipcRenderer.invoke('settings:url',url),
 saveSession:token=>ipcRenderer.invoke('session:save',token),
 readSession:()=>ipcRenderer.invoke('session:read'),
 bundledCatalog:()=>ipcRenderer.invoke('catalog:bundled'),
 notify:message=>ipcRenderer.invoke('orders:notify',message),
 external:url=>ipcRenderer.invoke('external:open',url)
});

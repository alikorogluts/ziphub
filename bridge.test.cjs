const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
let api;
const calls=[];
const electron={contextBridge:{exposeInMainWorld(name, value){api=value}},webUtils:{getPathForFile:f=>f.realPath},ipcRenderer:{async invoke(...args){calls.push(args);return {success:true,outputPath:'/test/example.zip'}}}};
vm.runInNewContext(fs.readFileSync('preload.cjs','utf8'),{process:{isMainFrame:true},crypto:require('node:crypto'),require:()=>electron});
(async()=>{
assert.throws(()=>api.preview('/test/example.zip'));
await assert.rejects(api.run('unknown',null));
const id=api.droppedFile({realPath:'/test/example.txt'});
const result=await api.run('create-zip',id);
assert.notEqual(result.outputPath,'/test/example.zip');
api.reveal(result.outputPath);
assert.deepEqual(calls,[['create-zip','/test/example.txt'],['show-in-folder','/test/example.zip']]);
console.log('Bridge checks passed');
})();

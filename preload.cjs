const { contextBridge, ipcRenderer, webUtils } = require('electron');

// Only native drops and successful operations can mint file references.
const inputs = new Map();
const outputs = new Map();
function remember(map, path) {
  if (map.size >= 64) map.delete(map.keys().next().value);
  const id = crypto.randomUUID();
  map.set(id, path);
  return id;
}
function resolve(map, id) {
  if (!map.has(id)) throw new Error('Select the file again');
  return map.get(id);
}
if (process.isMainFrame) {
  contextBridge.exposeInMainWorld('zipHub', {
    droppedFile(file) {
      const path = webUtils.getPathForFile(file);
      return path ? remember(inputs, path) : '';
    },
    preview(id) {
      return ipcRenderer.invoke('get-archive-content', resolve(inputs, id));
    },
    async run(command, id) {
      if (command !== 'create-zip' && command !== 'extract-archive') throw new Error('Unknown operation');
      const result = await ipcRenderer.invoke(command, id === null ? null : resolve(inputs, id));
      if (result.success && result.outputPath) result.outputPath = remember(outputs, result.outputPath);
      return result;
    },
    reveal(id) {
      return ipcRenderer.invoke('show-in-folder', resolve(outputs, id));
    },
    onProgress(callback) {
      const handler = (_, data) => callback(data);
      ipcRenderer.on('operation-progress', handler);
      return () => ipcRenderer.removeListener('operation-progress', handler);
    }
  });
}

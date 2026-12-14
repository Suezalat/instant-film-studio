// A new import, project replacement or a changed order invalidates the previous snapshot.
function syncRemovalNotice(){
 if(lastRemoval&&!removalStillValid(lastRemoval))lastRemoval=null;
 const notice=$('#removalNotice');
 notice.hidden=!lastRemoval;
 if(!lastRemoval)return;
 $('#removedCount').textContent='已移除 '+lastRemoval.removed.length+' 张';
 $('#restoreRemoved').disabled=$('#forgetRemoved').disabled=archiveBusy();
}
$('#forgetRemoved').onclick=()=>{
 if(archiveBusy())return;
 lastRemoval=null;
 syncRemovalNotice();
};
$('#restoreRemoved').onclick=async()=>{
 const saved=lastRemoval;
 if(archiveBusy()||!removalStillValid(saved))return;
 const staged=[];
 isBatchImporting=true;
 syncRemovalNotice();
 try{
  for(const r of saved.removed){
   staged.push(await decodeProjectPhoto(r.file));
  }
  if(!removalStillValid(saved))throw new Error('照片列表已改变。');
 }catch(error){
  for(const {url} of staged)URL.revokeObjectURL(url);
  msg('恢复未完成，当前照片已保留。'+error.message);
  return;
 }finally{
  isBatchImporting=false;
  syncRemovalNotice();
 }
 // All photos decoded. Preserve edits made to surviving records while the notice was visible.
 saved.removed.forEach((r,i)=>Object.assign(r,staged[i]));
 records=saved.before;
 records.forEach((r,i)=>r.slot=i);
 lastRemoval=null;
 setSelection(saved.selection||saved.removed[0]);
 refreshUI();
 msg('已恢复 '+saved.removed.length+' 张照片及其编辑。');
};

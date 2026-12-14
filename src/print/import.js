function cleanDate(t){ if(!t) return null; const m=String(t).match(/(\d{4})[:.-]?(\d{2})[:.-]?(\d{2})/); if(!m) return null; const y=+m[1], mo=+m[2], d=+m[3]; if(y<1900||mo<1||mo>12||d<1||d>31) return null; const dt=new Date(y,mo-1,d); if(dt.getFullYear()!==y||dt.getMonth()!==mo-1||dt.getDate()!==d) return null; return `${y}.${String(mo).padStart(2,'0')}.${String(d).padStart(2,'0')}`; }
function exifTiff(bytes,start){const len=bytes.length;if(start<0||start+8>len)return null;const little=bytes[start]===73&&bytes[start+1]===73;if(!little&&!(bytes[start]===77&&bytes[start+1]===77))return null;const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);const u16=p=>p>=0&&p+2<=len?dv.getUint16(p,little):0;const u32=p=>p>=0&&p+4<=len?dv.getUint32(p,little):0;if(u16(start+2)!==42)return null;const parseIfd=offset=>{const out=new Map(),p=start+offset;if(p<start||p+2>len)return out;const count=Math.min(u16(p),500);for(let j=0;j<count;j++){const at=p+2+j*12;if(at+12>len)break;const tag=u16(at),typ=u16(at+2),qty=u32(at+4),sz={1:1,2:1,3:2,4:4,5:8,7:1,9:4,10:8}[typ]||1;const n=qty*sz;if(!Number.isSafeInteger(n)||n>3000000)continue;const loc=n<=4?at+8:start+u32(at+8);if(loc<start||loc+n>len)continue;out.set(tag,{typ,qty,loc});}return out;};const asString=a=>{if(!a)return'';return new TextDecoder('ascii').decode(bytes.subarray(a.loc,a.loc+Math.min(a.qty,400))).replace(/\0/g,'').trim()};const asNum=a=>a?(a.typ===3?u16(a.loc):u32(a.loc)):0;const ifd0=parseIfd(u32(start+4)),eifd=parseIfd(asNum(ifd0.get(0x8769)));const dt=asString(eifd.get(0x9003))||asString(eifd.get(0x9004))||asString(ifd0.get(0x0132));const readRat=a=>{if(!a||![5,10].includes(a.typ))return null;const n=a.typ===10?dv.getInt32(a.loc,little):u32(a.loc),d=a.typ===10?dv.getInt32(a.loc+4,little):u32(a.loc+4);return d?n/d:null;};const focal=readRat(eifd.get(0x920A)),aperture=readRat(eifd.get(0x829D));const exposure=readRat(eifd.get(0x829A)),iso=asNum(eifd.get(0x8827));return{date:dt,focal,aperture,exposure,iso};}
function scanJPEG(bytes){let p=2;while(p+4<bytes.length){if(bytes[p]!==255){p++;continue;}let marker=bytes[p+1];if(marker===0xda||marker===0xd9)break;if(marker===255){p++;continue;}if(marker===0xd8||(marker>=0xd0&&marker<=0xd7)){p+=2;continue;}const n=(bytes[p+2]<<8)|bytes[p+3];if(n<2)break;if(marker===0xe1&&p+10<bytes.length&&String.fromCharCode(...bytes.subarray(p+4,p+8))==='Exif')return exifTiff(bytes,p+10);p+=2+n;}return null;}
function scanPNG(bytes){let p=8;while(p+12<bytes.length){const n=((bytes[p]<<24)|(bytes[p+1]<<16)|(bytes[p+2]<<8)|bytes[p+3])>>>0;const t=String.fromCharCode(...bytes.subarray(p+4,p+8));if(t==='eXIf')return exifTiff(bytes,p+8);if(t==='IEND'||n>bytes.length)break;p+=12+n;}return null;}
function scanHEIF(bytes){const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),N=bytes.length,ascii=(p,n)=>p>=0&&p+n<=N?new TextDecoder('ascii').decode(bytes.subarray(p,p+n)):'';
  const U16=p=>p+2<=N?dv.getUint16(p):0,U32=p=>p+4<=N?dv.getUint32(p):0;
  const boxes=(s,e)=>{const out=[];let p=s;while(p+8<=e){let size=U32(p),hdr=8;const type=ascii(p+4,4);if(size===1){if(p+16>e)break;const hi=U32(p+8),lo=U32(p+12);size=hi*4294967296+lo;hdr=16;}if(size===0)size=e-p;if(size<hdr||!Number.isSafeInteger(size)||p+size>e)break;out.push({p,e:p+size,type,s:p+hdr});p+=size;}return out;};
  const metas=boxes(0,N).filter(x=>x.type==='meta');if(!metas.length)return null;
  const meta=metas[0],children=boxes(meta.s+4,meta.e),find=k=>children.find(x=>x.type===k);const iinf=find('iinf'),iloc=find('iloc'),idat=find('idat');if(!iinf||!iloc)return null;
  const version=bytes[iinf.s],count=version?U32(iinf.s+4):U16(iinf.s+4),first=iinf.s+(version?8:6);let exifId=null;
  for(const b of boxes(first,iinf.e).slice(0,Math.min(count,1000))){if(b.type!=='infe')continue;const v=bytes[b.s],id=v===2?U16(b.s+4):v===3?U32(b.s+4):null;const type=v===2?ascii(b.s+8,4):v===3?ascii(b.s+10,4):'';if(type==='Exif'){exifId=id;break;}}
  if(exifId===null)return null;
  const v=bytes[iloc.s],p0=iloc.s+4,offsetSize=bytes[p0]>>4,lengthSize=bytes[p0]&15,baseSize=bytes[p0+1]>>4,indexSize=(v===1||v===2)?bytes[p0+1]&15:0;
  function readN(p,n){if(n===0)return 0;if(n>6||p+n>N)return NaN;let a=0;for(let i=0;i<n;i++)a=a*256+bytes[p+i];return a;}
  let p=p0+2;const nItem=v<2?U16(p):U32(p);p+=v<2?2:4;
  for(let j=0;j<Math.min(nItem,2000);j++){const id=v<2?U16(p):U32(p);p+=v<2?2:4;let method=0;if(v===1||v===2){method=U16(p)&15;p+=2;}p+=2;const base=readN(p,baseSize);p+=baseSize;const extN=U16(p);p+=2;
    for(let k=0;k<Math.min(extN,1000);k++){if((v===1||v===2)&&indexSize)p+=indexSize;const off=readN(p,offsetSize);p+=offsetSize;const length=readN(p,lengthSize);p+=lengthSize;if(id!==exifId||!Number.isFinite(base+off))continue;let q=(method===1&&idat?idat.s:0)+base+off;if(q+4>N)continue;const tiffOffset=U32(q);for(const at of [q+4+tiffOffset,q+4,q+tiffOffset,q+10]){const r=exifTiff(bytes,at);if(r)return r;}
    }
  }return null;}

function exifOf(file,buf){const bytes=new Uint8Array(buf); const name=(file.name||'').toLowerCase(); if((bytes[0]===255&&bytes[1]===216)||/\.jpe?g$/.test(name)) return scanJPEG(bytes); if(bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71) return scanPNG(bytes); if(/\.(heic|heif)$/.test(name)||new TextDecoder('ascii').decode(bytes.subarray(4,8))==='ftyp')return scanHEIF(bytes); if(/\.(arw|tif|tiff)$/.test(name)||((bytes[0]===73&&bytes[1]===73)||(bytes[0]===77&&bytes[1]===77)))return exifTiff(bytes,0);return null; }
async function fileFingerprint(buf){ if(typeof crypto!=='undefined'&&crypto.subtle){const hash=await crypto.subtle.digest('SHA-256',buf);return [...new Uint8Array(hash)].slice(0,16).map(v=>v.toString(16).padStart(2,'0')).join('');}
 const bytes=new Uint8Array(buf);let h=2166136261;const step=Math.max(1,Math.floor(bytes.length/250000));for(let i=0;i<bytes.length;i+=step){h^=bytes[i];h=Math.imul(h,16777619);}return 'fnv-'+bytes.length.toString(16)+'-'+(h>>>0).toString(16); }
function legacyFingerprint(buf){
 const bytes=new Uint8Array(buf);
 // Keep the original two overlapping slices for compatibility with small files.
 const chunks=[bytes.subarray(0,131072),bytes.subarray(Math.max(0,bytes.length-131072))];
 let h=2166136261;
 for(const part of chunks)for(const b of part){h^=b;h=Math.imul(h,16777619)>>>0;}
 return bytes.length.toString(36)+'-'+h.toString(16).padStart(8,'0');
}
async function readPhotoMetadata(file){
 const buf=await file.arrayBuffer();
 // A malformed EXIF block must not discard a usable image or its fingerprint.
 let info=null;
 try{info=exifOf(file,buf);}catch{}
 const fp=await fileFingerprint(buf).catch(()=>'');
 const oldFp=ledger.entries.length?legacyFingerprint(buf):null;
 return {info,fp,oldFp};
}
function assignNewNumberForRecord(r, idx){ /* V63: no new photo serial numbers. */ }
function exifCaption(info){if(!info)return '';const parts=[];if(Number.isFinite(info.focal)&&info.focal>0&&info.focal<2000)parts.push(`${Math.round(info.focal*10)/10}mm`);if(Number.isFinite(info.aperture)&&info.aperture>0&&info.aperture<128)parts.push('f/'+Number(info.aperture.toFixed(1)));if(!parts.length&&Number.isFinite(info.iso)&&info.iso>0)parts.push('ISO '+info.iso);return parts.join(' · ');}
function printableCaption(rec){if(!rec)return 'MEMORY';switch(rec.captionMode){case 'title':return String(rec.captionText||'MEMORY').trim();case 'film':return currentLook(rec).name;case 'none':return '';default:return rec.metaText||String(rec.captionText||'MEMORY').trim()||'MEMORY';}}
async function loadFileIntoSlot(file,i){
 const target=records[i];
 if(!target)return false;
 // Stage both results before touching the current record. The decoder owns failed URLs.
 const [decoded,metadata]=await Promise.allSettled([decodeProjectPhoto(file),readPhotoMetadata(file)]);
 if(decoded.status!=='fulfilled')return false;
 const {img,url}=decoded.value,previousUrl=target.url;
 let committed=false;
 try{
  if(records[i]!==target)return false;
  const {info,fp,oldFp}=metadata.status==='fulfilled'?metadata.value:{};
  let fingerprint=fp||`${file.size}-${file.name}-${file.lastModified}`;
  if(oldFp&&ledger.entries.some(e=>e.fingerprint===oldFp)&&!ledger.entries.some(e=>e.fingerprint===fingerprint))fingerprint=oldFp;
  const date=cleanDate(info?.date)||safeDate(file.lastModified?new Date(file.lastModified):new Date());
  const next={printSize:target.file?sizeKeyOf(target):filmKey,file,img,url,fingerprint,date,metaText:exifCaption(info),takenAt:String(info?.date||''),
   exactHash:fp||'',visualHash:calculateVisualHash(img),importOrder:++importOrdinal,
   archive:false,showNumber:false,numberReplacement:archiveReplacementDefault,stamp66:cleanStamp66(batchStamp66),
   number:'',adjustments:cleanGrade(),zoom:1,dx:0,dy:0,rotate:0,autoRotate:true,flipH:false,flipV:false,
   _lutCanvas:null,_lutSig:''};
  resetDigitalRecord(next);
  assignNewNumberForRecord(next,i);
  Object.assign(target,next);
  committed=true;
  if(previousUrl)URL.revokeObjectURL(previousUrl);
  return true;
 }finally{if(!committed)URL.revokeObjectURL(url);}
}

// The browser decoder applies EXIF orientation. Never rotate a decoded image a second time for EXIF.

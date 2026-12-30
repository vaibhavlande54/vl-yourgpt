// Device compatibility estimates only. No fingerprint is sent, saved, or used for tracking.
const GiB=1024**3;
const safeNumber=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0?v:null;
export const SIMD_PROBE=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,9,1,7,0,65,0,253,15,26,11]);
export function recommendDevice(s={}){
 const ram=safeNumber(s.ramGB),cores=safeNumber(s.cores),storage=safeNumber(s.storageGB),freeRam=safeNumber(s.availableRamGB);
 if(s.wasm===false||s.simd===false||s.worker===false||s.androidSupported===false)return {model:null,level:'unsupported',reason:'This browser does not report the runtime support needed. Update your browser or Android System WebView.'};
 if(storage!==null&&storage<0.5)return {model:null,level:'caution',reason:'Less than about 500 MB of storage or browser quota remains. Free up space before loading a model.'};
 if(s.lowMemory===true||freeRam!==null&&freeRam<0.7||ram!==null&&ram<3)return {model:'light',level:'caution',reason:'Available memory is limited. Try only the lightweight model after closing other apps; it may still fail.'};
 if(ram!==null&&ram>=6&&cores!==null&&cores>=4&&storage!==null&&storage>=1&&(freeRam===null||freeRam>=1.5))return {model:'quality',level:'estimated',reason:'Your reported RAM, CPU and storage meet the larger-model estimates. You can still choose Lightweight for better speed.'};
 if(ram===null||storage===null||cores===null)return {model:'light',level:'estimated',reason:'Some specifications are not available. Lightweight is the safest starting choice.'};
 return {model:'light',level:'estimated',reason:'Lightweight is the safer fit for the reported RAM, CPU and storage. Choose the larger model manually only if your device can handle it.'};
}
export async function readDeviceSpecs({nav=globalThis.navigator,wasm=globalThis.WebAssembly,worker=globalThis.Worker,native=globalThis.LocalAIAndroid}={}){
 const s={wasm:!!wasm,simd:!!wasm&&wasm.validate(SIMD_PROBE),worker:typeof worker!=='undefined',ramGB:null,cores:safeNumber(nav?.hardwareConcurrency),storageGB:null,availableRamGB:null,source:'browser estimate'};
 if(native?.deviceSpec){try{const d=JSON.parse(native.deviceSpec());s.ramGB=safeNumber(d.ramBytes)===null?null:d.ramBytes/GiB;s.availableRamGB=safeNumber(d.availableRamBytes)===null?null:d.availableRamBytes/GiB;s.cores=safeNumber(d.cores);s.storageGB=safeNumber(d.storageBytes)===null?null:d.storageBytes/GiB;s.lowMemory=d.lowMemory===true;s.androidSupported=typeof d.sdk==='number'&&d.sdk>=26;s.source='Android device';return s}catch{}}
 s.ramGB=safeNumber(nav?.deviceMemory);
 try{const e=await nav?.storage?.estimate?.();if(e&&safeNumber(e.quota)!==null&&safeNumber(e.usage)!==null)s.storageGB=Math.max(0,e.quota-e.usage)/GiB}catch{}
 return s;
}

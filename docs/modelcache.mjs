// Model cache. Chunk large weights so the browser never has to cache one 100MB+ entry.
// Only stores model files, not prompts or chat content.
export const MODEL_CACHE_NAME='localchat-model-v2';
const CHUNK=4*1024*1024;
export async function makeModelCache(storage=globalThis.caches,base=globalThis.location?.origin){
 if(!storage||!base)return null;
 const cache=await storage.open(MODEL_CACHE_NAME);
 const hash=async key=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(key))))).map(x=>x.toString(16).padStart(2,'0')).join('');
 const url=(id,n)=>new URL('/__local_ai_model_cache__/'+id+'/'+n,base).href;
 const remove=async(id,n)=>{for(let i=0;i<n;i++)await cache.delete(url(id,i));await cache.delete(url(id,'meta'))};
 return {
  async match(key){
   const id=await hash(key),metaResponse=await cache.match(url(id,'meta'));if(!metaResponse)return undefined;
   const m=await metaResponse.json();if(!Number.isInteger(m.parts)||m.parts<0||m.parts>1000||!Number.isFinite(m.size))return undefined;
   const keys=new Set((await cache.keys()).map(k=>k.url));
   for(let i=0;i<m.parts;i++)if(!keys.has(url(id,i)))return undefined;
   let next=0;
   const stream=new ReadableStream({async pull(controller){if(next===m.parts){controller.close();return}const part=await cache.match(url(id,next++));if(!part){controller.error(new Error('Model cache is incomplete; download again.'));return}controller.enqueue(new Uint8Array(await part.arrayBuffer()))}});
   return new Response(stream,{status:200,headers:{'Content-Type':m.type||'application/octet-stream','Content-Length':String(m.size)}});
  },
  async put(key,response){
   const id=await hash(key);let count=0,total=0,buffer=new Uint8Array(CHUNK),filled=0;
   const existing=await cache.match(url(id,'meta'));if(existing){try{const meta=await existing.json();await remove(id,meta.parts||0)}catch{await cache.delete(url(id,'meta'))}}
   const reader=response.body?.getReader();if(!reader)throw Error('No response body to cache');
   async function flush(){if(!filled)return;const data=buffer.slice(0,filled);const n=count++;await cache.put(url(id,n),new Response(data,{headers:{'Content-Type':'application/octet-stream'}}));filled=0}
   try{while(true){const {value,done}=await reader.read();if(done)break;let off=0;while(off<value.length){const len=Math.min(CHUNK-filled,value.length-off);buffer.set(value.subarray(off,off+len),filled);filled+=len;off+=len;total+=len;if(filled===CHUNK)await flush()}}await flush();await cache.put(url(id,'meta'),new Response(JSON.stringify({parts:count,size:total,type:response.headers.get('Content-Type')||'application/octet-stream'}),{headers:{'Content-Type':'application/json'}}))}
   catch(e){await remove(id,count);throw e}finally{reader.releaseLock()}
  }
 };
}

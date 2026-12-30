import {MODELS,LIMITS} from './core.mjs';
import {makeModelCache} from './modelcache.mjs';
let tokenizer,model,stopping,job=null,loading=false,stopRequested=false;
const post=(type,extra={})=>self.postMessage({type,...extra});
async function load(key,offline){
 if(loading||model)return;loading=true;const MODEL=MODELS[key]||MODELS.light;
 try{
  post('state',{state:'loading',message:'Loading the local runtime…'});
  const {env,AutoTokenizer,AutoModelForCausalLM,InterruptableStoppingCriteria,TextStreamer}=await import('./vendor/transformers.min.js');
  env.allowLocalModels=!!offline;env.allowRemoteModels=!offline;env.useBrowserCache=false;
  const native=location.hostname==='local-ai-chat.android.local';if(native){env.remoteHost=new URL('./model-fetch/',location.href).href;env.localModelPath=new URL('./model-local/',location.href).href;env.useCustomCache=false;}else try{const cache=await makeModelCache();if(cache){env.customCache={match:cache.match.bind(cache),put:async(key,response)=>{try{await cache.put(key,response)}catch(e){post('cacheWarning',{message:'Model storage could not save all files. The active model can still work, but a later reload may need a download.'});throw e}}};env.useCustomCache=true;}else if(offline){throw Error('Browser does not allow model cache storage');}}catch(e){if(offline)throw e;post('progress',{status:'cache-unavailable',file:'Browser model storage unavailable; this run can still work.'})}
  env.backends.onnx.wasm.wasmPaths=new URL('./vendor/',self.location.href).href;
  env.backends.onnx.wasm.numThreads=1; env.backends.onnx.wasm.proxy=false;
  const opts={revision:MODEL.revision,local_files_only:!!offline,progress_callback:p=>post('progress',{status:p.status,file:p.file||'',progress:Number.isFinite(p.progress)?p.progress:null,loaded:Number.isFinite(p.loaded)?p.loaded:null,total:Number.isFinite(p.total)?p.total:null})};
  tokenizer=await AutoTokenizer.from_pretrained(MODEL.id,opts);
  model=await AutoModelForCausalLM.from_pretrained(MODEL.id,{...opts,dtype:MODEL.dtype,device:'wasm'});
  stopping=new InterruptableStoppingCriteria(); self.LocalTextStreamer=TextStreamer;
  // A short real inference smoke test makes the ready indicator evidence-based.
  const probe=tokenizer('Hello',{add_special_tokens:false});const result=await model.generate({...probe,max_new_tokens:1,do_sample:false});if(!result?.dims||result.dims[1]<=probe.input_ids.dims[1])throw Error('Model generated no test token.');
  env.allowRemoteModels=false;post('state',{state:'ready',message:'On-device AI ready',model:MODEL.id});
 }catch(e){if(model){try{await model.dispose()}catch{}model=null}tokenizer=null;post('state',{state:'error',message:String(e?.message||e).slice(0,350)})}finally{loading=false}
}
async function generate(m){
 if(!model||!tokenizer||!stopping||job){post('failure',{id:m.id,message:'Model not ready or another reply is running.'});return}
 job=m.id;stopping.reset();stopRequested=false;
 const max=Math.min(LIMITS.maxOutputTokens,Math.max(32,Number(m.maxTokens)||96));
 try{
  const messages=m.messages.slice();
  let template=tokenizer.apply_chat_template(messages,{tokenize:false,add_generation_prompt:true});
  let inputs=tokenizer(template,{add_special_tokens:false});
  while(inputs.input_ids.dims[1]>1536&&messages.length>2){messages.splice(1,Math.min(2,messages.length-2));while(messages[1]?.role==='assistant')messages.splice(1,1);template=tokenizer.apply_chat_template(messages,{tokenize:false,add_generation_prompt:true});inputs=tokenizer(template,{add_special_tokens:false})}
  if(inputs.input_ids.dims[1]>1536)throw Error('Message too long for this device. Shorten the latest message.');
  const started=performance.now();let tokens=0,streamed='';
  const streamer=new self.LocalTextStreamer(tokenizer,{skip_prompt:true,skip_special_tokens:true,callback_function:str=>{if(str){streamed+=str;post('token',{id:m.id,text:str})}},token_callback_function:ts=>{tokens+=ts.length}});
  const output=await model.generate({...inputs,max_new_tokens:max,do_sample:false,repetition_penalty:1.05,streamer,stopping_criteria:[stopping]});
  const full=output?.tolist?.()?.[0];const actual=full?tokenizer.decode(full.slice(inputs.input_ids.dims[1]),{skip_special_tokens:true}):streamed;
  post('done',{id:m.id,text:actual||streamed,tokens,elapsedMs:Math.round(performance.now()-started),stopped:stopRequested,contextTokens:inputs.input_ids.dims[1]});
 }catch(e){post('failure',{id:m.id,message:String(e?.message||e).slice(0,350)})}finally{job=null;stopRequested=false}
}
self.onmessage=e=>{const m=e.data;if(m.type==='load')void load(m.model,m.offline);else if(m.type==='generate')void generate(m);else if(m.type==='stop'&&job===m.id){stopRequested=true;stopping?.interrupt()}};

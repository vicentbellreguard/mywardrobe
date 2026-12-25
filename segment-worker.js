'use strict';
// U²-Netp (Xuebin Qin et al.), Apache-2.0; ONNX mirror: edgetools/u2netp.
// ONNX Runtime Web 1.20.1 (Microsoft, MIT). Only the model/runtime are downloaded.
// Input pixels and inference outputs stay within this worker.
const CDN='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/';
const MODEL='https://huggingface.co/edgetools/u2netp/resolve/main/u2netp.onnx';
const HASH='309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8';
let sessionPromise;
async function verifiedModel(){
 let cache;try{cache=await caches.open('wardrobe-ai-u2netp-v1')}catch{}
 let response=cache?await cache.match(MODEL):null;
 if(!response){response=await fetch(MODEL,{credentials:'omit'});if(!response.ok)throw Error('Model unavailable')}
 const bytes=await response.arrayBuffer();
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(v=>v.toString(16).padStart(2,'0')).join('');
 if(digest!==HASH){try{await cache?.delete(MODEL)}catch{}throw Error('Model checksum mismatch')}
 try{await cache?.put(MODEL,new Response(bytes,{headers:{'Content-Type':'application/octet-stream'}}))}catch{}
 return bytes
}
async function getSession(){
 if(!sessionPromise)sessionPromise=(async()=>{
   postMessage({type:'progress',stage:'model'});
   importScripts(CDN+'ort.min.js');
   ort.env.wasm.wasmPaths=CDN;ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;
   const model=await verifiedModel();
   return ort.InferenceSession.create(model,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
 })().catch(e=>{sessionPromise=null;throw e});
 return sessionPromise;
}
function preprocess(rgba){
 const n=320*320,out=new Float32Array(3*n),mean=[.485,.456,.406],std=[.229,.224,.225];let max=1;
 for(let i=0;i<n;i++)for(let c=0;c<3;c++)max=Math.max(max,rgba[i*4+c]);
 for(let c=0;c<3;c++)for(let i=0;i<n;i++)out[c*n+i]=(rgba[4*i+c]/max-mean[c])/std[c];
 return out;
}
function normaliseMask(values){
 const n=320*320;if(values.length!==n)throw Error('Unexpected output');
 let min=Infinity,max=-Infinity;for(let i=0;i<n;i++){if(!Number.isFinite(values[i]))throw Error('Invalid output');min=Math.min(min,values[i]);max=Math.max(max,values[i]);}
 if(max-min<.00001)throw Error('Empty mask');
 const alpha=new Uint8ClampedArray(n);let foreground=0;
 for(let i=0;i<n;i++){let p=(values[i]-min)/(max-min);let a=Math.max(0,Math.min(1,(p-.10)/.82));alpha[i]=Math.round(a*255);if(a>.5)foreground++}
 if(foreground/n<.015||foreground/n>.985)throw Error('Uncertain segmentation');
 return alpha;
}
self.onmessage=async e=>{try{
 const rgba=new Uint8ClampedArray(e.data.pixels);if(rgba.length!==320*320*4)throw Error('Input size');
 const s=await getSession();postMessage({type:'progress',stage:'segment'});
 const t=new ort.Tensor('float32',preprocess(rgba),[1,3,320,320]);
 const output=await s.run({[s.inputNames[0]]:t});
 const alpha=normaliseMask(output[s.outputNames[0]].data);
 for(const tensor of Object.values(output))tensor.dispose?.();t.dispose?.();
 postMessage({type:'result',alpha:alpha.buffer},[alpha.buffer]);
 }catch(err){postMessage({type:'error',message:String(err?.message||err)})}};

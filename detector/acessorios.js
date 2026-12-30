/* Procura óculos e brincos fora da linha principal, para a câmera não engasgar enquanto o modelo pensa.
   Recebe um recorte do rosto (256x256) e devolve a categoria de cada pixel. */
let seg=null;
onmessage=async e=>{const d=e.data;try{
  if(d.mp){const m=await import(d.mp+'/vision_bundle.mjs'),f=await m.FilesetResolver.forVisionTasks(d.mp+'/wasm');
    seg=await m.ImageSegmenter.createFromOptions(f,{baseOptions:{modelAssetPath:d.modelo,delegate:'CPU'},runningMode:'IMAGE',outputCategoryMask:true,outputConfidenceMasks:false});postMessage({pronto:1});return}
  let r=null;seg.segment(d.img,q=>{const M=q.categoryMask;if(M){r={m:new Uint8Array(M.getAsUint8Array()),w:M.width,h:M.height};M.close&&M.close()}});d.img.close&&d.img.close();
  if(r)postMessage(r,[r.m.buffer]);else postMessage({vazio:1})}catch(x){postMessage({erro:String(x&&x.message||x)})}};

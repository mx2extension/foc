// Rasterize the server-generated (already watermarked or verified paid) logo.
// No separate clean logo is generated in the browser.
export async function saveLogoPng(pdfBlob:Blob,filename:string){
 const pdfjs=await import('pdfjs-dist')
 pdfjs.GlobalWorkerOptions.workerSrc='/toolkit/pdf.worker.min.mjs'
 const loading=pdfjs.getDocument({data:new Uint8Array(await pdfBlob.arrayBuffer())})
 try{
  const pdf=await loading.promise,page=await pdf.getPage(1)
  const base=page.getViewport({scale:1}),viewport=page.getViewport({scale:1800/base.width})
  const canvas=document.createElement('canvas')
  canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height)
  const context=canvas.getContext('2d')
  if(!context)throw new Error('PNG export is unavailable in this browser.')
  await page.render({canvas,canvasContext:context,viewport}).promise
  const png=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG export failed.')),'image/png'))
  const url=URL.createObjectURL(png),a=document.createElement('a')
  a.href=url;a.download=filename+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),15000)
 }finally{await loading.destroy()}
}

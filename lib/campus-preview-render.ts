// The unpaid preview returns a screen-resolution image, never the printable PDF.
export async function rasterPreview(bytes:ArrayBuffer,requestedPage:number){
 const {createCanvas}=await import('@napi-rs/canvas')
 const pdfjs=await import('pdfjs-dist/legacy/build/pdf.mjs')
 const loading=pdfjs.getDocument({data:new Uint8Array(bytes),isEvalSupported:false,disableFontFace:true,useSystemFonts:false})
 try{
  const pdf=await loading.promise
  const number=Math.min(requestedPage,pdf.numPages)
  const page=await pdf.getPage(number)
  const natural=page.getViewport({scale:1})
  const viewport=page.getViewport({scale:1000/Math.max(natural.width,natural.height)})
  const canvas=createCanvas(Math.ceil(viewport.width),Math.ceil(viewport.height))
  const context=canvas.getContext('2d')
  // PDF.js accepts the Node canvas implementation at runtime.
  await page.render({canvas:canvas as unknown as HTMLCanvasElement,canvasContext:context as unknown as CanvasRenderingContext2D,viewport}).promise
  // A preview-only mark is embedded in the raster, not in the paid PDF.
  // It is deliberately distinct from the official FOC seal.
  const size=Math.max(16,Math.round(canvas.width*.042))
  context.save()
  context.translate(canvas.width/2,canvas.height/2)
  context.rotate(-Math.PI/6)
  context.font='bold '+size+'px sans-serif'
  context.textAlign='center'
  context.textBaseline='middle'
  context.fillStyle='rgba(90,90,90,0.20)'
  context.strokeStyle='rgba(255,255,255,0.25)'
 context.lineWidth=1
 for(const offset of [-1,0,1]){context.strokeText('PREVIEW ONLY',0,offset*canvas.height*.26);context.fillText('PREVIEW ONLY',0,offset*canvas.height*.26)}
  context.restore()
  const image='data:image/jpeg;base64,'+canvas.toBuffer('image/jpeg',85).toString('base64')
  return {image,page:number,total:pdf.numPages}
 }finally{await loading.destroy()}
}

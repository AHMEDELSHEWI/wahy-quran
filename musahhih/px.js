// A test tool, not part of the program: shows a text as black/white/colour points, so that a saved picture of the page carries it whole
// (one point holds three bits; the first 32 bits are the text's length in bytes, the next 32 a sum to check it by).
window.PX=t=>{ const b=new TextEncoder().encode(t), W=480, bits=(b.length+8)*8, H=Math.ceil(bits/3/W), c=document.createElement('canvas'); c.width=W; c.height=H;
  let sum=0; for(const x of b) sum=(sum*31+x)>>>0; const all=new Uint8Array(b.length+8); new DataView(all.buffer).setUint32(0,b.length); new DataView(all.buffer).setUint32(4,sum); all.set(b,8);
  const g=c.getContext('2d'), im=g.createImageData(W,H), d=im.data; for(let i=0;i<W*H;i++){ for(let k=0;k<3;k++){ const n=i*3+k; d[i*4+k]=n<bits&&(all[n>>3]>>(7-(n&7)))&1?255:0; } d[i*4+3]=255; } g.putImageData(im,0,0);
  c.style.cssText='position:fixed;left:0;top:0;width:'+W+'px;height:'+H+'px;image-rendering:pixelated;z-index:99999;margin:0'; c.id='pxc'; document.body.append(c); document.title='PX '+b.length+' '+H; };

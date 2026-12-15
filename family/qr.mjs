// Fixed QR version 10-L, byte mode, mask 0. No external service.
const N=57,MAX=271;
const gf=(x,y)=>{let z=0;while(y){if(y&1)z^=x;y>>>=1;x<<=1;if(x&256)x^=285}return z};
function divisor(degree){let d=Array(degree).fill(0);d[degree-1]=1;let root=1;for(let i=0;i<degree;i++){for(let j=0;j<degree;j++){d[j]=gf(d[j],root);if(j+1<degree)d[j]^=d[j+1]}root=gf(root,2)}return d}
function remainder(data,div){const r=Array(div.length).fill(0);for(const b of data){const f=b^r.shift();r.push(0);for(let i=0;i<r.length;i++)r[i]^=gf(div[i],f)}return r}
function words(text){const bytes=new TextEncoder().encode(text);if(bytes.length>MAX)throw Error('QR trop volumineux');const bits=[];const add=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push((v>>>i)&1)};add(4,4);add(bytes.length,16);for(const b of bytes)add(b,8);add(0,Math.min(4,2192-bits.length));while(bits.length%8)bits.push(0);const data=[];for(let i=0;i<bits.length;i+=8)data.push(bits.slice(i,i+8).reduce((a,b)=>a*2+b,0));for(let i=0;data.length<274;i++)data.push(i%2?17:236);
 let offset=0;const blocks=[68,68,69,69].map(n=>{const b=data.slice(offset,offset+n);offset+=n;return b}),d=divisor(18),ecc=blocks.map(b=>remainder(b,d)),result=[];
 for(let i=0;i<69;i++)for(const b of blocks)if(i<b.length)result.push(b[i]);for(let i=0;i<18;i++)for(const e of ecc)result.push(e[i]);return result
}
export function qrMatrix(text){
 const m=Array.from({length:N},()=>Array(N).fill(false)),f=Array.from({length:N},()=>Array(N).fill(false));
 const set=(x,y,v)=>{if(x>=0&&y>=0&&x<N&&y<N){m[y][x]=!!v;f[y][x]=true}};
 for(let i=0;i<N;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 for(const [x,y] of [[3,3],[N-4,3],[3,N-4]])for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy));set(x+dx,y+dy,d!==2&&d!==4)}
 for(const y of [6,28,50])for(const x of [6,28,50]){if(x===6&&y===6||x===50&&y===6||x===6&&y===50)continue;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(x+dx,y+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}
 let v=10;for(let i=0;i<12;i++)v=(v<<1)^((v>>>11)*0x1f25);const vb=(10<<12)|v;for(let i=0;i<18;i++){const bit=(vb>>>i)&1,a=N-11+i%3,b=Math.floor(i/3);set(a,b,bit);set(b,a,bit)}
 const data=8;let rem=data;for(let i=0;i<10;i++)rem=(rem<<1)^((rem>>>9)*0x537);const fmt=((data<<10)|rem)^0x5412;const bit=i=>(fmt>>>i)&1;
 for(let i=0;i<=5;i++)set(8,i,bit(i));set(8,7,bit(6));set(8,8,bit(7));set(7,8,bit(8));for(let i=9;i<15;i++)set(14-i,8,bit(i));for(let i=0;i<8;i++)set(N-1-i,8,bit(i));for(let i=8;i<15;i++)set(8,N-15+i,bit(i));set(8,N-8,true);
 const w=words(text);let i=0;for(let right=N-1;right>=1;right-=2){if(right===6)right=5;for(let vert=0;vert<N;vert++){const y=((right+1)&2)===0?N-1-vert:vert;for(let j=0;j<2;j++){const x=right-j;if(!f[y][x]){const dark=i<w.length*8?((w[i>>>3]>>>(7-(i&7)))&1)!==0:false;m[y][x]=dark!==((x+y)%2===0);i++}}}}
 if(i!==w.length*8)throw Error('Structure QR invalide');return m
}
export function drawQR(canvas,text){const m=qrMatrix(text),scale=5,border=4;canvas.width=canvas.height=(N+border*2)*scale;const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='black';for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(m[y][x])ctx.fillRect((x+border)*scale,(y+border)*scale,scale,scale)}
const hash=async(text,crypto=globalThis.crypto)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),b=>b.toString(16).padStart(2,'0')).join('');
export async function makeFrames(text,crypto=globalThis.crypto){
 if(typeof text!=='string'||!text.length||text.length>64000)throw Error('Invitation invalide');const bytes=new TextEncoder().encode(text);let binary='';for(const b of bytes)binary+=String.fromCharCode(b);const encoded=btoa(binary),id=(await hash(text,crypto)).slice(0,24),parts=encoded.match(/.{1,190}/g);
 if(parts.length>512)throw Error('Invitation trop longue');return parts.map((p,i)=>'NU1:'+id+':'+(i+1)+':'+parts.length+':'+p)
}
export function frameCollector(crypto=globalThis.crypto){
 let id=null,total=0;const parts=new Map();
 return {reset(){id=null;total=0;parts.clear()},async add(raw){
  const m=/^NU1:([a-f0-9]{24}):(\d{1,3}):(\d{1,3}):([A-Za-z0-9+/=]{1,190})$/.exec(raw);if(!m)throw Error('QR invitation inconnu');const [,key,i0,n0,chunk]=m,i=Number(i0),n=Number(n0);if(n<1||n>512||i<1||i>n)throw Error('Fragment invalide');if(id!==null&&(id!==key||total!==n))throw Error('QR d’une autre invitation');id=key;total=n;if(parts.has(i)&&parts.get(i)!==chunk)throw Error('Fragment contradictoire');parts.set(i,chunk);if(parts.size!==total)return {received:parts.size,total,text:null};let encoded='';for(let k=1;k<=n;k++)encoded+=parts.get(k);const text=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)));if(text.length>64000||(await hash(text,crypto)).slice(0,24)!==id)throw Error('Invitation QR endommagée');return {received:n,total:n,text}
 }};
}

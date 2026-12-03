'use strict';
// Deterministic connector-compatible LZSS packing; no network or publication.
const crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const LIMIT=64*1024*1024;
const sha256=x=>crypto.createHash('sha256').update(x).digest('hex');
function compress(raw){
  if(!(raw instanceof Uint8Array)||!raw.length||raw.length>LIMIT)throw new Error('Invalid raw bounds');
  const out=[],index=new Map();
  function add(i){if(i+2>=raw.length)return;const k=(raw[i]<<16)|(raw[i+1]<<8)|raw[i+2],v=index.get(k)||[];v.push(i);if(v.length>48)v.shift();index.set(k,v);}
  let i=0;while(i<raw.length){const flag=out.length;out.push(0);for(let j=0;j<8&&i<raw.length;j++){
    let best=0,dist=0;const k=(raw[i]<<16)|(raw[i+1]<<8)|raw[i+2],v=index.get(k)||[];
    for(let h=v.length-1;h>=0;h--){const p=v[h],d=i-p;if(d>65535)break;let n=0;while(n<258&&i+n<raw.length&&raw[p+n]===raw[i+n])n++;if(n>best){best=n;dist=d;if(n===258)break;}}
    if(best>=4){out[flag]|=1<<j;out.push(dist>>8,dist&255,best-3);for(let n=0;n<best;n++)add(i+n);i+=best;}else{out.push(raw[i]);add(i++);}
    if(out.length>LIMIT)throw new Error('Packed size limit exceeded');
  }}return Buffer.from(out);
}
function pack(raw,key,pin){
  if(!(raw instanceof Uint8Array)||!raw.length||raw.length>LIMIT||typeof key!=='string'||! /^[a-z][a-z0-9_-]*$/.test(key)||typeof pin!=='string'||! /^[a-f0-9]{40}$/.test(pin))throw new Error('Invalid input');
  const actual=crypto.createHash('sha1').update(`blob ${raw.length}\0`).update(raw).digest('hex');if(actual!==pin)throw new Error('Git blob mismatch');
  const packed=compress(raw),chunks=[];for(let i=0;i<packed.length;i+=3750)chunks.push({offset:i,data:packed.subarray(i,i+3750).toString('base64')});
  return {manifest:{schema:1,key,gitBlob:pin,bytes:raw.length,sha256:sha256(raw),codec:'lzss-v1',packedBytes:packed.length,packedSha256:sha256(packed)},chunks};
}
module.exports={compress,pack};
if(require.main===module){const [key,pin,input,output,...extra]=process.argv.slice(2);if(!output||extra.length)throw new Error('Usage: upstream_pack_lzss.cjs key pin input output-directory');if(fs.statSync(input).size>LIMIT)throw new Error('Raw file too large');const p=pack(fs.readFileSync(input),key,pin);fs.mkdirSync(output);fs.writeFileSync(path.join(output,'manifest.json'),JSON.stringify(p.manifest)+'\n',{flag:'wx'});fs.writeFileSync(path.join(output,'chunks.jsonl'),p.chunks.map(x=>JSON.stringify(x)).join('\n')+'\n',{flag:'wx'});console.log(JSON.stringify(p.manifest));}

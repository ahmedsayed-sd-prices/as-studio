(function(root){
 'use strict';
 var signal='https://studio-inbox-wake.n0otnam0e.workers.dev/signal';
 var routes=['/chat','/msg','/order'];
 var first=['/chat','/order'];
 function sentPath(path){return routes.indexOf(path)>=0;}
 function choose(path,body,ack){
  if(!sentPath(path)||!ack||ack.ok!==true)return null;
  var o=ack.order||null;
  var id=first.indexOf(path)>=0?ack.id:(body&&body.id);
  var token=first.indexOf(path)>=0?ack.token:(body&&body.token);
  if(typeof id!=='string'||!/^[A-Z0-9]{6}$/.test(id)||typeof token!=='string'||!/^[a-f0-9]{32}$/i.test(token)||o&&o.id!==id)return null;
  var msgs=o&&Array.isArray(o.messages)?o.messages:[], last=msgs[msgs.length-1];
  var at=last&&last.from==='client'&&Number.isSafeInteger(last.at)?last.at:0;
  if(!at&&path==='/order'&&o&&!msgs.length&&Number.isSafeInteger(o.createdAt))at=o.createdAt;
  return {id:id,token:token,at:at};
 }
 var inFlight=Object.create(null), recent=Object.create(null), seq=0;
 function post(bits,fetcher,waitFn){
  if(!bits)return Promise.resolve(false);
  var key=bits.id+':'+(bits.at||'no-time-'+(++seq)),stamp=Date.now();
  if(inFlight[key])return inFlight[key];
  if(recent[key]&&stamp-recent[key]<30000)return Promise.resolve(true);
  var f=fetcher||function(u,o){return root.fetch(u,o);};
  var wait=waitFn||function(ms){return new Promise(function(y){setTimeout(y,ms);});};
  function send(pause,tries){return wait(pause).then(function(){
    var ctl=typeof AbortController==='function'?new AbortController():null;
    var end=ctl?setTimeout(function(){ctl.abort();},8500):0;
    var opt={method:'POST',body:JSON.stringify(bits),headers:{'Content-Type':'text/plain;charset=UTF-8'},mode:'cors',credentials:'omit',keepalive:true,cache:'no-store',redirect:'error'};
    if(ctl)opt.signal=ctl.signal;
    return Promise.resolve().then(function(){return f(signal,opt);}).then(function(r){return r.status;},function(){return 503;}).then(function(status){if(end)clearTimeout(end);return status;});
   }).then(function(status){
    if(status===202){if(bits.at){recent[key]=Date.now();setTimeout(function(){delete recent[key];},35000);}return true;}
    if(tries===0||[409,425,429,500,502,503,504].indexOf(status)<0)return false;
    return send(tries===2?1100:2900,tries-1);
   });}
  inFlight[key]=send(0,2).then(function(v){delete inFlight[key];return v;},function(){delete inFlight[key];return false;});
  return inFlight[key];
 }
 root.StudioReceipt={sentPath:sentPath,choose:choose,post:post};
})(typeof globalThis==='object'?globalThis:self);

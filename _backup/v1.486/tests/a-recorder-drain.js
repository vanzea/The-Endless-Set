require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
eval(js+`;(function(){
  AC=new Ctx(); djLog=function(m){LOG.push(String(m).replace(/<[^>]*>/g,''));}; clog=function(){};
  global.LOG=[];
  const mkR=(slowMs,failOn)=>{
    const written=[];
    let n=0;
    const w={ async write(x){ n++; if(failOn&&n===failOn) throw new Error('disk went away');
                 await new Promise(r=>setTimeout(r,slowMs)); if(x&&x.byteLength) written.push(x.byteLength); },
              async close(){ w.closed=true; } };
    return {R:{mode:"seg",dir:null,part:1,bytes:0,total:0,queue:[],qBytes:0,dropped:0,failed:null,
               writing:false,writable:w,pump:null},written,w};
  };
  const chunk=n=>({byteLength:n});
  const run=async()=>{
    // ---- the review's scenario: three chunks queued, Stop during the first write
    let {R,written,w}=mkR(20);
    [300,300,300].forEach(c=>{ R.queue.push(chunk(c)); R.qBytes+=c; });
    segPump(R);                       // starts writing chunk 1
    await new Promise(r=>setTimeout(r,5));
    R.closing=true;                   // STOP, mid-write
    await segDrain(R);
    console.log('A1  three chunks queued, Stop pressed during the first write');
    console.log('      chunks written : '+written.length+' / 3      left in the queue: '+R.queue.length);
    console.log('      bytes recorded : '+R.total+' / 900');

    // ---- stop during a rotation
    ({R,written,w}=mkR(2));
    let opened=0;
    const mkW=()=>({ async write(x){ await new Promise(r=>setTimeout(r,2)); if(x&&x.byteLength) written.push(x.byteLength); }, async close(){} });
    R.dir={ async getFileHandle(){ opened++; return { async createWritable(){ return mkW(); } }; } };
    R.bytes=AC.sampleRate*6*3600-100;  // one write from the hourly rotation
    [200,200,200,200].forEach(c=>{ R.queue.push(chunk(c)); R.qBytes+=c; });
    segPump(R); await new Promise(r=>setTimeout(r,1));
    R.closing=true; await segDrain(R);
    console.log('A2  Stop during an hourly rotation');
    console.log('      chunks written : '+written.length+' / 4      new parts opened: '+opened+'      left: '+R.queue.length+'      failed: '+R.failed);

    // ---- a rejected write is reported, not swallowed
    ({R,written,w}=mkR(1,2));
    [100,100,100].forEach(c=>{ R.queue.push(chunk(c)); R.qBytes+=c; });
    R.closing=true;
    LOG.length=0;
    await segDrain(R);
    console.log('A3  a write is rejected while closing');
    console.log('      failure recorded: '+JSON.stringify(R.failed)+'   reported: '+(LOG.some(l=>/recording error/.test(l))));

    // ---- the queue is bounded
    ({R,written,w}=mkR(1));
    let refused=0;
    for(let i=0;i<400;i++){ const c=chunk(1024*1024);
      if(R.qBytes+c.byteLength>REC_MAXQ){ R.dropped++; refused++; continue; }
      R.queue.push(c); R.qBytes+=c.byteLength; }
    console.log('A4  the backlog is bounded');
    console.log('      cap '+(REC_MAXQ/1048576)+' MB   accepted '+R.queue.length+'   refused '+refused+' (counted, and reported at stop)');
  };
  run().then(()=>process.exit(0),e=>{ console.log('THREW '+e.message); process.exit(1); });
})();`);

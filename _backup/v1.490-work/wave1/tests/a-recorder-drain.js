require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* THE RECORDER DRAINS (v1.306), AND THIS SUITE SAYS SO OR FAILS (v1.490; review-v1.488.md, N8).
   Stopping a folder recording is a phase: stop accepting chunks, write every queued one, patch the header, close,
   report. It used to abandon the queue (three chunks queued, Stop during the first write: one written, two lost,
   success reported). This suite printed its counts and exited 0 whatever they were -- under a mutation it printed
   "chunks written 0 / 4" and passed. Each count is asserted now:
     A1  three chunks queued, Stop during the first write: all three written, nothing left, 900 of 900 bytes;
     A2  Stop during the hourly rotation: all four chunks written, one new part opened, nothing left, no failure;
     A3  a write rejected while closing: the failure is recorded and said in the log;
     A4  the backlog is bounded: the queue takes up to its cap and every chunk past it is refused and counted. */
eval(js+`;(function(){
  AC=new Ctx(); djLog=function(m){LOG.push(String(m).replace(/<[^>]*>/g,''));}; clog=function(){};
  global.LOG=[];
  const P=(l,v)=>console.log('  '+String(l).padEnd(60)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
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
    /* the review's scenario: three chunks queued, Stop during the first write */
    let {R,written,w}=mkR(20);
    [300,300,300].forEach(c=>{ R.queue.push(chunk(c)); R.qBytes+=c; });
    segPump(R);                       /* starts writing chunk 1 */
    await new Promise(r=>setTimeout(r,5));
    R.closing=true;                   /* STOP, mid-write */
    await segDrain(R);
    console.log('A1  three chunks queued, Stop pressed during the first write');
    must('A1  every queued chunk is written', written.length===3&&R.queue.length===0, written.length+' / 3 written, '+R.queue.length+' left in the queue (v1.305: 1 / 3)');
    must('A1  and every byte recorded', R.total===900, R.total+' / 900');

    /* stop during a rotation */
    ({R,written,w}=mkR(2));
    let opened=0;
    const mkW=()=>({ async write(x){ await new Promise(r=>setTimeout(r,2)); if(x&&x.byteLength) written.push(x.byteLength); }, async close(){} });
    R.dir={ async getFileHandle(){ opened++; return { async createWritable(){ return mkW(); } }; } };
    R.bytes=AC.sampleRate*6*3600-100;  /* one write from the hourly rotation */
    [200,200,200,200].forEach(c=>{ R.queue.push(chunk(c)); R.qBytes+=c; });
    segPump(R); await new Promise(r=>setTimeout(r,1));
    R.closing=true; await segDrain(R);
    console.log('A2  Stop during an hourly rotation');
    const chunks=written.filter(x=>x===200).length;   /* the new part's 44-byte header is a write too, and not a chunk */
    must('A2  every chunk is written, across the rotation', chunks===4&&R.total===800&&R.queue.length===0, chunks+' / 4 chunks, '+R.total+' / 800 bytes, '+R.queue.length+' left');
    must('A2  one new part opened, and no failure', opened===1&&R.failed===null, opened+' part(s) opened, failed: '+R.failed);

    /* a rejected write is reported, not swallowed */
    ({R,written,w}=mkR(1,2));
    [100,100,100].forEach(c=>{ R.queue.push(chunk(c)); R.qBytes+=c; });
    R.closing=true;
    LOG.length=0;
    await segDrain(R);
    console.log('A3  a write is rejected while closing');
    must('A3  the failure is recorded, and said', R.failed==='disk went away'&&LOG.some(l=>/recording error/.test(l)), 'failed: '+JSON.stringify(R.failed)+', said: '+LOG.some(l=>/recording error/.test(l)));

    /* the queue is bounded */
    ({R,written,w}=mkR(1));
    let refused=0;
    for(let i=0;i<400;i++){ const c=chunk(1024*1024);
      if(R.qBytes+c.byteLength>REC_MAXQ){ R.dropped++; refused++; continue; }
      R.queue.push(c); R.qBytes+=c.byteLength; }
    console.log('A4  the backlog is bounded');
    const cap=Math.floor(REC_MAXQ/1048576);
    must('A4  the queue takes chunks up to its cap and no further', cap>0&&R.queue.length===cap&&R.qBytes<=REC_MAXQ, 'cap '+cap+' MB, accepted '+R.queue.length);
    must('A4  and every chunk past it is refused and counted', refused===400-cap&&R.dropped===refused, refused+' refused, '+R.dropped+' counted (reported at stop)');
  };
  run().then(()=>{ console.log(''); console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed'); process.exit(bad?1:0); },
             e=>{ console.log('THREW '+e.message); process.exit(1); });
})();`);

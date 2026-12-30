const {render}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
/* v1.470, LISTENED TO -- the tape's wow is a pitch, at the record's own rate. By request, on a downtempo record (seed
   1332212240): "the wobbling of the pitch in the chords track is a bit too much". A 440 Hz tone through the tape stage
   of a real deck (tools/lib/wow.js), its pitch tracked:
   - the reported record bends the pitch by what the record says (tapeWowCents), at most 19 cents -- where the old
     mapping bent it 21 to 54, by the rate of the deck's own LFO;
   - the same on deck A and deck B, though each deck was built with its own LFO rate;
   - an ordinary record's drift stays faint (under 7 cents), and vinyl night keeps its floor (about 9.5). */
const P=(l,v)=>console.log('  '+String(l).padEnd(60)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
const CODE='eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjoxMzMyMjEyMjQwLCJzdHlsZSI6ImRvd250ZW1wbyIsImJwbSI6ODgsImNhbWVsb3QiOjgsImVuZXJneSI6NSwicHJvZHVjZXJJZHgiOjAsInBlcnNvbmFJZHgiOjB9LCJvcHRpb25zIjp7fSwicm9vbSI6eyJicmVhayI6ImVtcHR5Iiwic3BlZWNoIjoiZnVsbCIsInZveCI6ImZ1bGwiLCJzcG9rZW4iOiJmdWxsIn19LCJzb3VyY2VzIjp7InZveCI6eyJuYW1lIjoiVm9jYWwgSSBBTSAyIEZlZWQgWW91ciBTb3VsIEluc3BpcmluZyBXb3Jkcy53YXYiLCJraW5kIjoic3Bva2VuIiwicmF0ZSI6MSwibWF0Y2hlZCI6dHJ1ZX0sImFtYmllbmNlIjoiTWFnbmV0aWMgRmllbGQgQW1iaWVuY2Uud2F2Iiwia2l0Ijp7Im5hbWUiOiJBbmFsb2cgUGVyY3Vzc2lvbiIsInBpY2tzIjp7ImNsYXAiOiJBbmFsb2cgUGVyY3Vzc2lvbi9DbGFwX0FuYWxvZ19UQ184LndhdiIsImhhdCI6IkFuYWxvZyBQZXJjdXNzaW9uL0hpSGF0X0FuYWxvZ19SV18xMS53YXYiLCJraWNrIjoiQW5hbG9nIFBlcmN1c3Npb24vS2lja19TdWJfUldfMTIud2F2IiwicGVyYyI6IkFuYWxvZyBQZXJjdXNzaW9uL1BlcmNfQW5hbG9nX1JXXzUud2F2Iiwic25hcmUiOiJBbmFsb2cgUGVyY3Vzc2lvbi9TbmFyZV9BbmFsb2dfUldfNS53YXYifX0sInNwZWVjaCI6bnVsbCwiYnJlYWsiOm51bGx9LCJjb3JwdXMiOiI3OGpzIn0';
const span=r=>Math.max(-r.p2,r.p98);
(async()=>{
  const {rows}=await render({kind:'wow',code:CODE,decks:2,legacyRates:[.9,2.3]});
  const [a,b,o1,o2]=rows;
  console.log('the reported record ('+a.style+', flutter '+(a.flutter*1000).toFixed(2)+' ms): a 440 Hz tone through the deck’s tape stage');
  rows.forEach(r=>P('  '+(r.legacy?'before, the deck LFO at '+r.rate.toFixed(2)+' Hz':'deck '+(r.deck?'B':'A')+', built at '+r.buildRate.toFixed(2)+' Hz, the record’s '+r.rate.toFixed(2)),
    '+/-'+span(r).toFixed(1)+' cents'));
  must('the wow bends the pitch by what the record says', Math.abs(span(a)-a.predicted)<1, span(a).toFixed(1)+' measured, '+a.predicted.toFixed(1)+' predicted');
  must('... at most 19 cents (it was 21 to 54)', span(a)<=19.5&&span(o1)>=20&&span(o2)>=50, span(a).toFixed(1)+' against '+span(o1).toFixed(0)+'-'+span(o2).toFixed(0));
  must('... at a slow tape rate, the record’s own', a.rate>=.45&&a.rate<=1&&Math.abs(a.rate-b.rate)<1e-9, a.rate.toFixed(2)+' Hz on both decks');
  must('the same on deck A and deck B, built at different rates', Math.abs(a.buildRate-b.buildRate)>.01&&Math.abs(span(a)-span(b))<.5, span(a).toFixed(1)+' and '+span(b).toFixed(1)+' cents');
  const plain=(await render({kind:'wow',spec:{seed:4242,style:'tech house',camelot:4,bpm:126,energy:5}})).rows[0];
  must('an ordinary record’s drift stays faint', span(plain)<7.5, '+/-'+span(plain).toFixed(1)+' cents ('+plain.style+', '+(plain.flutter*1000).toFixed(2)+' ms)');
  const vin=(await render({kind:'wow',spec:{seed:4242,style:'tech house',camelot:4,bpm:126,energy:5},vinylNight:true})).rows[0];
  must('vinyl night keeps its floor', span(vin)>=9&&span(vin)<=10.5, '+/-'+span(vin).toFixed(1)+' cents');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });

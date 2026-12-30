const {render}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
/* v1.490 -- FOUR VOICES, HEARD AS THEY WERE MEANT (review-v1.488.md, H14, H16, H17, H18). Rendered on the Web Audio
   emulator, the voices alone (tools/lib/instruments.js and tools/lib/levels.js):
     1  (H14) A HOLD IS WHAT THE ATTACK REACHED. The bass guitar, latex and m1 bass models, the stab lead and the sub
        dive ramped up and then jumped down to their hold partway through every note -- a click: above 4 kHz, in the
        3 ms around it, 39 dB over the bass guitar's own note there, 24 over the latex bass's, 13 over m1's (the sub
        dive's pure sine, 86). Now no step reads more than 3 dB over its note's own top, or it is under -90 dBFS.
     2  (H16) THE ARP IS ON THE PLAN, WHATEVER ITS FILTER. The bandpass arps sat at -34.8 LK on average (down to -53),
        the highpass -26.2, the lowpass -25.2 (a bar of the record's own run, 60 records a type): now every type's mean
        within 1.5 dB of the lowpass's, and the quietest bandpass arp within 10 dB of it.
     3  (H17) THE DRONE PLAYS WHERE IT CAN BE HEARD. Its saws sat at 10-31 Hz and its sine under them, 88% of its energy
        under 40 Hz: now none of its oscillators under 40 Hz, under 5% of its energy there, and as loud on the plan's
        meter as it was (within 1.5 dB of -31.5 LK, the median of its 24 records).
     4  (H18) THE ROTOR TURNS. Ten short stabs into one bus: with the slow Leslie's rotor started only where a zero
        crossing fell inside a stab, the stabs' left/right balance moved 1.9 dB over the run (the rhodes 2.4); one rotor
        that every stab joins moves them -- 5 dB or more for the organ, 3.3 for the rhodes. */
const P=(l,v)=>console.log('  '+String(l).padEnd(60)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
const f=x=>x==null||!Number.isFinite(x)?String(x):x.toFixed(1);
(async()=>{
  const [lab,arp]=await Promise.all([render({kind:'instruments',only:['steps','drone','rotor']}), render({kind:'levels',records:3000,lanes:['arp'],perVariant:60})]);
  console.log('1  a hold is the level the attack reached');
  for(const [k,s] of Object.entries(lab.steps)){ const abs=s.bodyHiDb+s.burstDb;
    must('1  '+k, s.burstDb<=3||abs<=-90, 'above 4 kHz at its step: '+(s.burstDb>=0?'+':'')+f(s.burstDb)+' dB on the note\u2019s own ('+f(abs)+' dBFS)'); }
  console.log('');
  console.log('2  the arp, whatever its filter (60 records a type, LK)');
  { const R={}; for(const r of arp.rows) if(!r.error) R[r.variant]=r; const lp=R.lowpass, out=[];
    for(const t of ['bandpass','highpass']) if(!R[t]||Math.abs(R[t].lk-lp.lk)>1.5) out.push(t+' '+(R[t]?f(R[t].lk):'none'));
    must('2  every filter type within 1.5 dB of the lowpass', !!lp&&out.length===0, out.length?out.join(', ')+' against '+f(lp&&lp.lk):['lowpass','bandpass','highpass'].map(t=>t+' '+f(R[t].lk)).join(', '));
    must('2  and the quietest bandpass arp within 10 dB of it', !!(R.bandpass&&lp)&&lp.lk-R.bandpass.lkMin<=10, R.bandpass?f(R.bandpass.lkMin)+' LK, '+f(lp.lk-R.bandpass.lkMin)+' dB under (wave 1: -53, 28 under)':''); }
  console.log('');
  console.log('3  the drone, at its breakdown level ('+lab.drone.length+' records)');
  { const D=lab.drone, med=a=>{ const s=a.slice().sort((p,q)=>p-q); return s[s.length>>1]; }, lo=Math.min(...D.map(d=>d.lowHz)), u=Math.max(...D.map(d=>d.under40)), lk=med(D.map(d=>d.lk));
    must('3  no oscillator under 40 Hz', D.length>=12&&lo>=40, 'the lowest at '+f(lo)+' Hz (wave 1: 8-15 Hz, the sine)');
    must('3  under 5% of its energy there', u<=.05, 'at most '+f(u*100)+'% (wave 1: 88% at the median)');
    must('3  and as loud as it was', Math.abs(lk+31.5)<=1.5, f(lk)+' LK, the median (wave 1: -31.5)'); }
  console.log('');
  console.log('4  the rotor turns: ten short stabs, their left/right balance');
  must('4  the organ\u2019s Leslie moves them 5 dB or more', lab.rotor.organ.spreadDb>=5, f(lab.rotor.organ.spreadDb)+' dB over the run (wave 1: 1.9)');
  must('4  the rhodes tremolo 3.3 dB or more', lab.rotor.rhodes.spreadDb>=3.3, f(lab.rotor.rhodes.spreadDb)+' dB (wave 1: 2.4)');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });

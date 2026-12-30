/*!
 * OpenKick engine 1.0 - standalone kick-drum synth voice (offline renderer)
 * Clean-room JS model of the Open Kick 1.0.2 sound engine, studied from the plugin binary.
 * No dependencies, no DOM, no Web Audio needed to render. Works as:
 *   <script src="openkick-engine.js"></script>  -> window.OpenKick
 *   import OpenKick from "./openkick-engine.js" (bundler) / require("./openkick-engine.js")
 *   inside a Worker (self.OpenKick)
 * See ENGINE.md for the API and parameter reference.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.OpenKick = api;
}(typeof self !== "undefined" ? self : this, function () {
"use strict";
// ------------------------------------------------------------------ parameter model
// [id, label, min, max, default, unit, skew]
var SECTIONS = [
 {id:"osc1", name:"Oscillator 1", hint:"body sine", params:[
  ["osc1_level","Level",0,100,100,"%",1],["osc1_pitch","Pitch",0,150,60,"Hz",1],["osc1_phase","Phase",0,360,0,"\u00b0",1],
  ["osc1_attack","Attack",0,200,0,"ms",2],["osc1_hold","Hold",0,100,0,"ms",1.5],["osc1_delay","Delay",0,100,0,"ms",1.5],
  ["osc1_decay","Decay",1,1250,350,"ms",2],["osc1_curve","Curve",0,100,0,"%",1],["osc1_break_level","Break Level",0,100,100,"%",1],
  ["osc1_break_time","Break Time",1,500,50,"ms",2],
  {type:"toggle",id:"meas_on",label:"Contour mode",def:0}]},
 {id:"osc2", name:"Oscillator 2", hint:"second sine", params:[
  ["osc2_level","Level",0,100,0,"%",1],["osc2_ratio","Pitch ratio",0.25,8,2,"\u00d7",2],["osc2_hz","Pitch (fixed)",0,300,60,"Hz",1],
  ["osc2_decay","Decay",1,1250,200,"ms",2],["osc2_curve","Curve",0,100,0,"%",1],["osc2_sweep","Sweep",0,100,100,"%",1]]},
 {id:"sweep", name:"Sweep", hint:"pitch envelope", params:[
  ["sw_depth","Depth",-48,48,28,"st",1],["sw_time","Time",0,1000,45,"ms",2],["sw_shape","Shape",0,100,65,"%",1],
  ["sw_knee","Knee",0,100,0,"%",1],["sw_hold","Hold",0,30,0,"ms",1],["sw_drift","Drift",-12,48,0,"st",1],
  ["sw_drift_time","Drift Time",30,1000,225,"ms",2],["sw_bounce","Bounce",0,100,0,"%",1]]},
 {id:"tex", name:"Texture", hint:"waveshaping", params:[
  ["tx_saw","Saw",0,100,0,"%",1],["tx_fold","Fold",0,100,0,"%",1],["tx_square","Square",0,100,0,"%",1],
  ["tx_triangle","Triangle",0,100,0,"%",1],["tx_selffm","Self FM",-100,100,0,"%",1],["tx_sync","Sync",0,100,0,"%",1],
  ["tx_bits","Bits",0,16,16,"bits",1,1],["tx_mix","Mix",0,100,100,"%",1]]},
 {id:"knock", name:"Knock", hint:"FM burst on Osc 1", params:[
  ["kn_depth","Depth",0,100,0,"%",1],["kn_decay","Decay",1,80,20,"ms",1],["kn_ratio","Ratio",0.5,8,3.5,"\u00d7",1],["kn_sweep","Sweep",0,100,100,"%",1]]},
 {id:"n1", name:"Noise 1", hint:"click noise", params:[
  ["n1_level","Level",0,150,50,"%",1],["n1_tone","Tone",-100,100,0,"%",1],["n1_decay","Decay",1,20,8,"ms",1],
  {type:"choice",id:"n1_filter",label:"Filter",options:["Off","LPF","BPF","HPF"],def:0},
  ["n1_freq","Freq",100,12000,800,"Hz",2],["n1_slope","Slope",12,48,12,"dB/oct",1],["n1_q","Q",0.3,10,0.7,"",2]]},
 {id:"n2", name:"Noise 2", hint:"tail noise", params:[
  ["n2_level","Level",0,100,0,"%",1],["n2_tone","Tone",-100,100,0,"%",1],["n2_decay","Decay",1,2000,350,"ms",2],
  {type:"choice",id:"n2_filter",label:"Filter",options:["Off","LPF","BPF","HPF"],def:0},
  ["n2_freq","Freq",100,12000,800,"Hz",2],["n2_q","Q",0.3,10,0.7,"",2]]},
 {id:"shell", name:"Shell", hint:"comb resonators", params:[
  ["sh_level","Level",0,100,0,"%",1],["sh_pitch","Pitch",40,400,141,"Hz",2],["sh_damping","Damping",0,100,50,"%",1],
  ["sh_decay","Decay",0,100,35,"%",1],["sh_tone","Tone",-100,100,0,"%",1],["sh_predelay","Predelay",0,50,0,"ms",1],
  ["sh_pitchenv","PitchEnv",0,100,0,"%",1]]},
 {id:"res", name:"Residual", hint:"what the synth misses", params:[
  {type:"toggle",id:"res_on",label:"Play residual",def:0},
  ["res_level","Level",0,200,100,"%",1],["res_pitch","Pitch",50,200,100,"%",2],["res_tone","Tone",-100,100,0,"%",1],
  ["res_decay","Decay",1,2000,2000,"ms",2],["res_click","Click",0,200,100,"%",1]]},
 {id:"eq", name:"EQ", hint:"HPF, 2 bells, LPF", params:[
  ["hpf_f","HPF F",0,10000,0,"Hz",2],["eq1_f","EQ1 F",20,2000,100,"Hz",2],["eq1_g","EQ1 G",-18,18,0,"dB",1],["eq1_q","EQ1 Q",0.2,8,0.7,"",2],
  ["eq2_f","EQ2 F",100,12000,1000,"Hz",2],["eq2_g","EQ2 G",-18,18,0,"dB",1],["eq2_q","EQ2 Q",0.2,8,0.7,"",2],["lpf_f","LPF F",20,20000,20000,"Hz",2]]},
 {id:"fenv", name:"Filter Env", hint:"moves the LPF", params:[
  ["fe_depth","Depth",-4,4,0,"oct",1],["fe_decay","Decay",1,2000,100,"ms",2]]},
 {id:"sat", name:"Saturation", hint:"tanh to hard clip", params:[
  ["sat_drive","Drive",0,100,0,"%",1],["sat_shape","Shape",0,100,0,"%",1],["sat_mix","Mix",0,100,100,"%",1]]},
 {id:"out", name:"Output", hint:"voice level", params:[
  ["out_level","Level",0,200,70,"%",1],["transpose","Transpose",-12,12,0,"st",1]]},
 {id:"kick", name:"Kick Settings", hint:"routing and velocity", params:[
  ["vel_level","Vel \u2192 Level",0,100,0,"%",1],["vel_noise","Vel \u2192 Noise",0,100,0,"%",1],
  ["vel_decay","Vel \u2192 Decay",0,100,0,"%",1],["vel_depth","Vel \u2192 Depth",0,100,0,"%",1],
  {type:"choice",id:"hpf_slope",label:"HPF Slope",options:["6 dB","12 dB","18 dB","24 dB"],def:1},
  {type:"choice",id:"lpf_slope",label:"LPF Slope",options:["6 dB","12 dB","18 dB","24 dB"],def:1},
  ["choke","Choke",0,100,3,"ms",1.5],
  {type:"choice",id:"chain",label:"Signal Chain",options:["EQ \u2192 Saturation","Saturation \u2192 EQ"],def:0},
  {type:"toggle",id:"key_track",label:"Key Track",def:0},
  {type:"choice",id:"osc2_fixed",label:"Osc 2 Pitch",options:["Ratio to Osc 1","Fixed Hz"],def:0},
  {type:"toggle",id:"knock2",label:"Knock \u2192 Osc 2",def:0},
  {type:"toggle",id:"tex2",label:"Texture \u2192 Osc 2",def:0},
  {type:"toggle",id:"sh_r1on",label:"Shell mode 1",def:1},
  {type:"toggle",id:"sh_r2on",label:"Shell mode 2",def:1},
  {type:"toggle",id:"sh_r3on",label:"Shell mode 3",def:1},
  ["shell_r2","Shell ratio 2",1,10,1.594,"\u00d7",2],["shell_r3","Shell ratio 3",1,10,2.136,"\u00d7",2],
  {type:"choice",id:"shell_dir",label:"Shell ratio mode",options:["As plugin (lower)","Membrane (higher)"],def:0}]}
];

var DEFS = {};
SECTIONS.forEach(function(s){ s.params = s.params.map(function(p){
  if (Array.isArray(p)) p = {type:"slider",id:p[0],label:p[1],min:p[2],max:p[3],def:p[4],unit:p[5],skew:p[6],int:!!p[7]};
  DEFS[p.id] = p; return p; }); });

var PRESETS = {
  "Default": {},
  "Deep 909-ish": {osc1_pitch:50, sw_depth:24, sw_time:60, sw_shape:55, osc1_decay:480, osc1_curve:30, n1_level:30, n1_filter:3, n1_freq:3000, out_level:80},
  "Tech house thump": {osc1_pitch:52, osc1_decay:280, osc1_curve:40, sw_depth:30, sw_time:35, sw_shape:70, kn_depth:22, kn_ratio:3.5, n1_level:40, n1_filter:2, n1_freq:4200, n1_q:1.2, sat_drive:25, sat_mix:70, hpf_f:28, hpf_slope:3},
  "Distorted hardgroove": {osc1_pitch:55, osc1_decay:520, sw_depth:36, sw_time:50, sw_shape:60, tx_fold:30, tx_square:35, sat_drive:70, sat_shape:40, eq1_f:120, eq1_g:4, eq1_q:1.2, lpf_f:7000, hpf_f:32, out_level:55},
  "Knock and shell": {osc1_pitch:58, osc1_decay:300, sw_depth:26, kn_depth:60, kn_decay:14, kn_ratio:3.5, sh_level:60, sh_pitch:180, sh_decay:55, sh_damping:40, sh_pitchenv:40, n1_level:25},
  "Long sub drop": {osc1_pitch:44, osc1_decay:1100, osc1_curve:60, sw_depth:24, sw_time:180, sw_shape:40, sw_knee:60, sw_drift:3, sw_drift_time:500, n1_level:20, osc2_level:15, osc2_ratio:2, osc2_decay:120},
  "Minimal click": {osc1_pitch:62, osc1_decay:180, osc1_break_level:40, osc1_break_time:30, sw_depth:40, sw_time:18, sw_shape:30, n1_level:90, n1_decay:3, n1_filter:3, n1_freq:6000, n1_slope:24}
};

// ------------------------------------------------------------------ DSP (port of the reference model)
// drand48 in exact integer math with BigInt is slow per sample; use a split 24/24 implementation.
function Rng(seed){ this.hi = (seed / 16777216) >>> 0 & 0xFFFFFF; this.lo = seed & 0xFFFFFF; }
Rng.prototype.uni = function(){
  // x = (a*x + c) mod 2^48 with a = 0x5DEECE66D, c = 0xB ; x = hi*2^24 + lo
  var aL = 0xECE66D, aH = 0x5DE; // a = aH*2^24 + aL
  var lo = this.lo, hi = this.hi;
  var p = lo * aL + 0xB;                    // < 2^48, exact in double
  var pLo = p % 16777216, carry = Math.floor(p / 16777216);
  var pHi = (carry + lo * aH + hi * aL) % 16777216;
  this.lo = pLo; this.hi = pHi;
  var top32 = pHi * 256 + Math.floor(pLo / 65536);  // bits 16..47
  return Math.min(top32 * 2.3283064e-10, 0.99999988);
};

function Biquad(){ this.b0=1;this.b1=0;this.b2=0;this.a1=0;this.a2=0;this.z1=0;this.z2=0; }
Biquad.prototype.set = function(c){ this.b0=c[0];this.b1=c[1];this.b2=c[2];this.a1=c[3];this.a2=c[4]; };
Biquad.prototype.run = function(x){ var y=this.b0*x+this.z1; this.z1=this.b1*x-this.a1*y+this.z2; this.z2=this.b2*x-this.a2*y; return y; };
function rbj(kind, f, q, g, SR){
  var w = f < 10 ? 62.83185307/SR : 2*Math.PI*Math.min(f, 0.45*SR)/SR;
  var c = Math.cos(w), sn = Math.sin(w), b0,b1,b2,a0,a1,a2,al;
  if (kind === "peak"){ var A = Math.pow(10, g/40); al = sn/(2*Math.max(q,0.05));
    b0=1+al*A; b1=-2*c; b2=1-al*A; a0=1+al/A; a1=-2*c; a2=1-al/A; }
  else { al = sn/(2*q); if (kind==="lp"){ b0=(1-c)/2; b1=1-c; b2=(1-c)/2; } else { b0=(1+c)/2; b1=-(1+c); b2=(1+c)/2; }
    a0=1+al; a1=-2*c; a2=1-al; }
  return [b0/a0,b1/a0,b2/a0,a1/a0,a2/a0];
}
function svfF(hz, SR){ var w = hz < 20 ? 62.83185307 : Math.min(hz,16000)*Math.PI; return 2*Math.sin(w/(2*SR)); }
function slopeStages(i){ return [[0,true],[1,false],[1,true],[2,false]][i]; }
function stageQs(n){ return n===1 ? [0.7071] : (n===2 ? [0.5412,1.3065] : []); }

function Noise(rng){ this.rng=rng; this.lo=[0,0,0,0]; this.bp=[0,0,0,0]; this.tilt=0; }
Noise.prototype.tick = function(mode, f, q, slope, tone){
  var x = this.rng.uni()*2-1, lo, hp, bp;
  if (mode === 2){
    q = Math.max(q,0.3); var d = Math.min(Math.max(1/q,0.1),3.3);
    lo = this.lo[0]+f*this.bp[0]; hp = x-lo-d*this.bp[0]; bp = f*hp+this.bp[0];
    this.lo[0]=lo; this.bp[0]=bp; x = bp*Math.sqrt(q)*1.6;
  } else if (mode === 1 || mode === 3){
    var st = Math.min(Math.max(slope/12,1),4), n = Math.max(1,Math.min(Math.floor(st),4));
    var frac = Math.min(Math.max(st-n,0),1), nr = Math.min(n+(frac>0.001?1:0),4), y = x, prev = x;
    for (var i=0;i<nr;i++){
      lo = this.lo[i]+f*this.bp[i]; hp = y-lo-1.4142*this.bp[i]; bp = f*hp+this.bp[i];
      this.lo[i]=lo; this.bp[i]=bp; prev = y; y = (mode===1 ? lo : hp);
    }
    if (nr > n) y = prev+(y-prev)*frac;
    if (mode === 1) y *= Math.min(Math.sqrt(Math.max(1/Math.max(f,0.01),1)),4);
    x = y;
  }
  this.tilt += (x-this.tilt)*0.08;
  if (tone < -0.001) x += (-3*tone)*this.tilt; else if (tone > 0.001) x += (-1.1*tone)*this.tilt;
  return x;
};

function Texture(){ this.prev=0; this.sync=0; this.fb=0; }
Texture.prototype.run = function(T, phase, inst, plain, SR){
  if (T.sync > 0.001){ var base = phase < this.prev ? 0 : this.sync; this.sync = base+(1.5+2.5*T.sync)*inst*1.013/SR; this.prev = phase; }
  var ph = phase;
  if (T.saw > 0.001) ph = Math.pow(Math.min(Math.max(ph,0),1), 1-0.75*T.saw);
  var y = Math.sin(2*Math.PI*ph + 2.5*T.fm*this.fb); this.fb = (this.fb+y)*0.5;
  if (T.sync > 0.001) y = y*(1-0.6*T.sync) + Math.sin(2*Math.PI*this.sync)*T.sync*0.85;
  if (T.fold > 0.001) y = (1-T.fold)*y + T.fold*Math.sin(Math.PI/2*y*(1+5*T.fold));
  if (T.sq > 0.001){ var g = 1+6*T.sq; y = (1-T.sq)*y + T.sq*Math.tanh(y*g)/Math.tanh(g); }
  if (T.tri > 0.001) y = (1-T.tri)*y + T.tri*(2/Math.PI)*Math.asin(Math.max(-1,Math.min(1,Math.sin(2*Math.PI*ph))));
  return T.mix*y + (1-T.mix)*plain;
};

function ampEnv(t, dec, curve, bl, bt){
  var e = Math.exp(-t/dec);
  if (curve > 0.001) e = e*(1-curve) + Math.max(1-t/(3*dec),0)*curve;
  if (bl < 0.999) e *= bl + (1-bl)*Math.exp(-t/Math.max(bt*0.33,1e-4));
  return e;
}

// ---- measured-contour mode: 256-point log-time tables (0.25 ms .. 2.5 s), as in the plugin
var CT_N = 256;
function ctTime(k){ return k === 0 ? 0 : 0.00025*Math.pow(10000, (k-1)/254); }
function tabLook(tab, t){
  if (t <= 0) return tab[0];
  if (t < 0.00025) return tab[0] + (tab[1]-tab[0])*t/0.00025;
  var x = Math.log(t/0.00025)*254/9.210340372 + 1;
  if (x >= 255) return tab[255];
  var i = x|0; return tab[i] + (tab[i+1]-tab[i])*(x-i);
}
// smooth (Catmull-Rom) lookup: no slope jumps at grid points, so no zipper/FM artifacts
function tabLookC(tab, t){
  var x;
  if (t <= 0) return tab[0];
  if (t < 0.00025) x = t/0.00025; else x = Math.log(t/0.00025)*254/9.210340372 + 1;
  if (x >= 255) return tab[255];
  var i = x|0, f = x - i, p0 = tab[i > 0 ? i-1 : 0], p1 = tab[i], p2 = tab[i+1], p3 = tab[i+2 < 256 ? i+2 : 255];
  return p1 + 0.5*f*(p2 - p0 + f*(2*p0 - 5*p1 + 4*p2 - p3 + f*(3*(p1 - p2) + p3 - p0)));
}
function makePlog(Q, depth){
  var swTime = Math.max(Q.sw_time/1000,0.001), swHold = Q.sw_hold/1000, knee = Q.sw_knee/100*0.75;
  var expo = Math.pow(2,(Q.sw_shape/100-0.5)*4), drift = Q.sw_drift, driftT = Math.max(Q.sw_drift_time/1000,0.03);
  var bounce = Q.sw_bounce/100, bTau = Math.min(Math.max(swTime*1.5,0.03),0.09);
  return function(t){
    var out = 0, x, u;
    if (Math.abs(depth) > 0.01){
      x = (t-swHold)/swTime;
      if (knee < 0.001 || x <= 1-knee) u = Math.min(Math.max(x,0),1);
      else if (x >= 1+knee) u = 1; else u = x + (x-(1-knee))*(x-(1-knee))/(-4*knee);
      out += depth*(1-Math.pow(u,expo))/12;
    }
    if (Math.abs(drift) > 0.01) out += drift*(1-Math.exp(-t/driftT))/-12;
    if (bounce > 0.001) out += bounce*3*Math.exp(-t/bTau)*Math.sin(t*2*Math.PI*16)/12;
    return out;
  };
}
function renderKick(P, v, SR, opt){
  opt = opt || {};
  var velLevel = 1-(1-v)*P.vel_level/100, velNoise = 1-(1-v)*P.vel_noise/100;
  var velDecay = Math.max(1-(1-v)*P.vel_decay/100, 0.1), depth = P.sw_depth*(1-(1-v)*P.vel_depth/100);
  var kt = P.key_track ? Math.pow(2,(P.note-60)/12) : 1, tr = Math.pow(2,P.transpose/12);
  var f0 = P.osc1_pitch*tr*kt, f2 = P.osc2_fixed ? P.osc2_hz*tr*kt : P.osc2_ratio*f0;
  var swTime = Math.max(P.sw_time/1000,0.001), swHold = P.sw_hold/1000, knee = P.sw_knee/100*0.75;
  var expo = Math.pow(2,(P.sw_shape/100-0.5)*4), drift = P.sw_drift, driftT = Math.max(P.sw_drift_time/1000,0.03);
  var bounce = P.sw_bounce/100, bTau = Math.min(Math.max(swTime*1.5,0.03),0.09);
  function plog(t){
    var out = 0, x, u;
    if (Math.abs(depth) > 0.01){
      x = (t-swHold)/swTime;
      if (knee < 0.001 || x <= 1-knee) u = Math.min(Math.max(x,0),1);
      else if (x >= 1+knee) u = 1; else u = x + (x-(1-knee))*(x-(1-knee))/(-4*knee);
      out += depth*(1-Math.pow(u,expo))/12;
    }
    if (Math.abs(drift) > 0.01) out += drift*(1-Math.exp(-t/driftT))/-12;
    if (bounce > 0.001) out += bounce*3*Math.exp(-t/bTau)*Math.sin(t*2*Math.PI*16)/12;
    return out;
  }
  var o1on = P.osc1_level > 0.05 && f0 > 0.5, o2on = P.osc2_level > 0.05 && f2 > 0.5;
  var n1on = P.n1_level > 0.05, n2on = P.n2_level > 0.05, shOn = P.sh_level > 0.1;
  var o1dec = Math.max(P.osc1_decay/1000,0.001)*velDecay, o2dec = Math.max(P.osc2_decay/1000,0.001)*velDecay;
  var n1dec = Math.max(P.n1_decay/1000,1e-4), n2dec = Math.max(P.n2_decay/1000,1e-4);
  var tail = 0.001;
  if (o1on) tail = Math.max(tail, 8*o1dec); if (o2on) tail = Math.max(tail, 8*o2dec);
  if (n1on) tail = Math.max(tail, 8*n1dec); if (n2on) tail = Math.max(tail, 8*n2dec);
  var dur = P.osc1_attack/1000 + P.osc1_delay/1000 + P.osc1_hold/1000 + tail + (shOn?0.4:0) + (Math.abs(drift)>0.01?0.2:0);
  dur = Math.min(Math.max(dur,0.05),4);
  var res = (opt.res && P.res_on) ? opt.res : null, resRate = Math.max((P.res_pitch||100)/100, 0.05);
  if (res) dur = Math.max(dur, Math.min(res.length/SR/resRate, 4));
  if (opt.maxDur) dur = Math.min(dur, opt.maxDur);
  var resLevel = (P.res_level||0)/100, resClick = (P.res_click===undefined?100:P.res_click)/100, resTone = (P.res_tone||0)/100;
  var resDec = (P.res_decay||2000)/1000, resFadeOn = res ? resDec < res.length/SR/resRate : false, rtilt = 0;
  var N = Math.floor(dur*SR), out = new Float32Array(N), pitch = new Float32Array(Math.ceil(N/32));

  var T = {saw:P.tx_saw/100, fold:P.tx_fold/100, sq:P.tx_square/100, tri:P.tx_triangle/100, fm:P.tx_selffm/100, sync:P.tx_sync/100, mix:P.tx_mix/100};
  var tex1 = new Texture(), tex2 = new Texture(), rng = new Rng(0x1234ABCD330E);
  var nz1 = new Noise(rng), nz2 = new Noise(rng);
  var n1mode = P.n1_filter|0, n2mode = P.n2_filter|0, n1f = svfF(P.n1_freq,SR), n2f = svfF(P.n2_freq,SR);
  var n1q = n1mode===2 ? P.n1_q : 0.7071, n1sl = n1mode===2 ? 12 : P.n1_slope;
  var n1g = P.n1_level/100*velNoise, n2g = P.n2_level/100*velNoise;
  var ph1 = P.osc1_phase/360, ph2 = 0, kph = 0, kd0 = P.kn_depth/100*2, kdec = Math.max(P.kn_decay/1000,0.001);
  var o1g = P.osc1_level/100, o2g = P.osc2_level/100, att = P.osc1_attack/1000, del = P.osc1_delay/1000, hold = P.osc1_hold/1000;
  var bl = P.osc1_break_level/100, bt = Math.max(P.osc1_break_time/1000,0.001), c1 = P.osc1_curve/100, c2 = P.osc2_curve/100, sw2 = P.osc2_sweep/100;
  var M = (opt.meas && P.meas_on) ? opt.meas : null, plogM = null, mk = null, NH = 0;
  if (M){
    mk = M.knobs; plogM = makePlog(mk, mk.sw_depth); NH = M.hnum.length; var hAmp = new Float64Array(NH), hStep = new Float64Array(NH), hInit = false;
    var mDec = Math.max(mk.osc1_decay/1000,0.001), mC = mk.osc1_curve/100, mBl = mk.osc1_break_level/100, mBt = Math.max(mk.osc1_break_time/1000,0.001), mAtt = mk.osc1_attack/1000, mHold = mk.osc1_hold/1000;
    var phBase = M.phi0 + M.theta1/(2*Math.PI) + (P.osc1_phase - mk.osc1_phase)/360, rho = f0/Math.max(mk.osc1_pitch, 1e-3), phAcc = 0;
  }
  // shell
  var SL = 8192, sb = [new Float32Array(SL),new Float32Array(SL),new Float32Array(SL)], slp = [0,0,0], stilt = 0;
  var pre = new Float32Array(4096), preD = Math.floor(Math.min(Math.max(P.sh_predelay/1000*SR,0),4000)), w = 0;
  var per = P.sh_pitch < 40 ? 25 : 1000/Math.min(P.sh_pitch,400);
  var r2 = Math.min(Math.max(P.shell_r2,1),10), r3 = Math.min(Math.max(P.shell_r3,1),10);
  var periods = P.shell_dir ? [per, per/r2, per/r3] : [per, per*r2, per*r3];
  var shMask = [P.sh_r1on, P.sh_r2on, P.sh_r3on];
  var shCoef = 1-0.92*P.sh_damping/100, shFb = P.sh_decay/100*0.85, shTone = P.sh_tone/100, shEnv = P.sh_pitchenv/100;
  // bits
  var bits = Math.round(P.tx_bits), q = Math.pow(2, Math.max(bits,0)), bitsOn = bits < 16 && T.mix > 0.001;
  // EQ
  var hs = slopeStages(P.hpf_slope|0), ls = slopeStages(P.lpf_slope|0);
  var hpOn = P.hpf_f > 21, hp = [], hp1 = null;
  if (hpOn){ stageQs(hs[0]).forEach(function(qq){ var b = new Biquad(); b.set(rbj("hp",P.hpf_f,qq,0,SR)); hp.push(b); });
    if (hs[1]) hp1 = {a:Math.exp(-2*Math.PI*Math.min(P.hpf_f,0.45*SR)/SR), s:0}; }
  var eq1 = null, eq2 = null;
  if (Math.abs(P.eq1_g) > 0.05){ eq1 = new Biquad(); eq1.set(rbj("peak",P.eq1_f,P.eq1_q,P.eq1_g,SR)); }
  if (Math.abs(P.eq2_g) > 0.05){ eq2 = new Biquad(); eq2.set(rbj("peak",P.eq2_f,P.eq2_q,P.eq2_g,SR)); }
  var envOn = Math.abs(P.fe_depth) > 0.01, lpOn = P.lpf_f < 19500 || envOn, lqs = stageQs(ls[0]);
  var lp = lqs.map(function(qq){ var b = new Biquad(); b.set(rbj("lp",Math.min(Math.max(P.lpf_f,40),19500),qq,0,SR)); return b; });
  var lp1 = ls[1] ? {s:0} : null, feDec = Math.max(P.fe_decay/1000,0.001);
  var satOn = P.sat_drive > 0.1, sg = 1+20*Math.pow(P.sat_drive/100,2), sth = Math.tanh(sg), ss = P.sat_shape/100, sm = P.sat_mix/100;
  var chainSatFirst = (P.chain|0) === 1, outG = velLevel*P.out_level/100;

  function eq(x, t){
    var i;
    for (i=0;i<hp.length;i++) x = hp[i].run(x);
    if (hp1){ hp1.s = (1-hp1.a)*x + hp1.a*hp1.s; x = x-hp1.s; }
    if (eq1) x = eq1.run(x); if (eq2) x = eq2.run(x);
    if (lpOn){
      var fc = P.lpf_f;
      if (envOn){ fc = Math.min(Math.max(P.lpf_f*Math.pow(2,P.fe_depth*Math.exp(-t/feDec)),40),19500);
        for (i=0;i<lp.length;i++) lp[i].set(rbj("lp",fc,lqs[i],0,SR)); }
      for (i=0;i<lp.length;i++) x = lp[i].run(x);
      if (lp1){ var a = Math.exp(-2*Math.PI*Math.min(Math.min(Math.max(fc,40),19500),0.45*SR)/SR); lp1.s = (1-a)*x + a*lp1.s; x = lp1.s; }
    }
    return x;
  }
  function sat(x){
    if (!satOn) return x;
    var hard = Math.max(-1,Math.min(1,sg*x)), soft = Math.tanh(sg*x)/sth;
    return (1-sm)*x + sm*(ss*hard + (1-ss)*soft);
  }

  for (var i=0;i<N;i++){
    var t = i/SR, t1 = t-del;
    var lpo = plog(Math.max(t1,0));
    if (M){ var tc = Math.max(t1,0); lpo += tabLookC(M.pitch, tc) - plogM(tc); }
    var pm = Math.pow(2, lpo);
    if ((i & 31) === 0) pitch[i>>5] = f0*pm;
    var kfac = 1;
    if (kd0 > 1e-4){ var kd = kd0*Math.exp(-t/kdec); kfac = 1 + Math.sin(2*Math.PI*kph)*kd;
      kph += P.kn_ratio*f0*(1+(pm-1)*P.kn_sweep/100)/SR; kph -= Math.floor(kph); }
    var x = 0;
    if (o1on && t1 >= 0){
      var inst = f0*pm;
      if (M){
        // follow the measured cycle count; knob changes (pitch, sweep, knock) add only their difference
        var fmeas = mk.osc1_pitch*Math.pow(2, tabLookC(M.pitch, t1));
        phAcc += (inst*kfac - rho*fmeas)/SR;
        ph1 = phBase + rho*tabLookC(M.phiTab, t1) + phAcc; ph1 -= Math.floor(ph1);
      } else { ph1 += inst*kfac/SR; ph1 -= Math.floor(ph1); }
      var plain = Math.sin(2*Math.PI*ph1), y = tex1.run(T, ph1, inst, plain, SR);
      var e = ampEnv(Math.max(t1-hold,0), o1dec, c1, bl, bt);
      if (att > 0.0005){ var a1 = Math.min(Math.max(t1/att,0),1); e *= a1*a1; }
      if (M){
        var em = ampEnv(Math.max(t1-mHold,0), mDec, mC, mBl, mBt);
        if (mAtt > 0.0005){ var a2 = Math.min(Math.max(t1/mAtt,0),1); em *= a2*a2; }
        var ratio = em > 1e-9 ? Math.min(e/em, 50) : (e > 1e-9 ? 1 : 0);
        x += y*Math.exp(tabLookC(M.amp[0], t1))*ratio*o1g;
        var hh;
        if (!hInit){ for (hh=0; hh<NH; hh++) hAmp[hh] = Math.exp(tabLookC(M.amp[hh+1], t1)); hInit = true; }
        if ((i & 15) === 0){ var tn = t1 + 16/SR; for (hh=0; hh<NH; hh++) hStep[hh] = (Math.exp(tabLookC(M.amp[hh+1], tn)) - hAmp[hh])/16; }
        var hs = 0; for (hh=0; hh<NH; hh++){ hs += hAmp[hh]*Math.sin(2*Math.PI*M.hnum[hh]*ph1 + M.hoff[hh]); hAmp[hh] += hStep[hh]; }
        x += hs*ratio*o1g;
      } else x += y*e*o1g;
    }
    if (o2on){
      var pm2 = sw2 > 1e-4 ? Math.pow(2, plog(t)*sw2) : 1, inst2 = f2*pm2;
      ph2 += inst2*(P.knock2 ? kfac : 1)/SR; ph2 -= Math.floor(ph2);
      var y2 = Math.sin(2*Math.PI*ph2); if (P.tex2) y2 = tex2.run(T, ph2, inst2, y2, SR);
      x += y2*ampEnv(t, o2dec, c2, 1, 1)*o2g;
    }
    if (n1on) x += nz1.tick(n1mode, n1f, n1q, n1sl, P.n1_tone/100)*n1g*Math.exp(-t/n1dec);
    if (n2on) x += nz2.tick(n2mode, n2f, P.n2_q, 12, P.n2_tone/100)*n2g*Math.exp(-t/n2dec);
    if (shOn){
      pre[w & 4095] = x; var exc = pre[(w - preD) & 4095];
      var bend = 1 + shEnv*0.5*Math.exp(-t/0.06), acc = 0, cnt = 0;
      for (var k=0;k<3;k++){
        if (!shMask[k]) continue;
        var d = Math.min(Math.max(periods[k]*0.001*SR/bend,2),8000), di = Math.floor(d), fr = d-di;
        var s0 = sb[k][(w-di+SL*4) % SL], s1 = sb[k][(w-di-1+SL*4) % SL], r = s0+(s1-s0)*fr;
        acc += r; cnt++; slp[k] += (r*shFb - slp[k])*shCoef; sb[k][w % SL] = slp[k] + exc;
      }
      acc /= Math.max(cnt,1); stilt += (acc-stilt)*0.08;
      if (shTone < -0.001) acc += -2*shTone*stilt; else if (shTone > 0.001) acc -= shTone*stilt;
      x += P.sh_level/100*acc*0.8;
    }
    w++;
    if (bitsOn) x = (1-T.mix)*x + T.mix*(Math.round(x*q)/q);
    x = chainSatFirst ? eq(sat(x), t) : sat(eq(x, t));
    x *= outG;
    if (res){
      var rp = i*resRate, ri = rp|0;
      if (ri+1 < res.length){
        var rv = res[ri] + (res[ri+1]-res[ri])*(rp-ri);
        rv *= resLevel*(t < 0.02 ? resClick : (t < 0.024 ? resClick + (1-resClick)*(t-0.02)/0.004 : 1))*(resFadeOn ? Math.exp(-t/resDec) : 1);
        rtilt += (rv-rtilt)*0.08;
        if (resTone < -0.001) rv += -2*resTone*rtilt; else if (resTone > 0.001) rv -= resTone*rtilt;
        x += rv;
      }
    }
    out[i] = (x === x && Math.abs(x) < 1e6) ? x : 0;
  }
  var fade = Math.min(Math.floor(0.004*SR), N);
  for (var j=0;j<fade;j++) out[N-1-j] *= j/fade;
  return {data:out, pitch:pitch, sr:SR};
}

// ------------------------------------------------------------------ public API
function toNorm(p, v){ return Math.pow(Math.min(Math.max((v-p.min)/(p.max-p.min),0),1), 1/p.skew); }
function fromNorm(p, n){ n = Math.min(Math.max(n,0),1); var v = p.min + (p.max-p.min)*Math.pow(n, p.skew); return p.int ? Math.round(v) : v; }

function defaults(){ var o = {}; for (var k in DEFS) o[k] = DEFS[k].def; o.note = 60; return o; }

// Full patch = defaults <- preset (by name, optional) <- overrides. Unknown keys are ignored by the renderer.
function patch(presetName, overrides){
  if (presetName && typeof presetName === "object"){ overrides = presetName; presetName = null; }
  var o = defaults();
  if (presetName){ if (!PRESETS[presetName]) throw new Error("OpenKick: unknown preset " + presetName); Object.assign(o, PRESETS[presetName]); }
  if (overrides) Object.assign(o, overrides);
  return o;
}

// render(patch, opts) -> { data: Float32Array (mono), pitch: Float32Array (Hz every 32 samples), sr }
// opts: velocity 0..1 (default 1), sampleRate (default 48000), note (MIDI, used when key_track = 1),
//       maxDur seconds, residual Float32Array + contour object (only from a Match export; optional)
function render(p, opts){
  opts = opts || {};
  var full = defaults(); Object.assign(full, p || {});
  if (opts.note !== undefined) full.note = opts.note;
  var v = opts.velocity === undefined ? 1 : Math.min(Math.max(opts.velocity, 0), 1);
  return renderKick(full, v, opts.sampleRate || 48000, {maxDur: opts.maxDur, res: opts.residual || null, meas: opts.contour || null});
}

// Convenience for Web Audio: renders at the context's rate and returns a mono AudioBuffer.
function toAudioBuffer(ctx, p, opts){
  opts = Object.assign({}, opts || {}, {sampleRate: ctx.sampleRate});
  var r = render(p, opts), b = ctx.createBuffer(1, r.data.length, ctx.sampleRate);
  b.getChannelData(0).set(r.data);
  return b;
}

return {
  version: "1.0.0",
  sections: SECTIONS,          // UI grouping: [{id, name, hint, params:[...]}]
  params: DEFS,                // id -> {type, id, label, min, max, def, unit, skew, int, options}
  presets: PRESETS,            // name -> partial patch
  defaults: defaults,
  patch: patch,
  render: render,
  toAudioBuffer: toAudioBuffer,
  toNorm: toNorm,              // value -> 0..1 knob position (plugin skew law)
  fromNorm: fromNorm,          // 0..1 knob position -> value
  _renderKick: renderKick      // raw internal entry (P, velocity, SR, {maxDur,res,meas})
};
}));

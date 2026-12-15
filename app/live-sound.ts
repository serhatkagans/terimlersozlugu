// Canlı yarışmanın sesleri: ses dosyası yoktur, notalar Web Audio ile üretilir. Sessize alma tercihi bu tarayıcıda saklanır.
const key='gt-canli-ses';
let ctx:AudioContext|undefined,loop:ReturnType<typeof setInterval>|undefined,mode:string|null=null,muted=false;
try{muted=localStorage.getItem(key)==='0';}catch{}
// Tarayıcı, kullanıcı sayfaya dokunmadan ses başlatmaz: bağlam askıdaysa nota atlanır (biriken notalar sonradan üst üste çalmasın).
// iPhone/iPad (Safari) bağlamı yalnızca bir dokunuşun içinde açar: unlock() sayfadaki her dokunuşta çağrılır, bağlamı açar ve sessiz bir ses çalar (eski iOS sürümleri bunu ister).
const Ctx=():typeof AudioContext|undefined=>typeof window==='undefined'?undefined:window.AudioContext??(window as unknown as {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
function audio(){const C=Ctx();if(muted||!C)return undefined;ctx??=new C();if(ctx.state!=='running'){void ctx.resume().catch(()=>{});return undefined;}return ctx;}
export function unlock(){const C=Ctx();if(muted||!C)return;ctx??=new C();if(ctx.state==='running')return;void ctx.resume().catch(()=>{});
try{const b=ctx.createBuffer(1,1,22050),s=ctx.createBufferSource();s.buffer=b;s.connect(ctx.destination);s.start(0);}catch{}}
function note(f:number,at=0,dur=.18,vol=.1,type:OscillatorType='triangle'){const c=audio();if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+at;o.type=type;o.frequency.value=f;
g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(c.destination);o.start(t);o.stop(t+dur+.02);}
const seq=(fs:number[],step:number,dur?:number,vol?:number,type?:OscillatorType)=>fs.forEach((f,i)=>note(f,i*step,dur,vol,type));
// Katılma sesi: zil gibi iki nota ("dın dın"); her yeni oyuncu için ayrı çalar (at: kaçıncı saniyede).
const bell=(f:number,at:number)=>{note(f,at,.45,.16,'sine');note(f*2,at,.25,.05,'sine');note(f*3,at,.12,.02,'sine');};
export const sfx={join:(at=0)=>{bell(1047,at);bell(1397,at+.13);},start:()=>seq([392,523,659,784],.09,.2),open:()=>seq([784,1047],.08,.15),tick:()=>note(880,0,.08,.06,'square'),
correct:()=>seq([523,659,784,1047],.08,.25,.12),wrong:()=>seq([311,233],.16,.3,.1,'sawtooth'),reveal:()=>seq([784,988,1175],.1,.3),board:()=>seq([440,554,659],.08,.2),
// Podyum: üçüncü ve ikinci için birer nota, davul, sonra birinciyle fanfar (ekrandaki açılış süreleriyle aynı).
fanfare:()=>{note(523,.6,.3);note(659,2.2,.3);for(let t=3;t<4.15;t+=.07)note(180,t,.06,.06,'square');[523,523,523,659,784,659,784,1047].forEach((f,i)=>note(f,4.2+i*.14,.4,.13));}};
// Arka plan müziği: bekleme salonunda neşeli bir arpej, soru sırasında düşünme ritmi.
const tunes={lobby:{notes:[262,330,392,523,392,330,294,349,440,587,440,349],step:260,dur:.22},think:{notes:[196,0,196,247,0,196,0,294],step:300,dur:.12}};
export function music(m:'lobby'|'think'|null){if(m===mode)return;mode=m;clearInterval(loop);loop=undefined;if(!m)return;const t=tunes[m];let i=0;
loop=setInterval(()=>{const f=t.notes[i++%t.notes.length];if(f)note(f,0,t.dur,.05,m==='lobby'?'triangle':'sine');},t.step);}
export const isMuted=()=>muted;
export function setMuted(v:boolean){muted=v;try{localStorage.setItem(key,v?'0':'1');}catch{}if(v)void ctx?.suspend().catch(()=>{});else unlock();}

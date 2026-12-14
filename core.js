// Shared pose-analysis core: landmarks map, exercise rubrics, rep detection.
const SIDE={L:{nose:0,shoulder:11,elbow:13,wrist:15,hip:23,knee:25,ankle:27,heel:29,foot:31},R:{nose:0,shoulder:12,elbow:14,wrist:16,hip:24,knee:26,ankle:28,heel:30,foot:32}};
const BONES=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28],[27,29],[29,31],[27,31],[28,30],[30,32],[28,32]];

// ---- checks: each returns {ok} ; c = rep context
const EX={
  squat:{n:'סקוואט',cam:'מהצד',j:['hip','knee','ankle'],ph:'min',lab:['ירידה','עלייה'],conc:1,sp:'hip',checks:[
    {say:'יותר עמוק',k:'עומק מלא',cue:'רדו עמוק יותר, לפחות עד שהירך מקבילה לרצפה',cost:25,f:c=>c.turnAng<=100},
    {say:'תרים את החזה',k:'גב יציב',cue:'החזה נופל קדימה. הרימו חזה ושמרו על גב זקוף יותר',cost:20,f:c=>c.torso(c.turn)<=50},
    {say:'תסיים בעמידה מלאה',k:'נעילה למעלה',cue:'סיימו כל חזרה בעמידה מלאה, עם ברכיים ואגן ישרים',cost:15,f:c=>c.rest>=160},
    {say:'עקבים לרצפה',k:'עקבים על הרצפה',cue:'העקבים מתרוממים. שמרו על כף רגל מלאה על הרצפה',cost:15,f:c=>c.rise('heel',c.start,c.turn)<=3},
    {say:'לאט יותר בירידה',k:'ירידה בשליטה',cue:'הירידה מהירה מדי. רדו לאט, לפחות שנייה',cost:15,f:c=>c.t1>=0.8}]},
  pushup:{n:'שכיבות סמיכה',cam:'מהצד',j:['shoulder','elbow','wrist'],ph:'min',lab:['ירידה','עלייה'],conc:1,sp:'shoulder',checks:[
    {say:'יותר נמוך, חזה לרצפה',k:'עומק מלא',cue:'רדו נמוך יותר, עד שהמרפק בזווית 90 מעלות או פחות',cost:25,f:c=>c.turnAng<=95},
    {say:'גוף בקו ישר',k:'גוף בקו ישר',cue:'האגן שוקע או מורם. כווצו בטן וישבן כדי לשמור על קו ישר',cost:25,f:c=>c.minOver(i=>c.ang3(i,'shoulder','hip','ankle'))>=158},
    {say:'תיישר ידיים עד הסוף',k:'נעילה למעלה',cue:'ישרו את הידיים עד הסוף בראש התנועה',cost:15,f:c=>c.rest>=155},
    {say:'לאט יותר בירידה',k:'ירידה בשליטה',cue:'אל תיפלו למטה. רדו בשליטה',cost:15,f:c=>c.t1>=0.6}]},
  curl:{n:'כפיפת מרפקים',cam:'מהצד',j:['shoulder','elbow','wrist'],ph:'min',lab:['הרמה','הורדה'],conc:0,sp:'wrist',checks:[
    {say:'תרים עד הסוף',k:'כיווץ מלא',cue:'הרימו את המשקולת עד הסוף, קרוב לכתף',cost:20,f:c=>c.turnAng<=60},
    {say:'תוריד עד הסוף',k:'יישור מלא',cue:'הורידו עד יד כמעט ישרה בתחתית',cost:20,f:c=>c.rest>=145},
    {say:'מרפק צמוד לגוף',k:'מרפק צמוד',cue:'המרפק בורח קדימה. הצמידו אותו לצד הגוף',cost:20,f:c=>c.maxOver(i=>c.limbTilt(i,'shoulder','elbow'))<=25},
    {say:'בלי תנופה',k:'בלי תנופה',cue:'יש תנופה מהגב. עמדו יציב ותנו לזרוע לעבוד',cost:20,f:c=>c.spanOver(i=>c.torso(i))<=10},
    {say:'לאט יותר בהורדה',k:'הורדה איטית',cue:'הורידו לאט, לפחות שנייה',cost:10,f:c=>c.t2>=1.0}]},
  pullup:{n:'מתח',cam:'מאחור או מלפנים',j:['shoulder','elbow','wrist'],ph:'min',lab:['משיכה','הורדה'],conc:0,sp:'shoulder',checks:[
    {say:'סנטר מעל המוט',k:'סנטר מעל המוט',cue:'הסנטר לא עבר את המוט. משכו גבוה יותר',cost:25,f:c=>c.chinOver()},
    {say:'תרד עד ידיים ישרות',k:'תלייה מלאה',cue:'רדו עד ידיים ישרות בין החזרות',cost:20,f:c=>c.rest>=150},
    {say:'בלי נדנוד',k:'בלי נדנוד',cue:'הגוף מתנדנד. כווצו בטן ושמרו רגליים יציבות',cost:20,f:c=>c.minOver(i=>c.ang3(i,'shoulder','hip','knee'))>=145},
    {say:'לאט יותר למטה',k:'הורדה בשליטה',cue:'אל תיפלו למטה. הורידו בשליטה',cost:15,f:c=>c.t2>=0.8}]},
  deadlift:{n:'דדליפט',cam:'מהצד',j:['shoulder','hip','knee'],ph:'max',lab:['הרמה','הורדה'],conc:0,sp:'hip',checks:[
    {say:'תסיים זקוף, אגן קדימה',k:'נעילה למעלה',cue:'סיימו בעמידה זקופה, עם אגן קדימה וכתפיים מעל האגן',cost:20,f:c=>c.turnAng>=165},
    {say:'מוט צמוד לרגליים',k:'מוט קרוב לגוף',cue:'המוט מתרחק מהגוף. החליקו אותו לאורך הרגליים',cost:20,f:c=>c.maxOver(i=>c.barDist(i))<=15},
    {say:'תדחוף את הרצפה, אגן וכתפיים יחד',k:'אגן וכתפיים יחד',cue:'האגן עולה לפני הכתפיים. דחפו את הרצפה עם הרגליים',cost:25,f:c=>c.hipsFirst()},
    {say:'תוריד בשליטה',k:'הורדה בשליטה',cue:'הורידו את המוט בשליטה, לא בנפילה',cost:15,f:c=>c.t2>=0.7}]},
  press:{n:'לחיצת כתפיים',cam:'מהצד',j:['shoulder','elbow','wrist'],ph:'max',lab:['דחיפה','הורדה'],conc:0,sp:'wrist',checks:[
    {say:'תיישר ידיים למעלה',k:'נעילה למעלה',cue:'ישרו את הידיים לגמרי מעל הראש',cost:20,f:c=>c.turnAng>=160},
    {say:'תוריד עד הכתפיים',k:'טווח מלא',cue:'הורידו את המשקל עד גובה הכתפיים',cost:20,f:c=>c.rest<=95},
    {say:'תכווץ בטן',k:'גב לא מתקמר',cue:'הגב מתקמר אחורה. כווצו בטן וישבן',cost:20,f:c=>c.maxOver(i=>c.torso(i))<=15},
    {say:'תוריד בשליטה',k:'הורדה בשליטה',cue:'הורידו בשליטה, לפחות שנייה',cost:10,f:c=>c.t2>=0.8}]},
  lunge:{n:'מכרעים',cam:'מהצד',j:['hip','knee','ankle'],ph:'min',lab:['ירידה','עלייה'],conc:1,sp:'hip',lowSide:true,checks:[
    {say:'יותר עמוק',k:'עומק מלא',cue:'רדו עמוק יותר, עד ברך קדמית ב־90 מעלות',cost:25,f:c=>c.turnAng<=100},
    {say:'גב זקוף',k:'גו זקוף',cue:'הגו נוטה קדימה. שמרו על חזה גבוה',cost:20,f:c=>c.torso(c.turn)<=25},
    {say:'לאט יותר',k:'ירידה בשליטה',cue:'רדו לאט ובשליטה',cost:15,f:c=>c.t1>=0.7}]}
};


// ---- math
const ang=(a,b,c)=>{if(!a||!b||!c)return null;const x1=a.x-b.x,y1=a.y-b.y,x2=c.x-b.x,y2=c.y-b.y,d=Math.hypot(x1,y1)*Math.hypot(x2,y2);return d?Math.acos(Math.max(-1,Math.min(1,(x1*x2+y1*y2)/d)))*180/Math.PI:null};
const pct=(arr,p)=>{const s=arr.filter(x=>x!=null).sort((a,b)=>a-b);if(!s.length)return null;return s[Math.min(s.length-1,Math.max(0,Math.round(p/100*(s.length-1))))]};
const fill=a=>{const o=a.slice();let last=-1;for(let i=0;i<o.length;i++){if(o[i]!=null){if(last<0)for(let j=0;j<i;j++)o[j]=o[i];else for(let j=last+1;j<i;j++)o[j]=o[last]+(o[i]-o[last])*(j-last)/(i-last);last=i}}if(last>=0)for(let j=last+1;j<o.length;j++)o[j]=o[last];return o};
const smooth=(a,w)=>a.map((_,i)=>{let s=0,n=0;for(let j=i-w;j<=i+w;j++)if(a[j]!=null){s+=a[j];n++}return n?s/n:null});

function analyze(frames,key,hCm,W,H){
  const E=EX[key], n=frames.length, fps=n>1?(n-1)/((frames[n-1].t-frames[0].t)||1):30;
  const P=(i,name,side)=>{const f=frames[i];if(!f||!f.lm)return null;const p=f.lm[SIDE[side][name]];return {x:p[0]*W,y:p[1]*H,v:p[2]}};
  const sig=side=>frames.map((f,i)=>{const [a,b,c]=E.j.map(nm=>P(i,nm,side));if(!a||!b||!c||Math.min(a.v,b.v,c.v)<0.3)return null;return ang(a,b,c)});
  const vis=side=>frames.reduce((s,f,i)=>s+E.j.reduce((t,nm)=>{const p=P(i,nm,side);return t+(p?p.v:0)},0),0);
  let side, raw;
  if(E.lowSide){const sl=sig('L'),sr=sig('R');side=(pct(sl,5)??999)<=(pct(sr,5)??999)?'L':'R';raw=side==='L'?sl:sr}
  else{side=vis('L')>=vis('R')?'L':'R';raw=sig(side)}
  const valid=raw.filter(x=>x!=null).length;
  if(valid<Math.max(8,n*0.4)) return {error:'לא הצלחנו לזהות גוף בצורה יציבה. ודאו שכל הגוף בפריים, שיש תאורה טובה ושמצלמים '+E.cam+'.'};
  const s=smooth(fill(raw),fps>=25?2:1);
  const work=E.ph==='min'?s:s.map(x=>-x);
  const mn=pct(work,5),mx=pct(work,95),range=mx-mn;
  // scale
  const ds=frames.map((f,i)=>{const a=P(i,'nose',side),b=P(i,'heel',side);return a&&b&&a.v>.4&&b.v>.4?Math.hypot(a.x-b.x,a.y-b.y):null});
  const d90=pct(ds,90); const scale=d90?hCm/(d90*1.07):null; // cm per px
  const res={side,signal:s,frames,fps,scale,W,H,key,reps:[],lo:null,hi:null};
  if(range<25){res.warn='לא זוהתה תנועה חוזרת ברורה. בדקו שבחרתם את התרגיל הנכון ושהמצלמה '+E.cam+'.';return res}
  const lo=mn+0.35*range, hi=mx-0.35*range; res.lo=E.ph==='min'?lo:-lo; res.hi=E.ph==='min'?hi:-hi;
  const rawReps=[]; let inDip=false,dipStart=0;
  for(let i=0;i<n;i++){
    if(!inDip){if(work[i]<lo){inDip=true;dipStart=i}}
    else if(work[i]>hi){let t=dipStart;for(let j=dipStart;j<=i;j++)if(work[j]<work[t])t=j;rawReps.push(t);inDip=false}
  }
  if(inDip){let t=dipStart;for(let j=dipStart;j<n;j++)if(work[j]<work[t])t=j;if(work[n-1]-work[t]>0.5*range)rawReps.push(t)}
  const T=i=>frames[i].t;
  rawReps.forEach((turn,k)=>{
    const L=k?rawReps[k-1]:0, R=k<rawReps.length-1?rawReps[k+1]:n-1;
    let pk=-1e9;for(let j=L;j<=turn;j++)pk=Math.max(pk,work[j]);let start=L;for(let j=turn;j>=L;j--)if(work[j]>=pk-4){start=j;break}
    let pk2=-1e9;for(let j=turn;j<=R;j++)pk2=Math.max(pk2,work[j]);let end=R;for(let j=turn;j<=R;j++)if(work[j]>=pk2-4){end=j;break}
    if(k&&start<res.reps[k-1].end) start=res.reps[k-1].end;
    const restA=E.ph==='min'?Math.max(s[start],s[end]):Math.min(s[start],s[end]);
    const c={start,turn,end,turnAng:s[turn],rest:restA,t1:T(turn)-T(start),t2:T(end)-T(turn),
      pt:(i,nm)=>P(i,nm,side),
      ang3:(i,a,b,cc)=>ang(P(i,a,side),P(i,b,side),P(i,cc,side)),
      torso:i=>{const sh=P(i,'shoulder',side),hp=P(i,'hip',side);return sh&&hp?Math.atan2(Math.abs(sh.x-hp.x),Math.max(1e-3,hp.y-sh.y))*180/Math.PI:0},
      limbTilt:(i,a,b)=>{const p=P(i,a,side),q=P(i,b,side);return p&&q?Math.atan2(Math.abs(q.x-p.x),Math.max(1e-3,q.y-p.y))*180/Math.PI:0},
      over:fn=>{const o=[];for(let i=start;i<=end;i++){const x=fn(i);if(x!=null&&!isNaN(x))o.push(x)}return o},
      cm:px=>scale?px*scale:px/(d90||H)*170,
    };
    c.minOver=fn=>{const o=c.over(fn);return o.length?pct(o,5):999};
    c.maxOver=fn=>{const o=c.over(fn);return o.length?pct(o,95):0};
    c.spanOver=fn=>{const o=c.over(fn);return o.length?pct(o,95)-pct(o,5):0};
    c.rise=(nm,a,b)=>{const p=P(a,nm,side),q=P(b,nm,side);return p&&q?c.cm(p.y-q.y):0};
    c.chinOver=()=>{const no=P(turn,'nose','L'),w1=P(turn,'wrist','L'),w2=P(turn,'wrist','R');if(!no||!w1||!w2)return true;return no.y<=Math.max(w1.y,w2.y)};
    c.barDist=i=>{const w=P(i,'wrist',side),a=P(i,'ankle',side),f=P(i,'foot',side);if(!w||!a||!f)return 0;return c.cm(Math.abs(w.x-(a.x+f.x)/2))};
    c.hipsFirst=()=>{const k2=Math.round(start+(turn-start)*0.4);const h0=P(start,'hip',side),h1=P(k2,'hip',side),s0=P(start,'shoulder',side),s1=P(k2,'shoulder',side);if(!h0||!h1||!s0||!s1)return true;const hr=h0.y-h1.y,sr=s0.y-s1.y;return !(c.cm(hr)>5&&hr>1.6*Math.max(sr,1))};
    const results=E.checks.map(ch=>{let ok=true;try{ok=!!ch.f(c)}catch(e){ok=true}return {k:ch.k,cue:ch.cue,say:ch.say,cost:ch.cost,ok}});
    const score=Math.max(0,100-results.filter(r=>!r.ok).reduce((a,r)=>a+r.cost,0));
    // speed on concentric phase
    const [a,b]=E.conc===0?[start,turn]:[turn,end];
    const pa=P(a,E.sp,side),pb=P(b,E.sp,side);
    const rom=pa&&pb?c.cm(Math.hypot(pa.x-pb.x,pa.y-pb.y)):null;
    const dt=T(b)-T(a); const avg=rom!=null&&dt>0?rom/dt:null;
    let peak=0;for(let i=a;i<b;i++){const p=P(i,E.sp,side),q=P(Math.min(i+2,b),E.sp,side);if(p&&q){const d=T(Math.min(i+2,b))-T(i);if(d>0)peak=Math.max(peak,c.cm(Math.hypot(p.x-q.x,p.y-q.y))/d)}}
    res.reps.push({start,turn,end,t0:T(start),tt:T(turn),t1:T(end),ph1:c.t1,ph2:c.t2,turnAng:s[turn],score,checks:results,rom,avg,peak});
  });
  return res;
}


export {SIDE,BONES,EX,ang,pct,fill,smooth,analyze};

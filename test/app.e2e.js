const{chromium}=require("playwright"),a=require("node:assert"),path=require("path");
const{spawn}=require("child_process");
(async()=>{
const srv=spawn("python3",["-m","http.server","8123","-d",path.join(__dirname,"..")],{stdio:"ignore"});await new Promise(r=>setTimeout(r,900));
let b;try{
b=await chromium.launch();const x=await b.newContext({viewport:{width:390,height:844},locale:"es-AR",timezoneId:"America/Argentina/Buenos_Aires"}),p=await x.newPage(),err=[];
p.on("pageerror",e=>err.push(e.message));await p.route(/googleapis|gstatic/,r=>r.abort());
await p.clock.install({time:new Date("2027-01-04T18:00:00-03:00")});
await p.goto("http://localhost:8123/");await p.screenshot({path:"/tmp/s0.png"});
await p.fill("#b-nombre","Ana");await p.click("text=Empezar");
const serie=async(ej,n,k,r)=>{await p.fill(`#p-${ej}-${n}`,k);await p.fill(`#r-${ej}-${n}`,r);await p.locator(`#r-${ej}-${n}`).blur()};
const caja=e=>p.locator("#ej-"+e),salta=async h=>{await p.clock.fastForward(h*36e5);await p.reload()};
await serie("press-inclinado",0,"25","8");await serie("press-inclinado",1,"25","8");
a.match(await caja("press-inclinado").innerText(),/punto de partida/);a.ok(await p.locator("#reloj").isVisible());
await p.locator("#r-press-inclinado-0").fill("9");await p.locator("#r-press-inclinado-0").blur();
await p.click("#b-agregar");await p.fill("#n-nombre","Fondos en paralelas");await p.click("dialog .si");a.ok(await caja("fondos-en-paralelas").isVisible());
await serie("fondos-en-paralelas",0,"10","10");
await p.click("#b-agregar");await p.fill("#n-nombre","fondos en PARALELAS");await p.click("dialog .si");a.match(await p.locator("dialog").innerText(),/ya está/);await p.click("dialog >> text=Cancelar");
await salta(3);
for(const e of["press-inclinado","fondos-en-paralelas"])a.match(await caja(e).innerText(),/Ya lo hiciste. Podés repetirlo mañana a las 18:00/);
await p.locator("#ej-press-inclinado").screenshot({path:"/tmp/s2.png"});
a.ok(await p.locator("#p-remo-t-0").isVisible());
await p.locator("#ej-press-inclinado summary").click();await p.fill("#r-press-inclinado-0","8");await p.locator("#r-press-inclinado-0").blur();
await p.click("#nav-rutina");await p.click('[aria-label="Quitar Fondos en paralelas"]');await p.click("dialog .si");await p.click("#nav-entrenar");
await p.click("#b-agregar");await p.fill("#n-nombre","Fondos en paralelas");await p.click("dialog .si");a.match(await caja("fondos-en-paralelas").innerText(),/Ya lo hiciste/);
await salta(20.9);a.match(await caja("press-inclinado").innerText(),/Ya lo hiciste/);
await salta(.2);a.match(await caja("press-inclinado").innerText(),/Hoy: 25 kg × 9 o más/);
await serie("press-inclinado",0,"25","10");await serie("press-inclinado",1,"25","10");a.match(await caja("press-inclinado").innerText(),/Subió tu fuerza[\s\S]*Plotkin/);
await p.screenshot({path:"/tmp/s1.png"});
await serie("remo-t",0,"0","8");a.match(await caja("remo-t").innerText(),/Revisá/);
await caja("press-inclinado").getByText("− Serie").click();await p.click("dialog .si");a.equal(await p.evaluate(()=>JSON.parse(localStorage["skillbody-familia-v1"]).registros.at(-1).series.length),1);
await p.click("#nav-progreso");await p.screenshot({path:"/tmp/s3.png"});a.match(await p.innerText("#vista"),/subió \d+ %/);
await p.click("#nav-consejos");await p.screenshot({path:"/tmp/s4.png"});
await p.click("#nav-rutina");await p.click("#b-copia");const t=await p.inputValue("#c-texto");await p.click("dialog >> text=Cerrar");
const y=await b.newContext(),q=await y.newPage();await q.route(/googleapis|gstatic/,r=>r.abort());await q.clock.install({time:new Date("2027-01-05T18:10:00-03:00")});await q.goto("http://localhost:8123/");await q.click("text=Ya tengo una copia");await q.fill("#c-pegar","x");await q.click("dialog .si");a.match(await q.innerText("dialog"),/no se puede leer/);await q.fill("#c-pegar",t);await q.click("dialog .si");a.match(await q.innerText("#hola"),/Ana/);
await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();await x.setOffline(true);await p.reload();a.match(await p.innerText("#hola"),/Ana/);await x.setOffline(false);
for(const w of[320,390]){await p.setViewportSize({width:w,height:700});for(const v of["entrenar","progreso","consejos","rutina"]){await p.click("#nav-"+v);a.doesNotMatch(await p.innerText("body"),/null|undefined|NaN/);a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),v+w)}}
a.deepEqual(err,[]);console.log("e2e OK");
}finally{await b?.close();srv.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});

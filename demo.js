const demoKey = "fixtrix-demo-v1";
const day = n => new Date(Date.now()+n*86400000).toISOString().slice(0,10);
const stamp = () => new Date().toLocaleString("en-US",{timeZone:"America/Los_Angeles"});
function samples(){
  const slots = Array.from({length:12},(_,i)=>day(1+Math.floor(i/4))+" "+(10+i%4)+":00");
  const jobs = ["Requested","Repairing","Ready","Completed"].map((status,i)=>({
    id:"FX-100"+i,status,slot:slots[i],method:"Pickup",address:"Sample address, Tacoma, WA",
    name:["Alex Green","Jordan Kim","Taylor Hill","Sam Chen"][i],phone:"253-555-010"+i,
    email:"sample"+i+"@example.test",device:"Phone",storage:"256 GB",
    model:["iPhone 16 Pro","Galaxy S24 Ultra","iPhone 14","iPhone 15 Pro Max"][i],
    issue:i%2?"Battery replacement":"Screen repair", estimate:i%2?89:149,
    authorized:new Date().toISOString(),messages:[],history:[{at:stamp(),event:status}],
    qc:i>1?["Power","Display","Function"]:[],condition:i?"Intake complete":"",
    finishBy:i===1?day(2):null,daysToRepair:i===1?2:null,
    payments:i===3?[{id:"cash-sample",cents:8900,at:stamp()}]:[]
  }));
  return {slots,jobs,customers:jobs.map(({email})=>({email})),
    services:[{id:"screen",title:"Screen repair",description:"Sample screen replacement",amount:149}],
    items:[{id:"battery",title:"Battery",description:"Replacement part",type:"Stock",amount:25,qty:6}],
    pending:0,integrations:{},studio:{days:[1,2,3,4,5,6],start:10,end:17,closures:[],address:"Tacoma, WA",email:"demo@example.test"}};
}
document.getElementById("resetDemo").onclick=()=>{
  if(confirm("Restore sample bookings and remove demo edits?")){
    localStorage.removeItem(demoKey);
    location.reload();
  }
};
async function demoAction(action,b={}){
  const s=JSON.parse(localStorage.getItem(demoKey)) || samples();
  delete s.staff;
  if(action==="login"){
    if(b.email?.trim().toLowerCase()!=="admin@gmail.com" || b.password!=="Admin@123")
      throw Error("Incorrect demo email or password.");
    sessionStorage.setItem(demoKey,"signed-in");
  }
  if(action==="logout") sessionStorage.removeItem(demoKey);
  const signedIn=sessionStorage.getItem(demoKey)==="signed-in";
  document.getElementById("resetDemo").hidden=!signedIn;
  if(!signedIn) return {staff:false};
  const j=s.jobs.find(x=>x.id===b.id);
  switch(action){
    case "state": break;
    case "login": break;
    case "service": case "item":{
      const list=action==="service"?s.services:s.items;
      const i=list.findIndex(x=>x.id===b.id);
      if(b.delete){if(i>=0) list.splice(i,1);break;}
      const entry={...list[i],...b,id:b.id||crypto.randomUUID(),amount:Number(b.amount),qty:Number(b.qty||0)};
      if(i<0) list.unshift(entry); else list[i]=entry;
      break;
    }
    case "customer":{
      const c=s.customers.find(c=>c.email===b.email);
      c.disabled=!c.disabled;
      break;
    }
    case "settings":
      s.studio={...b,days:b.days.map(Number),closures:b.closures.split("\n").filter(Boolean)};
      break;
    case "dispatch":
      j.rider=b.rider;
      j.status=["Confirmed","Out for pickup"].includes(j.status)?"Out for pickup":"Out for delivery";
      j.eta=new Date(Date.now()+Number(b.minutes)*60000).toISOString();
      break;
    case "eta": j.eta=new Date(Date.now()+Number(b.minutes)*60000).toISOString(); break;
    case "arrive": j.status=j.status.replace("Out","Arrived");break;
    case "receive": j.status="Received";break;
    case "duration": j.daysToRepair=Number(b.daysToRepair);j.finishBy=day(j.daysToRepair);break;
    case "move":j.slot=b.slot;break;
    case "report":
      j.condition=b.condition;j.qc=b.qc;if(b.photo) j.photo=b.photo;break;
    case "status":
      if(b.status==="Quoted"){
        if(!j.condition||!j.finishBy) throw Error("Save a repair estimate and condition report first.");
        j.quote=Number(b.quote);
      }
      if(b.status==="Ready"&&j.qc.length<3) throw Error("Save all three quality checks first.");
      if(b.status==="Completed"){
        if(!b.cash) throw Error("Confirm the simulated cash payment first.");
        j.payments.push({id:"cash-"+j.id,cents:Math.round((j.quote??j.estimate)*100),at:stamp()});
        j.deliveredAt=new Date().toISOString();
        j.invoice={number:"INV-"+j.id,issuedAt:j.deliveredAt};
      }
      j.status=b.status;break;
    case "refund":{
      const p=j.payments.find(x=>x.id===b.payment);
      if(!p.refunded){p.refunded=true;j.payments.push({id:"refund",cents:-p.cents,at:stamp()});}
      break;
    }
    case "message":j.messages.push({from:"Staff",text:b.text});break;
    case "publish":j.published=!j.published;break;
    default:throw Error("Unavailable in demo");
  }
  if(j) j.history.push({at:stamp(),event:action+" · "+j.status});
  localStorage.setItem(demoKey,JSON.stringify(s));
  return {...s,staff:true};
}

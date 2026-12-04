const $ = (selector) => document.querySelector(selector);
const formatINR = (amount) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(amount) || 0);
const destinations = [
  {id:1,name:"Manali",state:"Himachal Pradesh",region:"mountains",tag:"Mountain escape",days:"4–5 days",cost:9500,desc:"Pine forests, mountain air and winding roads.",image:"https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=80"},
  {id:2,name:"Goa",state:"India",region:"beach",tag:"Coastal favourite",days:"4–6 days",cost:12000,desc:"Golden beaches, colourful lanes and sunset views.",image:"https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=80"},
  {id:3,name:"Jaipur",state:"Rajasthan",region:"culture",tag:"Culture & colour",days:"2–3 days",cost:6500,desc:"Royal architecture, lively bazaars and local food.",image:"https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=900&q=80"},
  {id:4,name:"Munnar",state:"Kerala",region:"nature",tag:"Into the green",days:"3–4 days",cost:11000,desc:"Tea gardens, misty hills and quiet viewpoints.",image:"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80"},
  {id:5,name:"Varanasi",state:"Uttar Pradesh",region:"culture",tag:"Heritage trails",days:"2–3 days",cost:5000,desc:"Ancient ghats, winding streets and timeless rituals.",image:"https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=900&q=80"},
  {id:6,name:"Ladakh",state:"India",region:"mountains",tag:"High altitude",days:"6–8 days",cost:22000,desc:"Wide-open valleys, dramatic passes and clear skies.",image:"https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=80"}
];
const expenseCategories = ["Transport","Accommodation","Food & drinks","Activities"];
const packingItems = ["Travel documents","Wallet & cards","Phone & charger","Clothing","Toiletries","Medicines","Water bottle","Camera / power bank"];
let trip = JSON.parse(localStorage.getItem("tripplanner_trip") || "null") || {name:"",start:"",end:"",destination:"",travellers:2,activities:[],expenses:{Transport:0,Accommodation:0,"Food & drinks":0,Activities:0},budget:25000,packed:[]};
let toastTimer;
function save(){localStorage.setItem("tripplanner_trip",JSON.stringify(trip));}
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2400);}
function renderDestinations(){
 const query=$("#destinationSearch").value.trim().toLowerCase(), region=$("#regionFilter").value;
 const filtered=destinations.filter(d=>(region==="all"||d.region===region)&&(`${d.name} ${d.state} ${d.tag} ${d.desc}`).toLowerCase().includes(query));
 $("#destinationGrid").innerHTML=filtered.length?filtered.map(d=>`<article class="destination-card"><div class="destination-image"><img src="${d.image}" alt="${d.name} landscape" loading="lazy"><span class="destination-tag">${d.tag}</span></div><div class="destination-body"><div class="destination-meta"><span>${d.state}</span><span>${d.days}</span></div><h3>${d.name}</h3><p>${d.desc}</p><div class="destination-bottom"><span class="destination-price">EST. FROM <b>${formatINR(d.cost)}</b> / person</span><button class="add-destination" data-destination="${d.id}">Add to trip ↗</button></div></div></article>`).join(""):'<div class="no-results">No destinations found. Try another search.</div>';
}
function renderTrip(){
 $("#tripName").value=trip.name;$("#startDate").value=trip.start;$("#endDate").value=trip.end;$("#tripDestination").value=trip.destination;$("#travellerCount").textContent=trip.travellers;
 $("#activityCount").textContent=`${trip.activities.length} plan${trip.activities.length===1?"":"s"}`;
 const sorted=[...trip.activities].sort((a,b)=>a.day-b.day||a.time.localeCompare(b.time));
 $("#activityList").innerHTML=sorted.length?sorted.map(a=>`<div class="activity-item"><div class="activity-day"><b>${a.day}</b>DAY</div><div><div class="activity-name">${escapeHTML(a.name)}</div><div class="activity-time">${a.time||"Time not set"}</div></div><button class="remove-activity" data-remove="${a.id}" aria-label="Remove ${escapeHTML(a.name)}">×</button></div>`).join(""):'<div class="empty-state"><span>✦</span><b>Your itinerary is a blank page.</b><small>Add your first activity above.</small></div>';
}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderBudget(){
 $("#budgetInput").value=trip.budget;
 $("#expenseList").innerHTML=expenseCategories.map(cat=>`<div class="expense-row"><label for="expense-${cat.replace(/\W/g,"")}">${cat}</label><input id="expense-${cat.replace(/\W/g,"")}" data-expense="${cat}" type="number" min="0" step="100" value="${trip.expenses[cat]||0}" aria-label="${cat} estimate in rupees"></div>`).join("");
 updateBudget();
}
function updateBudget(){
 const total=expenseCategories.reduce((sum,c)=>sum+(Number(trip.expenses[c])||0),0),budget=Number(trip.budget)||0;
 $("#budgetTotal").textContent=formatINR(budget);$("#plannedAmount").textContent=formatINR(total);$("#remainingAmount").textContent=formatINR(budget-total);$("#expenseTotal").textContent=formatINR(total);
 $("#budgetProgress").style.width=(budget?Math.min(total/budget*100,100):0)+"%";
 $("#budgetProgress").style.background=total>budget?"#c66b52":"#193b30";
}
function renderPacking(){
 $("#packingList").innerHTML=packingItems.map(item=>`<label class="packing-item"><input type="checkbox" data-pack="${item}" ${trip.packed.includes(item)?"checked":""}>${item}</label>`).join("");
 const count=trip.packed.length;$("#packingProgress").style.width=(count/packingItems.length*100)+"%";$("#packingStatus").textContent=`${count} of ${packingItems.length} packed`;
}
$("#destinationSearch").addEventListener("input",renderDestinations);$("#regionFilter").addEventListener("change",renderDestinations);
$("#destinationGrid").addEventListener("click",e=>{const btn=e.target.closest("[data-destination]");if(!btn)return;const d=destinations.find(x=>x.id===Number(btn.dataset.destination));trip.destination=d.name;if(!trip.name)trip.name=`${d.name} getaway`;$("#tripDestination").value=trip.destination;$("#tripName").value=trip.name;save();renderTrip();$("#planner").scrollIntoView({behavior:"smooth"});toast(`${d.name} added to your trip details.`);});
$("#tripForm").addEventListener("submit",e=>{e.preventDefault();const start=$("#startDate").value,end=$("#endDate").value;if(end<start){toast("End date must be on or after the start date.");return;}trip.name=$("#tripName").value.trim();trip.start=start;trip.end=end;trip.destination=$("#tripDestination").value.trim();save();toast("Trip details saved on this device.");});
$("#travellerMinus").addEventListener("click",()=>{trip.travellers=Math.max(1,trip.travellers-1);$("#travellerCount").textContent=trip.travellers;save();});
$("#travellerPlus").addEventListener("click",()=>{trip.travellers=Math.min(20,trip.travellers+1);$("#travellerCount").textContent=trip.travellers;save();});
$("#activityForm").addEventListener("submit",e=>{e.preventDefault();const day=Math.max(1,Number($("#activityDay").value)||1),name=$("#activityName").value.trim();if(!name)return;trip.activities.push({id:Date.now(),day,name,time:$("#activityTime").value});$("#activityName").value="";save();renderTrip();toast("Activity added to your itinerary.");});
$("#activityList").addEventListener("click",e=>{const btn=e.target.closest("[data-remove]");if(!btn)return;trip.activities=trip.activities.filter(a=>a.id!==Number(btn.dataset.remove));save();renderTrip();toast("Activity removed.");});
$("#budgetInput").addEventListener("input",e=>{trip.budget=Math.max(0,Number(e.target.value)||0);save();updateBudget();});
$("#expenseList").addEventListener("input",e=>{if(!e.target.matches("[data-expense]"))return;trip.expenses[e.target.dataset.expense]=Math.max(0,Number(e.target.value)||0);save();updateBudget();});
$("#packingList").addEventListener("change",e=>{if(!e.target.matches("[data-pack]"))return;const item=e.target.dataset.pack;trip.packed=e.target.checked?[...new Set([...trip.packed,item])]:trip.packed.filter(x=>x!==item);save();renderPacking();});
$("#exportTrip").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(trip,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="my-trip-plan.json";a.click();URL.revokeObjectURL(url);toast("Your trip plan was exported.");});
$("#printTrip").addEventListener("click",()=>window.print());
$("#startPlanning").addEventListener("click",()=>$("#planner").scrollIntoView({behavior:"smooth"}));
$("#menuToggle").addEventListener("click",()=> $("nav").classList.toggle("open"));
document.querySelectorAll("nav a").forEach(a=>a.addEventListener("click",()=>$("nav").classList.remove("open")));
$("#year").textContent=new Date().getFullYear();
renderDestinations();renderTrip();renderBudget();renderPacking();

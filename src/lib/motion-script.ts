/**
 * Runs before first paint. Applies the motion preference, and shows the loader when the home
 * page is opened or reloaded. Links to a section and the back button go straight to their place.
 * Browsers restore the old scroll position on reload, so the page is held at the top meanwhile.
 * The timer guarantees the loader can never trap anyone.
 */
export const motionScript = `(function(){
var m,d=document.documentElement.dataset,h=history;
try{m=localStorage.getItem("motion")}catch(e){}
d.motion=m||(matchMedia("(prefers-reduced-motion: reduce)").matches?"off":"on");
var n=performance.getEntriesByType("navigation")[0],t=n?n.type:"navigate";
if(d.motion!=="on"||location.pathname!=="/"||t==="back_forward"||(location.hash&&t!=="reload"))return;
if(location.hash)h.replaceState(h.state,"",location.pathname+location.search);
h.scrollRestoration="manual";
d.loading="on";
function top(){if(scrollY)scrollTo({top:0,behavior:"instant"})}
addEventListener("scroll",top);
addEventListener("loader-done",function(){top();removeEventListener("scroll",top);h.scrollRestoration="auto"},{once:true});
setTimeout(function(){if(d.loading==="on"){d.loading="done";dispatchEvent(new Event("loader-done"))}},9000);
})()`;

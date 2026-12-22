/**
 * Runs before first paint: applies the motion preference, and shows the loader on the first
 * home-page visit of a session. The timer guarantees the loader can never trap anyone.
 */
export const motionScript = `(function(){var m;try{m=localStorage.getItem("motion")}catch(e){}document.documentElement.dataset.motion=m||(matchMedia("(prefers-reduced-motion: reduce)").matches?"off":"on");var d=document.documentElement.dataset,s;try{s=sessionStorage.getItem("seen")}catch(e){s=1}if(d.motion==="on"&&!s&&location.pathname==="/"&&!location.hash){d.loading="on";setTimeout(function(){if(d.loading==="on"){d.loading="done";dispatchEvent(new Event("loader-done"))}},9000)}})()`;

/** Runs before first paint so nothing animates for people who opted out. */
export const motionScript = `(function(){var m;try{m=localStorage.getItem("motion")}catch(e){}document.documentElement.dataset.motion=m||(matchMedia("(prefers-reduced-motion: reduce)").matches?"off":"on")})()`;

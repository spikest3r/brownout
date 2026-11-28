import {dayOf} from "./game.ts";

const HOUR=60*60*1000;

// Find the first instant of the next Pacific date, including DST changes.
export function nextPacificMidnight(date: Date = new Date()): number {
  const current=dayOf(date);
  let low=date.getTime(),high=low+27*HOUR;
  while(high-low>1){
    const middle=Math.floor((high+low)/2);
    if(dayOf(new Date(middle))===current)low=middle;
    else high=middle;
  }
  return high;
}

export function formatCountdown(milliseconds: number): string {
  const seconds=Math.max(0,Math.ceil(milliseconds/1000));
  const hours=Math.floor(seconds/3600),minutes=Math.floor(seconds%3600/60);
  return [hours,minutes,seconds%60].map(n=>String(n).padStart(2,"0")).join(":");
}

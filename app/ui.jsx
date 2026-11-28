"use client";
import React from "react";
export function Icon({name,size=17,color="currentColor"}){return <span aria-hidden="true" className="pxicon" style={{width:size,height:size,backgroundColor:color,maskImage:"url(/pixels/"+name+".png)",WebkitMaskImage:"url(/pixels/"+name+".png)"}}/>}
export async function request(route,data,options={}){const res=await fetch("/api/"+route,{method:data===undefined?"GET":"POST",cache:"no-store",headers:data===undefined?{}:{"content-type":"application/json"},body:data===undefined?undefined:JSON.stringify(data),...options});let v;try{v=await res.json()}catch{throw Error("Could not reach the pit. Try again.")}if(!res.ok)throw Error(v.error||"Request failed. Try again.");return v}
export const pad=n=>String(n).padStart(2,"0");

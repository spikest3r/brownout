"use client";
import React from "react";
import type { CSSProperties } from "react";

export function Icon({name, size = 17, color = "currentColor"}: {name: string; size?: number; color?: string}) {
  return <span aria-hidden="true" className="pxicon" style={{width:size,height:size,backgroundColor:color,maskImage:"url(/pixels/"+name+".png)",WebkitMaskImage:"url(/pixels/"+name+".png)"} as CSSProperties}/>;
}

// Each caller names the JSON shape it expects for its route.
export async function request<T = unknown>(route: string, data?: unknown, options: RequestInit = {}): Promise<T> {
  const res = await fetch("/api/"+route,{method:data===undefined?"GET":"POST",cache:"no-store",headers:data===undefined?{}:{"content-type":"application/json"},body:data===undefined?undefined:JSON.stringify(data),...options});
  let v: unknown;
  try { v = await res.json(); } catch { throw Error("Could not reach the pit. Try again."); }
  if (!res.ok) throw Error((v as {error?: string} | null)?.error || "Request failed. Try again.");
  return v as T;
}

export const pad = (n: number | string): string => String(n).padStart(2,"0");

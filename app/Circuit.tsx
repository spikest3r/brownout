"use client";

import React, {useEffect, useLayoutEffect, useRef, useState} from "react";
import {PANEL_STEP, locateRobot, venues} from "../lib/circuit.ts";
import type {Venue} from "../lib/types.ts";
import {Icon} from "./ui";

type Movement = (moving: boolean) => void;
type Paint = (distance: number, speed?: number) => void;

const arenaImage = (venue: Venue) => "/circuit/" + venue.id + ".webp";
const format = (value: number) => Math.round(value).toLocaleString("en-US");

export function TitleMark({compact = false}: {compact?: boolean}) {
  const Tag = compact ? "span" : "h1";
  return <Tag className={"titleMark" + (compact ? " titleMarkCompact" : "")} aria-label="Pit Shift">
    <svg className="titleMarkBot" viewBox="0 0 64 64" role="img" aria-hidden="true" shapeRendering="crispEdges">
      <path fill="#d9e2df" d="M17 5h29v5h6v33h-6v5H17v-5h-6V10h6z"/>
      <path fill="#253744" d="M18 12h27v5h5v23h-5v5H18v-5h-5V17h5z"/>
      <path fill="#f0c77c" d="M21 17h7v9h-7zm16 0h7v9h-7z"/>
      <path fill="#9bb4b9" d="M23 32h18v5H23z"/>
      <path fill="#153fc0" d="M7 44h49v5h4v10h-4v3H7v-3H3V49h4z"/>
      <path fill="#3872e4" d="M8 47h46v5H8z"/>
      <path fill="#e3d9bc" d="M25 54h4v3h-4zm7 0h4v3h-4z"/>
    </svg>
    <span className="titleMarkWords" aria-hidden="true">
      <span className="titleMarkPit">PIT <i/></span>
      <span className="titleMarkShift">SHIFT</span>
      <span className="titleMarkTrack"><i/><i/><i/></span>
    </span>
  </Tag>;
}

export function CircuitTitle({busy, transitioning, transitionIndex, error, play, practice, guide}: {
  busy: boolean;
  transitioning: boolean;
  transitionIndex: number;
  error: string;
  play: () => void;
  practice: () => void;
  guide: () => void;
}) {
  const [camera, setCamera] = useState(venues.length - 1);
  return <>
    <div className={"circuitCover"+(transitioning?" zoomingIn":"")}>
      <div className="coverPaintings" aria-hidden="true">
        {venues.map((venue, i) => <img key={venue.id} className={camera === i ? "inView" : ""} src={arenaImage(venue)} alt="" fetchPriority={i === venues.length - 1 ? "high" : "auto"} />)}
        <img className="transitionPainting" src={arenaImage(venues[transitionIndex])} alt=""/>
        <div className="coverBot"><img src="/circuit/2976.webp" alt=""/></div>
      </div>
      <div className="coverCopy">
        <p className="coverKicker">Daily · 5 rounds</p>
        <TitleMark/>
        <p>Five robotics questions a day. The rarer your answer, the more it scores.</p>
        <div className="coverButtons">
          <button className="circuitPlay" disabled={busy} aria-busy={busy} onClick={play}><Icon name="play"/>{busy ? "Opening match…" : "Play today’s game"}</button>
          <button className="circuitPractice" disabled={busy} onClick={practice}><Icon name="wrench"/>Practice field</button>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
      </div>
    </div>
    <div className="venueSelector">
      <button className="guideLink" onClick={guide}><Icon name="book" size={15}/>How to play</button>
      <div className="previewStops" role="group" aria-label="Preview a competition venue">
        {venues.map((venue, i) => <button key={venue.id} onClick={() => setCamera(i)} aria-label={"Preview " + venue.name} aria-pressed={camera === i}>
          {venue.short}
        </button>)}
      </div>
    </div>
  </>;
}

export function CircuitRun({meters, points, onMovementChange}: {meters: number; points: number; onMovementChange: Movement}) {
  const viewport = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null), robot = useRef<HTMLDivElement>(null), tireMarks = useRef<HTMLDivElement>(null), distanceText = useRef<HTMLSpanElement>(null);
  const position = useRef(meters);
  const [initialMeters] = useState(meters);
  const [venueIndex, setVenueIndex] = useState(() => locateRobot(meters).index);
  const currentVenue = useRef(venueIndex);
  const paint = useRef<Paint | null>(null);
  const venue = venues[venueIndex];

  useLayoutEffect(() => {
    const el = viewport.current!;
    let width = 0, panel = 0;
    function draw(distance: number, speed = 0) {
      const {index, x} = locateRobot(distance);
      const positionX = x * panel;
      const courseWidth = panel * (1 + (venues.length - 1) * PANEL_STEP);
      const initialX = locateRobot(0).x * panel;
      const lead = width * 0.42;
      const anchor = lead - (lead - initialX) * Math.exp(-(positionX - initialX) / (width * 0.55));
      const cameraX = Math.max(0, Math.min(positionX - anchor, courseWidth - width));
      track.current!.style.transform = "translate3d(" + -cameraX + "px,0,0)";
      tireMarks.current!.style.left = Math.max(initialX, positionX - 460) + "px";
      tireMarks.current!.style.width = Math.max(0, Math.min(460, positionX - initialX)) + "px";
      const bob = speed ? Math.sin(positionX * 0.085) * Math.min(speed * 0.75, 1.7) : 0;
      robot.current!.style.transform = "translate3d(" + (positionX - cameraX) + "px," + bob + "px,0)";
      robot.current!.style.setProperty("--drive", Math.min(1, speed).toFixed(3));
      distanceText.current!.textContent = format(distance);
      if (index !== currentVenue.current) {
        currentVenue.current = index;
        setVenueIndex(index);
      }
    }
    function resize() {
      width = el.clientWidth;
      panel = Math.max(width, (el.clientHeight - 34) * 1.94);
      el.style.setProperty("--panel", panel + "px");
      draw(position.current);
    }
    paint.current = draw;
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    return () => { observer.disconnect(); paint.current = null; };
  }, []);

  useEffect(() => {
    const from = position.current, delta = meters - from;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function finish() {
      cancelAnimationFrame(frame);
      position.current = meters;
      paint.current?.(meters);
      onMovementChange(false);
    }
    if (!delta || reduced.matches) { finish(); return; }
    const duration = Math.min(3900, 1300 + Math.abs(delta) * 2.5);
    onMovementChange(true);
    const start = performance.now();
    function move(now: number) {
      const t = Math.min(1, (now - start) / duration);
      const ease = t * t * (3 - 2 * t);
      position.current = from + delta * ease;
      paint.current?.(position.current, 5 * t * (1 - t));
      if (t < 1) frame = requestAnimationFrame(move);
      else onMovementChange(false);
    }
    frame = requestAnimationFrame(move);
    const changeMotion = () => { if (reduced.matches) finish(); };
    reduced.addEventListener("change", changeMotion);
    return () => { cancelAnimationFrame(frame); reduced.removeEventListener("change", changeMotion); onMovementChange(false); };
  }, [meters, onMovementChange]);

  return <section className="circuitRun" aria-label="Your team's competition journey">
    <div className="driveView" ref={viewport}>
      <div className="movingWorld" ref={track} aria-hidden="true">
        {venues.map((v,i) => <div className={"worldArena" + (i ? " blended" : "")} key={v.id} style={{left:(i * PANEL_STEP * 100) + "%"}}><img src={arenaImage(v)} alt="" draggable="false"/></div>)}
        <div className="pitLane" style={{width:(100 + (venues.length - 1) * PANEL_STEP * 100) + "%"}}/>
        <div className="tireMarks" ref={tireMarks}/>
      </div>
      <div className="driveRobot" ref={robot} aria-hidden="true"><div className="botAssembly"><i className="driveShadow"/><img src="/circuit/2976.webp" alt=""/></div></div>
      <div className="raceHud"><div className="cameraStation"><small>FIELD {String(venueIndex+1).padStart(2,"0")} / 05</small><b>{venue.name}</b></div>
        <div className="odometer"><small>DISTANCE</small><b><span ref={distanceText}>{format(initialMeters)}</span> <em>m</em></b></div>
      </div>
    </div>
    <div className="runStrip"><span><Icon name="chip" size={15}/> TEAM 2976</span><span><b>{points}</b> PTS</span></div>
    <span className="readerOnly">{format(meters)} meters earned. {venues[locateRobot(meters).index].name}.</span>
  </section>;
}

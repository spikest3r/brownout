import { MAX_ANSWERS, normalize } from "./game.ts";
import { supplements } from "./brownout-catalog.ts";
import { generated } from "./generated-answers.ts";
import type { Question } from "./types.ts";

// Supplemental names for broad engineering prompts. Keep published editor banks intact;
// add the researched names at match time so open runs gain the additions too.
const additions: Record<string, [string, number, ...string[]][]> = {
  "Name a mechanism that turns rotary motion into linear motion.": [
    ["Acme screw",1,"acme lead screw","acme threaded rod"],
    ["Threaded rod and nut",0,"threaded rod","screw and nut","threaded shaft and nut"],
    ["Rack and pinion",0,"rack gear and pinion","pinion and rack"],
    ["Lead screw",0,"lead screw and nut","power screw"],
    ["Belt drive",1,"timing belt","belt and pulley","timing belt and pulley","belt driven linear slide"],
    ["Chain drive",2,"chain and sprocket","chain driven linear slide"],
    ["Winch",2,"cable and pulley","cable drum","spool and cable","winding drum"],
    ["Crank slider",1,"crank and slider","crankshaft and connecting rod","connecting rod and piston"],
    ["Cam and follower",1,"cam follower mechanism","cam driven slider"],
    ["Ball screw",2,"ball nut and screw","recirculating ball screw"],
    ["Scotch yoke",3,"scotch yoke mechanism"],
    ["Eccentric cam",3,"eccentric crank","eccentric and follower"],
    ["Roller screw",3,"planetary roller screw"],
    ["Linear actuator",2,"motorized linear actuator","electric linear actuator","screw actuator"],
    ["Screw jack",2,"mechanical screw jack","jackscrew"],
    ["Capstan drive",3,"capstan and cable"],
    ["Pinch roller",3,"friction roller drive","drive roller and rail"],
    ["Geneva mechanism",4,"geneva drive and slider"],
    ["Acme screw",1,"acme screw drive","acme threaded screw"],
    ["Lead screw",0,"threaded lead screw","lead screw actuator","rotating lead screw"],
    ["Ball screw",2,"ball screw actuator","ball screw drive","ball screw and nut"],
    ["Belt drive",1,"belt driven carriage","linear belt actuator","pulley and belt carriage"],
    ["Chain drive",2,"sprocket and chain carriage","chain driven carriage"],
    ["Crank slider",1,"crank and connecting rod","piston crank mechanism","connecting rod and slider"],
    ["Winch",2,"motor driven winch","motorized cable spool","rope drum","cable winding reel"],
    ["Cam and follower",1,"rotary cam and follower","cam and pushrod","cam driven plunger"],
    ["Rack and pinion",0,"rotating pinion on rack","rack and pinion actuator"],
    ["Barrel cam",3,"cylindrical cam","drum cam"],
    ["Grooved cam",3,"groove cam","slotted cam"],
    ["Face cam",3,"end cam","face cam and follower"],
    ["Disc cam",2,"plate cam","radial cam"],
    ["Trapezoidal screw",2,"trapezoidal lead screw","trapezoidal thread actuator"],
    ["Differential screw",4,"differential lead screw","differential screw drive"],
    ["Watt linkage",4,"watt straight line linkage"],
    ["Chebyshev linkage",4,"chebyshev straight line linkage"],
    ["Hoeken linkage",4,"hoeken straight line mechanism"],
    ["Hart inversor",4,"hart straight line linkage"],
    ["Hypocycloid mechanism",4,"hypocycloid straight line drive"],
  ],
  "Name a tool that can hold a workpiece still.": [
    ["Clamp",0,"workholding clamp","hold down clamp","hold-down clamp"],
    ["Vise",0,"bench vice","bench vise"],
    ["C-clamp",1,"g clamp","g-clamp"],
    ["Bar clamp",1,"sash clamp","pipe clamp","quick grip clamp","quick release clamp","trigger clamp"],
    ["Locking pliers",1,"vise grip","vice grips","locking grip pliers"],
    ["F-clamp",2,"f clamp","f style clamp"],
    ["Toggle clamp",2,"toggle hold down","over center clamp"],
    ["Drill press vise",2,"drill vise"],
    ["Collet",3,"collet chuck","collet fixture"],
    ["Chuck",3,"three jaw chuck","3 jaw chuck","four jaw chuck","4 jaw chuck","lathe chuck"],
    ["Magnetic chuck",3,"magnetic workholding chuck"],
    ["Vacuum chuck",4,"vacuum table","vacuum workholding table"],
    ["Spring clamp",2,"spring loaded clamp"],
    ["Machinist vise",2,"milling vise","machine vise","cnc vise"],
    ["Woodworking vise",1,"wood vise","woodwork vice"],
    ["Bench dog",2,"bench dogs","workbench dog"],
    ["Fixture plate",3,"workholding fixture","fixture"],
    ["T-slot clamp",3,"t slot clamp","strap clamp","step clamp"],
    ["Toe clamp",3,"toe hold down clamp"],
    ["Edge clamp",3,"side clamp"],
    ["Pneumatic clamp",4,"air clamp"],
    ["Hydraulic clamp",4,"hydraulic workholding clamp"],
    ["Hand screw clamp",2,"wooden handscrew clamp"],
    ["Corner clamp",2,"right angle clamp","miter clamp"],
    ["Vise",0,"workbench vice","workbench vise","mechanics vise"],
    ["Clamp",0,"clamping tool","workpiece clamp"],
    ["C-clamp",1,"c clamp","c shaped clamp"],
    ["Bar clamp",1,"bar type clamp","quick action clamp"],
    ["Toggle clamp",2,"horizontal toggle clamp","vertical toggle clamp"],
    ["Fixture plate",3,"workholding plate","machining fixture"],
    ["Vacuum chuck",4,"vacuum hold down","vacuum fixture plate"],
    ["Pneumatic clamp",4,"pneumatic hold down"],
    ["Hydraulic clamp",4,"hydraulic hold down"],
    ["Strap clamp",2,"strap hold down","strap style clamp"],
    ["Cam clamp",2,"cam action clamp","eccentric clamp"],
    ["Screw clamp",1,"screw hold down clamp"],
    ["Parallel clamp",2,"parallel jaw clamp","cabinet clamp"],
    ["One-handed clamp",1,"one hand clamp","trigger grip clamp"],
    ["Bench holdfast",3,"holdfast","hold fast clamp"],
    ["Miter vise",3,"angle vise","tilting vise"],
    ["Toolmaker vise",3,"precision vise","toolmakers vise"],
    ["Self-centering vise",4,"centering vise"],
    ["Rotary vise",3,"swivel vise"],
    ["V-block clamp",3,"v block clamp","v block with clamp"],
    ["Welding magnet",2,"magnetic welding holder","welding magnetic clamp"],
  ],
  "Name a component that can produce light.": [
    ["LED",0,"led light","led lamp","led bulb","diode light"],
    ["Light bulb",0,"incandescent lamp","filament bulb"],
    ["RGB LED",2,"color changing led","addressable led","neopixel","ws2812"],
    ["Laser diode",1,"laser module","laser emitter"],
    ["OLED",1,"oled display","organic led"],
    ["Neon lamp",1,"neon bulb","neon indicator"],
    ["Fluorescent tube",2,"fluorescent lamp","cfl","compact fluorescent lamp"],
    ["Electroluminescent panel",2,"electroluminescent wire","el wire","el sheet"],
    ["Seven-segment display",3,"seven segment led","7 segment led"],
    ["Xenon flash tube",3,"xenon lamp","xenon strobe"],
    ["Vacuum fluorescent display",4,"vacuum fluorescent tube"],
    ["Nixie tube",4,"nixie display"],
    ["Signal light",0,"indicator light","pilot light","status light","warning lamp"],
    ["LED strip",1,"led tape","led light strip","led ribbon"],
    ["Infrared LED",1,"ir led","infrared emitter"],
    ["UV LED",2,"ultraviolet led","uv light emitting diode"],
    ["LED matrix",2,"dot matrix led","led display matrix"],
    ["Halogen lamp",2,"halogen bulb"],
    ["Cold cathode fluorescent lamp",3,"ccfl","cold cathode lamp"],
    ["Sodium vapor lamp",4,"sodium lamp"],
    ["Metal halide lamp",4,"metal halide bulb"],
    ["LED",0,"discrete led","visible led"],
    ["RGB LED",2,"rgb light emitting diode","multicolor led"],
    ["LED strip",1,"light strip","addressable led strip"],
    ["Signal light",0,"signal lamp","panel indicator light","robot status light"],
    ["Light bulb",0,"electric bulb","incandescent light"],
    ["LED matrix",2,"led dot matrix","led array"],
    ["Seven-segment display",3,"seven segment display","numeric led display"],
    ["OLED",1,"organic light emitting display","oled screen"],
    ["Neon lamp",1,"neon glow lamp","neon indicator lamp"],
    ["Electroluminescent panel",2,"el lamp","electroluminescent sheet"],
    ["Fluorescent tube",2,"fluorescent light","fluorescent bulb"],
    ["Laser diode",1,"laser light module","laser diode module"],
    ["UV LED",2,"ultraviolet light emitting diode"],
    ["Infrared LED",1,"infrared light emitting diode","ir emitter diode"],
    ["COB LED",2,"chip on board led","cob led module"],
    ["LED light bar",1,"led bar graph","led bar"],
    ["LED beacon",2,"flashing beacon","warning beacon"],
    ["LED ring",2,"ring light led","led halo"],
    ["Laser tube",4,"helium neon laser tube","he ne laser tube"],
    ["MicroLED display",4,"micro led display","microled"],
    ["Plasma display panel",4,"plasma display","pdp"],
  ],
  "Name a type of bearing.": [
    ["Ball bearing",0,"radial ball bearing","deep groove ball bearing","deep groove bearing"],
    ["Roller bearing",0,"rolling element bearing"],
    ["Bushing",0,"bronze bushing","sleeve bushing","oil impregnated bushing"],
    ["Thrust bearing",1,"thrust ball bearing","axial bearing"],
    ["Needle bearing",1,"needle roller","needle roller bearing"],
    ["Linear bearing",1,"linear ball bearing","linear bushing","linear motion bearing"],
    ["Tapered roller bearing",2,"taper roller bearing","tapered bearing"],
    ["Spherical bearing",2,"spherical roller bearing","spherical plain bearing"],
    ["Angular contact bearing",3,"angular contact ball bearing"],
    ["Flanged bearing",2,"flange bearing","flanged ball bearing"],
    ["Air bearing",3,"aerostatic bearing","air cushion bearing"],
    ["Magnetic bearing",3,"maglev bearing"],
    ["Cylindrical roller bearing",2,"cylindrical bearing"],
    ["Self-aligning ball bearing",2,"self aligning bearing"],
    ["Pillow block bearing",2,"pillow block","mounted bearing","bearing block"],
    ["Thrust needle bearing",3,"needle thrust bearing"],
    ["Slewing bearing",4,"slewing ring","turntable bearing"],
    ["Ceramic bearing",3,"ceramic ball bearing"],
    ["Hydrodynamic bearing",4,"fluid film bearing","journal bearing"],
    ["Hydrostatic bearing",4,"hydrostatic fluid bearing"],
    ["Ball bearing",0,"single row ball bearing","double row ball bearing"],
    ["Roller bearing",0,"radial roller bearing","rolling bearing"],
    ["Bushing",0,"plain sleeve bearing","bronze sleeve bearing"],
    ["Thrust bearing",1,"axial ball bearing","ball thrust bearing"],
    ["Needle bearing",1,"needle bearing assembly","needle roller assembly"],
    ["Linear bearing",1,"linear ball bushing","linear guide bearing"],
    ["Tapered roller bearing",2,"taper roller","conical roller bearing"],
    ["Spherical bearing",2,"spherical roller","self aligning roller bearing"],
    ["Angular contact bearing",3,"angular contact ball","angular bearing"],
    ["Cylindrical roller bearing",2,"cylindrical roller","straight roller bearing"],
    ["Slewing bearing",4,"slew bearing","slewing ring bearing"],
    ["Cam follower bearing",3,"stud type track roller","cam follower","track roller bearing"],
    ["Yoke-type track roller",3,"yoke roller","track roller"],
    ["Toroidal roller bearing",4,"carb bearing","carb toroidal bearing"],
    ["Self-aligning ball bearing",2,"self aligning ball bearing"],
    ["Drawn cup needle bearing",3,"drawn cup needle roller"],
    ["Full complement bearing",3,"full complement roller bearing"],
    ["Four-point contact bearing",4,"four point contact ball bearing"],
    ["Split bearing",3,"split roller bearing","split ball bearing"],
    ["Rod end bearing",2,"heim joint","rod end","spherical rod end"],
    ["Insert bearing",2,"bearing insert","mounted insert bearing"],
    ["Flanged bearing",2,"flanged bearing unit","flange mounted bearing"],
  ],
  "Name a tool for measuring a length or diameter.": [
    ["Ruler",0,"steel rule","straight ruler","measuring rule"],
    ["Tape measure",0,"tape","measuring tape","retractable tape measure"],
    ["Calipers",0,"vernier calipers","digital calipers","dial calipers","caliper"],
    ["Micrometer",1,"outside micrometer","micrometer screw gauge","digital micrometer"],
    ["Bore gauge",2,"dial bore gauge","inside bore gauge","bore gage"],
    ["Height gauge",2,"height gage","digital height gauge"],
    ["Feeler gauge",2,"feeler gage","thickness gauge"],
    ["Telescoping gauge",3,"telescopic gauge","telescoping bore gauge"],
    ["Gauge blocks",3,"gage blocks","slip gauges","jo blocks"],
    ["Laser distance meter",3,"laser rangefinder","laser tape measure"],
    ["Coordinate measuring machine",4,"coordinate measuring machine"],
    ["Optical comparator",4,"profile projector","shadowgraph"],
    ["Depth gauge",1,"depth gage","depth micrometer","depth caliper"],
    ["Inside micrometer",2,"internal micrometer"],
    ["Dial indicator",2,"dial gauge","digital indicator","test indicator"],
    ["Measuring wheel",1,"surveyors wheel","distance wheel","trundle wheel"],
    ["Trammel points",2,"beam compass","trammel"],
    ["Pin gauge",3,"pin gage","gauge pin"],
    ["Ultrasonic thickness gauge",4,"ultrasonic thickness meter"],
    ["Laser micrometer",4,"optical micrometer"],
    ["Ruler",0,"measuring ruler","engineering ruler"],
    ["Tape measure",0,"measuring tape","tape rule"],
    ["Calipers",0,"vernier caliper","digital caliper","dial caliper"],
    ["Micrometer",1,"micrometer caliper","outside micrometer caliper"],
    ["Bore gauge",2,"inside diameter gauge","dial bore gage"],
    ["Height gauge",2,"height measuring gauge","vernier height gauge"],
    ["Depth gauge",1,"depth measurement gauge","dial depth gauge"],
    ["Inside micrometer",2,"inside diameter micrometer","three point bore micrometer"],
    ["Dial indicator",2,"dial test indicator","plunger indicator"],
    ["Measuring wheel",1,"measuring distance wheel","surveyor wheel"],
    ["Laser distance meter",3,"laser distance measurer","laser measuring tool"],
    ["Gauge blocks",3,"precision gauge blocks","gauge block set"],
    ["Ultrasonic thickness gauge",4,"ultrasonic wall thickness gauge"],
    ["Pin gauge",3,"precision pin gauge","plug gauge pin"],
    ["Thread micrometer",3,"screw thread micrometer","thread measuring micrometer"],
    ["Tube micrometer",3,"tubing micrometer","tube wall micrometer"],
    ["Ball micrometer",3,"ball anvil micrometer"],
    ["Blade micrometer",3,"blade anvil micrometer"],
    ["Groove micrometer",3,"groove depth micrometer"],
    ["Three-point bore gauge",4,"three point internal micrometer","borematic"],
    ["Digital depth caliper",2,"depth calipers","depth vernier caliper"],
  ],
};

// True when a prompt has hand-researched supplements (the generator skips these).
export function hasHandAdditions(prompt: string): boolean {
  return Object.hasOwn(additions, prompt);
}

// A starter bank is expanded on the server. Keep hand-edited rounds exact, including
// deletions. Resolve every alias back to its original answer before adding new forms.
export function expandAnswers(q: Question): Question {
  if (q.answersExplicit) return q;
  const { extras, curated, family } = supplements(q);
  const hand = Object.hasOwn(additions, q.prompt) ? additions[q.prompt] : [];
  const automatic = !curated && Object.hasOwn(generated, q.prompt) ? generated[q.prompt] : [];
  if (!hand.length && !automatic.length && !extras.length) return q;

  const answers = q.answers.map(a => ({ ...a, aliases: [...a.aliases] }));
  const owners = new Map(answers.flatMap(a => [a.name, ...a.aliases].map(s => [normalize(s), a] as const)));
  function alias(answer: Question["answers"][number], value: string) {
    const key = normalize(value);
    if (!key || owners.has(key) || value.length > 100 || answer.aliases.length >= 30) return;
    answer.aliases.push(value);
    owners.set(key, answer);
  }
  for (const [name, tier, ...aliases] of [...hand, ...automatic, ...extras]) {
    const key = normalize(name);
    let target = owners.get(key);
    if (!target) {
      if (answers.length >= MAX_ANSWERS) continue;
      target = { name, tier, aliases: [] };
      owners.set(key, target);
      answers.push(target);
    }
    for (const value of aliases) alias(target, value);
  }

  // Only omit a known head noun on a prompt asking specifically for that noun.
  const noun = headNouns.get(family);
  const check = family === "Name a pre-match robot check.";
  const spare = family === "Name an item a pit crew should pack for competition.";
  for (const a of answers) {
    const name = a.name.toLowerCase();
    if (noun) {
      const suffix = " " + noun;
      if (name.endsWith(suffix)) {
        const short = name.slice(0, -suffix.length);
        if (short.length >= 3 && !/^\d+$/.test(short)) alias(a, short);
      } else if (!name.includes(noun) && !/\d/.test(name)) {
        alias(a, name + suffix);
      }
    }
    if (q.category === "Awards") {
      const short = name.replace(/^first /, "").replace(/ award$/, "");
      alias(a, short);
      alias(a, short + " award");
      alias(a, "FIRST " + short + " award");
    }
    if (check) {
      alias(a, "check " + name);
      alias(a, "check the " + name);
      alias(a, "checking " + name);
      alias(a, name + " check");
    }
    if (spare && !name.startsWith("spare ")) alias(a, "spare " + name);
    if (name.includes("aluminum")) alias(a, name.replace("aluminum", "aluminium"));
    if (name.includes("color")) alias(a, name.replace("color", "colour"));
    if (name.includes("fiber")) alias(a, name.replace("fiber", "fibre"));
    if (name.includes("center")) alias(a, name.replace("center", "centre"));
  }
  return { ...q, answers };
}

const headNouns = new Map([
  ["Name a drill bit or driver bit you could use in a robotics workshop.", "bit"],
  ["Name a type of bearing.", "bearing"],
  ["Name a type of 3D printer filament.", "filament"],
  ["Name a type of gear.", "gear"],
  ["Name a screw drive shape.", "drive"],
  ["Name a common CAD sketch constraint.", "constraint"],
  ["Name a type of wheel used on a mobile robot.", "wheel"],
  ["Name a drivetrain layout or wheel arrangement.", "drive"],
  ["Name a type of robot wheel.", "wheel"],
  ["Name a kind of motor used in robotics.", "motor"],
]);

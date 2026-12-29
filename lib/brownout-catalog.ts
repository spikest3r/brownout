import { vocabulary, type Supplement } from "./brownout-vocabulary.ts";
import { questionBank, familyOf } from "./question-bank.ts";
import { regionalAnswers } from "./regional-questions.ts";
import type { Question } from "./types.ts";

const seasons = {
  FRC: { first: 1992, titles: [
    "Maize Craze", "Rug Rage", "Tower Power", "Ramp 'n Roll", "Hexagon Havoc",
    "Toroid Terror", "Ladder Logic", "Double Trouble", "Co-Opertition FIRST", "Diabolical Dynamics",
    "Zone Zeal", "Stack Attack", "FIRST Frenzy: Raising the Bar|FIRST Frenzy|Raising the Bar",
    "Triple Play", "Aim High", "Rack 'n Roll", "FIRST Overdrive", "Lunacy", "Breakaway",
    "Logomotion", "Rebound Rumble", "Ultimate Ascent", "Aerial Assist", "Recycle Rush",
    "FIRST Stronghold", "STEAMWORKS", "FIRST Power Up", "Destination: Deep Space|Deep Space",
    "Infinite Recharge", "Infinite Recharge", "Rapid React", "Charged Up", "Crescendo",
    "Reefscape", "REBUILT"
  ] },
  // https://ftc-resources.firstinspires.org/ftc/archive
  FTC: { first: 2005, titles: [
    "Half-Pipe Hustle", "Hangin' A Round", "Quad Quandary", "Face Off", "Hot Shot",
    "Get Over It", "Bowled Over", "Ring It Up", "Block Party", "Cascade Effect",
    "RES-Q|Rescue", "Velocity Vortex", "Relic Recovery", "Rover Ruckus", "Skystone",
    "Ultimate Goal", "Freight Frenzy", "PowerPlay", "Centerstage", "Into the Deep", "Decode", "BIOBUZZ"
  ] },
  // https://www.firstinspires.org/resources/library/fll/past-challenges
  FLL: { first: 1999, titles: [
    "FIRST Contact", "Volcanic Panic", "Arctic Impact", "City Sights", "Mission Mars", "No Limits",
    "Ocean Odyssey", "Nano Quest", "Power Puzzle", "Climate Connections", "Smart Move",
    "Body Forward", "Food Factor", "Senior Solutions", "Nature's Fury", "World Class", "Trash Trek",
    "Animal Allies", "Hydro Dynamics", "Into Orbit", "City Shaper", "RePLAY", "Cargo Connect",
    "Superpowered", "Masterpiece", "Submerged", "Unearthed", "BIOGLOW"
  ] }
};
type League = keyof typeof seasons;
function games(league: League, start = 1992, end = 2026): Supplement[] {
  const { titles, first } = seasons[league];
  const result: Supplement[] = [];
  titles.forEach((title, index) => {
    const year = first + index;
    if (year < start || year > end) return;
    const [name, ...aliases] = title.split("|");
    const short = name.replace(/^FIRST /i, "");
    for (const term of new Set([name, short, ...aliases])) {
      aliases.push(term, term.startsWith("FIRST ") ? term : "FIRST " + term, league + " " + term, term + " " + league,
        year + " " + term, term + " " + year, league + " " + year + " " + term,
        year + " " + league + " " + term, term + " " + league + " " + year);
      if (league !== "FRC") aliases.push(year + "-" + (year + 1) + " " + term, term + " " + year + "-" + (year + 1));
    }
    result.push([name, year < 2005 ? 4 : year < 2015 ? 3 : year < 2020 ? 2 : 1, ...aliases]);
  });
  return result;
}

const scoped = new Map<string, Supplement[]>([
  ["Name a FIRST robotics game or LEGO League Challenge theme.", [...games("FRC"), ...games("FTC"), ...games("FLL")]],
  ["Name a FIRST Tech Challenge game from 2015–16 through 2024–25.", games("FTC", 2015, 2024)],
  ["Name a FIRST LEGO League Challenge season from 2015–16 through 2024–25.", games("FLL", 2015, 2024)],
  ["Name an FRC game from 2015 through 2026.", games("FRC", 2015)],
  ["Name a recent FIRST Robotics Competition season title.", games("FRC", 2015)],
  ["Name an FRC game that came before or during REBUILT.", games("FRC")],
  ["Name an FTC game from 2015 through 2026.", games("FTC", 2015)],
  ["Name a FIRST Tech Challenge season title.", games("FTC")],
  ["Name a recent FTC game that a student could have played.", games("FTC", 2015)],
  ["Name an FLL Challenge theme from 2015 through 2026.", games("FLL", 2015)],
  ["Name a FIRST LEGO League Challenge season title.", games("FLL")],
  ["Name a recent LEGO League Challenge theme.", games("FLL", 2015)],
  ...regionalAnswers,
]);

// Broader wording includes Leadership honorees and the Woodie Flowers recipient's team.
// https://www.firstinspires.org/community-blog/2026-congratulations-to-our-championship-award-winners
const leadership = questionBank.find(q => q.prompt === "Name a team number connected to a 2026 Championship FIRST Leadership Award recipient.")!.answers;
for (const prompt of ["Name a team number honored at the 2026 FRC Championship.", "Name a team that received a championship-level honor in 2026."]) {
  scoped.set(prompt, [...leadership.map<Supplement>(a => [a.name, a.tier]), ["4499", 3, "The Highlanders"]]);
}

const topics = {
  bits: "Name a drill bit or driver bit you could use in a robotics workshop.",
  bearings: "Name a type of bearing.",
  numbers: "Name a way to represent a number in computer code.",
  drives: "Name a screw drive shape.",
  friction: "Name a way to reduce friction in a robot mechanism.",
  fasteners: "Name a fastener a robot team might stock.",
  stock: "Name a robot frame material.",
  tools: "Name a hand tool used to assemble a robot.",
  prototypes: "Name a material used to prototype a robot mechanism.",
  pit: "Name an item a pit crew should pack for competition.",
};
const hardware = new Map<string, Supplement[]>();
function part(prompts: string[], name: string, tier: number, ...aliases: string[]) {
  for (const prompt of prompts) {
    const list = hardware.get(prompt) ?? [];
    list.push([name, tier, ...aliases]);
    hardware.set(prompt, list);
  }
}

// Keep sizes as aliases of the corresponding design where size is not what was asked.
for (const [drive, sizes, code] of [
  ["Phillips", ["00","0","1","2","3","4"], "PH"],
  ["Pozidriv", ["0","1","2","3","4"], "PZ"],
  ["Torx", ["5","6","7","8","9","10","15","20","25","27","30","40","45","50","55","60"], "T"],
  ["Square", ["0","1","2","3"], "SQ"],
] as const) {
  for (const size of sizes) {
    const label = code + size;
    part([topics.bits], label + " bit", 1, label, drive + " " + size + " bit", size + " " + drive, drive + " " + size);
    part([topics.drives], drive, 1, label, drive + " " + size);
    part([topics.tools,topics.pit], drive + " screwdriver", 1, label + " screwdriver", label + " driver");
  }
}
for (let n = 1; n <= 80; n++) {
  part([topics.bits], "#" + n + " drill bit", 1, "number " + n + " bit", "number " + n + " drill bit", "#" + n + " bit");
}
for (let n = 5; n <= 130; n++) {
  const d = n / 10 + " mm";
  part([topics.bits], d + " drill bit", 1, d + " twist drill", d + " bit", d + " drill");
}
for (const size of ["M2","M2.5","M3","M4","M5","M6","M8","M10","M12","#4-40","#6-32","#8-32","#10-24","#10-32","1/4-20","5/16-18","3/8-16"]) {
  const simple = size.replace(/-.*/, "");
  for (const kind of ["screw","bolt","nut","washer","socket head cap screw","button head screw","flat head screw",
    "machine screw","set screw","hex nut","locknut","flat washer","lock washer","standoff","threaded insert","threaded rod"]) {
    if (size.includes("-") && kind.includes("washer")) continue;
    part([topics.fasteners,topics.pit], size + " " + kind, 1, kind + " " + size,
      ...(size.includes("-") ? [simple + " " + kind] : []));
  }
  part([topics.tools,topics.pit], size + " tap", 2, "tap " + size);
}
for (const size of ["1.5","2","2.5","3","4","5","6","7","8","9","10","11","12","13","14","15","16","17","18","19","20","21","22","24","27","30","32"]) {
  const d = size + " mm";
  for (const tool of Number(size) < 4 ? ["hex key","hex driver"] :
    ["socket","deep socket","wrench","combination wrench","box end wrench","open end wrench","ratcheting wrench","spanner"]) {
    part([topics.tools,topics.pit], d + " " + tool, 1, tool + " " + d);
  }
  if (Number(size) <= 10) {
    part([topics.tools,topics.pit], d + " hex key", 1, d + " allen wrench", d + " allen key", d + " hex wrench");
    part([topics.bits], d + " hex bit", 1, d + " allen bit");
  }
}
for (const type of ["socket head cap screw","hex bolt","flat head screw","button head screw","washer","lock washer","hex nut","locknut","machine screw","rivet","threaded rod","spacer","standoff"]) {
  for (const metal of ["steel","stainless steel","aluminum","brass"]) {
    part([topics.fasteners,topics.pit], metal + " " + type, 1);
  }
}
for (const series of ["60","62","63","68","69"]) {
  for (let bore = 0; bore <= 12; bore++) {
    const id = series + String(bore).padStart(2, "0");
    part([topics.bearings,topics.friction], id + " bearing", 2, id, id + "ZZ", id + " 2RS", id + " ball bearing", id + "ZZ bearing", id + " 2RS bearing");
  }
}
for (const [material, grades] of [
  ["Aluminum", ["1100","2011","2024","3003","5052","5083","6061","6063","7075","6061 T6","7075 T6","2024 T3","5052 H32"]],
  ["Steel", ["1018","1020","1045","4130","4140","4340"]],
  ["Stainless steel", ["303","304","316","316L","17-4 PH"]]
] as const) {
  for (const grade of grades) {
    part([topics.stock,topics.prototypes], grade + " " + material, 2, grade, material + " " + grade);
    for (const shape of ["plate","sheet","bar","round bar","flat bar"]) {
      part([topics.stock,topics.prototypes], grade + " " + material + " " + shape, 2, grade + " " + shape);
    }
  }
}
for (const bits of [8,16,32,64,128]) {
  for (const sign of ["signed","unsigned"]) {
    const prefix = sign === "unsigned" ? "u" : "";
    part([topics.numbers], sign + " " + bits + " bit integer", 1, prefix + "int" + bits, prefix + "int" + bits + "_t", (prefix || "i") + bits);
  }
}

// Fractional inch tooling, letter drills, and wrench sizes used in US shops.
for (const letter of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
  part([topics.bits], "Letter " + letter + " drill bit", 2, "letter " + letter + " bit", letter + " drill bit");
}
for (let n = 1; n <= 64; n++) {
  let numerator = n, denominator = 64;
  while (numerator % 2 === 0 && denominator > 1) { numerator /= 2; denominator /= 2; }
  const fraction = denominator === 1 ? "1" : numerator + "/" + denominator;
  const label = fraction + " inch ";
  part([topics.bits], label + "drill bit", 1, fraction + " drill bit", fraction + " bit", label + "bit");
  if (denominator <= 16) {
    for (const kind of ["spade bit","Forstner bit","brad point bit","auger bit","masonry bit"]) {
      if (n >= 16) part([topics.bits], label + kind, 2, fraction + " " + kind);
    }
    if (n >= 16) {
      for (const kind of ["socket","deep socket","wrench","combination wrench","box end wrench","open end wrench","ratcheting wrench","nut driver"]) {
        part([topics.tools,topics.pit], label + kind, 1, fraction + " " + kind, kind + " " + fraction);
      }
    }
  }
  if (n <= 32 && (denominator <= 16 || [3,5,7,9,11,13].includes(n))) {
    part([topics.tools,topics.pit], label + "hex key", 1, fraction + " hex key", fraction + " allen wrench", fraction + " allen key");
    part([topics.bits], label + "hex bit", 1, fraction + " hex bit", fraction + " allen bit");
  }
}
for (const diameter of ["M3","M4","M5","M6","M8"]) {
  for (const length of [8,10,12,16,20,25,30,35,40,45,50]) {
    if (Number(diameter[1]) > length / 1.5) continue;
    const size = diameter + "x" + length;
    for (const kind of ["socket head cap screw","button head screw","flat head screw","bolt"]) {
      part([topics.fasteners], size + " " + kind, 1, size + "mm " + kind, kind + " " + size);
    }
  }
}
for (const alloy of ["6061","6063","7075","2024","5052","6061 T6","7075 T6"]) {
  for (const form of ["angle","channel","extrusion","tube","square tube","round tube","rectangular tube","hex bar","rod","square bar"]) {
    part([topics.stock,topics.prototypes], alloy + " aluminum " + form, 2, alloy + " " + form, alloy + " aluminium " + form);
  }
}
for (const material of ["polycarbonate","acrylic","HDPE","UHMW","acetal","Delrin","nylon","PVC","ABS","polypropylene","PETG","polystyrene","carbon fiber","fiberglass","wood","brass","copper","titanium","stainless steel","aluminum","steel"]) {
  for (const form of ["sheet","plate","bar","strip","rod","tube","block","round stock"]) {
    part([topics.stock,topics.prototypes], material + " " + form, 1);
  }
}
for (const species of ["birch","maple","pine","oak","poplar","basswood","balsa","spruce","cedar","walnut","beech","cherry","mahogany","ash","hickory"]) {
  for (const form of ["wood","board","plywood","dowel","strip"]) {
    part([topics.prototypes], species + " " + form, 2);
  }
}

for (const size of ["1.5","2","2.5","3","4","5","6","8","10"]) {
  for (const style of ["T handle hex key","ball end hex key","L key","hex socket","hex screwdriver"]) {
    part([topics.tools,topics.pit], size + " mm " + style, 1, style + " " + size + " mm");
  }
}
for (const size of ["10","15","20","25","27","30","40","45","50"]) {
  for (const style of ["Torx key","Torx socket","Torx wrench","Torx driver"]) {
    part([topics.tools,topics.pit], "T" + size + " " + style, 1, style + " T" + size);
  }
}
for (const size of [3,4,5,6,8,10,12]) {
  for (const style of ["masonry bit","brad point bit","carbide drill bit","cobalt drill bit","wood drill bit","HSS drill bit"]) {
    part([topics.bits], size + " mm " + style, 1, style + " " + size + " mm");
  }
}
for (const material of ["aluminum","steel","stainless steel","brass","carbon fiber","fiberglass","PVC","polycarbonate","acrylic","titanium","nylon","copper"]) {
  for (const shape of ["square tube","rectangular tube","round tube","angle","channel","flat bar","square bar","round bar","tube stock"]) {
    part([topics.stock], material + " " + shape, 1);
  }
}

// Restrict alternate wordings that ask for a narrower subset than the main prompt.
const specific = new Map<string, string>([
  ["Name a mechanism used to feed a shooter.","Conveyor|conveyor belt;Feeder;Indexer;Hopper feed;Gravity feed;Roller;Powered roller;Wheel;Pinch roller;Feed wheel;Compliant wheel;Feeder wheel;Feeder motor;Kicker wheel;Kicker roller;Accelerator;Transfer roller;Intake roller;Belt;Chain;Rollers;Spinner;Pusher;Piston;Flipper;Catapult;Screw conveyor;Chain drive;Belt drive;Wheel conveyor;Gravity chute;Ramp;Scoop;Arm;Flywheel;Rotary feeder;Carousel;Rotating drum;Paddle;Air cylinder;Pneumatics;Linear actuator;Servo;Spring loaded gate;Star wheel;Ball feeder;Ball indexer;Elevator"],
  ["Name a statistic that helps an alliance choose a partner.","OPR|offensive power rating;DPR|defensive power rating;CCWM;EPA|expected points added;Average points;Average score;Points per match;Total points;Ranking score;Rank;Win rate;Wins;Losses;Win percentage;Auto score;Auto success rate;Auto accuracy;Auto average;Auto consistency;Auto leave rate;Auto game pieces;Teleop average;Teleop score;Endgame average;Endgame success;Average cycle time;Number of cycles;Cycles;Cycle count;Accuracy;Shooting accuracy;Miss rate;Shots made;Shots attempted;Points per cycle;Fuel scored;Fuel per second;Game pieces scored;Coral scored;Algae scored;Notes scored;Climb time;Climb rate;Climb level;Climb percentage;Parking rate;Foul rate;Penalty points;Penalties;Yellow cards;Red cards;Reliability;Uptime;Failure rate;Disconnects;Breakdown rate;Consistency;Defense rating;Driver skill;Speed;Scoring rate;Scoring speed;Intake speed;Assists;Scoring average;Peak score;Highest score;Match points;Scoring efficiency;Average defense time;Average fuel scored;Average climb time"],
  ["Name a fault that might cause intermittent robot power.","Loose wire;Loose connection;Loose terminal;Bad connection;Battery disconnect;Loose battery;Loose battery cable;Broken battery lead;Unplugged battery;Loose ground;Poor ground;Bad ground;Dead battery;Weak battery;Battery sag;Voltage drop;Voltage sag;Brownout;Brown out condition;Battery failure;Bad battery;Low voltage;Low battery voltage;Loose power cable;Intermittent short;Short;Loose contact;Broken connection;Loose Anderson connector;Bad Anderson connector;Loose Powerpole;Melted connector;Damaged connector;Bad breaker;Loose breaker;Overcurrent;Overload;Overheating;Faulty switch;Damaged cable;Loose lug;Bad solder joint;Cold solder joint;Frayed wire;Damaged wire;Loose screw;Bad cable;Failing battery;Loose fuse;Pinched wire;Cut wire;Faulty crimp;Loose crimp;Power loss;Tripped circuit breaker"],
  ["Name something a team might tune on a shooter.","Wheel speed|RPM|launch speed;Hood angle;Flywheel speed;Velocity;Angle;Backspin;Spin;Feed speed;Feed rate;Wheel diameter;Exit velocity;Motor speed;Hood position;Motor voltage;Voltage;PID;PID gains;P gain;I gain;D gain;Feedforward;Current limit;Acceleration;Timing;Release point;Shooter angle;Turret angle;Distance;Target distance;Shot distance;Trajectory;Air pressure;Spring tension;Belt tension;Shot timing;Compression distance;Wheel spacing;Hood gap;Wheel material;Flywheel mass;Flywheel inertia;Ramp rate;Motor power;Setpoint;Top wheel speed;Bottom wheel speed;Spin up time;Shooting power;Shooter speed;Feeder speed"],
  ["Name something a team might crimp onto a wire.","Ring lug;Cable lug;Lug;Wire terminal;Terminal;Connector;Crimp terminal;Quick disconnect;Blade terminal;Fork terminal;Pin terminal;Butt connector;Splice;Butt splice;Wire ferrule;Bootlace ferrule;Insulated terminal;Uninsulated terminal;Powerpole contact;Anderson contact;SB50 contact;JST pin;Dupont pin;Molex pin;Servo pin;Socket contact;Crimp pin;Crimp sleeve;Copper lug;Battery lug;Flag terminal;Male spade;Female spade;Bullet terminal;Wire end sleeve;Spade lug;Cable end;Faston;BNC connector;Coaxial connector"],
  ["Name a component that supports a moving shaft or carriage.","Bearing;Pillow block;Bearing block;Bearing housing;Bushing;Cam roller;Track roller;Rail;Guide;Shaft support;Bearing mount;Flanged bearing;Mounted bearing;V wheel;Guide roller;Bronze bushing;Slide;Slide rail;Ball bushing;Pillow block bearing;Linear guide;Linear carriage;Thrust washer;Idler roller;Carriage bearing;Sleeve;Plain bearing;Journal bearing;Ball screw;Shaft bracket;Shaft mount;Linear shaft;Guide rod;Track;Drawer slide;Dovetail slide;Angular contact bearing;Radial bearing;Spherical bearing;Air bearing;Magnetic bearing"],
  ["Name hardware that can rotate a robot manipulator.","Servo;Servo motor;DC motor;Brushless motor;Rotation motor;Rotary actuator;Stepper motor;Linear actuator;Air cylinder;Piston;Pneumatic cylinder;Rotary cylinder;Rotary joint;Turntable;Turret;Pivot motor;Wrist motor;Drive shaft;Axle;Coupling;Coupler;Hub;Ring gear;Spur gear;Gear;Bevel gear;Worm gear;Planetary gearbox;Planetary gear;Timing belt;Chain drive;Belt drive;Gear train;Gear motor;Rack and pinion;Linkage;Crank;Four bar;Pinion;Drive wheel;Friction wheel;Drive roller;Kraken X60;NEO;Falcon 500;CIM"],
  ["Name hardware that raises a robot carriage.","Winch motor;Lifting cable;String;Rope;Dyneema;Strap;Lifting belt;Lift chain;Belt drive;Linear actuator;Piston;Air cylinder;Hydraulic cylinder;Pneumatic cylinder;Gas spring;Constant force spring;Counterweight;Rack and pinion;Lead screw;Ball screw;Screw jack;Threaded rod;Chain drive;Timing belt;Lifting motor;Drive sprocket;Spool;Cable drum;Hoist;Block and tackle;Scissor lift;Linkage;Crank;Spring;Elevator motor;Cascade rigging;Continuous rigging;Capstan;Pulley system;Surgical tubing;Bungee cord"],
  ["Name a mechanical component that transfers power to a robot wheel.","DC motor;Drive motor;Wheel hub;Drive shaft;Jackshaft;Chain drive;Belt drive;Timing belt;V belt;Roller chain;Drive sprocket;Drive pulley;Driven pulley;Toothed belt;HTD belt;Hex shaft;Keyed shaft;Live axle;Wheel axle;Drive gear;Spur gear;Bevel gear;Planetary gearbox;Pinion;Pinion gear;Gear train;Motor shaft;Output shaft;Spline;Splined shaft;Universal joint;CV joint;Clutch;Coupling;Flexible coupling;Rigid coupling;Differential;Friction wheel;Friction roller;Torque tube;Wheel pulley;Wheel sprocket"],
  ["Name a part that could pull a game piece into a robot.","Intake wheel;Flex wheel;Compliant roller;Intake roller;Powered roller;Rubber roller;Grip wheel;Vectored wheel;Omni wheel;Roller wheel;Gripper;Claw;Pinch roller;Conveyor;Conveyor belt;Paddle;Suction cup;Vacuum;Vacuum pump;Magnet;Electromagnet;Intake belt;Roller motor;Intake motor;Hook;Arm;Rubber band;Sweeper;Flap;Flapper;Wheel;Tire;Noodle;Silicone tubing;Rubber wheel;Foam wheel;Sweeper roller;Foam roller;Collector;Feeder;Chain drive;Belt drive;Grabbing arm;Rotating brush"],
  ["Name hardware used to launch a game piece from a robot.","Shooter;Catapult;Slingshot;Cannon;Pneumatic cannon;Air cannon;Throwing arm;Launcher;Kicker;Piston;Pneumatic cylinder;Air cylinder;Spring;Surgical tubing;Bungee cord;Elastic band;Rubber band;Linear actuator;Flywheel shooter;Shooter wheel;Wheel;Compliant wheel;Drive wheel;Rubber wheel;Compression wheel;Spinning wheel;Dual flywheel;Shooter motor;DC motor;Brushless motor;Accelerator wheel;Roller shooter;Puncher;Plunger;Ramp;Barrel;Ramp shooter;Rotating arm;Kicker wheel;Punch mechanism;Compressed air"],
  ["Name a component a team might use to lift its robot.","Winch motor;Climbing hook;Rope;Strap;Chain drive;Drive motor;Lift motor;Climb motor;Elevator;Climber;Claw;Arm;Telescoping arm;Linear actuator;Piston;Pneumatic cylinder;Air cylinder;Hydraulic cylinder;Lead screw;Ball screw;Gas spring;Spring;Rack and pinion;Screw jack;Block and tackle;Winch drum;Spool;Drum;Gear;Gear train;Planetary gearbox;Worm gear;Belt;Timing belt;Grappling hook;Climbing strap;Steel cable;Dyneema;Bar;Latch mechanism;Lifting mechanism;Hoist;Lever;Scissor lift"],
  ["Name a component connecting a motor to another rotating part.","Motor shaft;Hex shaft;Output shaft;Drive shaft;Jackshaft;Drive pulley;Gear train;Clutch;Drive belt;Drive chain;Hub;Motor hub;Pinion;Pinion gear;Spur gear;Motor pulley;Chain drive;Belt drive;V belt;Timing pulley;Drive sprocket;Roller chain;Motor sprocket;Shaft coupling|coupling;Flexible coupler;Rigid coupler;Clamp coupling;Oldham coupling;Jaw coupling;Spider coupling;Flange coupling;Shaft adapter;Gear motor;Planetary gearbox;Planetary gear;CV joint;Spline shaft;Shear pin;Set screw;Keyway;Hex hub;Drive adapter;Motor adapter"],
  ["Name data a robot could log during a match.","Voltage;Current;Speed;Acceleration;Yaw;Pitch;Roll;Encoder ticks;Sensor readings;Temperature;Motor temperature;Pose;Odometry;Power;Gyro angle;Arm position;Wheel speed;Robot speed;Position;Distance;Errors;Faults;Brownouts;Events;Driver inputs;Joystick data;Button presses;Game piece count;Air pressure;Match number;Alliance color;Alliance score;Time;Robot state;Command state;Mode;CAN errors;Joystick position;Loop time;CPU usage;Memory usage;Controller inputs;Vision data;Camera frames;Target angle;Heading;Motor voltage;Motor output;Motor speed;Shooter RPM;Target distance;Setpoint;PID error;Battery current;Latency;Network traffic;Autonomous path;Path error;Climb height;Match phase;Enabled state"],
  ["Name a place represented by an FRC district in 2026.","Washington|WA;Oregon|OR;Idaho|ID;Massachusetts|MA;Maine|ME;Connecticut|CT;Rhode Island|RI;New Hampshire|NH;Vermont|VT;New Jersey|NJ;Pennsylvania|PA;Delaware|DE;Maryland|MD;Virginia|VA;District of Columbia|Washington DC;Georgia|GA;Ontario|ON;Canada;United States|USA;Israel;California|CA;Indiana|IN;Michigan|MI;North Carolina|NC;South Carolina|SC;Texas|TX;Wisconsin|WI;FIRST in Michigan|FIM;FIRST Canada - Ontario|ONT;FIRST Wisconsin|WIN;FIRST Chesapeake|Chesapeake|CHS|FCH;FIRST Israel|ISR;FIRST Mid-Atlantic|Mid-Atlantic|FMA|MAR;FIRST North Carolina|FNC;FIRST In Texas|FIT;FIRST Indiana Robotics|FIN;FIRST South Carolina|FSC;New England|NE|NEFIRST;Peachtree|PCH;Pacific Northwest|PNW"],
]);

export function supplements(q: Question) {
  const family = familyOf.get(q.prompt) ?? q.prompt;
  const narrow = specific.get(q.prompt);
  const extras: Supplement[] = narrow
    ? narrow.split(";").map((item,i) => {
        const [name,...aliases] = item.split("|");
        return [name, i < 8 ? 0 : i < 20 ? 1 : 2, ...aliases];
      })
    : [...(vocabulary.get(family) ?? []), ...(hardware.get(family) ?? [])];
  const official = scoped.get(q.prompt);
  if (family === "Name an FRC award that recognizes something beyond match wins." && q.prompt !== "Name an FRC award a pit interview might help a team earn.") {
    extras.push(["FIRST Leadership Award", 1, "Dean's List", "Dean's List Award", "Leadership Award"],
      ["Woodie Flowers Finalist Award", 2, "WFFA"], ["Woodie Flowers Award", 2, "WFA"],
      ["Digital Animation Award", 3], ["Safety Animation Award", 3], ["FIRST Impact Award Finalist", 3, "Impact finalist"]);
  }
  if (official) extras.push(...official);
  const roster = q.category === "Teams" ? questionBank.find(item => item.prompt === q.prompt)?.answers : undefined;
  if (roster?.every(a => /^\d+$/.test(a.name))) {
    // Only derive forms from the source roster; otherwise reloads nest team prefixes.
    for (const {name,tier,aliases} of [...roster, ...(official ?? []).map(([name,tier,...aliases]) => ({name,tier,aliases}))]) {
      const names = name === "4206" ? ["Robo Vikes"] : aliases;
      extras.push([name, tier, "Team " + name, "FRC " + name, "FRC Team " + name, "Team number " + name,
        ...names, ...names.flatMap(a => [a + " " + name, name + " " + a, "Team " + name + " " + a])]);
    }
  }
  // Generated guesses must never broaden official lists or leak between competitions.
  const curated = official || family === "Name an official 2026 FRC district or district region." || q.category === "Awards" || q.answers.every(a => /^\d+$/.test(a.name));
  return { extras, curated, family };
}

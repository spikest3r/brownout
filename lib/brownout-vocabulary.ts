// Keys are the first wording in each family, never positions in the daily rotation.
// Each entry is a name followed by optional pipe-separated synonyms. Common hardware
// and specialist vocabulary are tiered separately. Existing game scores take priority.
export type Supplement = [name: string, tier: number, ...aliases: string[]];
export const vocabulary = new Map<string, Supplement[]>();

function add(prompts: string[], rows: string[]) {
  for (const prompt of prompts) {
    const entries = vocabulary.get(prompt) ?? [];
    rows.forEach((row, tier) => {
      for (const item of row.split(";")) {
        const [name, ...aliases] = item.split("|");
        if (name) entries.push([name, tier, ...aliases]);
      }
    });
    vocabulary.set(prompt, entries);
  }
}

add([
  "Name a drill bit or driver bit you could use in a robotics workshop.",
], [
  "Impact bit|impact driver bit;Carbide drill bit;Cobalt drill bit;HSS bit|high speed steel drill bit;Wood bit;Metal drill bit",
  "Concrete bit;SDS bit;Titanium drill bit;Nut setter|nut driver bit;Socket bit;Security Torx bit|tamper proof torx;Square bit;Cross bit;Tri-wing bit;Torx Plus bit",
  "Ball end hex bit;Allen key bit;Spanner bit;Clutch bit;Pentalobe bit;Tri-point bit;Spline bit;Double ended bit;Magnetic bit;Diamond bit;Core drill bit;Counterbore bit;Plug cutter;PCB drill;Aircraft extension bit;Taper shank drill;Jobber drill;Stub drill;Silver and Deming drill",
  "Spot weld cutter;Extra long drill bit;Tapered drill bit;Brad point wood bit;Vix bit|self centering bit;Flexible drill bit;Hinge boring bit;Combination drill tap;Screw extractor;Rebar cutter",
]);

add([
  "Name a sensor that measures distance without touching the target.",
], [
  "Ultrasonic sensor|ultrasonic|ping sensor|HC SR04|ultrasonic range finder|MaxBotix;Infrared sensor|IR|IR sensor|infrared|sharp ir;Time-of-flight sensor|VL53L0X|VL53L1X|playing with fusion tof|CANrange|CTRE CANrange|LaserCAN|grapple laserCAN;LiDAR|RPLidar|Lidar Lite|2D lidar|3D lidar;Laser distance sensor|laser range finder|laser sensor;Infrared triangulation",
  "Photonic mixer device;Millimeter wave radar|mmwave radar;Pulse radar;Doppler ranging radar;Binocular camera;RGB-D sensor|Intel RealSense|Kinect;Scanning laser rangefinder;Optical rangefinder;Laser interferometer",
  "Capacitive displacement sensor;Eddy current sensor;Inductive displacement sensor;Photoelectric distance sensor;Acoustic rangefinder;Phase shift rangefinder;Ultrasonic transducer;Laser tracker;Ultrasonic parking sensor;Monocular depth camera;Optical triangulation;Structured light scanner",
  "",
  "FMCW radar;Flash lidar",
]);

add([
  "Name a way to keep a shaft from sliding sideways through its bearings.",
  "Name a way to retain a component on a shaft.",
], [
  "Shaft collar|locking collar|set screw collar|split collar|clamping collar|shaft clamp;Single split collar;Two piece collar|double split collar;Threaded collar;Quick release collar;Clamp hub",
  "Retaining ring|external retaining ring|c clip;E-clip|e ring;Push nut|starlock washer;Jam nut;Castle nut|castellated nut;Nylon lock nut|nyloc;Hex nut;Threaded end;Thrust washer;End cap",
  "End plate;Shaft keeper;Keeper plate;Shoulder bolt;Flange;Flanged bushing;Roll pin|spring pin;Dowel pin;Taper pin;Hairpin clip|r clip;Hitch pin;Clevis pin;Cross pin;Linchpin;Locking ring;Wire ring;Spiral ring;Swaging;Staking",
  "Welded stop;Peening;Interference fit;Loctite retaining compound;Bonding;Clamp block;Integral shoulder;Threaded retainer;Shaft stop;Bolt and washer;Spacer stack;Snap ring groove with circlip;Split pin;Nut and washer;Shaft clip",
]);

add([
  "Name a process for joining two pieces of metal.",
  "Name a way to join two robot parts.",
], [
  "Welding|weld;Bolting|bolt|nut and bolt|nuts and bolts|bolt together;Screwing|screw;Riveting|rivet|pop rivet|blind rivets;Brazing|braze;Soldering|solder",
  "Adhesive bonding|glue|adhesive|gluing;Epoxy|epoxying|two part epoxy|jb weld;Super glue|cyanoacrylate|CA glue;Clamping|clamp;Press fit|press fitting|interference fit;Pinning|pin;Snap fit;Threading;Folding;Seaming",
  "Swaging;Shrink fitting;Friction fit;Tab and slot;Mechanical fastening|fasteners;Lock seam;Wire tying;Cable ties|zip ties;Double sided tape|VHB tape;Flanging;Staking;Cold welding;Arc welding|arc weld;MIG welding|mig|gmaw|mig weld;TIG welding|tig|gtaw|tig weld;Stick welding|stick weld|smaw;Flux core welding|FCAW;Laser welding;Electron beam welding",
  "Gas welding;Oxyacetylene welding;Forge welding;Resistance welding;Projection welding;Seam welding;Butt welding;Plug welding;Tack welding;Friction welding;Ultrasonic welding;Stud welding;Explosion welding;Plasma arc welding;Submerged arc welding;Silver soldering;Vacuum brazing;Torch brazing;Induction brazing;Furnace brazing;Diffusion welding;Self piercing rivet;Solid rivet;Rivet nut|rivnut;Threaded insert;Clevis pin;Dowel pin;U bolt;Structural adhesive;Bolted flange;Magnetic fastening;Dovetail joint",
  "Friction stir welding|FSW",
]);

add([
  "Name a data structure used in programming.",
], [
  "ArrayList;Vector;Tuple;Record;Object;Struct|structure",
  "String;Matrix;Map;Hash set;Linked hash map;Tree map;Tree set;Multimap;Multiset|bag;Sorted list",
  "Sorted set;Sorted map;Bitset|bit vector;Byte array;Dynamic array;Static array;Associative array;Parallel array;Sparse matrix;Adjacency matrix;Adjacency list;Edge list;Circular queue;Blocking queue;Concurrent queue;Monotonic queue;Double linked list|doubly linked list;Singly linked list;Circular linked list",
  "Skip list;Unrolled linked list;Binary heap;Min heap;Max heap;Binomial heap;Pairing heap;Radix heap;Binary search tree|BST;AVL tree;B tree;B plus tree;Red black tree|rbtree;Radix tree;Segment tree;Interval tree;Suffix tree;Quad tree;Octree;KD tree;R tree;Cartesian tree;Suffix array;Rope;Sparse table;Directed graph;Undirected graph;Weighted graph;Directed acyclic graph|DAG;LRU cache;Cuckoo filter;Count min sketch;Circular list;Linked hash set;Hash trie;Gap buffer;Piece table;Disjoint set forest;Bit map;Tensor;Stack frame;Lookup table;Linked queue;Deque|arraydeque;Array|numpy array;Dictionary|hashmap dictionary",
  "Fibonacci heap;Splay tree;Treap;Merkle tree;Zipper;HyperLogLog",
]);

add([
  "Name a mechanism that turns rotary motion into linear motion.",
], [
  "Pneumatic cylinder driven by crank;Screw jack;Threaded rod|allthread;Power screw;Nut and screw;Trapezoidal screw",
  "Rotating nut;Rack drive;Pin rack;Rack and sector;Cable drum;Cable drive;Cable and pulley;Spool;Belt and pulley;Timing belt drive",
  "Chain and sprocket;Pulley system;Capstan;Eccentric shaft;Crankshaft;Crank and connecting rod;Piston and crank;Crank mechanism;Linear actuator;Screw actuator;Electric cylinder;Camshaft;Barrel cam;Disc cam;Face cam;Cylindrical cam;Heart cam;Snail cam;Grooved cam",
  "Wobble plate;Swashplate;Helical cam;Quick return mechanism;Watt linkage;Chebyshev linkage;Toggle linkage;Slider linkage;Scissor jack;Scissor lift;Four bar straight line linkage;Traction drive linear actuator;Rolling ring drive;Belt driven linear stage;Linear slide with timing belt",
  "Whitworth mechanism;Hoeken linkage",
]);

add([
  "Name a tool that can hold a workpiece still.",
], [
  "Bench clamp;Pipe clamp;Quick grip clamp|quick clamp|trigger clamp;Irwin quick grip;Corner clamp;Right angle clamp",
  "Band clamp;Strap clamp;Parallel clamp;Sash clamp;Handscrew clamp;Edge clamp;Deep throat clamp;Wood clamp;Welding clamp;Hose clamp",
  "Table clamp;Holdfast;Bench dog;Vise|bench vice|table vise;Machine vise;Milling vise;Pin vise;Hand vise;Woodworking vise;Cross slide vise;Angle vise;Suction vise;Vacuum table;Soft jaws;V blocks|v block;Fixture;Jig;Clamping square;Welding magnet",
  "Magnetic base;Magnetic vise;Three jaw chuck;Four jaw chuck;Lathe chuck;Drill chuck;Expanding mandrel;Helping hands|third hand;Needle nose pliers;Locking clamp;Cleco;Cam clamp;Spring clip;Bench hook;Double sided tape;Clamping fixture;Pneumatic clamp;Hydraulic clamp;Step clamp;Swing clamp;Fixture plate;Toolmakers vise",
]);

add([
  "Name a component that can produce light.",
], [
  "LED|diode led|indicator LED|LED light;LED strip|addressable led strip|neopixel|ws2812b;LED matrix;LED panel;LED ring;LED bar",
  "LED bulb;LED display;LED flashlight;Indicator lamp|indicator light;Pilot lamp;Status light;Beacon;Strobe light;Flashlight|torch;Headlight",
  "Tail light;Brake light;Work light;Laser|laser pointer;Laser module;Infrared emitter|IR emitter;UV lamp;Halogen lamp|halogen bulb;Incandescent lamp;Fluorescent lamp;Compact fluorescent lamp|CFL;Arc lamp;Carbon arc lamp;Xenon lamp;Neon tube;Gas discharge lamp;Mercury vapor lamp;Sodium vapor lamp;Metal halide lamp",
  "Projector;OLED display;Backlight;Plasma display;CRT|cathode ray tube;Optocoupler emitter;Fiber optic illuminator;Glow lamp;Spark gap;Heating filament;Electroluminescent wire|EL wire;LED rope;Traffic light;Daylight running light;Camera flash;Ring light;Signal light|RSL",
]);

add([
  "Name a type of bearing.",
], [
  "Ball bearing|ball|radial ball bearing;Roller bearing|roller;Bushing|bush|plain|sleeve|journal bearing;Thrust bearing|thrust;Linear bearing|linear;Needle bearing|needle",
  "Angular contact bearing|angular contact;Tapered roller bearing|tapered|taper bearing;Flanged bearing|flange bearing|flanged;Pillow block bearing|pillow block;Radial bearing;Deep groove bearing;Self aligning bearing;Rod end bearing|heim joint;Spherical plain bearing;Spherical roller bearing",
  "Cylindrical bearing;Double row bearing;Single row bearing;Double row angular contact bearing;Linear ball bearing|LM8UU;Linear bushing;Linear guide bearing;Mounted bearing;Insert bearing;Cartridge bearing;Sealed bearing;Shielded bearing;Open bearing;Ceramic bearing;Hybrid ceramic bearing;Plastic bearing;Bronze bushing;Oilite bearing;Fluid bearing",
  "Hydrostatic bearing;Hydrodynamic bearing;Flexure bearing;Pivot bearing;Slew bearing|slewing ring;V groove bearing;Cam follower bearing;Track roller bearing;Thin section bearing;Lazy Susan bearing;Hex bearing|hex bore bearing;Square bore bearing;One way bearing|sprag bearing;Clutch bearing;Skate bearing|608|608zz|608 2rs|608 bearing;R8 bearing;FR8ZZ bearing;Torrington bearing;Split bearing;Needle thrust bearing;Ball thrust bearing;Roller thrust bearing;Air bearing|aerostatic bearing;Magnetic bearing|maglev bearing;Jewel bearing|jewel",
  "Foil bearing",
]);

add([
  "Name a tool for measuring a length or diameter.",
], [
  "Calipers|caliper|digital calipers|vernier calipers|dial calipers;Tape measure|tape|measuring tape;Ruler|rule|steel rule;Meter stick|meter ruler;Micrometer|mic|outside mic;Scale",
  "Machinist scale;Folding rule;Carpenter square;Combination square;Speed square;T square;Measuring stick;String and ruler;Divider|dividers;Drafting compass",
  "Measuring microscope;Laser tracker;Laser ruler;Laser rangefinder;Laser scanner;Measuring arm|Faro arm;Digital readout|DRO;Plug gauge;Ring gauge;Snap gauge;Go no go gauge;Thread gauge;Wire gauge;Drill gauge;Small hole gauge;Radius gauge;Pipe tape|diameter tape|pi tape;Thickness gauge;Dial bore gauge",
  "Dial thickness gauge;Inside calipers;Outside calipers;Spring calipers;Step gauge;Depth micrometer;Toolmakers microscope;Profile gauge;Indicator stand with gauge;Measuring machine;Vernier height gage;Optical micrometer;Digital ruler",
]);

add([
  "Name a way to represent a number in computer code.",
], [
  "Integer|whole number|signed int;Float|floating point number|float32;Double|float64;Unsigned integer|uint|unsigned int;Byte;Short|short int",
  "Long long;Unsigned long;Unsigned short;Unsigned char;Half precision|float16;Single precision;Quadruple precision;Complex number|complex;Imaginary number;Decimal literal",
  "Integer literal;Numeric string|string;Boolean|bool;Base 2;Base 8;Base 10;Base 16;Base 3|ternary;Unary;Duodecimal;Hex float;Sign magnitude;Ones complement;Excess notation;IEEE 754;BigDecimal;Rational number",
  "Arbitrary precision;Fixed width integer;Packed decimal;Gray code;ASCII;Unicode digit;Roman numerals;Bit field;Bit array;Bit string;Little endian;Big endian;Scientific notation|exponential notation",
  "Quaternary;Bfloat16;Zigzag encoding;Varint",
]);

add([
  "Name a type of 3D printer filament.",
], [
  "PLA|PLA filament;PLA Plus|PLA pro|PLA plus filament;Silk PLA;Matte PLA;Wood PLA|wood filled PLA;Glow in the dark PLA",
  "Lightweight PLA|LW PLA;High speed PLA;Tough PLA;Flexible PLA;Carbon fiber PLA|PLA CF|CF PLA;PETG CF|carbon fiber PETG;ABS plus;ABS CF;ASA CF;Nylon CF|PA CF|carbon fiber nylon",
  "PA6;PA12;PA11;PA612;PAHT CF;PA6 CF;PA12 CF;PA6 GF;Glass filled nylon;PPA;PPS;PPS CF;PSU;PES;PC ABS;PC CF",
  "PET CF;PETG HF;PETT;CPE;PCL;PHA;PVB;POM|acetal|delrin;HDPE;LDPE;UHMWPE;PVC;PMMA|acrylic;PS|polystyrene;TPE;TPC;TPA;TPU 95A;TPU 85A;PEBA;EVA;BVOH;Soluble support filament;Breakaway support;NinjaFlex;Conductive filament;Metal filled filament;Copper filament;Bronze filament;Steel filament;Ceramic filament;Carbon fiber filament|carbon fiber;Wood filament|wood;Flexible filament;Magnetic filament;Foaming filament;Transparent filament;Color changing filament;Polycarbonate blend",
  "PPA CF;PPSU;PEKK",
]);

add([
  "Name a type of gear.",
], [
  "Helical gear|helical;Planet gear|planetary|planet;Ring gear|ring|annulus;Sun gear|sun;Rack|gear rack|rack and pinion;Pinion|pinion gear",
  "Internal gear|internal;External gear;Straight bevel gear;Spiral bevel gear;Miter gear|mitre gear;Face gear;Worm wheel;Worm drive;Double enveloping worm gear",
  "Screw gear;Crossed helical gear;Herringbone gear|herringbone;Cycloidal gear|cycloidal|cycloid;Hypoid gear|hypoid;Crown gear|crown;Harmonic drive|harmonic gear;Idler gear|idler;Compound gear;Cluster gear;Sector gear;Segment gear;Involute gear;Noncircular gear;Elliptical gear;Oval gear;Conical gear;Epicyclic gear;Differential gear",
  "Ratchet gear;Change gear;Timing gear;Anti backlash gear;Split gear;Spur pinion;Helical rack;Rack gear;Bevel pinion;Dog gear;Lantern gear;Cage gear;Skew gear;Straight cut gear;Nylon gear;Plastic gear;Metal gear;Printed gear",
  "Zerol bevel gear",
]);

add([
  "Name a screw drive shape.",
], [
  "Phillips|philips|phillips head|cross;Hex|hexagon|allen key;Square|square drive;Slotted|slot|flat blade;Torx|six lobe|hexalobular;Torx plus",
  "External torx;Security torx|tamper proof torx;Security hex;Tri point|Y type;Triangle|triangular;Double hex;12 point;Clutch A;Clutch G;Frearson|reed prince",
  "JIS|Japanese industrial standard;Polydrive;Torx ttap;One way;Spline;Spanner|two hole|pig nose;Line head|gamebit;Pentalobe|five point star;Torq set;Quadrex;Pozisquare;Combination drive;Hex washer head;Slotted hex;Double triangle;Triple triangle;Double slotted",
  "Cross recess;Supadriv;Eight point;External hex",
  "Mortorq;Bristol",
]);

add([
  "Name something a multimeter can measure.",
], [
  "Voltage|potential difference|volt|V;Current|amperage|ampere|amp|A;Resistance|ohm|R;AC current|AC amps;DC current|DC amps;AC voltage|VAC;Battery voltage;Short circuit",
  "DC voltage|VDC;Capacitance|farads;Frequency|hertz|hz;Temperature|temp;Continuity|continuity test;Diode test;Polarity;Voltage drop;Battery charge voltage",
  "RMS voltage;Peak voltage;Ripple voltage;Millivolts;Milliamps;Microamps;Leakage current;Inrush current;Open circuit;Insulation resistance;Ground continuity;Pulse width;Period;Dwell angle;RPM;Decibels;Inductance;Relative voltage",
  "Transistor beta;Thermocouple voltage;Minimum voltage;Maximum voltage",
]);

add([
  "Name a common CAD sketch constraint.",
], [
  "Coincident|coincidence;Fixed|lock|ground;Tangent|tangency;Equal|equality;Parallel|parallelism;Vertical|verticality;Distance;Length",
  "Horizontal|horizontality;Perpendicular|perpendicularity;Concentric|concentricity;Collinear|collinearity;Midpoint|mid point constraint;Angle;Radius;Diameter",
  "Horizontal distance;Vertical distance;Point on object;Point on curve;Point on line;Point on midpoint;Point on plane;Parallel tangent;Equal radius;Equal length;Equal distance;Equal angle;Mirror;Smooth|G2 continuity;Continuity;Quadrant;Intersection;Align;Block",
  "Offset;Projection;External geometry;Curvature continuous;Parallel to axis;Pierce point;Tangent continuity;Normal to curve",
]);

add([
  "Name something used to label robot wires.",
], [
  "Label printer|brother p touch|dymo|labeler;Label tape;Masking tape;Electrical tape;Painters tape;Color coded tape;Zip tie|cable tie",
  "Printed tape;Vinyl tape;Paper tape;White tape;Duct tape;Gaffer tape;Kapton tape;Heat shrink label|printable heat shrink;Heat shrink printer;Sharpie marker",
  "Paint pen;Pen;Permanent marker;Silver sharpie;White marker;Paint marker;Cable label;Wire tag;Cable flag;Colored zip ties;Colored heat shrink;Numbered heat shrink;Numbered tape;Letter sleeve;Wire numbering kit;Sleeve printer;Clip on label;Wrap around marker",
  "Hang tag;Paper label;Vinyl sticker;Barcode label;QR code label;Color coding;Color coded wire;Colored sleeve;Cable marker;Tubing marker;Marker ferrule;ID tag;Tag printer;Label sheet;Self adhesive label",
]);

add([
  "Name an official FIRST Robotics Competition award.",
  "Name an FRC award that recognizes something beyond match wins.",
], [
  "FIRST Impact Award|impact|chairmans|chairmans award|chairman|regional impact|district impact award;Engineering Inspiration Award|EI|EIA|engineering inspiration;Rookie All-Star Award|RAS|rookie all star;Gracious Professionalism Award|GP|GP award;Judges' Award|judge award|judges choice;Industrial Design Award|IDA",
  "Excellence in Engineering Award|EIE;Innovation in Control Award|controls award|innovation in controls;Team Sustainability Award|sustainability|sustainability award;Team Spirit Award|spirit|spirit award;Rising All-Star Award|rising all star;Rookie Inspiration Award|rookie inspiration;Safety Award|industrial safety award;Imagery Award|imagery|jack kamen imagery award;Entrepreneurship Award|entrepreneurship;Quality Award|quality",
  "Creativity Award|creativity;Autonomous Award|auto award|autonomous;Innovation in Control Award|control award",
]);

add([
  "Name an official FIRST Robotics Competition award.",
], [
  "FIRST Leadership Award|deans list|deans list award|leadership award|first deans list award;Woodie Flowers Finalist Award|WFFA|woodie flowers finalist;Woodie Flowers Award|WFA|woodie flowers;Digital Animation Award|animation award;Safety Animation Award;Volunteer of the Year|volunteer of the year award",
  "Founders Award;FIRST Impact Award Finalist|impact finalist;FIRST Leadership Award Finalist|deans list finalist",
]);

add([
  "Name an official FIRST Robotics Competition award.",
], [
  "Regional Winner|regional champion;Regional Finalist;District Event Winner|district winner;District Event Finalist;District Championship Winner;District Championship Finalist",
  "Division Winner;Division Finalist;Championship Winner|world champion|worlds winner;Championship Finalist|einstein finalist;Highest Rookie Seed",
]);

add([
  "Name an official 2026 FRC district or district region.",
], [
  "FIRST in Michigan|fim|michigan|mi;FIRST Canada - Ontario|ontario|ont|on|first ontario;FIRST California|ca|fca|california;FIRST Wisconsin|wisconsin|wi|wisc;FIRST Chesapeake|chs|chesapeake;FIRST Israel|isr|israel",
  "FIRST Mid-Atlantic|fma|mar|mid atlantic;FIRST North Carolina|fnc|north carolina|nc;FIRST In Texas|fit|texas|tx;FIRST Indiana Robotics|fin|indiana|in;FIRST South Carolina|fsc|south carolina|sc;New England|ne|nefirst|first new england;Peachtree|pch|georgia|ga;Pacific Northwest|pnw|pnw first|first washington",
]);

add([
  "Name a role a person can fill at an FRC event.",
], [
  "Referee|ref;Head referee|head ref;Field technical advisor|FTA|FIRST technical advisor|field technical adviser;Robot inspector|inspector|RI;Lead robot inspector|LRI;Control system advisor|CSA|control systems advisor",
  "Queuer|queueing|queuing|queue volunteer;Field reset volunteer|field reset|reset|reset crew;Emcee|MC|master of ceremonies;Pit administrator|pit admin;FTAA|FTA assistant|field technical advisor assistant;Judge advisor assistant;Judge assistant;Judge advisor|judge adviser;Lead queuer;Scorekeeper assistant",
  "Practice field attendant;Practice field manager;Student ambassador;Safety attendant;Safety advisor;Runner;Pit runner;Pit announcer;Pit manager;Volunteer check in;Volunteer registration;Team check in;Field supervisor;Field manager;Field attendant;Field setup;Field teardown;AV technician;Webcast operator",
  "Camera operator;Videographer;Photographer;Machine shop volunteer;Machine shop manager;Lead scorekeeper;Scorekeeper|score keeper;Game announcer|announcer;Event manager;Event coordinator;Volunteer recruiter;Volunteer lounge attendant;VIP host;Crowd control;Load in volunteer;Load out volunteer;Music operator|DJ;Official scorer;FIRST ambassador;Tournament director;Team liaison;Flag carrier;Audio operator;Spare parts attendant",
]);

add([
  "Name a responsibility a robotics team might assign to a student.",
], [
  "Driver|robot driver|driving;Operator|copilot|co driver|manipulator operator;Drive coach|coach;Human player|HP;Technician|tech|drive team technician;Drive team;Programmer|programming|coder|coding|software developer",
  "Pit boss|pit lead;Pit crew|pit member|pit work;Scouter|scouting|scout;Pit scouting;Data analyst;Strategist|strategy;Lead scout;Alliance captain;Software lead",
  "Electrical lead|wiring lead;Electrician|wiring|electrical;Mechanical lead|build lead;Builder|assembly|build team|mechanic;Machinist|machining;Fabricator|fabrication;Welder;CAD designer|CAD|design|designer;CAD lead;Design lead;CAD modeling;Controls engineer;Vision programmer;Autonomous programmer;Battery manager|battery captain;Bumper maker;Intake lead;Drivetrain lead;Project manager",
  "Team president;Vice president;Treasurer;Secretary;Mentor;Student mentor;Fundraising lead;Fundraising;Finance;Marketing;Social media;PR;Photographer;Videographer;Graphic designer;Award writer;Impact presenter;Outreach|community outreach;Event planner;Safety captain|safety lead;Inventory;Logistics;Recruitment;Training;Notebook keeper;Web developer;Animation;3D printing;CNC operator",
]);

add([
  "Name a community activity a FIRST team could organize.",
], [
  "Robot demonstration|demo|robot demo|demonstration;School visit;STEM fair;Science fair;Robotics club;After school program",
  "STEM workshop;Robotics workshop;Maker fair;Maker faire;Career fair;Coding class;Programming workshop;CAD workshop;3D printing workshop;Soldering workshop",
  "Robotics camp;STEM camp;Summer camp|camp;Scout workshop;Girl scouts workshop;Mentoring|mentorship;FLL mentoring;FTC mentoring;Starting an FLL team;Starting an FTC team;Rookie team support;Hosting a tournament;Hosting a scrimmage;Hosting an FLL event;Volunteering|community service;Park cleanup;Beach cleanup;Food drive;Toy drive",
  "Blood drive;Clothing drive;Book drive;Recycling drive;E waste collection;Fundraiser;Bake sale;Car wash;Charity event;Parade;School assembly;Library workshop;Museum demo;Hospital visit;Senior center visit;Science festival;Sponsor demo;Factory tour;Lab tour;Open lab;School STEM night;STEM day;Community day;Robot parade;Adaptive technology project;Assistive device build;STEM kits;Tutorial video;Webinar;Online course;Podcast;Scholarship program;Team recruitment event",
]);

add([
  "Name a safety practice a FIRST team should follow in the shop.",
], [
  "Wear safety glasses|safety glasses|goggles|eye protection|wear goggles|safety goggles|wear eye protection;Wear hearing protection|hearing protection|ear plugs|ear protection|earmuffs;Tie back long hair|tie hair back|tie up hair|tie back hair;Wear closed toe shoes|closed toe shoes|closed toed shoes|wear closed toed shoes;Wear PPE|PPE|personal protective equipment;Use guards|machine guards",
  "Remove jewelry|no jewelry;No loose clothing;Roll up sleeves;Wear a face shield|face shield;Wear a dust mask|dust mask;Dust collection;Use ventilation|ventilation|fume extraction;Disconnect battery|unplug battery|disconnect power;Disable robot|turn off robot|power off;Lockout tagout|LOTO",
  "Use jack stands|robot on blocks;Release air pressure;Secure workpiece|clamp workpiece;Check tools;Tool training;Safety training;Adult supervision;Buddy system;No running;No horseplay;Keep floor clear;Clean work area|clean up|housekeeping;Cable management;Tape down cords;First aid kit;Safety inspection;Check batteries;Cover battery terminals;Use correct tool",
  "Follow safety rules;Keep hands clear;Report hazards;Read safety manual;Remove chuck key;Machine inspection;Keep aisles clear;Secure robot;Use a cart;Avoid sharp edges;Safety briefing;Wear welding helmet",
]);

add([
  "Name a kind of information a scouting team might record.",
], [
  "Team number;Team name;Match number;Score|points|total points;Average score;Points per match;Speed|drive speed",
  "OPR|offensive power rating;DPR|defensive power rating;CCWM;EPA|expected points added;Auto score|autonomous points;Auto success rate;Auto mobility;Auto leave;Auto path;Auto accuracy",
  "Auto consistency;Auto game pieces;Teleop score;Teleop cycles;Cycle count|cycles;Cycle time|average cycle time;Defense|defensive ability;Defense time;Penalties|penalty points;Yellow cards;Red cards;Win rate|win percentage;Wins;Losses;Ties;Rank|ranking;Ranking score;Ranking points|rp;Accuracy|shot accuracy",
  "Shots made;Shots attempted;Miss rate;Scoring rate;Scoring speed;Game pieces scored|pieces scored;Game pieces dropped;Intake speed;Scoring location;Maneuverability;Reliability|uptime;Disconnects;Brownouts;Robot failures;Tipping;Robot weight;Robot height;Drivetrain|drive type;Climber type;Climb time;Climb level;Climb rate;Endgame success;Endgame time;Parking;Driver skill;Communication;Consistency;Ground pickup;Feeding;Assists;Trap score;Notes scored;Coral scored;Algae scored;Fuel scored;Match video;Alliance color",
]);

add([
  "Name a decision an alliance might make before a match.",
], [
  "Auto|autonomous|auto path|auto routine;Auto selection;Auto order;Start location|starting spot;Who plays defense|defense|defensive strategy;Who scores|offense",
  "Scoring order;Scoring location;Alliance roles|roles|role assignment;Endgame plan|endgame;Climb plan|climbing|climb;Parking;Climb position;Scoring strategy;Game piece allocation;Pickup location",
  "Feeding;Feeder role;Cycle routes;Lane assignment;Communication;Driver station order;Driver station position;Human player roles;Which side to start on;Preload;Preload choice;Defense target;Opponent scouting;Partner coordination;Who goes first;Path conflicts;Auto timing;Shot selection;Target priority",
  "Ranking point strategy|RP strategy;Coopertition;Foul prevention;Fallback strategy;Timeout plan;Match strategy;Traffic flow;Crossing order;Endgame coordination;Resource allocation",
]);

add([
  "Name a stage or activity in an FRC competition day.",
], [
  "Setup;Check in|registration;Load out;Opening ceremonies;National anthem;Practice|practice rounds;Scouting;Autonomous|auto",
  "Inspection|weigh in;Reinspection;Radio programming;Pit setup;Pit scouting;Team meeting;Safety meeting;Volunteer meeting;Driver practice",
  "Queueing|queue;Quals|qualifications|qualification matches;Matches;Alliance picking|alliance selection ceremony;Playoffs|eliminations|elims;Quarterfinals;Semifinals;Finals;Tiebreaker;Timeout;Match setup;Robot loading;Robot removal;Teleop;Endgame;Scoring;Score review;Judging|judge interview",
  "Impact presentation;Repair|robot repair;Battery swap;Lunch|lunch break;Team photo;Robot parade;Field inspection;Field testing;Practice field;Team introductions;Robot enable;Alliance meeting;Strategy discussion;Pit opening;Pit closing;Safety inspection;Bumper check;Audience cheering;Game announcement",
]);

add([
  "Name an item or feature visible on an FRC field.",
], [
  "Field|field wall;Alliance wall;Alliance area;Red alliance station;Blue alliance station;Driver station shelf;Tape|gaffers tape;Chain;Gear;Ball;Robot;Bumper;Camera;Driver",
  "Driver station light;Driver station console;Control station;Field gate;Field border;Polycarbonate wall|plexiglass;Carpet;Field tape;Starting line",
  "Auto line;Center line;Community;Charging station;Grid;Node;Cone;Cube;Power cube;Scale;Switch;Vault;Portal;Exchange;Platform;Hatch panel;Cargo;Cargo ship;Rocket",
  "Hab;Loading station;Hub;Upper hub;Lower hub;Hangar;Rung;Traversal rung;Launch pad;Tarmac;Stage;Speaker;Amp|amplifier;Subwoofer;Source;Trap;Note;Podium;Reef;Barge;Processor;Coral station;Coral;Algae;Cage;Net;Branch;Bump;Trench;Tower;Depot;Outpost;Fuel;Boiler;Airship;Peg;Rope;Goal;Flag;Timer|match clock;Scoreboard;Scoring table;Referee;Field management system|FMS;E stop|emergency stop;Vision target;LED strip;Cable ramp;Truss;Barrier;Ramp;Human player",
]);

add([
  "Name a milestone in a FIRST robotics season.",
], [
  "Kickoff|game reveal;Registration;Recruitment;Training;Fundraising;Strategy meeting;Wiring;Programming|coding;Scouting",
  "Brainstorming;Prototyping|prototype;Design review;CAD|design;Design approval;Manufacturing|fabrication;Machining;Build season;Assembly",
  "Testing;Robot reveal;Bumper construction;Autonomous development;Auto tuning;Driver tryouts;Driver training;Scrimmage;Week zero;Bag day|stop build day;Shipping;Robot inspection;Competition;District qualifier;Regional|regionals;DCMP|district champs;Worlds|world championship|FIRST championship;Alliance selection",
  "Playoffs;Awards;Award submission;Impact submission;Scouting training;Outreach;Sponsor presentation;Pit setup;Practice;Order parts;Safety training;Team meeting;Robot completion;Practice field build;Competition preparation;Packing;Event check in;Load in;Season review;Robot testing",
]);

add([
  "Name a document a FIRST team might consult during the season.",
], [
  "Game manual|manual|FRC manual|rules|rulebook|game rules;Team update|updates;Q&A|question and answer|official qa;Inspection checklist|inspection sheet;Robot rules|construction rules;Event schedule|agenda",
  "Safety manual|safety rules;Kit of Parts list|KOP list;Award guidelines;Event guide;Team handbook;Team roster;Team list;Team information sheet;Team summary;Venue map",
  "Field layout;Pit layout;Practice schedule;Qualification schedule;Playoff bracket;Alliance list;Team rankings;Match results;Match list;Volunteer schedule;Load in instructions;Parking information;Travel itinerary;Packing list;Pit checklist;Battery log;Maintenance log;Spare parts list;Robot checklist",
  "Match strategy;Strategy sheet;Scouting report;Scout data;Pick list;Engineering notebook;Bill of materials|BOM;Wiring diagram;CAD drawing;CAD model;Field CAD;Technical drawing;Robot specifications;Robot weight;Robot dimensions;WPILib documentation|WPILib docs;Control system documentation;Vendor manual;Motor datasheet;Datasheet;Safety data sheet|SDS;Code of conduct;Consent form;Award submission;Impact essay;Judging rubric;Drive team list;Game piece specifications;Tournament rules;Robot quick build guide",
]);

add([
  "Name a country where a FIRST team could compete.",
], [
  "United States|USA|US|america|United States of America;United Kingdom|UK|Great Britain|England|Scotland|Wales|Northern Ireland;South Korea|Korea|Republic of Korea;Turkey|Turkiye;Netherlands|Holland;Taiwan|Chinese Taipei",
  "France;Spain;Italy;Portugal;Belgium;Switzerland;Sweden;Norway;Denmark;Finland",
  "Iceland;Austria;Greece;Cyprus;Ireland;Luxembourg;Poland;Romania;Hungary;Czechia|Czech Republic;Slovakia;Slovenia;Croatia;Serbia;Bulgaria;Estonia;Latvia;Lithuania;Ukraine",
  "Russia;Moldova;North Macedonia;Kazakhstan;Azerbaijan;Georgia;Armenia;Kyrgyzstan;Uzbekistan;Singapore;Thailand;Malaysia;Indonesia;Philippines;Vietnam;Pakistan;Bangladesh;Nepal;Sri Lanka;Hong Kong;Macau;Mongolia;Cambodia;Saudi Arabia;United Arab Emirates|UAE;Qatar;Bahrain;Oman;Kuwait;Jordan;Lebanon;Egypt;Morocco;Tunisia;Algeria;Nigeria;Kenya;Ghana;Uganda;Rwanda;Zimbabwe;Botswana;Namibia;Tanzania;Ethiopia;Argentina;Chile;Colombia;Peru;Uruguay;Paraguay;Ecuador;Bolivia;Costa Rica;Panama;Guatemala;Honduras;Jamaica;Dominican Republic;Puerto Rico;Trinidad and Tobago;El Salvador;Venezuela",
]);
// What people call their own country, in Latin letters, and more countries with FRC teams.
// https://www.thebluealliance.com/teams
add([
  "Name a country where a FIRST team could compete.",
], [
  "Brazil|Brasil;Mexico|México|Estados Unidos Mexicanos;Turkey|Türkiye|Turkiye Cumhuriyeti;Israel|Yisrael;China|Zhongguo|People's Republic of China|PRC;Japan|Nippon|Nihon;South Korea|Hanguk;Taiwan|Republic of China|Formosa;India|Bharat;New Zealand|Aotearoa;Netherlands|Nederland|The Netherlands;Germany|Deutschland",
  "France|République Française;Spain|España;Italy|Italia;Belgium|België|Belgique;Switzerland|Schweiz|Suisse|Svizzera;Sweden|Sverige;Norway|Norge;Denmark|Danmark;Finland|Suomi",
  "Austria|Österreich|Oesterreich;Greece|Hellas|Ellada;Cyprus|Kypros|Kıbrıs;Ireland|Éire;Iceland|Ísland;Poland|Polska;Romania|România;Hungary|Magyarország;Czechia|Česko|Česká republika;Slovakia|Slovensko;Slovenia|Slovenija;Croatia|Hrvatska;Serbia|Srbija;Bulgaria|Balgariya;Estonia|Eesti;Latvia|Latvija;Lithuania|Lietuva;Ukraine|Ukraina",
  "North Macedonia|Macedonia;Kazakhstan|Qazaqstan;Azerbaijan|Azərbaycan;Armenia|Hayastan;Georgia|Sakartvelo;Vietnam|Viet Nam;Philippines|Pilipinas;Morocco|Maroc;Tunisia|Tunisie;Algeria|Algérie;Peru|Perú;Panama|Panamá;Dominican Republic|República Dominicana;Bosnia and Herzegovina|Bosnia|Bosnia-Herzegovina|Bosna i Hercegovina;Kosovo|Kosova;Ivory Coast|Côte d'Ivoire",
  "Afghanistan;Libya;Syria;Lesotho;Gambia|The Gambia;Chad;Comoros;Tonga;Papua New Guinea|PNG;Micronesia|Federated States of Micronesia;Barbados;Belize;Suriname;Saint Kitts and Nevis|St. Kitts and Nevis|Saint Kitts",
]);

add([
  "Name a common part in a robot drivetrain.",
  "Name a robot intake component.",
  "Name a way a robot could move a game piece internally.",
  "Name a part of a flywheel shooter.",
  "Name a robot lift or elevator component.",
  "Name a joint or component on a robot arm.",
  "Name an endgame or climbing mechanism part.",
  "Name a mechanical way to transmit torque.",
], [
  "Motor|electric motor;Gearbox|transmission|gear reduction;Bearing;Shaft|drive shaft;Chain;Belt;Pulley;Gear;Axle;Gear train",
  "Sprocket;Hub;Coupling|coupler;Key|shaft key;Timing belt;Timing pulley;Roller chain",
  "Hex shaft;Round shaft;D shaft;Keyed shaft;Splined shaft;Planetary gearbox;Spur gear;Bevel gear;Helical gear;Pinion;Belt drive;Chain drive;Drive pulley;Output shaft;Idler pulley;Drive sprocket;Driven sprocket;Motor shaft",
  "Drive gear;Worm gear;Chain link;Master link;Synchronous belt;V belt;HTD belt;GT2 belt",
]);

add([
  "Name a common part in a robot drivetrain.",
  "Name a robot intake component.",
  "Name a way a robot could move a game piece internally.",
  "Name a part of a flywheel shooter.",
  "Name a robot lift or elevator component.",
  "Name a joint or component on a robot arm.",
  "Name an endgame or climbing mechanism part.",
], [
  "Side plate;Base plate;Mounting plate;Bracket;Motor mount;Shaft collar;Bolt;Screw;Washer;Nut;Spacer;Bushing;Encoder;Spring;Aluminum extrusion;Fastener;Limit switch;Sensor;Motor controller;Wiring",
  "Set screw;Standoff",
  "Tensioner;Ball bearing;Flanged bearing;Roller bearing;Hex bearing;Belt tensioner;Chain tensioner;Support plate;Frame;Crossbar;Tube;End cap;Retaining ring;Idler;Magnet",
  "Cable;Dowel pin;Bearing block;Bearing housing;Thrust washer;Shoulder bolt;Locknut;Snap ring",
]);

add([
  "Name a common part in a robot drivetrain.",
  "Name a mechanical way to transmit torque.",
], [
  "Universal joint|u joint;CV joint;Flexible coupling;Rigid coupling;Oldham coupling;Jaw coupling",
  "Dog clutch;Clutch;Differential;Drive axle;Live axle;Sleeve coupling;Spline;Jackshaft;Cardan shaft;Wheel hub",
  "Flange coupling;Keyway;Motor pinion;Wheel pulley;Wheel sprocket;Traction roller;Torque tube;Chainring;Sun gear;Ring gear;Planetary gear;Hypoid gear;Hex hub;Drive dog;Gearmotor;Friction drive",
]);

add([
  "Name a common part in a robot drivetrain.",
], [
  "Swerve module|swerve pod;Drive motor;Steering motor;Drive wheel;Tread;Tire",
  "Track;Chassis;Frame rail;Drive rail;Wheel module;Steering encoder;Absolute encoder;CANcoder;Kingpin;Torque arm",
  "Bumper mount;Gearbox plate;Pneumatic tire;Traction wheel;Omni wheel;Mecanum wheel;Dead axle;Wheel bearing;Brake;Shift cylinder;Module plate",
]);

add([
  "Name a drivetrain layout or wheel arrangement.",
], [
  "Tank drive|tank|tank drivetrain;West Coast drive|wcd|west coast;Swerve drive|swerve|swerve drivetrain;Mecanum drive|mecanum|mechanum;Omni drive|omni|omnidirectional drive;Differential drive|differential|diff drive",
  "Six-wheel drive|6wd|6 wheel drive|6 wheel tank;Four-wheel drive|4wd|4 wheel drive;Eight-wheel drive|8wd|8 wheel drive;Skid steer|skid steering;Kiwi drive|kiwi|kiwi drivetrain;Holonomic drive|holonomic;Two wheel drive|2wd;Three wheel drive|3wd;Six wheel drop center|drop center|dropped center;Ackermann steering|ackermann",
  "Car drive;Tricycle drive;Four wheel steering|4ws;Coaxial swerve;Differential swerve|diffy swerve;Three module swerve;Four module swerve;Independent steering;Steerable drive;Articulated drive;Killough drive;Cross drive;Octocanum;Slide drive;Wagon steering;Diamond drive;Plus drive;Caster drive;Rockers|rocker bogie",
  "Omni tank;Traction drive;Front wheel drive|FWD;Rear wheel drive|RWD;All wheel drive|AWD;Unicycle;Bicycle drive;Synchro drive;Swerve with dead wheels;Pneumatic wheels;Butterfly;Tank treads|tracked drive|tracks",
]);

add([
  "Name a robot intake component.",
  "Name a way a robot could move a game piece internally.",
  "Name a part of a flywheel shooter.",
], [
  "Wheel;Flywheel;Compliant wheel|compliance wheel;Flex wheel;Rubber wheel;Foam wheel;Roller;Bumper",
  "Intake roller;Feed roller;Compression roller;Drive roller;Idler roller;Rubber roller;Powered roller;Polycarbonate plate;Guide",
  "Guide rail;Guide roller;Guide wheel;Ramp;Hood;Chute;Belt roller;Belt conveyor;Kicker wheel;Feed wheel;Feeder;Agitator;Hopper;Backplate;Indexer;Beam break|beam break sensor;Proximity sensor;TOF sensor",
  "Star wheel;Paddle;Flap;Brush;Conveyor belt;Silicone tubing;PVC roller;Grip tape;O ring;Tubing;Axle shaft;Pinch roller",
]);

add([
  "Name a robot intake component.",
], [
  "Front roller;Pivot arm;Intake arm;Deploy mechanism;Intake pivot;Pneumatic cylinder",
  "Air cylinder;Pivot shaft;Elastic band;Surgical tubing;Funnel;Ground intake;Active intake;Intake bar;Vectored intake wheel;Omni wheel",
  "Flapper;Sweeper;Brush roller;Dead shaft;Roller tube;Intake motor;Noodle;Fork;Guard;Skid plate",
]);

add([
  "Name a way a robot could move a game piece internally.",
], [
  "Conveyor|conveying;Gravity|gravity feed;Gravity chute;Slider;Elevator;Pusher;Piston;Pneumatics;Servo;Arm;Claw;Gripper;Intake",
  "Air cylinder;Linear actuator;Spinning wheels",
  "Carousel;Rotating drum;Screw conveyor;Bucket elevator;Paddle conveyor;Wheel conveyor;Transfer roller;Transfer belt;Shuttle;Wheel indexer;Rotary indexer;Feed gate;Rollers;Lifter;Channel;Ramp feed;Handoff;Flipper;Kicker roller",
  "Spinning belt",
]);

add([
  "Name a part of a flywheel shooter.",
], [
  "Shooter motor;Barrel;Hood angle;Hood adjustment;Shooter wheel;Turret;Speed controller",
  "Turret motor;Shooter hood;Exit velocity;Flywheel speed|rpm|wheel speed;Launch angle;Backspin;Top roller;Bottom roller;Rubber tread;Compression plate",
  "Hood liner;Flywheel mass;Inertia;Position sensor;Vision camera;Hood pivot;Linear actuator;Ball guide;Belt ratio;Counter roller;Kicker;Feed rate;Feed speed;Wheel diameter;PID controller",
]);

add([
  "Name a robot lift or elevator component.",
  "Name a joint or component on a robot arm.",
  "Name an endgame or climbing mechanism part.",
], [
  "Winch;Spool;Drum;Rope;String;Cable drive",
  "Pulley block;Block and tackle;Linear actuator;Pneumatic cylinder|air cylinder|piston;Hydraulic cylinder;Gas strut;Gas spring;Constant force spring;Elastic band;Surgical tubing",
  "Bungee cord;Counterweight;Counterbalance;Pivot;Pivot point;Lead screw;Ball screw;Rack and pinion;Ratchet;Hard stop;Mechanical stop;Brake;Carriage;Slide;Linear slide;Linear rail;Guide rail;Guide roller;Telescoping tube",
  "Extension spring;Torsion spring;Dyneema;Spectra;Winch motor;Lifting strap;Limit sensor;Potentiometer;Absolute encoder;Clevis;Clevis pin;Latch;Hook;End stop",
]);

add([
  "Name a robot lift or elevator component.",
], [
  "Elevator rail;Elevator stage;Inner stage;Outer stage;Elevator motor;Cascade rigging",
  "Continuous rigging;Cable tensioner;Linear bearing;V roller;Cam follower;Drawer slide;Cross member;Aluminum channel;U channel;Rigging",
  "Upright;Mast;Lift chain;Elevator belt;Bearing carriage;Slide block;Track;Carriage plate",
]);

add([
  "Name a joint or component on a robot arm.",
], [
  "Elbow|elbow joint;Shoulder joint|shoulder;Wrist joint|wrist;Arm tube;Link;Linkage;Servo;Gripper;Claw",
  "Four bar;Joint;Revolute joint;Prismatic joint;Spherical joint;Ball joint;Universal joint;Rotary joint;Hinge;Pin joint",
  "Hinge pin;Pivot bearing;Pivot shaft;Worm drive;Rotary actuator;Arm extension;Boom;Forearm;End effector;Turret;Turntable;Connecting rod;Arm motor;Wrist motor;Shoulder motor",
]);

add([
  "Name a device a robot could use to grab a game piece.",
], [
  "Claw|robot claw;Gripper|grabber;Intake;Rollers|roller;Pincher|pincer;Clamp",
  "Hand;Finger;Suction cup;Vacuum gripper|vacuum;Magnet;Electromagnet;Pneumatic claw;Servo claw;Mechanical claw;Two finger gripper",
  "Three finger gripper;Parallel gripper;Angular gripper;Adaptive gripper;Compliant gripper;Pneumatic gripper;Electric gripper;Servo gripper;Roller gripper;Wheel intake;Compliant wheels;Belt intake;Active intake;Passive intake;Floor intake;Hatch grabber;Intake wheels;Pinch rollers;Forklift",
  "Spatula;Funnel;Net;Latch;Jaw;Tongs;Grapple;Hook and loop;Expansion gripper;Flipper;Sweeper;Roller claw;Collector;Vacuum pump;Suction pad;Bucket intake;Clamshell;Grappling hook",
]);

add([
  "Name an endgame or climbing mechanism part.",
], [
  "Climber|climb mechanism;Climber arm;Climbing hook;Climb motor;Grappling hook;Cylinder",
  "Strap;Ladder;Rung;Climber pivot;Climber gearbox;Hang bar;Hang mechanism;Hook arm;Shackle;Locking pin",
  "Winch drum;Carabiner;Rope clamp;Eye bolt;Winch strap;Steel cable;Chain hook;Ratchet strap;Locking mechanism;Elevator;Telescoping arm",
]);

add([
  "Name a way to reduce friction in a robot mechanism.",
], [
  "Grease;Oil;Lubrication;Dry lubricant;Graphite;PTFE|teflon;Bearing;Wheel;Pulley;Spacer",
  "Silicone spray;White lithium grease;Bearing grease;Shim;Linear slide;Slide rail",
  "Guide rail;V roller;Ball transfer;Thrust washer;Nylon washer;UHMW tape;Low friction tape;Delrin bushing;Plain bearing;Flanged bearing;Oilite bushing;Pillow block;Air bearing;Magnetic bearing;Linear guide;Brass bushing;Tapered roller bearing;Radial bearing;Self aligning bearing",
  "Ball screw;Linear actuator guide;Drawer slide;Cam roller;Roller guide;Shaft support;Bearing block;Rail;Track roller;Linear carriage;Needle roller;Guide wheel;Plastic bushing;Wear pad",
]);

add([
  "Name a mechanical way to transmit torque.",
], [
  "Rack and pinion;Lead screw;Spline shaft;Friction clutch;Belt and pulley;Chain and sprocket",
  "Magnetic coupling;Harmonic drive;Flex shaft;Gear coupling;Torque converter;Planetary drive;Timing chain;Cord drive;Universal coupling;Direct drive",
  "Cable drive;Fluid coupling",
]);

add([
  "Name a fastener a robot team might stock.",
], [
  "Machine screw;Cap screw;Socket head cap screw|SHCS;Button head screw|BHCS;Flat head screw|FHCS;Self tapping screw;Clamp;Zip tie|cable tie;Bushing",
  "Wood screw;Sheet metal screw;Shoulder screw;Thumb screw;Grub screw;Hex bolt;Carriage bolt;Eye bolt;U bolt;Shoulder bolt",
  "Flange bolt;Through bolt;Lag bolt;Stud;Threaded rod;Hex nut;Jam nut;Wing nut;Cap nut|acorn nut;Flange nut;Nylon locknut|nylock|nyloc;Keps nut;Rivet nut|rivnut|nutsert;Coupling nut;Square nut;Castle nut;Weld nut;Flat washer;Lock washer",
  "Fender washer;Split washer;Belleville washer;Wave washer;Shim;Dowel pin;Roll pin;Spring pin;Hitch pin;Ball lock pin;Quick release pin;Hairpin clip;Linchpin;Retaining ring;Circlip;E clip;Blind rivet|pop rivet;Solid rivet;Threaded standoff;Hex standoff;Heat set insert;Helicoil;Cleco;Hose clamp;Velcro;Bracket;Angle bracket;Gusset;R clip;Shaft collar;Key;Clip;Snap fastener;Spring clip;Push nut;Tee bolt;T slot nut;Panel nut;Speed nut;Locking pin;Nail",
]);

add([
  "Name a robot frame material.",
  "Name a material used to prototype a robot mechanism.",
], [
  "Aluminum|aluminium|aluminum alloy;Steel;Stainless steel;Mild steel;Cold rolled steel;Hot rolled steel;Aluminum extrusion|8020|80 20 extrusion|t slot extrusion;Polycarbonate|lexan|PC;Plastic;Wood",
  "Spring steel;Tool steel;Chromoly;Titanium;Magnesium;Brass;Copper;Bronze;Zinc;Sheet metal",
  "Angle iron;Steel tube;Square tubing;Round tube;Rectangular tubing;Aluminum sheet;Aluminum plate;Aluminum tube;Acrylic|plexiglass|PMMA;Nylon|PA;Acetal|POM;HDPE|high density polyethylene;UHMW|UHMWPE;Polyethylene;Polypropylene|PP;ABS;PLA",
  "PETG;PET;PVC;Polystyrene;Carbon fiber|carbon fibre|CFRP;Fiberglass|fibreglass|GFRP;G10;FR4;Plywood;MDF;Hardboard;Balsa;Birch plywood;Oak;Pine;Maple;Bamboo;Composite;Honeycomb panel;Foam core;3D printed plastic;Aluminum bar;Flat stock;Channel;C channel;Box tube;Aluminum channel;Aluminum honeycomb;T slot;V slot",
]);

add([
  "Name a part in a robot electrical system.",
], [
  "Battery|12V battery|robot battery;Battery cable;Main breaker|120A breaker|main circuit breaker;Breaker|circuit breaker;Power distribution hub|PDH|rev pdh;Power distribution panel|PDP|ctre pdp;Robot controller|roborio|rio|roborio 2|roborio 2.0;Radio|robot radio|vh109|radio bridge;Motor controller|ESC|speed controller;CAN bus;Motor;Servo;Limit switch;Sensor;Camera;Controller",
  "Voltage regulator module|VRM;Radio power module|RPM;Pneumatic control module|PCM;Pneumatic hub|PH|rev ph;Spark MAX|rev spark max;Spark Flex|rev spark flex;Talon FX",
  "Talon SRX;Victor SPX;Victor SP;Spark;CANivore;CANcoder;CAN wire;CAN terminator;Termination resistor;CAN splitter;CAN bridge;Powerpole;Anderson connector|SB50;Battery connector;Battery lead;Ground wire;Ethernet cable;PWM cable",
  "USB cable;Signal wire;Compressor;Solenoid;Double solenoid;Pressure switch;Gyro;IMU;Limelight;Raspberry Pi;Coprocessor;Accelerometer;Resistor;Capacitor;Diode;Transistor;LED strip;Robot signal light|RSL;Fuse holder;Bus bar;Ground;Terminal block;Ring terminal;Wago;Crimp;Switching regulator;DC DC converter;Buck converter;Power switch;Power supply;Breadboard;PCB;Microcontroller;Arduino;Control hub;Expansion hub",
]);

add([
  "Name a sensor a robot can use for feedback.",
  "Name a kind of robot position sensor.",
], [
  "Encoder;Absolute encoder;Incremental encoder;Quadrature encoder;Relative encoder;Duty cycle encoder;Limit switch|endstop|micro switch;Camera|vision camera",
  "Through bore encoder|rev through bore encoder;Shaft encoder;Rotary encoder;Linear encoder;Magnetic encoder;Optical encoder;Motor encoder;Hall effect sensor|hall sensor|hall effect;CANcoder|CTRE CANcoder;CTRE magnetic encoder",
  "Potentiometer|pot;Rotary potentiometer;Linear potentiometer;String potentiometer|string pot;Reed switch;Proximity sensor;Inductive sensor;Capacitive sensor;Beam break sensor|beam break|break beam|photo gate;Optical sensor;IR sensor|infrared sensor;Ultrasonic sensor|ultrasonic|sonar;Distance sensor|rangefinder;Laser rangefinder;LiDAR;Time of flight sensor|tof|tof sensor;LaserCAN;CANrange",
  "IMU|inertial measurement unit;Gyroscope|gyro;Accelerometer;NavX|navx mxp;Pigeon|pigeon 2|pigeon 2.0;Limelight;Depth camera;Stereo camera;Tracking wheel;Odometry pod;Resolver;GPS;Magnetometer;Compass;Vision sensor;Photoelectric sensor;Touch sensor;Bump switch;Draw wire encoder;Linear transducer;Absolute position sensor;Position encoder",
  "LVDT",
]);

add([
  "Name a sensor a robot can use for feedback.",
], [
  "Color sensor;Current sensor;Voltage sensor;Pressure sensor;Force sensor;Load cell",
  "Temperature sensor;Thermistor;Strain gauge;Light sensor;Tachometer;Speed sensor;Flow sensor;Torque sensor;Microphone;Power distribution hub",
  "Radar;Optical flow sensor;Rev color sensor;Spark MAX encoder",
]);

add([
  "Name a type of electrical connector.",
], [
  "Anderson Powerpole|powerpole|anderson;Anderson SB50|SB50|Anderson battery connector;XT30;XT90;EC3;EC5",
  "IC3;IC5;JST connector|JST|JST PH|JST XH|JST SM;Dupont connector|dupont;Wago lever nut|Wago|lever nut;Molex connector|Molex;Molex micro fit;Molex mini fit;Bullet connector|bullet;Ring terminal|ring lug",
  "Spade terminal|fork terminal|spade;Quick disconnect|faston;Butt splice|butt connector;Crimp connector;Wire nut;Wire cap;Terminal lug;Pin terminal;Blade connector;Screw terminal;Spring terminal;Phoenix connector;DIN connector;D sub;DB9;DB25;BNC;SMA;Coax connector",
  "IDC connector;Ribbon cable connector;Pin header;Socket header;Servo connector;PWM connector;CAN connector;USB|USB connector;USB A;USB B;Micro USB;Mini USB;Ethernet connector;RJ11;RJ12;HDMI;Banana plug;Alligator clip;Crocodile clip;DC power jack;Tamiya connector;Deans connector|T plug;FRC battery connector;Neutrik connector;XLR;Aviation connector;Deutsch connector;Waterproof connector;Heat shrink splice;Solder sleeve;Bootlace ferrule;Cable lug;Twist on connector;Wire splice;Splice connector;Terminal strip;Lever connector",
]);

add([
  "Name a tool used to diagnose robot wiring.",
], [
  "Multimeter|DMM|digital multimeter|multi tester|VOM;Voltmeter;Ohmmeter;Ammeter;Galvanometer;Wattmeter;Laptop",
  "Power meter;Current meter;Current clamp;AC clamp meter;DC clamp meter;Oscilloscope|scope|o scope;Probe;Test probe;Test leads;Logic probe",
  "Circuit tester;CAN bus tester;CAN analyzer;Network tester;Ethernet tester;Signal generator;Function generator;Power probe;Bench supply;Battery beak|batterybeak;Battery analyzer;Battery load tester;Battery checker;FRC radio configuration utility;Driver station;Continuity meter;Continuity buzzer;Megohmmeter|megger",
  "Resistance meter;LCR meter;Capacitance meter;Fuse tester;Test pen;Wire toner;Cable tracer;Infrared thermometer;Thermometer;FLIR camera;Data logger;CANivore;CAN reader;LED tester;Polarity tester;LED test light;Diagnostic software",
]);

add([
  "Name a common electrical failure mode on a robot.",
  "Name a common reason a robot might be repaired between matches.",
], [
  "Short circuit|short|shorted wire;Open circuit|open wire;Loose connection|loose wire|loose cable;Loose terminal;Loose connector;Broken connector",
  "Unplugged wire;Disconnected battery;Dead battery|low battery|drained battery;Bad battery;Brownout|voltage sag|low voltage;Power loss;Power drop;Battery disconnect;Loose battery cable;Bad battery connector",
  "Loose breaker;Tripped breaker;Blown fuse;Broken wire|cut wire|snapped wire;Frayed wire;Pinched wire;Damaged wire;Bad crimp|loose crimp;Bad solder joint|cold solder joint;Damaged insulation;Corrosion;Ground fault;Loose ground;Bad ground;Overheating;Overcurrent;Overloaded circuit;Faulty switch;Bad breaker",
  "Wire fatigue;Loose screw;Loose lug;Loose power cable;Loose Anderson connector;Loose powerpole;Failing motor controller;Motor short;Burnt wire;Melted connector;Reversed polarity;Faulty battery lead;Loose fuse;Voltage drop;Damaged cable",
]);

add([
  "Name a wire management item on a robot.",
], [
  "Cable tie|zip tie|ty wrap;Velcro strap|velcro|hook and loop;Heat shrink|shrink wrap|heat shrink tubing;Drag chain|cable chain|energy chain|e chain;Electrical tape;Tape",
  "Gaffer tape;Braided sleeve|techflex;Expandable sleeving;Cable wrap;Split loom;Wire harness;Wire duct;Cable duct;Raceway;Panduit",
  "Cable tray;Cable mount;Zip tie mount;Cable tie base;P clamp;Cable clamp;Wire clip;Wire holder;Cable organizer;Cable comb;Cable carrier;Cable guide;Cable track;Cable reel;Spiral sleeve;Cable sheath;Insulation;Rubber boot;Protective tubing",
  "Flexible conduit;Corrugated tubing;Nylon sleeve;Mesh sleeve;Wire channel;Wire cover;Adhesive clip;Mounting pad;Cable lacing;Lacing cord;Cable tie anchor;Cable tie holder;Cord grip;Strain relief boot;Wire wrap;Service loop;Braided loom;Wire tie;Cable sock;Cable bushing;Rubber grommet",
]);

add([
  "Name a task a robot program might perform.",
], [
  "Autonomous|auto|autonomous mode;Drive|driving|drive control;Steering;Swerve control;Heading hold;Field oriented drive;Intake|collect game pieces",
  "Balance|auto balance;Auto align|alignment;Targeting|aiming;Auto aim;Shooting|shoot;Climbing|climb;Outtake;Scoring;Indexing",
  "Feeding;Elevator control;Arm control;Shooter control;Speed control;Position control;Motion control;Closed loop control;Open loop control;Path following|follow path;Path planning;Navigation;Localization;Pose estimation;Trajectory generation;Vision|computer vision;Object detection;AprilTag detection;Camera streaming",
  "Image processing;LED control;Sensor fusion;Read sensors;Read joystick;Input handling;Joystick control;Button binding;Command scheduling;Motor control|run motors;Motor braking;Set motor speed;Feedforward;PID|PID loop;Current limiting;Soft limits;Homing;Zeroing;Calibration;Self test;Diagnostics;Logging;Dashboard updates;NetworkTables;Communication;Error handling;Watchdog;Emergency stop;Brownout protection;Battery monitoring;Simulation;Compressor control;Pneumatic control;Rumble feedback;Game piece detection",
]);

add([
  "Name a source of robot telemetry.",
], [
  "Voltage|volts;Current|amps|amperage;Power;Energy;Battery level;Battery current;Encoder|encoder readings;Pitch;Speed;Distance;Air pressure",
  "Motor voltage;Motor temperature;Motor speed|rpm;Motor position;Motor output;Motor torque;Motor velocity;Stator current;Supply current",
  "Encoder ticks;Encoder velocity;Angle;Angular velocity;Gyro|gyroscope;Gyro angle;Yaw;Roll;Acceleration;Velocity;Position;Odometry;Robot pose|pose;X position;Y position;Wheel speed",
  "Steering angle;Drive speed;Chassis speed;Arm position;Elevator height;Shooter RPM;Intake current;Climb height;Sensor readings;Game piece count;Beam break state;Target distance;Vision data;AprilTag ID;Target angle;Camera feed;FPS;Latency;Ping;Signal strength;Network traffic;CAN errors;CPU usage;Memory usage;Loop time;Uptime;Match timer;Robot state;Enabled state;Alliance color;Faults;Error codes;Warnings;Command status;PID error;Setpoint;Compressor state;Joystick input;Button state;Autonomous selection;Brownouts;Battery status;Limit switches",
]);

add([
  "Name an autonomous navigation concept.",
], [
  "Path following;Pathfinding;Path generation;Trajectory generation;Trajectory following;PID controller|PID|PID control;Encoder",
  "P controller;PD controller;PI controller;PIDF;Feedback;Closed loop control;Feedforward control;State estimation;Sensor fusion",
  "Particle filter;Complementary filter;Dead reckoning;SLAM;Mapping;A star|A star algorithm;Dijkstra|Dijkstras algorithm;RRT;RRT star;Breadth first search|BFS;Depth first search|DFS;Dynamic replanning;Path smoothing;Lookahead;Lookahead distance;Curvature;Bezier curve;Cubic spline",
  "Hermite spline;Interpolation;Kinematics;Inverse kinematics;Forward kinematics;Dynamics;Velocity;Acceleration;Jerk;Trapezoidal profile;Motion constraints;Heading control;Position control;Velocity control;Holonomic drive controller;Ramsete;Model predictive control|MPC;Field relative control;Coordinate transform;Field coordinates;Robot relative control;Pose;Rotation;Translation;Heading;Gyro;IMU;AprilTags;Vision tracking;Vision localization;PathPlanner;Choreo;Auto alignment;Feedback control;Target tracking;Collision avoidance;Optimal control;Swerve odometry",
  "Kalman filter;Extended Kalman filter|EKF;LTV controller",
]);

add([
  "Name a computer vision task on a robot.",
], [
  "AprilTag detection|apriltag|fiducial detection|tag detection;Tracking;Object tracking;Game piece detection;Robot detection;Target detection;Pitch",
  "Color detection;Shape detection;Line detection;Line following;Ball tracking;Contour tracking;Tape detection;Reflective tape tracking;Retroreflective targeting;Goal detection",
  "Goal tracking;Target identification;Target localization;Localization;Robot pose estimation;Robot localization;Heading estimation;Angle estimation;Range estimation;Depth estimation;Target distance;Target angle;Yaw;Distance measurement;Image classification;Image processing;Blob detection;Thresholding",
  "HSV filtering;Color filtering;Color segmentation;Contour filtering;Noise reduction;Lens correction;Undistortion;Corner detection;Feature extraction;Pattern matching;Template matching;Object recognition;Fiducial tracking;Barcode detection;ArUco detection;Stereo vision;SolvePnP;Triangulation;Image capture;Auto aiming;Auto alignment;Machine learning;Obstacle detection;Field localization;Bounding box detection;Target centering",
]);

add([
  "Name a programming concept used in robot code.",
], [
  "Loop|looping;For loop;While loop;If statement|if|conditional;If else;Switch statement|switch case",
  "Boolean;Variable;Constant;Array;List;Map;Dictionary;Set;Stack;Enum",
  "Object;Method;Constructor;Parameter;Return value;Module;Package;Library;API;Inheritance;Polymorphism;Encapsulation;Abstraction;Composition;Object oriented programming|OOP;Recursion;Iteration;Lambda;Event handler",
  "Event driven programming;Scheduler|command scheduler;Command based programming|command based;Command group;Trigger;Default command;Sequential command group;Parallel command group;Instant command;Timed robot;Periodic function;State;State transition;Singleton;Factory;Observer;Strategy pattern;Design pattern;Multithreading;Concurrency;Asynchronous programming;Interrupt;Exception handling;Try catch;Error handling;PID;Feedback loop;Control loop;Deadband;Debouncing;Timer interrupt;Data structure;Algorithm;Thread pool;Synchronization;Task;Coroutine;Boolean logic;Operator;Condition;Sequence;Function call;Nested loop;Early return;Type checking",
]);

add([
  "Name a way to test robot software before a match.",
], [
  "Testing;Debugging;Print statements|print|println|console logging;Logging;Data logging;Replay",
  "Simulator|sim|robot simulation;WPILib simulation;Unit testing;Integration testing;System test;End to end testing;Functional testing;Manual testing;Automated testing;Smoke test",
  "Dry run;Test mode;Practice match;Practice run;Test on robot;Test on blocks;Test bench;Mock objects;Mock sensors;Continuous integration|CI;Build code;Compile;Linting;Type checking;Peer review;Pair programming;Code inspection;Rubber duck debugging;Breakpoint",
  "Debugger;Step through code;Stack trace;Error log;Driver station logs;Dashboard;SmartDashboard;Shuffleboard;AdvantageScope;Glass;NetworkTables;Telemetry;Live testing;Stress test;Load test;Boundary testing;Edge case testing;Performance test;Timing analysis;Profiling;Assertions;Code coverage;Test harness;Test autonomous;Motor test;Sensor test;Calibration;Sanity check;Checklist;Version control;Regression testing",
]);

add([
  "Name a shop process for making robot parts.",
], [
  "Cutting|cut;Machining;CNC machining;CNC milling;Routing;Laser engraving",
  "Plasma cutting;Wire EDM;EDM;Grinding;Surface grinding;Polishing;Filing;Hacksawing;Bandsawing;Boring",
  "Counterboring;Countersinking;Threading;Thread cutting;Die cutting;Punching;Shearing;Stamping;Pressing;Forming;Rolling;Forging;Casting;Sand casting;Injection molding;Compression molding;Vacuum forming;Thermoforming;Extrusion",
  "Additive manufacturing;FDM printing|FDM;SLA printing|SLA;SLS printing|SLS;Resin printing;Metal printing;Hot wire cutting;Laminating;Composite layup;Carbon fiber layup;Gluing;Bonding;Brazing;Soldering;Spot welding;MIG welding;TIG welding;Heat bending;Sheet metal bending;Broaching;Knurling;Facing;Chamfering;Pocketing;Slotting;Planing;Shaping;Notching;Hole punching;Sandblasting;Powder coating;Anodizing;Painting;Heat treating;Etching;Assembly;Press fitting;Turning on a lathe",
]);

add([
  "Name a machine a robotics team might use in the build room.",
], [
  "Mill|milling machine|manual mill|knee mill|bridgeport;CNC mill|CNC milling machine;CNC machine|CNC;Lathe|metal lathe|manual lathe;CNC lathe;Wood lathe;Drill;Roller",
  "Router;Table saw;Miter saw|mitre saw;Circular saw;Jigsaw;Cold saw;Horizontal bandsaw;Vertical bandsaw;Hacksaw;Power saw",
  "Panel saw;Radial arm saw;Hand drill;Cordless drill;Bench drill;Magnetic drill;Tapping machine;Bench grinder;Angle grinder;Surface grinder;Disc sander;Orbital sander;Drum sander;Spindle sander;Belt grinder;Sander;Hydraulic press;Press brake",
  "Sheet metal shear;Punch press;Ironworker;Tube bender;Pipe bender;Notcher;Welder;MIG welder;TIG welder;Spot welder;Plasma cutter;CNC plasma cutter;Laser engraver;Wire EDM;Waterjet cutter;FDM printer;Resin printer;SLA printer;SLS printer;Vacuum former;Injection molding machine;Planer;Jointer;Shaper;Engraver;Rotary tool|dremel;Heat press;Hot wire cutter;Vinyl cutter",
  "EDM machine",
]);

add([
  "Name a hand tool used to assemble a robot.",
  "Name an item a pit crew should pack for competition.",
], [
  "Hex key|allen key|allen wrench|hex wrench|allen;Hex driver;Hex key set;Ball end hex key;T handle wrench;Torx key;Clamp",
  "Torx driver;Torx screwdriver;Phillips screwdriver|phillips head screwdriver;Flathead screwdriver|slotted screwdriver;Precision screwdriver;Ratchet|ratchet wrench;Socket;Socket set;Deep socket;Socket extension",
  "Breaker bar;Combination wrench;Crescent wrench|adjustable wrench;Open end wrench;Box end wrench;Ratcheting wrench;Spanner;Pipe wrench;Flare nut wrench;Torque screwdriver;Tap wrench;Tap;Die;Die stock;Wire cutters|wire cutter;Side cutters;Diagonal cutters;Flush cutters;Cable cutters",
  "Snips;Tin snips;Scissors;Utility knife|box cutter;Hobby knife|xacto knife;Needle nose pliers|long nose pliers;Locking pliers|vise grips;Slip joint pliers;Snap ring pliers;Channel locks;Lineman pliers;Tweezers;Mallet;Rubber mallet;Dead blow hammer;Ball peen hammer;Center punch;Pin punch;Punch;Chisel;Pry bar;Pick;Hacksaw;Hand saw;Rasp;Round file;Flat file;Needle file;Hand drill;C clamp;Vise;Rivet nut tool|rivnut tool;Pop rivet gun|riveter;Wire crimper;Ferrule crimper;Soldering iron;Ruler;Combination square;Feeler gauge;Micrometer;Awl;Drill bit;Scoring knife;Wire brush;Sandpaper",
]);

add([
  "Name a type of 3D print defect.",
], [
  "Warping|warp|curling;Stringing|strings|webbing;Layer shift|layer shifting|shifted layers;Under extrusion|under extruding;Over extrusion|over extruding;Poor bed adhesion|not sticking|bed adhesion",
  "Elephant foot|elephants foot;Layer delamination|delamination|layer separation;Ghosting|ringing;Blobs|zits;Spaghetti|spaghettification;Birds nest;Failed supports;Support failure;Drooping;Sagging",
  "Bad overhang;Overhang curling;Bridging failure;Poor bridging;Pillowing;Gaps;Holes;Cracking;Splitting;Bubbling;Bubbles;Burn marks;Burnt filament;Oozing;Pitting;Rough surface;Layer lines;Visible seam;Z seam",
  "Z wobble;Z offset error;First layer failure;Uneven first layer;Poor layer adhesion;Brittleness;Weak infill;Missing layers;Skipped layers;Inconsistent extrusion;Nozzle drag;Nozzle marks;Dimensional inaccuracy;Shrinkage;Oversized holes;Undersized holes;Surface scarring;Rough top layer;Gaps in top layer;Corner lifting;Bed lifting;Bulging;Filament grinding;Infill showing through;Seam blobs;Salmon skin;Vibration marks;Moisture bubbles;Color bleeding;Layer misalignment;Print detachment",
]);

add([
  "Name a CAD feature used to model a robot part.",
], [
  "Sketch;Extrude|extrusion|boss extrude;Extruded cut|cut extrude|extrude remove;Cut;Revolve|revolution;Revolved cut",
  "Fillet|round;Chamfer|bevel;Shell;Loft;Loft cut;Sweep;Swept cut;Path;Line;Arc",
  "Circle;Rectangle;Polygon;Slot;Spline;Point;Plane|reference plane;Axis;Coordinate system;Construction geometry;Dimension;Constraint;Linear pattern|rectangular pattern;Circular pattern|polar pattern;Curve pattern;Feature pattern;Mirror;Boolean|boolean operation;Union|combine",
  "Subtract|difference;Intersect;Hole wizard;Thread;Tapped hole;Counterbore;Countersink;Split face;Split part;Move face;Delete face;Replace face;Offset face;Thicken;Trim;Extend;Transform;Rotate;Translate;Scale;Wrap;Helix;Spiral;Project;Offset;Boundary surface;Fill;Surface extrude;Surface loft;Ruled surface;Enclose;Sheet metal;Flange;Bend;Hem;Gusset;Frame;Weldment;Derive;Import;Variable;Configuration;Mate;Suppress;Pattern;Face blend;Sweep path",
]);

add([
  "Name a dimension or tolerance on a technical drawing.",
], [
  "Thickness;Depth;Angle;Distance;Position|true position;Location",
  "Hole diameter;Hole depth;Counterbore diameter;Countersink angle;Countersink diameter;Bore diameter;Shaft diameter;Outer diameter|OD|outside diameter;Inner diameter|ID|inside diameter;Wall thickness",
  "Center distance;Bolt circle diameter|BCD;Pitch circle diameter;Slot length;Slot width;Thread size;Thread depth;Thread class;Thread callout;Threads per inch|TPI;Major diameter;Minor diameter;Pitch diameter;Chamfer size;Fillet radius;Bend radius;Bend angle;Parallelism;Straightness",
  "Circularity|roundness;Cylindricity;Angularity;Symmetry;Runout;Circular runout;Total runout;Profile of a line;Profile of a surface;Surface roughness;Fit;Interference;Press fit;Slip fit;Clearance fit;Allowance;Datum;Datum reference;Maximum material condition|MMC;Least material condition|LMC;GD&T;Geometric tolerance;Bilateral tolerance;Unilateral tolerance;Limit dimension;Basic dimension;Nominal size;Tolerance class;Keyway width;Overall length;Hole pattern;Edge distance",
]);

add([
  "Name a material used to prototype a robot mechanism.",
], [
  "Foam|styrofoam;Foam board|foamcore board;EVA foam;Pool noodle;Paper;Cardstock;Tape;Glue;Wire",
  "Poster board;Corrugated plastic|coroplast;Corrugated cardboard;Chipboard;Particle board;Scrap wood;Wood block;Craft stick|popsicle stick;Paint stick;Dowel",
  "Skewer;Toothpick;String;Rope;Twine;Fishing line;Duct tape;Masking tape;Hot glue;Epoxy;Velcro;Rubber;Silicone;PVC tubing;Plastic sheet;Plastic bottle;PVC foam",
  "PET bottle;Modeling clay;LEGO|lego bricks;K nex;Erector set;3D printer filament;Coat hanger;Sponge;Fabric;Elastic;Surgical tubing;Steel wire;Paper clip;Straw;Cardboard tube;Foam roller;Foam sheet;Scrap metal;Balsa wood;Masonite;MDF board;PVC board;Paint stirrer",
  "Aluminum foil",
]);

add([
  "Name an item a pit crew should pack for competition.",
], [
  "Battery|spare battery|robot battery;Battery beak;Power strip;Extension cord;Laptop charger;Driver station;Controller|gamepad|joystick;Solder;Motor controller;Breaker;Fuse;Sensor;Encoder;Bumpers;Wheels;Gearbox;Chain;Belt;Bearing;Shaft;Nut;Screw;Bolt;Washer;Spacer;Drill;Charger;Radio;Water;Pliers;Wrench;Screwdriver;Hammer",
  "USB cable;Ethernet cable;Multimeter;Clamp meter;Flux;Heat gun;Heat shrink;Electrical tape",
  "Duct tape;Gaffer tape;Spare robot radio;Spare roboRIO;Anderson connector;Powerpole;Pneumatic tubing;Fittings;Air compressor;Robot cart;Robot stand;Blocks;Bumper pins",
  "Tread;Sprockets;Gears;Pulleys;Shaft collars;Rivet;Fasteners;Loctite;Super glue;Epoxy;Tools|toolbox;Cordless drill;Impact driver;Dremel;Spare parts;Spare hardware;Gloves;Ear plugs;Goggles;Broom;Dustpan;Shop towels;Rags;Flashlight;Sharpie;Marker;Pen;Notebook;Clipboard;Label maker;Snacks;Team banner;Team buttons;Spare bumpers;Scouting tablet;Inspection checklist;Game manual;Scale;Paper towels;Trash bags;Spare wire;Spare connectors;Spare fuses;Spare breaker;Wire stripper;Crimper;Calipers;Tape measure;Nut driver;Torque wrench;File;Rivet gun",
]);

add([
  "Name a pre-match robot check.",
], [
  "Battery|charge|battery charge|charged battery|fresh battery;Battery connection;Battery strap;Main breaker;Bumpers|bumper color|correct bumpers;Bumper height;Radio;Camera;Encoder;Wheels;Wiring;CAN bus;Code;Autonomous|auto selection|auto routine;Arm;Intake;Pneumatics;Air pressure;Power",
  "Bumper pins;Alliance color;Team number;Robot connection;Communications;Driver station|DS;Joystick|controller;Controller ports;Laptop battery",
  "Dashboard;Vision;Limelight;AprilTags;Gyro;Gyro calibration;Gyro zero;Swerve calibration;Steering;Drivetrain;Tire pressure;Wheel tread;Chain tension;Belt tension;Bolts;Loose screws",
  "Fasteners;Nuts;Frame;Loose wires;Connectors;Motor connections;Motors;Program;Robot enabled status;Starting position;Starting configuration;Preload;Game piece;Shooter;Climber;Elevator;Brakes;Air leaks;Compressor;Sensors;Limit switches;Robot size;Weight;Inspection sticker;Safety;Tools removed;Loose parts;Robot signal light|RSL;Match number;Field assignment",
]);

add([
  "Name a common reason a robot might be repaired between matches.",
], [
  "Broken chain|snapped chain;Chain fell off;Chain tension;Loose belt;Slipping belt;Belt tension",
  "Broken wheel;Worn tread;Flat tire;Loose wheel;Loose nut;Loose screw;Missing bolt;Broken bolt;Stripped screw;Broken gear",
  "Gearbox failure;Broken shaft;Bent axle;Bad bearing;Seized bearing;Broken motor;Burnt motor;Motor failure;Controller failure;Encoder failure;Broken sensor;CAN error;CAN disconnect;Broken radio;Lost communication;Code bug|software bug;Crash;Collision;Loose bumper",
  "Bumper damage;Broken intake;Shooter jam;Game piece jam;Broken roller;Broken arm;Broken climber;Elevator jam;Air leak;Pneumatic leak;Broken piston;Broken spring;Snapped cable;Bent frame;Crack;Broken weld;Broken bracket;Loose pulley;Bent plate;Damaged swerve module;Misalignment;Overheating;Camera failure",
]);

add([
  "Name a team resource beyond the robot itself.",
], [
  "Portfolio;Engineering portfolio;Design notebook;Build log;Engineering log;Robot binder;Prototype",
  "Team binder;Robot poster;Presentation;Slideshow;Video;Photos;Robot reveal video;Robot demo;Sample parts",
  "CAD drawings;Technical drawings;CAD files;Computer model;3D model;Design sketches;Design report;Design process;Design history;Test results;Test data;Graphs;Charts;Scouting data;Strategy guide;Robot spec sheet;Robot one pager;Team handout;Flyer",
  "Brochure;Business plan;Budget;Fundraising plan;Sponsorship packet;Sponsor banner;Sustainability plan;Outreach report;Impact essay;Impact presentation;Award submission;Team history;Team photo;Social media;Team website;GitHub|github repository;Source code;Circuit diagram;Pneumatic diagram;Assembly instructions;Training manual;Safety binder;Safety checklist;Team handbook;Project timeline;Schedule;Gantt chart;Talking points;Elevator pitch",
]);

add([
  "Name a place within a FIRST Championship venue.",
], [
  "Pit area|pits|pit|team pits;Practice field|practice area;Competition field|field|playing field;Stands|bleachers|seating;Queue|queueing area|queueing;Driver station",
  "Alliance station;Scoring table;Scoring area;Inspection station|inspection;Robot inspection;Weigh station;Machine shop;Repair station;Spare parts desk;Parts counter",
  "Pit admin|pit administration;Volunteer lounge;Volunteer check in;Judge room;Judges lounge;Interview room;First aid station;Medical station;Lost and found;Help desk;Entrance;Lobby;Exit;Hallway;Restroom|bathroom;Food court;Concession stand;Cafeteria;Lunch area",
  "Merchandise booth|merch booth;FIRST store;Sponsor booth;Vendor booth;Exhibit hall;Innovation faire;Scholarship row;Conference room;Ballroom;Arena;Stadium;Convention center;Einstein|Einstein field;Division field;FRC field;FTC field;FLL area;Cart parking;Battery charging station;Robot cart lane;Elevator;Escalator;Stairs;Badge pickup;Media area;Stage;Audience;Quiet room;Classroom",
]);

add([
  "Name a way to identify an FRC team at an event.",
], [
  "Team number|number|team id;Team name|name;Bumper number|bumpers|bumper;Team logo|logo;Pit banner|banner;Team shirts|shirts|shirt|team shirt|t shirt|uniform|jersey;Robot;Pit;Country;Safety glasses",
  "Team colors|colors|colours;Team flag|flag;Buttons|button|pin|team buttons;Mascot|team mascot;Robot design;Robot color;Robot branding;Pit display",
  "Pit number;Pit location;Team sign;Sign;Decals;Stickers;Business card;Flyer;Handout;Trading card;Scouting sheet;Roster;Team list;School name;School;City;Hometown;State",
  "Sponsor;Sponsor logo;Social media;Instagram;QR code;Name tag;Badge;Lanyard;Hat;Hoodie;Jacket;Costume;Swag;Cheer;Chant;Motto;Slogan;Nickname;Drive team uniform;Robot cart;Team patch;Team branding;Team photo",
]);

add([
  "Name a type of wheel used on a mobile robot.",
  "Name a type of robot wheel.",
], [
  "Omni wheel|omni|omnidirectional wheel;Mecanum wheel|mecanum|mechanum|mechanum wheel;Traction wheel|traction;Compliant wheel|compliant|compliance wheel;Caster wheel|caster|castor;Pneumatic wheel|pneumatic|air filled wheel",
  "Colson wheel|colson;Flex wheel|flex;Foam wheel;Swerve wheel|swerve;Solid wheel;Spoked wheel;Treaded wheel;Tire|tyre;Rubber wheel|rubber;Plastic wheel",
  "Silicone wheel;Polyurethane wheel;Aluminum wheel;Nylon wheel;Steel wheel;Wooden wheel;3D printed wheel;Grip wheel;High grip wheel;Smooth wheel;Knobby wheel;Off road wheel;Ball wheel;Swedish wheel;Swivel caster;Fixed caster;Powered caster;Ball caster;Dual omni wheel",
  "Double omni wheel;Single omni wheel;Steerable wheel;Drive wheel;Idler wheel;Dead wheel;Tracking wheel;Encoder wheel;Hub motor wheel;Airless wheel;Foam filled wheel;Solid rubber wheel;Billet wheel;Hollow wheel;Wheel leg|wheg;Gecko wheel;Vectored wheel;Performance wheel;Stealth wheel;HiGrip wheel;Andymark wheel;KOP wheel;BaneBots wheel;Grasshopper wheel;Plaction wheel;Pneumatic tire;Flat free wheel;Slick wheel;Skate wheel;Inline skate wheel;Hex bore wheel;Skateboard wheel;Machined wheel;Intake wheel;Shooter wheel",
]);

add([
  "Name a kind of motor used in robotics.",
], [
  "DC motor|DC;Brushed DC motor|brushed|brushed motor;Brushless DC motor|brushless|brushless motor|BLDC;Stepper motor|stepper;Servo motor|servo|servomotor;AC motor|AC;CIM|CIM motor;NEO|rev neo|neo motor|neo 1.1;Falcon 500|falcon|ctre falcon 500;Kraken X60|kraken|ctre kraken x60|wcp kraken x60",
  "Induction motor;Synchronous motor;Asynchronous motor;Permanent magnet motor;Universal motor;Reluctance motor;Switched reluctance motor;Hybrid stepper;Bipolar stepper",
  "Unipolar stepper;Permanent magnet stepper;Closed loop stepper;Digital servo;Continuous rotation servo;RC servo;Analog servo;Smart servo;DC gearmotor;Planetary gearmotor;Worm gear motor;Spur gear motor;Hub motor;Direct drive motor;Pancake motor;Torque motor;Piezoelectric motor;Ultrasonic motor",
  "Air motor;NEMA 17;NEMA 23;NEMA 34;Mini CIM;BAG motor|BAG;775pro|775 pro motor;775 motor;550 motor;RS 550;RS 775;NEO 550|rev neo 550;NEO Vortex|vortex|rev vortex;Kraken X44|wcp kraken x44;AndyMark RedLine|redline;AndyMark NeveRest|neverest;REV HD Hex motor|hd hex;REV Core Hex motor|core hex;goBILDA Yellow Jacket|yellow jacket;Tetrix motor;VEX 393;VEX V5 smart motor;Dynamixel;LEGO EV3 motor;Spike prime motor;Window motor;Snow blower motor;Banebots motor",
  "PMSM|permanent magnet synchronous motor;Gimbal motor",
]);

add([
  "Name a mechanical design tradeoff a team might consider.",
], [
  "Weight|mass;Speed|velocity;Torque|turning force;Cost|price|budget;Power draw|current draw|power consumption;Serviceability|maintenance|maintainability;Length;Power;Current;Voltage;Gear ratio|gearing",
  "Packaging|space|fit;Size;Footprint;Height;Width;Volume;Clearance;Center of gravity|center of mass|CG;Balance",
  "Stability;Durability;Robustness;Accuracy;Repeatability;Resolution;Response time;Cycle time;Acceleration;Deceleration;Angular velocity;RPM;Top speed;Force;Energy;Battery life",
  "Friction;Traction;Grip;Slip;Wear;Heat;Temperature;Cooling;Noise;Vibration;Flexibility;Rigidity;Deflection;Stress;Strain;Load capacity;Payload;Moment of inertia|inertia;Momentum;Mechanical advantage;Reduction;Range of motion;Reach;Travel;Lift height;Extension;Turning radius;Maneuverability;Control;Controllability;Consistency;Material;Manufacturability;Ease of assembly;Repair time;Build time;Lead time;Availability;Part count;Modularity;Redundancy;Risk;Factor of safety;Speed vs torque|torque vs speed;Weight vs strength|strength vs weight;Cost vs performance;Simplicity",
]);

add([
  "Name an official FIRST Robotics Competition award.",
  "Name an FRC award that recognizes something beyond match wins.",
], [
  "FIRST Impact Award|chairmans award|first chairmans award|chairman's|chairmans|impact|chairman award|chairmans finalist;Engineering Inspiration Award|engineering inspo|inspiration award;Industrial Design Award|industrial design award sponsored by general motors;Excellence in Engineering Award|engineering excellence award;Gracious Professionalism Award|gracious professionalism award sponsored by johnson and johnson;Team Spirit Award|team spirit award sponsored by haas;Innovation in Control Award|innovation in control award sponsored by rockwell automation;Imagery Award|imagery award in honor of jack kamen",
]);

add([
  "Name an official 2026 FRC district or district region.",
], [
  "FIRST California|FCA district|FCA|california district|CA district;FIRST Wisconsin|FWI|WIN|WIN district|wisconsin district;FIRST in Michigan|michigan district|fim district;FIRST Canada - Ontario|ontario district|ONT district|FIRST Ontario district;FIRST Chesapeake|chesapeake district|CHS district|FCH;FIRST Mid-Atlantic|mid atlantic robotics|mid atlantic district;FIRST North Carolina|first in nc|north carolina district;FIRST In Texas|texas district",
  "FIRST Indiana Robotics|indiana district;FIRST South Carolina|south carolina district;New England|new england district;Peachtree|peachtree district;Pacific Northwest|pacific northwest district",
]);

add([
  "Name a role a person can fill at an FRC event.",
], [
  "Robot inspector|robot inspection|inspectors;Field reset volunteer|field resetter|field reset crew|resetter;Pit administrator|pit administration;Safety manager|safety captain;Scorekeeper|scoring;Judging assistant;Field repair;Safety glasses attendant",
  "Volunteer coordinator|VC;Head referee|HR;Technical director;Field support;Crowd manager;Robot weigh in volunteer;Event photographer;Pit admin supervisor",
]);

add([
  "Name a responsibility a robotics team might assign to a student.",
], [
  "Business lead|business|business team;Mechanical lead|mechanical|mechanical team;Electrical lead|electrical team;Programming lead|software|software team;Pit crew|pitting;Scouting lead|head scout;Design team;Marketing lead",
  "Public relations;Spirit captain;Student captain;Team manager;Operations lead;Strategy captain;Pit manager;Competition lead;Fabrication lead;Pit technician;Awards lead;Drive team coach;Field technician;Community engagement",
  "Sponsor relations;Driver practice;Prototyping;Robot maintenance",
]);

add([
  "Name a community activity a FIRST team could organize.",
], [
  "FLL mentoring|mentoring fll|mentor fll|helping fll teams;FTC mentoring|mentoring FTC|mentor FTC;Robot demonstration|robot demos|robot showcase|school demo;STEM outreach;STEAM night;School presentation;STEM education;Community service project",
  "Robotics competition;Robotics tournament;Science night;STEM festival;STEM club;Coding camp;Robotics classes;Scout badge workshop;Building prosthetics;School assembly demo",
]);

add([
  "Name a safety practice a FIRST team should follow in the shop.",
], [
  "Wear safety glasses|wearing safety glasses|wearing goggles|use safety glasses|put on safety glasses;Wear closed toe shoes|wearing closed toe shoes;Wear PPE|wearing PPE|using PPE;Wear hearing protection|wearing ear protection;Tie back long hair|tying back hair|tie your hair back;No food or drink;Unplug tools;Turn off machines",
  "Wear safety boots;Safety shoes;Do not run;Use safety guards;Keep hands away from moving parts;Follow instructions;Do not work alone",
]);

add([
  "Name a kind of information a scouting team might record.",
], [
  "Auto points|auto|autonomous|autonomous scoring;Teleop points|teleop|teleoperated points;Endgame points|endgame;Climb success|climb|climbing;Auto routine;Auto pathing;Match outcome;Autonomous success",
  "Average cycle count;Number of cycles;Score per cycle;Amount scored;Fuel per second;Balls scored;Shots scored;Misses;Defense rating;Offense;Algae removed;Coral level;Climb speed;Auto leave",
  "Taxi;Mobility;Auto start position",
]);

add([
  "Name an item or feature visible on an FRC field.",
], [
  "Safety wall;Guard rail;Driver wall;Field barrier;Time display;Field border;Scoring platform;Driver station laptop",
  "Bumper zone;Red alliance;Blue alliance;Neutral zone;Alliance zone;Robot starting line;Ladder;Hang bar;Goal post;Game ball;Cube portal;Power cell;High goal;Low goal",
  "Switch plate;Spring;Wiffle ball;Frisbee;Disc;Tote;Recycling container;Pool noodle;Boulder;Portcullis;Drawbridge;Castle;Batter;Moat;Cheval de frise;Sally port;Rock wall;Rough terrain;Ramparts;Gear peg;Fuel ball;Climbing rope;Boiler goal;Loading zone;Charging platform;Grid node;Double substation;Single substation;Center stage;Wing;Amp zone;Reef branch;Deep cage;Shallow cage",
]);

add([
  "Name a common part in a robot drivetrain.",
  "Name a robot intake component.",
  "Name a way a robot could move a game piece internally.",
  "Name a part of a flywheel shooter.",
  "Name a robot lift or elevator component.",
  "Name a joint or component on a robot arm.",
  "Name an endgame or climbing mechanism part.",
  "Name a mechanical way to transmit torque.",
], [
  "HTD 5M belt|5M belt;Timing sprocket;Number 25 chain|#25 chain|25H chain;Number 35 chain|#35 chain;Number 25 sprocket|#25 sprocket;Number 35 sprocket|#35 sprocket;HTD pulley;Timing belt pulley",
  "Half inch hex shaft|1/2 hex shaft|1/2 inch hex shaft;VersaPlanetary|vex versa planetary;MAXPlanetary|rev maxplanetary;UltraPlanetary|rev ultraplanetary;Kraken X60|kraken;Kraken X44;NEO 550;NEO|rev neo;NEO Vortex|vortex;Falcon 500|falcon;CIM;Mini CIM;775pro;BAG motor",
]);

add([
  "Name a common part in a robot drivetrain.",
], [
  "Swerve drive module|swerve modules;SDS MK4|MK4;SDS MK4i|MK4i;SDS MK4n|MK4n;MAXSwerve|REV MAXSwerve;Swerve motor;Drive controller;Azimuth motor",
  "Steer motor;Drive pinion;Wheel tread;Swerve encoder;Wheel axle;Wheel spacer;Motor pinion;Wheel gear;Swerve gearbox;Differential gearbox",
]);

add([
  "Name a drivetrain layout or wheel arrangement.",
], [
  "Tank drive|tank steering|tank style;Differential drive|diff|differential drivetrain;Swerve drive|swerve steering|swerve modules|4 wheel swerve|4 module swerve;West Coast drive|west coast drivetrain;Mecanum drive|mecanum wheels|mecanum drivetrain;Omni drive|omni wheels|omni directional;Four-wheel drive|4 wheel|4 wheel tank;Two wheel drive|two wheel|2 wheel",
  "Six-wheel drive|6 wheel|six wheel|6 wheel drop center tank;Eight-wheel drive|8 wheel|eight wheel;Tri omni drive;Octocanum drive;Butterfly drive|butterfly drivetrain;Cross roller drive;Independent wheel drive;Chassis with casters",
]);

add([
  "Name a device a robot could use to grab a game piece.",
], [
  "Suction|suction mechanism;Passive claw;Active claw;Pincer claw;Pneumatic clamp;Two jaw gripper;Three jaw gripper;Vacuum suction cup",
  "Intake rollers;Roller mechanism;Claw mechanism;Friction gripper;Roller intake|intake roller;Spring loaded claw;Compliant wheel intake;Elastic intake;Hatch panel mechanism;Beak;Hatch mechanism",
]);

add([
  "Name a part in a robot electrical system.",
  "Name a sensor a robot can use for feedback.",
], [
  "navX2;CANdi;CANcoder;Pigeon 2;PDP|power distribution panel;PDH|power distribution hub;Photoeye;Analog sensor",
  "Digital sensor;REV through bore encoder;REV color sensor V3;Limelight 3;Limelight 4;CANrange;LaserCAN;PhotonVision camera;USB camera;REV touch sensor;Banner sensor;CANandcoder;CANandgyro",
]);

add([
  "Name a type of electrical connector.",
], [
  "Anderson SB120;Anderson PP15;Anderson PP30;Anderson PP45;Anderson PP75;SB120;SB175;XT60H",
  "XT90S;EC2;JST ZH;JST VH;Micro Fit 3.0;Molex KK;Molex PicoBlade;Wago 221;Wago 222;Wago  lever connector;PWM plug;Servo plug;CAN terminal;Tamiya plug",
  "SAE connector;Anderson plug;Powerpole connector;Insulated spade connector;Female spade;Male spade;RJ45 plug;Ethernet plug;Solder joint",
]);

add([
  "Name a common electrical failure mode on a robot.",
  "Name a common reason a robot might be repaired between matches.",
], [
  "Battery sag;Voltage brownout;Loose battery;Low battery voltage;Battery failure;Bad wiring;Broken crimp;Damaged connector",
  "Power failure;Bad connection;Unplugged cable;Pinched cable;Shorted motor;Circuit breaker trip;Tripped circuit breaker;Loose terminal screw;Electrical short;Power cable disconnect;Bad Anderson connector;Battery unplugged;Disconnected wire;Loose connections",
  "Broken connection;Wire short;Wiring fault;Bad solder;Poor crimp;Motor stall",
]);

add([
  "Name a task a robot program might perform.",
  "Name a programming concept used in robot code.",
], [
  "Command scheduler;PID controller;Feedforward control;Path following;Autonomous routine;Teleop control;Input processing;Joystick polling",
  "Event handling;Sensor polling;Motor output;Command scheduling;State transitions;Controller feedback;Closed loop control;Open loop control;Data logging;Telemetry;Error handling;Sensor fusion;Odometry;Motion profiling",
  "Motion magic;NetworkTables;Vision processing",
]);

add([
  "Name an autonomous navigation concept.",
  "Name a computer vision task on a robot.",
], [
  "AprilTag tracking;AprilTag localization;Target estimation;Pose tracking;Odometry correction;Visual odometry;Landmark detection;Vision alignment",
  "Visual servoing;Multi tag pose estimation;Vision pose estimation;Field pose estimation;Robot tracking;Object avoidance;Target alignment;Target acquisition",
]);

add([
  "Name a hand tool used to assemble a robot.",
  "Name an item a pit crew should pack for competition.",
], [
  "Adjustable spanner;Slip joint wrench;Socket driver;Multi tool|multitool;Leatherman;Allen key set;Torx set;Bit driver",
  "Bit set;Punch set;Drift punch;Dead blow mallet;Rubber hammer;Ball end screwdriver;Flush cut pliers;Slip joint plier;Vice grips;Thread chaser;Torque driver;Ratchet set;Socket adapter;Step bit",
  "Chain breaker;Chain tool;Belt tension gauge;Master link pliers;Circlip pliers;Wire strippers;Automatic wire stripper;Ratcheting crimper;Hex bit socket;1/4 inch drive ratchet;3/8 inch drive ratchet;1/2 inch drive ratchet",
]);

add([
  "Name a pre-match robot check.",
], [
  "Check robot|robot inspection;Battery level;Battery secure;Battery plugged in;Electrical connections;Bumpers secure;Bumper bolts;Correct color bumpers",
  "Bumper pins in;Radio light;Radio power;Robot code;Robot communication;Controller connection;Cable connections;Connection to driver station;Pneumatic system;Air tank;Proper wiring;Loose hardware;Robot weight;Robot dimensions",
  "Is the robot on;Robot on;Power on;RoboRIO;Motor temperature;Motor controller lights;Vision calibration;Limelight;Wheel alignment;Swerve modules;Tire wear;Loose nuts;Auto selected;Battery tie down;Switch battery;Replace battery;Change battery;Swap battery;Charge battery;Charged batteries",
]);

add([
  "Name a place within a FIRST Championship venue.",
], [
  "George R Brown Convention Center|GRB;Hall A;Hall B;Hall C;Hall D;Hall E;Archimedes field|Archimedes;Curie field|Curie",
  "Daly field|Daly;Galileo field|Galileo;Hopper field|Hopper;Johnson field|Johnson;Milstein field|Milstein;Newton field|Newton;FLL pits;FTC pits;FRC pits;FRC practice field;FTC practice field;Pit aisles;Team seating;Team check in",
  "Queuing lane;VIP lounge;Volunteer check in;FIRST merchandise store",
]);

add([
  "Name a kind of motor used in robotics.",
], [
  "DC motor|direct current motor;AC motor|alternating current motor;Brushed DC motor|brushed dc;Brushless DC motor|brushless dc;Servo motor|servos;Stepper motor|stepper motors;Kraken X60|kraken x60 motor|wcp kraken;Falcon 500|talon fx falcon 500|falcon motor|falcon 500 motor",
  "NEO|rev robotics neo|rev neo motor|neo brushless;NEO Vortex|rev neo vortex|neo vortex motor;Fisher Price motor;AndyMark 9015;Banebots 775;Redline motor;RS 380;RS 395;N20;TT motor;SG90;MG996R;MG90S;Actobotics motor",
  "TETRIX TorqueNADO;REV HD Hex;Turnigy brushless motor;Dynamixel AX12;BaneBots 550;VEX Cortex 393;VEX IQ motor;LEGO large angular motor;LEGO medium angular motor",
]);

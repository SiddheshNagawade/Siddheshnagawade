/**
 * Every project told the same way, in three pictures: what was wrong, what was
 * found out, and what came of it. Same order on every page, so a bike carrier
 * and an exam app read as one way of working. The words come from the case
 * studies; change them there and here together.
 *
 * `fit: "contain"` is for screens and drawings that shouldn't be cropped.
 */
export type Beat = { src: string; alt: string; text: string; fit?: "contain"; at?: string }
export type Story = [problem: Beat, found: Beat, made: Beat]

const I = (path: string) => `/projects/${path}`

export const STORIES: Record<string, Story> = {
  shift: [
    { src: I("shift/v2-closed-bike-side.webp"), alt: "Side view of a bicycle with an early carrier folded", text: "A bike rack bolts on and stays on, even on the days you ride alone." },
    { src: I("shift/shapeopt-6.webp"), alt: "Shape optimisation result: a tree of steel left from a solid block", at: "0% 50%", text: "Most of a solid steel leg does no work. The force only needs a tree." },
    { src: I("shift/final-bike-rear-low.webp"), alt: "SHIFT open as a second seat on a bicycle", text: "A carrier that hides under the seat and opens into a second seat." },
  ],
  "vault-run": [
    { src: I("vault-run/photos/vault-run-p03-06.webp"), alt: "First concept sketch: weight, pulley, maze and stand", text: "In most maze toys the timer sits beside the game and has nothing to do with it." },
    { src: I("vault-run/cad/exploded.webp"), alt: "The clock side of the toy pulled apart in CAD", text: "A weight and a pendulum can be the clock, with no batteries at all." },
    { src: I("vault-run/real/7463.webp"), alt: "The finished toy outdoors with its red door raised", text: "A door that slowly hides the maze, so you finish it from memory." },
  ],
  "sabji-mandi": [
    { src: I("sabji-mandi/field/IMG_5591.webp"), alt: "Vegetable crates stacked by hand at the mandi", text: "Sellers stack loose crates by hand every morning, and the goods spill into the lane." },
    { src: I("sabji-mandi/sim/sim_d3_agents.webp"), alt: "Crowd simulation of the mandi with shoppers as dots", text: "In our simulation, the jams began right at the stall front." },
    { src: I("sabji-mandi/cad/v4-open.webp"), alt: "The final stall, open", text: "A stall that keeps its goods on its own frame and folds into one box." },
  ],
  umbrella: [
    { src: I("umbrella/photos/umbrella-p04-05.webp"), alt: "Water dripping from a wet umbrella", text: "You walk in from the rain and the umbrella has nowhere to go." },
    { src: I("umbrella/photos/umbrella-p27-65.webp"), alt: "A paper lantern made of rings", text: "Our paper folds never held. A lantern showed us rings with fabric between." },
    { src: I("umbrella/photos/umbrella-p42-98.webp"), alt: "The cover folded on the handle, hanging from a wrist strap", text: "A sleeve that lives on the handle, so there is nothing to lose." },
  ],
  kireedam: [
    { src: I("kireedam/photos/kireedam-p06-14.webp"), alt: "Mangosteens, one cut open", text: "Knock a mangosteen and its rind hardens where it was struck." },
    { src: I("kireedam/cut/p04-09.webp"), alt: "The folded paper cradle from above", text: "Six folded petals share a knock, so it never lands on one fold." },
    { src: I("kireedam/photos/kireedam-p12-21.webp"), alt: "The printed pack from above with its crown window open", text: "A pack cut from one sheet, held shut by paper locks." },
  ],
  "flexi-rack": [
    { src: I("flexi-rack/photos/flexi-rack-p02-02.webp"), alt: "A typical steel kitchen rack", text: "A steel plate rack takes the same wall whether it is full or empty." },
    { src: I("flexi-rack/photos/flexi-rack-p08-16.webp"), alt: "Holding a warped steel strip edge on", text: "Laser heat bent my steel rail, so I made the rail in wood." },
    { src: I("flexi-rack/photos/flexi-rack-p12-25.webp"), alt: "The finished wooden rack loaded with plates", text: "A rack that moves to fit the plate and folds flat on the wall." },
  ],
  triad: [
    { src: I("triad/photo-model-large.webp"), alt: "Pencil sketches of massager forms", text: "The middle of your back is the spot you most want to reach, and can't." },
    { src: I("triad/photo-06.webp"), alt: "The model halfway open", text: "Three bars on pins can take the shape of all three massagers in the shop." },
    { src: I("triad/photo-08.webp"), alt: "Triad closed into a triangle", text: "One calm form you would leave on a bedside table." },
  ],
  "bastet-lamp": [
    { src: I("bastet-lamp/build/sketch-b.webp"), alt: "Pencil sketches of geometric cats", text: "An Egyptian pattern stuck on a lampshade would say nothing." },
    { src: I("bastet-lamp/build/neck-a.webp"), alt: "The collar fitted on the painted cat, unlit", text: "The collar of the gods already had a reason to glow." },
    { src: I("bastet-lamp/photo-final-lamp-1.webp"), alt: "The cat lamp glowing in a dark room", at: "50% 12%", text: "A black cat that lights up when you clap." },
  ],
  align: [
    { src: I("align/research/comic.webp"), alt: "Hand drawn comic of a student waiting for a repair", text: "The technician comes while you are in class, and nobody knows when he is back." },
    { src: I("align/research/mood.webp"), alt: "Hand drawn curve of a student's mood through one repair", text: "We spoke to 36 people. The repair isn't hard, finding a time is." },
    { src: I("align/live/student-near.webp"), alt: "Student app showing the technician is nearby", text: "Three apps that plan the visit around the hours you are free.", fit: "contain" },
  ],
  crinspire: [
    { src: I("crinspire/instructions.webp"), alt: "Exam instructions page with the palette legend", text: "You practise on a PDF, then sit the real exam on a screen you have never used." },
    { src: I("crinspire/keypad.webp"), alt: "A question answered with the keypad on the screen", at: "0% 50%", text: "Small things slow you down, like typing numbers on a keypad on the screen." },
    { src: I("crinspire/exam.webp"), alt: "The CrInspire exam screen", at: "0% 0%", text: "A practice test that looks, counts and marks like the real one." },
  ],
  "line-accurate": [
    { src: I("line-accurate/sheet.webp"), alt: "A blank A4 sheet with a millimetre grid", text: "On paper, one wrong line can cost a first year student the whole sheet." },
    { src: I("line-accurate/editor-drawing-mid-line-close.webp"), alt: "A line being drawn with its length shown in millimetres", text: "Textbooks speak in millimetres. Most screens speak in pixels." },
    { src: I("line-accurate/editor-drawing-finished.webp"), alt: "A finished projection drawing in the app", text: "A drawing board in the browser that measures every line for you." },
  ],
  "eye-tracking": [
    { src: I("eye-tracking/look/b4-clean.webp"), alt: "Cover of Hysteria", text: "A cover has a face, a sticker and a famous name. Which one do you see first?", fit: "contain" },
    { src: I("eye-tracking/look/b4-path.webp"), alt: "Every spot people looked at on the cover", text: "From a face, eyes went to the title next 71 times out of 95.", fit: "contain" },
    { src: I("eye-tracking/look/b4-heat.webp"), alt: "Heat map of the cover", text: "Advice for cover designers: let the title lead, and use a face as the way in.", fit: "contain" },
  ],
  "campus-dog": [
    { src: I("campus-dog/dogs/goldie.webp"), alt: "Goldie, one of the campus dogs", text: "22 messes throw food away every day while campus dogs wait to be fed." },
    { src: I("campus-dog/hinge.webp"), alt: "Drawing of a folding carrier on a motorbike", text: "Saving 10 to 15 percent of it is enough, and a bike can carry it." },
    { src: I("campus-dog/web-dogs.webp"), alt: "The site listing the campus dogs by name", at: "50% 0%", text: "Food that reaches the dogs, and a site that shows where it went." },
  ],
  wildroam: [
    { src: I("wildroam/t-1027.webp"), alt: "The first build of the game", text: "In most wildlife games a lion treats you the same in hour one and hour fifty." },
    { src: I("wildroam/herd.webp"), alt: "A herd in the game", text: "What if every animal made up its own mind about you?" },
    { src: I("wildroam/t-1218r.webp"), alt: "The Jeep crossing a river in the current build", text: "An open world where the wild is meant to learn you. I am building it now." },
  ],
}

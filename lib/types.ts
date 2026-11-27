export type Card = { id: string; name: string; icon: string; tone: string; context?: string; lens?: string };
export type Source = { title: string; url: string; supports: string };
export type Discovery = { pair: [string, string]; card: Card; question: string; explanation: string; steps: [string, string, string]; sources: Source[]; mode: "curated" | "live" | "related" | "association" };
export const cards: Card[] = [
  { id:"headphones",name:"耳机",icon:"headphones",tone:"blue" }, { id:"plane",name:"飞机",icon:"plane",tone:"sky" },
  { id:"sleep",name:"睡眠",icon:"moon",tone:"violet" }, { id:"phone",name:"手机",icon:"phone",tone:"teal" },
  { id:"kettle",name:"水壶",icon:"kettle",tone:"orange" }, { id:"hard-water",name:"硬水",icon:"drop",tone:"sky" },
  { id:"lemon",name:"柠檬酸",icon:"citrus",tone:"orange" }, { id:"smoke",name:"烟雾",icon:"cloud",tone:"violet" },
  { id:"alarm",name:"烟雾报警器",icon:"alarm",tone:"orange" }, { id:"white-noise",name:"白噪音",icon:"wave",tone:"teal" },
  { id:"ear",name:"耳朵",icon:"ear",tone:"orange" }, { id:"music",name:"音乐",icon:"music",tone:"violet" },
  { id:"trump",name:"特朗普",icon:"ear",tone:"blue" }, { id:"identityv",name:"第五人格",icon:"radar",tone:"violet" }
];
export const pairKey = (pair: readonly string[]) => [...pair].sort().join("+");


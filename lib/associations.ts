import type { Card, Discovery } from "./types";
import { pairKey } from "./types";

type Lens = "game" | "public" | "signal" | "comfort" | "materials" | "context" | "attention" | "use";
const lenses: Record<Lens, { name:string; question:string; bridge:string }> = {
  game:{name:"信息博弈",question:"信息不完整时，参与者如何决定下一步？",bridge:"比较双方能看到什么、希望达成什么，以及会怎样预判其他参与者。"},
  public:{name:"舆论与注意力",question:"什么会影响一个观点被看见和传播？",bridge:"区分信息内容、传播渠道和受众反馈，比较哪些因素会放大注意力。"},
  signal:{name:"信号与干扰",question:"怎样从背景干扰中找出有用信号？",bridge:"先明确要保留的信号，再比较识别、抑制或遮蔽干扰的方法。"},
  comfort:{name:"环境与主观体验",question:"相同环境为什么会让不同人感觉不一样？",bridge:"从环境刺激、个体感受和可以调节的条件三个方向比较。"},
  materials:{name:"材料与条件",question:"改变环境条件后，材料会发生什么变化？",bridge:"比较材料接触的温度、溶液或颗粒，再区分物理变化和化学变化。"},
  context:{name:"场景适配",question:"为什么同一设计换个场景，效果可能不同？",bridge:"先看使用环境与限制，再比较设计如何适应条件变化。"},
  attention:{name:"注意力分配",question:"有多种刺激时，什么更容易引起注意？",bridge:"比较强度、变化幅度与使用者期待，区分主动寻找和被动打断。"},
  use:{name:"需求与取舍",question:"两种事物各解决什么问题，又分别牺牲什么？",bridge:"把两者放入一个明确使用场景，逐项比较目标、成本和限制。"},
};
const profiles: Record<string,{description:string;lenses:Lens[]}> = {
  trump:{description:"选举或公共议题中，政治参与者需要在对手、媒体与公众反馈之间判断下一步",lenses:["game","public","attention"]},
  identityv:{description:"非对称对局中，双方掌握的信息和目标不同，需要观察对方动作并调整策略",lenses:["game","attention","context"]},
  headphones:{description:"耳机把声音送到耳边，既能突出想听的内容，也可能隔绝环境声音",lenses:["signal","comfort","context"]},
  plane:{description:"飞机客舱的噪声、气压及出行限制改变了设备的使用条件",lenses:["context","comfort","signal"]},
  sleep:{description:"睡眠受环境刺激、作息和个人感受影响",lenses:["comfort","attention","context"]},
  phone:{description:"手机通过屏幕、网络和通知收发信息，也争夺使用者的注意力",lenses:["attention","signal","public"]},
  kettle:{description:"水壶通过加热改变水温，长期使用还会留下矿物沉积",lenses:["materials","context","use"]},
  "hard-water":{description:"硬水中的钙镁矿物质会影响加热后的沉积和清洁表现",lenses:["materials","use"]},
  lemon:{description:"柠檬酸可以改变溶液酸度，也可参与某些清洁反应",lenses:["materials","use"]},
  smoke:{description:"烟雾中悬浮的微小颗粒会影响能见度，也能成为探测信号",lenses:["signal","materials","attention"]},
  alarm:{description:"烟雾报警器要从环境变化中识别异常，再用报警声引起注意",lenses:["signal","attention","context"]},
  "white-noise":{description:"持续背景声会降低一些突发声响的突出程度",lenses:["signal","comfort","attention"]},
  ear:{description:"耳朵感知声音，并可能察觉环境气压变化带来的不适",lenses:["comfort","signal","context"]},
  music:{description:"音乐通过节奏和声音变化引导听者注意，也受播放环境影响",lenses:["attention","signal","comfort"]},
  anc:{description:"主动降噪用反相声波减弱部分背景干扰",lenses:["signal","comfort"]},
  masking:{description:"听觉掩蔽让某些声音在其他声音存在时更难察觉",lenses:["signal","attention"]},
  "sound-sleep":{description:"睡眠声环境关注背景声音如何影响休息",lenses:["comfort","signal"]},
  rhythm:{description:"昼夜节律会随外界光照和作息线索变化",lenses:["context","comfort"]},
  "flight-mode":{description:"飞行模式按使用场景改变设备的无线连接状态",lenses:["context","signal"]},
  scale:{description:"水垢是使用中逐步沉积的矿物质",lenses:["materials","use"]},
  acid:{description:"酸溶除垢利用酸与部分沉积物发生反应",lenses:["materials","use"]},
  "light-scatter":{description:"散射型探测器把微粒导致的光信号变化用于识别烟雾",lenses:["materials","signal"]},
  pressure:{description:"耳压体验随周围环境的气压变化而改变",lenses:["comfort","context"]},
};
const markers: [Lens,RegExp][] = [
  ["game",/政治|选举|谈判|外交|博弈|策略|围棋|象棋|对局|竞技|战争|竞赛|对手/],
  ["public",/舆论|传播|媒体|谣言|网红|广告|选举|新闻|公众|流量|投票/],
  ["signal",/信号|声波|声音|光线|波动|传感|探测|通信|定位|天线|干扰/],
  ["comfort",/温度|体感|休息|睡眠|通风|空调|人体|安静|舒适|压力|减震/],
  ["materials",/材料|矿物|清洁|腐蚀|金属|颗粒|溶液|结晶|塑料|加热|沉积|冰箱|冰霜/],
  ["attention",/注意|通知|感知|表情|流量|焦虑|记忆|反馈|提醒|音乐/],
  ["context",/工具|环境|限制|场景|旅行|城市|设备|规则|政策|交通|设计|温度|冰箱/],
];
const bridges: {left:Lens;right:Lens;name:string;question:string;bridge:string}[] = [
  {left:"game",right:"signal",name:"信号与决策",question:"观察到什么信号，才值得据此改变策略？",bridge:"比较信号的可靠性和误判代价。留意来自环境的噪声，也考虑其他参与者可能主动选择给你看什么。"},
  {left:"materials",right:"signal",name:"可观测的材料变化",question:"怎样把难以直接观察的变化变成可识别信号？",bridge:"分别找出可能变化的材料属性和观测方式，例如光线、声音或温度，追问哪种读数能区分真实变化和误报。"},
  {left:"materials",right:"comfort",name:"物理条件与体感",question:"物理条件的变化怎样传到人的感受？",bridge:"先找可以测量的条件，再找可能的接触路径，最后区分环境指标与主观体感。"},
  {left:"public",right:"attention",name:"注意力与传播反馈",question:"被人注意和被更多人转述，中间还差哪些条件？",bridge:"比较信息如何引起注意、通过什么渠道扩散，以及受众的反应怎样回过头改变传播。"},
];

export function connectLocally(first:Card, second:Card): Discovery {
  const [a,b]=[first,second].sort((x,y)=>x.id.localeCompare(y.id));
  const profile=(card:Card)=>profiles[card.id] ?? {
    description:card.context || `从「${card.name}」选一个具体例子，观察它在什么条件下出现、影响谁`,
    lenses:card.lens && card.lens in lenses ? [card.lens as Lens] : markers.filter(([,pattern])=>pattern.test(card.name+" "+(card.context??""))).map(([lens])=>lens)
  };
  const x=profile(a), y=profile(b);
  const shared=x.lenses.filter(l=>y.lenses.includes(l));
  const secondary=x.lenses.some(l=>l==="materials") || y.lenses.some(l=>l==="materials") ? "context" : "use";
  const primary=shared.find(l=>l!=="use") ?? shared[0];
  const lens=primary ?? secondary;
  const cross=!primary ? bridges.find(({left,right})=>(x.lenses.includes(left)&&y.lenses.includes(right))||(x.lenses.includes(right)&&y.lenses.includes(left))) : undefined;
  const axis=cross ?? lenses[lens];
  const isSpecific=pairKey([a.id,b.id])===pairKey(["trump","identityv"]);
  const key=pairKey([a.id,b.id]);
  let h1=2166136261, h2=2246822519;
  for(const char of key) {
    h1=Math.imul(h1^char.charCodeAt(0),16777619);
    h2=Math.imul(h2^char.charCodeAt(0),3266489917);
  }
  const id=`idea-${(h1>>>0).toString(36)}-${(h2>>>0).toString(36)}`;
  const name=isSpecific?"信息不对称与策略":(primary||cross)?axis.name:`${axis.name}比较`;
  return {
    pair:[a.id,b.id],card:{id,name,icon:isSpecific?"radar":"flask",tone:"teal",lens,context:`${a.name}与${b.name}之间的${name}探索`},mode:"association",sources:[],
    question:isSpecific?"政治竞选与非对称对抗中，信息不对称如何改变策略？":`从「${a.name}」和「${b.name}」出发，${axis.question}`,
    explanation:isSpecific?"可以把竞选活动中的公开表态、舆论反馈和对手动向，与《第五人格》对局中的位置线索、角色能力和队友协作放在一起比较。两种场景都可以追问：自己掌握了什么，对方可能知道什么，公开某条信息会怎样改变下一步？政治舆论和游戏内线索影响的对象与规则各有区别。":(primary||cross)?`${x.description}。${y.description}。两者可从「${axis.name}」建立联系。${axis.bridge}`:`${axis.bridge}这是一条比较思路，可以先为「${a.name}」和「${b.name}」各选一个具体场景，再检验是否存在相似机制。`,
    steps:[x.description,y.description,axis.bridge],
  };
}

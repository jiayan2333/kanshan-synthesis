import type { Discovery } from "./types";

export const recipes = [
  {
    pair:["headphones","plane"],card:{id:"anc",name:"主动降噪",icon:"wave",tone:"blue"},
    question:"为什么降噪耳机在飞机上特别有用？",
    explanation:"飞机巡航时，舱内有持续的低频噪声。主动降噪耳机用麦克风收集噪声，并发出反相声波，在耳边减弱一部分噪声。人声等变化较快的声音仍可能听见。",
    steps:["舱内持续的低频噪声","麦克风收声并生成反相声波","耳边的部分低频噪声减弱"],
    sources:[{title:"知乎 · 头戴式耳机评测与主动降噪原理",url:"https://zhuanlan.zhihu.com/p/1988303909668820017",supports:"说明反相声波的原理，以及飞机等低频噪声明显的适用场景。"},{"title":"知乎 · 降噪真无线耳机实测","url":"https://zhuanlan.zhihu.com/p/2013298041713623330","supports":"描述耳机在模拟飞机引擎声等不同场景下的降噪测试。"}],mode:"curated"
  },
  {
    pair:["anc","white-noise"],card:{id:"masking",name:"听觉掩蔽",icon:"ear",tone:"teal"},
    question:"主动降噪和白噪音，为什么都能让噪声没那么明显？",
    explanation:"主动降噪会减弱到达耳朵的部分声波。白噪音则提供相对平稳的背景声，让外界噪声没那么突出。睡眠耳机可以把两种机制用在同一产品中。",
    steps:["主动降噪减弱部分低频","白噪音提供平稳背景","突发声音没那么突出"],
    sources:[{title:"知乎 · 睡眠降噪耳机测评",url:"https://zhuanlan.zhihu.com/p/2059320146372603986",supports:"介绍睡眠耳机如何同时使用主动降噪与白噪音遮噪。"},{title:"知乎 · 侧睡佩戴的睡眠耳机",url:"https://zhuanlan.zhihu.com/p/2073106256965980522",supports:"解释平稳背景声对突然声响的听觉掩蔽。"}],mode:"curated"
  },
  {
    pair:["sleep","white-noise"],card:{id:"sound-sleep",name:"睡眠声环境",icon:"moon",tone:"violet"},
    question:"为什么加一点背景声，有时反而更容易入睡？",
    explanation:"在嘈杂环境里，平稳的背景声可以降低突发声响的显著性。睡眠影响因人和环境而异。",
    steps:["门响等噪声突然出现","平稳背景减小听觉反差","助眠效果随环境和个体而异"],
    sources:[{title:"知乎 · 侧睡佩戴的睡眠耳机",url:"https://zhuanlan.zhihu.com/p/2073106256965980522",supports:"解释白噪音掩蔽和睡眠研究的局限。"}],mode:"curated"
  },
  {
    pair:["sleep","phone"],card:{id:"rhythm",name:"昼夜节律",icon:"sun",tone:"orange"},
    question:"为什么睡前一直看亮屏会影响睡意？",
    explanation:"光线参与人体昼夜节律调节。夜间接触亮屏发出的光，可能影响褪黑素分泌，影响睡意。",
    steps:["夜间接触屏幕光","视觉系统接收光信号","褪黑素分泌可能受影响"],
    sources:[{title:"知乎 · 你真的了解褪黑素吗？",url:"https://www.zhihu.com/tardis/bd/art/603485387",supports:"说明视交叉上核与光信号、褪黑素分泌的关系。"}],mode:"curated"
  },
  {
    pair:["phone","plane"],card:{id:"flight-mode",name:"飞行模式",icon:"plane",tone:"sky"},
    question:"手机打开飞行模式后，改变了哪些无线连接？",
    explanation:"飞行模式通常关闭移动网络连接，Wi-Fi 和蓝牙的状态可随后另行调整，具体以设备表现和航班要求为准。",
    steps:["手机原本连接移动网络","飞行模式暂停移动网络连接","按航班要求选择其他连接"],
    sources:[{title:"知乎 · 你不知道的飞行模式",url:"https://zhuanlan.zhihu.com/p/1911840945688810818",supports:"解释飞行模式如何关闭无线连接以及飞机上的使用场景。"}],mode:"curated"
  },
  {
    pair:["kettle","hard-water"],card:{id:"scale",name:"水垢",icon:"flask",tone:"teal"},
    question:"为什么用水壶烧硬水，壶底容易留下白垢？",
    explanation:"加热硬水时，其中一部分溶解物可形成含钙、镁的沉淀。反复烧水和附着会使水垢逐渐可见。",
    steps:["硬水含有较多钙镁离子","加热后部分物质形成沉淀","反复附着使水垢可见"],
    sources:[{title:"知乎 · 全屋净水选购与安装指南",url:"https://zhuanlan.zhihu.com/p/683848722",supports:"解释硬水加热产生沉淀及水壶结垢。"}],mode:"curated"
  },
  {
    pair:["scale","lemon"],card:{id:"acid",name:"酸溶除垢",icon:"flask",tone:"orange"},
    question:"柠檬酸为什么能清掉水壶里的白垢？",
    explanation:"水垢常含碳酸钙。柠檬酸提供的酸能与碳酸盐反应，帮助移除白垢；清洁时按水壶说明操作。",
    steps:["白垢里常含碳酸盐","柠檬酸与碳酸盐反应","附着的沉积物更容易移除"],
    sources:[{title:"知乎 · 柠檬酸家务清洁用法",url:"https://zhuanlan.zhihu.com/p/1977818759281541791",supports:"说明柠檬酸与水壶水垢反应的清洁用法。"},{title:"知乎 · 电热水壶选购指南",url:"https://zhuanlan.zhihu.com/p/1906385244568941722",supports:"提供水垢的主要成分信息。"}],mode:"curated"
  },
  {
    pair:["smoke","alarm"],card:{id:"light-scatter",name:"光电感烟",icon:"sun",tone:"orange"},
    question:"烟雾报警器看不见火，怎么知道有烟？",
    explanation:"散射式光电探测器内部有光源和接收器。烟粒进入时把一部分光散射到接收器，信号达到设定条件后触发报警。",
    steps:["发光器与接收器分开放置","烟粒进入后把光散射到接收器","信号达到条件时触发报警"],
    sources:[{title:"知乎 · 如何挑选家用感烟探测报警器",url:"https://zhuanlan.zhihu.com/p/411266586",supports:"介绍散射式与遮光式光电感烟探测及其报警原理。"}],mode:"curated"
  },
  {
    pair:["plane","ear"],card:{id:"pressure",name:"耳压变化",icon:"ear",tone:"sky"},
    question:"为什么飞机下降时，耳朵容易有堵住的感觉？",
    explanation:"下降时舱内压力逐渐升高，中耳的压力有时跟不上变化。耳膜两侧短暂出现压力差，就会产生耳闷感。",
    steps:["下降时舱内压力变化","中耳压力需要时间平衡","耳膜两侧短时存在压差"],
    sources:[{title:"知乎 · 飞机起降时为什么耳朵会疼？",url:"https://www.zhihu.com/en/answer/2256082672",supports:"解释客舱压力改变与起降时耳部不适的关系。"}],mode:"curated"
  }
] satisfies Discovery[];

import type { Discovery } from "./types";

export const relatedRecipes: Discovery[] = [
  {
    pair:["phone","headphones"],card:{id:"phone-audio",name:"手机耳机连接",icon:"headphones",tone:"blue",lens:"signal"},
    question:"手机接耳机，选有线还是蓝牙？",
    explanation:"可以从手机接口、无线兼容性和使用场景来比较。先确认手机的有线接口或转接方案；考虑蓝牙时，查看手机和耳机共同支持的编解码格式。通勤、视频和游戏对便利性及延迟的要求各有不同。",
    steps:["有线：核对 3.5 mm、USB-C 或转接器","蓝牙：核对设备兼容性和编解码","选用场景：通勤、视频或游戏"],
    mode:"related",
    sources:[
      {title:"有线耳机和无线耳机哪个好，该怎么选？",url:"https://www.zhihu.com/tardis/bd/art/404908179",supports:"讨论设备接口、蓝牙兼容性和传输延迟。"},
      {title:"想入手一款耳机，是选择蓝牙耳机还是有线耳机？",url:"https://www.zhihu.com/question/604091862/answer/3054189210",supports:"从手机耳机孔、Type-C 转接和实际使用体验讨论两种连接。"},
      {title:"蓝牙耳机怎么选？评测近百款蓝牙耳机，这篇文章告诉你",url:"https://zhuanlan.zhihu.com/p/650004476",supports:"介绍手机和蓝牙耳机共同支持的编解码格式如何影响连接选择。"},
    ],
  },
  {
    pair:["phone","music"],card:{id:"mobile-audio-chain",name:"手机音乐播放链路",icon:"music",tone:"violet",lens:"signal"},
    question:"手机播放一首歌，从音源到耳机经历了什么？",
    explanation:"可以顺着音源、手机播放器、传输方式和耳机来理解听到的声音。使用蓝牙时，还可检查手机和耳机支持的共同编解码格式。",
    steps:["从播放器和音源开始","手机把数字音频送出","耳机接收并转换为声音"],
    mode:"related",
    sources:[
      {title:"如何评价华为 FreeBuds Pro 3 的音频传输协议？",url:"https://www.zhihu.com/question/622679746/answer/3217350303",supports:"以手机播放音乐为例，说明蓝牙音频的编码、传输和解码过程。"},
      {title:"从耳机测评理解蓝牙耳机的选购逻辑",url:"https://zhuanlan.zhihu.com/p/692552464",supports:"将手机、音源、编解码格式和耳机放在同一播放链路中讨论。"},
    ],
  },
  {
    pair:["headphones","music"],card:{id:"audio-playback",name:"耳机音乐播放",icon:"music",tone:"violet",lens:"signal"},
    question:"同一首歌换一副耳机，哪些环节会影响听感？",
    explanation:"可以比较音源、传输链路和耳机本身，留意不同设备组合支持的格式。对照两副耳机时，尽量用同一段录音和接近的音量。",
    steps:["选择同一个音源作为对照","查看有线或蓝牙传输方式","比较耳机佩戴和实际听感"],
    mode:"related",
    sources:[
      {title:"蓝牙耳机挑选攻略：入耳式、半入耳式还是开放式？",url:"https://zhuanlan.zhihu.com/p/1987630547258871881",supports:"讨论音源、编码和耳机本身对蓝牙听歌体验的影响。"},
      {title:"从耳机测评理解蓝牙耳机的选购逻辑",url:"https://zhuanlan.zhihu.com/p/692552464",supports:"用完整音频链路解释选择蓝牙耳机时可比较的参数。"},
    ],
  },
];

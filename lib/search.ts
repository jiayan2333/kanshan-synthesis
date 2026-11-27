import type { Card } from "./types";
import { pairKey } from "./types";

const synonyms: Record<string, string[]> = {
  手机:["智能手机","安卓","iPhone","移动设备"],耳机:["蓝牙耳机","有线耳机","耳麦","真无线"],
  飞机:["民航","航班","客舱"],睡眠:["入睡","睡觉","助眠"],音乐:["听歌","音频","歌曲"],
  烟雾报警器:["感烟探测器","烟感"],水壶:["电热水壶","烧水壶"],白噪音:["白噪声","背景声"],
  第五人格:["非对称对抗","非对称竞技"],特朗普:["美国总统","竞选"],
};
const scenarios: Record<string,string[]> = {
  [pairKey(["phone","headphones"])]:["手机 有线耳机 蓝牙耳机 区别","手机 USB-C 耳机 转接 蓝牙 延迟"],
  [pairKey(["phone","music"])]:["手机 蓝牙 音频 音乐 编解码"],
  [pairKey(["headphones","music"])]:["耳机 听歌 音源 传输 音质"],
};
export function searchQueries(pair:readonly Pick<Card,"id"|"name">[]):string[] {
  const [a,b]=pair;
  const direct=`${a.name} ${b.name}`;
  const alternate=`${synonyms[a.name]?.[0]??a.name} ${synonyms[b.name]?.[0]??b.name}`;
  return [...new Set([direct,...(scenarios[pairKey(pair.map(card=>card.id))]??[]),alternate,`${direct} 使用场景`])].slice(0,3);
}
export function scoreRelevance(text:string,pair:readonly Pick<Card,"name">[]):number {
  const normalized=text.toLocaleLowerCase();
  return pair.reduce((score,{name})=>{
    if(normalized.includes(name.toLocaleLowerCase())) return score+2;
    return score+(synonyms[name]?.some(term=>normalized.includes(term.toLocaleLowerCase()))?1:0);
  },0);
}
export function coversPair(text:string,pair:readonly Pick<Card,"name">[]):boolean {
  return pair.every(card=>scoreRelevance(text,[card])>0);
}

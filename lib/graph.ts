export type Point = {x:number;y:number};
import type { Card, Discovery } from "./types";
import { cards } from "./types";

export type Graph = {discoveries:Discovery[];saved:string[];visible:string[];positions:Record<string,Point>;custom:Card[]};
export type Snapshot = {id:string;name:string;graph:Graph;createdAt:number};
export const fresh:Graph = {discoveries:[],saved:[],visible:cards.slice(0,4).map(c=>c.id),positions:{},custom:[]};

export const starterPosition=(index:number):Point=>({x:(index%4)*148+(index%2)*8,y:Math.floor(index/4)*113+(index%2)*31});

export function addToCanvas(graph:Graph, ids:string[]):Graph {
  const visible=[...graph.visible];
  const positions={...graph.positions};
  const grid=(index:number)=>({x:(index%4)*180,y:Math.floor(index/4)*96});
  for(const [index,id] of visible.entries()) positions[id]??=starterPosition(index);
  for(const id of ids) {
    if(visible.includes(id)) continue;
    const occupied=visible.map(existing=>positions[existing]);
    let index=0;
    while(occupied.some(p=>Math.abs(p.x-grid(index).x)<170&&Math.abs(p.y-grid(index).y)<65)) index++;
    positions[id]=grid(index);
    visible.push(id);
  }
  return {...graph,visible,positions};
}

export function arrange(graph:Graph):Record<string,Point> {
  const visible = new Set(graph.visible);
  const level=new Map<string,number>();
  const rows=new Map<number,number>();
  const byId=new Map(graph.discoveries.map(d=>[d.card.id,d]));
  function depth(id:string, visiting=new Set<string>()):number {
    if(level.has(id)) return level.get(id)!;
    if(visiting.has(id)) return 0;
    const node=byId.get(id);
    const parents=node?.pair.filter(parent=>visible.has(parent)) ?? [];
    const value=parents.length ? 1+Math.max(...parents.map(parent=>depth(parent,new Set([...visiting,id])))) : 0;
    level.set(id,value);return value;
  }
  const connected=new Set(graph.discoveries.filter(item=>visible.has(item.card.id)).flatMap(item=>item.pair));
  const ordered=[...graph.visible].sort((a,b)=>Number(connected.has(b))-Number(connected.has(a)));
  const columns=new Map<number,number>();
  for(const id of ordered) {
    const col=depth(id);
    columns.set(col,(columns.get(col)??0)+1);
  }
  const offsets=new Map<number,number>();
  let cursor=0;
  for(let col=0;col<columns.size;col++) {
    offsets.set(col,cursor);
    cursor+=Math.ceil((columns.get(col)??1)/5)*213+57;
  }
  return Object.fromEntries(ordered.map(id=>{
    const col=depth(id), row=rows.get(col)??0;
    rows.set(col,row+1);
    return [id,{x:(offsets.get(col)??0)+Math.floor(row/5)*213,y:(row%5)*76}];
  }));
}

export type Scope = "selected" | "branch" | "unlinked" | "all";
export function cleanup(graph:Graph,selection:string[],scope:Scope,keepFavorites:boolean):string[] {
  const found=new Set(selection);
  const visible=new Set(graph.visible);
  if(scope==="branch") {
    for(const item of graph.discoveries) if(item.pair.some(id=>found.has(id))) found.add(item.card.id);
  }
  if(scope==="unlinked") {
    found.clear();
    const linked=new Set<string>();
    for(const item of graph.discoveries) if(visible.has(item.card.id)) {
      for(const id of item.pair) if(visible.has(id)) {linked.add(item.card.id);linked.add(id);}
    }
    for(const id of visible) if(!linked.has(id)) found.add(id);
  }
  if(scope==="all") for(const id of visible) found.add(id);
  return graph.visible.filter(id=>found.has(id)&&(!keepFavorites||!graph.saved.includes(id)));
}

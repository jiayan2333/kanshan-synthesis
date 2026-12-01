"use client";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { ReactFlow, Background, Controls, Handle, Position, type Node, type NodeProps, type Edge, type ReactFlowInstance } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { AudioLines, Bookmark, BookOpen, Box, ChevronRight, CircleHelp, Cloud, Coffee, Droplet, Ear, ExternalLink, FlaskConical, Headphones, Citrus, Layers, Moon, Music, Plane, Plus, Radar, Smartphone, Sparkles, Sun, X, LayoutGrid, Save, Trash2, Undo2, FolderOpen, type LucideIcon } from "lucide-react";
import { cards, pairKey, type Card, type Discovery } from "../lib/types";
import { recipes } from "../lib/recipes";
import { relatedRecipes } from "../lib/related";
import { searchQueries } from "../lib/search";
import { agentProgress, readAgentResult, type AgentPhase } from "../lib/agent-events";
import { connectLocally } from "../lib/associations";
import { addToCanvas, arrange, starterPosition, cleanup, fresh, type Graph, type Point, type Scope, type Snapshot } from "../lib/graph";

const modes = {live:"Agent 检索结果",curated:"已验证发现",related:"知乎相关讨论",association:"探索联想 · 待核实"};
const knownRecipes=[...recipes,...relatedRecipes];
const icons: Record<string,LucideIcon> = {headphones:Headphones,plane:Plane,moon:Moon,phone:Smartphone,kettle:Coffee,drop:Droplet,citrus:Citrus,cloud:Cloud,alarm:Radar,wave:AudioLines,ear:Ear,music:Music,sun:Sun,flask:FlaskConical};
function CardIcon({card}: {card:Card}) {
  const Icon = icons[card.icon] ?? Sparkles;
  return <span className={`card-icon ${card.tone}`}><Icon size={25} strokeWidth={1.7}/></span>;
}
type CardNode = Node<{card:Card; choose:()=>void; marked:boolean; target:boolean},"card">;
function GraphCard({data}: NodeProps<CardNode>) {
  return <div className={`graph-card ${data.marked ? "marked" : ""} ${data.target ? "drop-target" : ""}`}>
    <Handle type="target" position={Position.Left} isConnectable={false}/>
    <button aria-pressed={data.marked} onClick={data.choose}><CardIcon card={data.card}/><span>{data.card.name}</span></button>
    <Handle type="source" position={Position.Right} isConnectable={false}/>
  </div>;
}
const nodeTypes = {card:GraphCard};
const mechanismIcons = [AudioLines, Headphones, Ear];
const storeKey = "kanshan-workbench-v1";
const snapshotKey = "kanshan-graph-snapshots-v1";
const challenge = ["headphones","plane"];
type Status = "idle" | "searching" | "judging" | "success";
const messages:Record<Status,string> = {idle:"拖入或选择两张卡片，寻找它们之间的知识联系。",searching:"正在查找知乎来源…",judging:"正在寻找可以比较的角度…",success:"新发现已加入图谱。"};
export default function Workbench() {
  const [state,setState] = useState<Graph>(fresh);
  const [loaded,setLoaded] = useState(false);
  const [selected,setSelected] = useState<string[]>([]);
  const [active,setActive] = useState<string>();
  const [detail,setDetail] = useState(false);
  const [tab,setTab] = useState<"cards"|"saved">("cards");
  const [help,setHelp] = useState(false);
  const [status,setStatus] = useState<Status>("idle");
  const [dragOver,setDragOver] = useState(false);
  const [target,setTarget] = useState<string>();
  const [dragPosition,setDragPosition] = useState<{id:string;point:Point}>();
  const running = useRef(false);
  const flow = useRef<ReactFlowInstance<CardNode,Edge> | null>(null);
  const [fit,setFit] = useState(0);
  const [management,setManagement] = useState<"clear"|"save"|"library"|"new">();
  const [snapshots,setSnapshots] = useState<Snapshot[]>([]);
  const [storageNote,setStorageNote] = useState("");
  const [undo,setUndo] = useState<Graph>();
  const [scope,setScope] = useState<Scope>("selected");
  const [keepFavorites,setKeepFavorites] = useState(true);
  const [clearSelection,setClearSelection] = useState<string[]>([]);
  const [entryName,setEntryName] = useState("");
  const [context,setContext] = useState("");
  const [live,setLive] = useState(true);
  const [agentPhase,setAgentPhase] = useState<AgentPhase>();
  const scopeLabels:Record<Scope,string> = {selected:"仅勾选节点",branch:"勾选节点及后续合成",unlinked:"画布上的孤立节点",all:"当前画布全部节点"};
  const busy = status === "searching" || status === "judging";
  useEffect(()=>{
    try { const raw = localStorage.getItem(storeKey); if(raw) setState({...fresh,...JSON.parse(raw)});
      const archived=localStorage.getItem(snapshotKey); if(archived) setSnapshots(JSON.parse(archived)); } catch {}
    setLoaded(true);
  },[]);
  useEffect(()=>{if(loaded) try {localStorage.setItem(storeKey,JSON.stringify(state));} catch {setStorageNote("浏览器存储空间不足，当前画布无法自动保存。");}},[loaded,state]);
  useEffect(()=>{
    const close = (e:KeyboardEvent)=>{if(e.key==="Escape"){setDetail(false);setHelp(false);setManagement(undefined);}};
    window.addEventListener("keydown",close); return ()=>window.removeEventListener("keydown",close);
  },[]);
  useEffect(()=>{
    if(!fit) return;
    const timer=window.setTimeout(()=>void flow.current?.fitView({padding:.2,maxZoom:1.05,duration:240}),100);
    return ()=>window.clearTimeout(timer);
  },[fit]);
  const catalog = [...cards,...state.custom,...state.discoveries.map(item=>item.card)];
  const byId = new Map(catalog.map(c=>[c.id,c]));
  const discovery = state.discoveries.find(d=>d.card.id===active) ?? state.discoveries.at(-1);
  const done = state.discoveries.some(d=>pairKey(d.pair)===pairKey(challenge));
  function bring(ids:string[]) {
    if(ids.every(id=>state.visible.includes(id))) return;
    setState(old=>addToCanvas(old,ids));
    setFit(n=>n+1);
  }
  function saveSnapshot() {
    const name=entryName.trim();
    if(!name) return;
    const next=[{id:crypto.randomUUID(),name,graph:structuredClone(state),createdAt:Date.now()},...snapshots];
    try {
      localStorage.setItem(snapshotKey,JSON.stringify(next));setSnapshots(next);
      setStorageNote(`已保存「${name}」快照。`);setManagement(undefined);
    } catch {setStorageNote("浏览器存储空间不足，快照未保存。");}
  }
  function restoreGraph(graph:Graph) {
    setUndo(state);
    const restored=structuredClone(graph);
    setState({
      ...restored,
      discoveries:[...restored.discoveries,...state.discoveries.filter(d=>!restored.discoveries.some(x=>x.card.id===d.card.id))],
      custom:[...restored.custom,...state.custom.filter(c=>!restored.custom.some(x=>x.id===c.id))],
      saved:[...new Set([...restored.saved,...state.saved])],
    });
    setSelected([]);setActive(undefined);
    setStatus("idle");setDetail(false);setManagement(undefined);setFit(n=>n+1);
    setStorageNote("图谱已恢复。可用「撤销」返回上一张画布。");
  }
  const clearIds=cleanup(state,clearSelection,scope,keepFavorites);
  function hideNodes() {
    if(!clearIds.length) return;
    setUndo(state);
    setState(old=>({...old,visible:old.visible.filter(id=>!clearIds.includes(id))}));
    setSelected(old=>old.filter(id=>!clearIds.includes(id)));setManagement(undefined);setFit(n=>n+1);
    setStorageNote(`已从画布移出 ${clearIds.length} 个节点，卡库仍可找回。`);
  }
  function addCustom() {
    const name=entryName.trim();
    if(!name) return;
    const existing=catalog.find(c=>c.name.toLocaleLowerCase()===name.toLocaleLowerCase());
    if(existing){choose(existing.id);setManagement(undefined);return;}
    const card:Card={id:"custom-"+crypto.randomUUID().replaceAll("-",""),name,context:context.trim(),icon:"flask",tone:"teal"};
    setState(old=>addToCanvas({...old,custom:[...old.custom,card]},[card.id]));
    setSelected(old=>[...old.slice(-1),card.id]);setManagement(undefined);setTab("cards");setStatus("idle");
    setFit(n=>n+1);
  }
  function choose(id:string) {
    if(busy) return;
    bring([id]); setStatus("idle");
    setSelected(old=>old.includes(id)?old.filter(x=>x!==id):[...old.slice(-1),id]);
    if(state.discoveries.some(d=>d.card.id===id)) setActive(id);
  }
  function open(id:string) {setActive(id);setDetail(true);}
  function toggleSave(id:string) {
    setState(old=>({...old,saved:old.saved.includes(id)?old.saved.filter(x=>x!==id):[...old.saved,id]}));
  }
  async function synthesize(ids=selected,showDetail=true) {
    if(ids.length!==2 || running.current || ids[0]===ids[1]) return;
    const original = state.discoveries.find(d=>pairKey(d.pair)===pairKey(ids));
    if(original && original.mode!=="association"){
      bring([...ids,original.card.id]);setActive(original.card.id);setDetail(showDetail);setSelected([]);setStatus("success");return;
    }
    const first=byId.get(ids[0]), second=byId.get(ids[1]);
    if(!first||!second) return;
    running.current=true;
    setSelected(ids);
    const curated = knownRecipes.find(r=>pairKey(r.pair)===pairKey(ids));
    let result:Discovery = curated ?? connectLocally(first,second);
    let notice="";
    try {
      if(!curated && live) {
        setStatus("searching");
        setAgentPhase("search");
        const response=await fetch("/api/synthesize",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/x-ndjson"},body:JSON.stringify({pair:[first,second]}),signal:AbortSignal.timeout(34000)});
        const payload=await readAgentResult(response,setAgentPhase);
        if(response.ok && payload.status==="found") result=payload.discovery;
        else notice=payload.status==="empty"?"知乎摘要暂未支持直接关联，已保留探索角度。":payload.status==="offline"?"实时检索尚未配置，已用本地联想。":"实时检索暂时不可用，已用本地联想。";
      } else {
        setStatus("judging");
        await new Promise(resolve=>setTimeout(resolve,200));
      }
    } catch {
      notice="实时检索暂时不可用，已用本地联想。";
    } finally {
      running.current=false;
      setAgentPhase(undefined);
    }
    const item=original?{...result,card:{...result.card,id:original.card.id}}:result;
    setState(old=>addToCanvas({
      ...old,
      discoveries:original?old.discoveries.map(d=>d.card.id===original.card.id?item:d):[...old.discoveries,item]
    },[...ids,item.card.id]));
    setFit(n=>n+1);
    setStorageNote(notice);
    setSelected([]);setActive(item.card.id);setStatus("success");setDetail(showDetail);
  }
  function drop(e:DragEvent) {
    e.preventDefault();setDragOver(false);
    const id=e.dataTransfer.getData("text/plain");
    if(id && byId.has(id) && !selected.includes(id)) choose(id);
  }
  const graphNodes:CardNode[] = state.visible.flatMap((id,index)=>{
    const card=byId.get(id); if(!card) return [];
    const isDiscovery=state.discoveries.some(item=>item.card.id===id);
    return [{id,type:"card",position:(dragPosition?.id===id?dragPosition.point:state.positions[id]) ?? starterPosition(index),data:{card,marked:selected.includes(id),target:target===id,choose:()=>isDiscovery?open(id):choose(id)}}];
  });
  const edges:Edge[] = state.discoveries.filter(d=>state.visible.includes(d.card.id)).flatMap(d=>d.pair.filter(id=>state.visible.includes(id)).map(id=>({id:`${id}:${d.card.id}`,source:id,target:d.card.id,style:{stroke:d.card.id===discovery?.card.id?"#3e6be3":"#aabbe5",strokeWidth:2,strokeDasharray:d.mode==="association"?"5 4":d.mode==="related"?"2 3":undefined}})));
  return <main className="shell">
    <header className="topbar">
      <div className="brand"><div className="brand-icon"><Layers size={22}/></div><div><strong>看山万物合成</strong><span>知乎知识探索</span></div></div>
      <button className="ghost help" onClick={()=>setHelp(true)}><CircleHelp size={17}/>玩法</button>
    </header>
    <div className="workspace">
      <section className="workbench" aria-label="合成工作台">
        <div className="board-title"><div><h1>知识画布</h1><p>把任意两张不同卡片，合成一个值得追问的问题。</p></div><span className="count"><Layers size={15}/>{state.discoveries.length} 个发现</span></div>
        <div className="graph-tools" aria-label="图谱工具">
          <button className="secondary" disabled={busy||!state.visible.length} onClick={()=>{setState(old=>({...old,positions:arrange(old)}));setFit(n=>n+1);}}><LayoutGrid size={16}/>整理图谱</button>
          <button className="secondary" disabled={busy||!state.visible.length} onClick={()=>{setClearSelection(selected);setScope("selected");setKeepFavorites(true);setManagement("clear");}}><Trash2 size={16}/>范围清理</button>
          <button className="secondary" disabled={busy} onClick={()=>{setEntryName(`知识图谱 ${snapshots.length+1}`);setManagement("save");}}><Save size={16}/>保存快照</button>
          <button className="secondary" disabled={busy} onClick={()=>setManagement("library")}><FolderOpen size={16}/>快照 {snapshots.length}</button>
          <button className="secondary" disabled={busy||!undo} onClick={()=>{if(undo){restoreGraph(undo);setUndo(undefined);setStorageNote("已撤销上一步图谱操作。");}}}><Undo2 size={16}/>撤销</button>
        </div>
        {storageNote&&<p className="tool-note" role="status">{storageNote}</p>}
        <div className="graph">
          {!state.visible.length&&<p className="blank-graph">画布已清空。从卡库选择卡片，或恢复保存的快照。</p>}
          <ReactFlow onInit={instance=>{flow.current=instance;}} nodes={graphNodes} edges={edges} nodeTypes={nodeTypes} fitView fitViewOptions={{maxZoom:1.04,padding:.2}} minZoom={.25} maxZoom={1.55} nodesConnectable={false} elementsSelectable={false} proOptions={{hideAttribution:true}}
            onNodeDrag={(_,node)=>{
              const matches=graphNodes.filter(n=>n.id!==node.id && Math.hypot(n.position.x-node.position.x,n.position.y-node.position.y)<64);
              setTarget(matches[0]?.id);
              setDragPosition({id:node.id,point:{...node.position}});
            }}
            onNodeDragStop={(_,node)=>{
              const match=graphNodes.find(n=>n.id!==node.id && Math.hypot(n.position.x-node.position.x,n.position.y-node.position.y)<64);
              setTarget(undefined);
              setDragPosition(undefined);
              if(match && !busy){void synthesize([node.id,match.id]);return;}
              const point={...node.position};setState(old=>({...old,positions:{...old.positions,[node.id]:point}}));
            }}>
            <Background color="#ccd9ef" gap={21} size={1.2}/><Controls showInteractive={false}/>
          </ReactFlow>
          <span className="graph-hint">{target?"松手合成这两张卡":"拖动卡片靠近，也可以从卡库选择"}</span>
        </div>
        <div className={`mix ${dragOver?"over":""} ${busy?"busy":""}`} onDragOver={e=>{e.preventDefault();setDragOver(true);}} onDragLeave={()=>setDragOver(false)} onDrop={drop}>
          <div className="slots">{[0,1].map((index)=>{
            const card=byId.get(selected[index]);
            return <div className="slot-wrap" key={index}>{index===1&&<Plus size={16} className="plus"/>}<button className={`slot ${card?"filled":""}`} disabled={!card||busy} onClick={()=>card&&choose(card.id)} aria-label={card?`移除${card.name}`:`卡槽 ${index+1}`}>{card?<><CardIcon card={card}/><span>{card.name}</span></>:<span>放入卡片</span>}</button></div>;
          })}</div>
          <button className="primary" onClick={()=>void synthesize()} disabled={selected.length!==2||busy}><Sparkles size={17}/>{busy?"探索中":"合成"}</button>
          <label className="live-toggle"><input type="checkbox" checked={live} disabled={busy} onChange={e=>setLive(e.target.checked)}/>先尝试知乎检索</label>
          <p role="status" className={`mix-status ${status}`}>{status==="searching"&&agentPhase?agentProgress[agentPhase]:messages[status]}</p>
        </div>
        <section className="library" aria-label="卡库">
          <div className="tabs"><button className="add-card" disabled={busy} onClick={()=>{setEntryName("");setContext("");setManagement("new");}}><Plus size={16}/>自建卡片</button><button aria-pressed={tab==="cards"} onClick={()=>setTab("cards")}><Box size={16}/>卡库 <small>{catalog.length}</small></button><button aria-pressed={tab==="saved"} onClick={()=>setTab("saved")}><Bookmark size={16}/>收藏 <small>{state.saved.length}</small></button></div>
          <div className="deck">{(tab==="saved"?catalog.filter(c=>state.saved.includes(c.id)):catalog).map(card=><button key={card.id} className={`deck-card ${selected.includes(card.id)?"chosen":""}`} aria-pressed={selected.includes(card.id)} disabled={busy} draggable={!busy} onDragStart={e=>e.dataTransfer.setData("text/plain",card.id)} onClick={()=>choose(card.id)}><CardIcon card={card}/><span>{card.name}</span></button>)}
          {tab==="saved"&&!state.saved.length&&<p className="muted">收藏发现后，它会出现在这里。</p>}</div>
        </section>
      </section>
      <aside aria-label="发现与进度">
        <section className="panel evidence">
          <h2><BookOpen size={19}/>{discovery?.mode==="association"?"当前发现":discovery?.mode==="related"?"知乎相关讨论":"知乎内容支持"}</h2>
          {discovery?<><button className="current" onClick={()=>open(discovery.card.id)}><CardIcon card={discovery.card}/><span><small>{modes[discovery.mode]}</small><strong>{discovery.question}</strong></span><ChevronRight size={17}/></button><SourceList discovery={discovery} terms={discovery.pair.flatMap(id=>{const card=byId.get(id);return card?[card]:[];})}/></>:<div className="empty"><img src="/kanshan.png" alt="刘看山"/><strong>等你解锁第一个发现</strong><p>这里会显示合成解释、知乎来源或待核实的探索思路。</p></div>}
        </section>
        <section className="panel progress"><h2><Layers size={19}/>我的知识图谱</h2><div className="metric"><span>已解锁</span><strong>{state.discoveries.length}</strong></div>
          {state.discoveries.slice().reverse().map(d=><button className="progress-row" key={d.card.id} onClick={()=>open(d.card.id)}><CardIcon card={d.card}/>{d.card.name}<ChevronRight size={16}/></button>)}
        </section>
        <section className="panel mission"><h2><Sparkles size={19}/>探索挑战</h2><p>{done?"已完成 · 试试用「主动降噪」合成下一张卡。":"从「耳机」和「飞机」出发，解锁一个与声音有关的发现。"}</p><button className="secondary" disabled={busy} onClick={()=>{const ids=done?["anc","white-noise"]:challenge;bring(ids);setSelected(ids);setStatus("idle");}}>{done?"准备下一组":"把挑战卡放入合成区"}</button></section>
      </aside>
    </div>
    {detail&&discovery&&<Dialog label={discovery.question} onClose={()=>setDetail(false)}><div className="detail-kicker"><Sparkles size={16}/>{modes[discovery.mode]} · {discovery.card.name}</div><h2>{discovery.question}</h2><p className="explanation">{discovery.explanation}</p><ol className="steps">{discovery.steps.map((step,index)=>{const Icon=discovery.card.id==="anc"?mechanismIcons[index]:[Box,FlaskConical,Sparkles][index];return <li key={index}><span><Icon size={23} strokeWidth={1.65}/></span>{step}</li>;})}</ol><h3>{discovery.mode==="related"?"知乎相关讨论":discovery.sources.length?"知乎来源":"继续核实"}</h3><SourceList discovery={discovery} terms={discovery.pair.flatMap(id=>{const card=byId.get(id);return card?[card]:[];})}/><div className="dialog-actions"><button className="secondary" aria-pressed={state.saved.includes(discovery.card.id)} onClick={()=>toggleSave(discovery.card.id)}><Bookmark size={17}/>{state.saved.includes(discovery.card.id)?"已收藏":"收藏"}</button><button className="primary" onClick={()=>{setSelected([discovery.card.id]);setDetail(false);setStatus("idle");}}>用这张卡继续合成</button></div></Dialog>}
    {help&&<Dialog label="玩法" onClose={()=>setHelp(false)}><h2>怎么玩</h2><p className="explanation">拖动两张卡在画布上相遇，或从卡库选两张卡后点击「合成」。有来源的发现附知乎原文。其他组合会给出待核实的比较角度。新卡可以继续合成；范围清理只移出画布，用快照可以保留整张图。</p><button className="primary" onClick={()=>setHelp(false)}>开始探索</button></Dialog>}
    {management==="new"&&<Dialog label="自建卡片" onClose={()=>setManagement(undefined)}><h2>自建卡片</h2><form className="graph-form" onSubmit={e=>{e.preventDefault();addCustom();}}><label>卡片名称<input required maxLength={24} value={entryName} onChange={e=>setEntryName(e.target.value)} placeholder="如：冰箱、围棋"/></label><label>你想关注的特点（选填）<input maxLength={100} value={context} onChange={e=>setContext(e.target.value)} placeholder="如：在信息有限时推测对手策略"/></label><button className="primary" type="submit">添加到画布</button></form></Dialog>}
    {management==="save"&&<Dialog label="保存快照" onClose={()=>setManagement(undefined)}><h2>保存图谱快照</h2><p className="explanation">保留当前卡片、连线、位置和收藏。之后清理画布也可以恢复这一版。</p><form className="graph-form" onSubmit={e=>{e.preventDefault();saveSnapshot();}}><label>快照名称<input required maxLength={45} value={entryName} onChange={e=>setEntryName(e.target.value)}/></label>{storageNote&&<p role="status">{storageNote}</p>}<button className="primary" type="submit">保存这张图</button></form></Dialog>}
    {management==="library"&&<Dialog label="已保存快照" onClose={()=>setManagement(undefined)}><h2>已保存快照</h2><p className="explanation">快照保存在当前浏览器。恢复后可撤销，回到恢复前的画布。</p>{snapshots.length?<ul className="snapshot-list">{snapshots.map(item=><li key={item.id}><div><strong>{item.name}</strong><small>{item.graph.visible.length} 个节点 · {new Date(item.createdAt).toLocaleString("zh-CN")}</small></div><button className="secondary" onClick={()=>restoreGraph(item.graph)}>恢复此图</button></li>)}</ul>:<p>还没有快照，可以先保存当前画布。</p>}</Dialog>}
    {management==="clear"&&<Dialog label="范围清理" onClose={()=>setManagement(undefined)}><h2>从画布移出节点</h2><p className="explanation">画布中的节点和对应连线会隐藏，卡库里的发现和已保存快照仍可找回。</p><div className="graph-form"><label>清理范围<select value={scope} onChange={e=>setScope(e.target.value as Scope)}>{Object.entries(scopeLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
      {(scope==="selected"||scope==="branch")&&<fieldset className="node-checks"><legend>选定节点</legend>{state.visible.map(id=><label key={id}><input type="checkbox" checked={clearSelection.includes(id)} onChange={e=>setClearSelection(old=>e.target.checked?[...old,id]:old.filter(x=>x!==id))}/>{byId.get(id)?.name??id}</label>)}</fieldset>}
      <label className="inline-check"><input type="checkbox" checked={keepFavorites} onChange={e=>setKeepFavorites(e.target.checked)}/>保留已收藏节点</label>
      <p className="cleanup-preview">将移出 {clearIds.length} 个节点{clearIds.length?`：${clearIds.map(id=>byId.get(id)?.name??id).join("、")}`:""}</p>
      <button className="primary" disabled={!clearIds.length} onClick={hideNodes}>移出选定范围</button></div></Dialog>}
  </main>;
}
function SourceList({discovery,terms}:{discovery:Discovery;terms:Card[]}) {
  if(!discovery.sources.length) {
    return <div className="association-note"><p>这条是待核实的探索联想。</p>{terms.length===2&&<a href={`https://www.zhihu.com/search?type=content&q=${encodeURIComponent(searchQueries(terms)[0])}`} target="_blank" rel="noreferrer">去知乎搜索这两张卡 <ExternalLink size={13}/></a>}</div>;
  }
  return <div className="sources">{discovery.sources.map(source=><article key={source.url}><h4>{source.title}</h4><p>{source.supports}</p><a href={source.url} target="_blank" rel="noreferrer">阅读原文 <ExternalLink size={13}/></a></article>)}</div>;
}
function Dialog({label,onClose,children}:{label:string;onClose:()=>void;children:React.ReactNode}) {
  const container=useRef<HTMLElement>(null);
  useEffect(()=>{
    const before=document.activeElement as HTMLElement|null;
    const dialog=container.current;
    dialog?.querySelector("button")?.focus();
    return ()=>before?.focus();
  },[]);
  return <div className="overlay" onClick={onClose}><section ref={container} className="dialog" role="dialog" aria-modal="true" aria-label={label} onClick={e=>e.stopPropagation()} onKeyDown={e=>{
    if(e.key!=="Tab") return;
    const elements=Array.from(e.currentTarget.querySelectorAll<HTMLElement>("button:not(:disabled), a[href]"));
    const first=elements[0],last=elements.at(-1);
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
    if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
  }}><button className="close" aria-label="关闭" onClick={onClose}><X size={21}/></button>{children}</section></div>;
}

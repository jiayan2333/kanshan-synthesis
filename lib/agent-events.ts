import type { Discovery } from "./types";

export const agentProgress = {
  search: "正在检索知乎相关内容…",
  assess: "正在判断资料能否解释两张卡的联系…",
  retry: "首轮依据不足，正在换关键词补搜…",
  verify: "正在核对引文和原文链接…",
} as const;

export type AgentPhase = keyof typeof agentProgress;
export type AgentResult = {status:"found";discovery:Discovery}|{status:"empty"|"offline"|"unavailable"};
export type AgentEvent = {type:"progress";phase:AgentPhase}|{type:"result";result:AgentResult};

export async function readAgentResult(response:Response,onProgress:(phase:AgentPhase)=>void):Promise<AgentResult> {
  if(!response.ok) return {status:"unavailable"};
  if(!response.headers.get("content-type")?.includes("application/x-ndjson")) return response.json();
  const reader=response.body?.pipeThrough(new TextDecoderStream()).getReader();
  if(!reader) return {status:"unavailable"};
  let buffer="";
  try {
    while(true) {
      const {done,value}=await reader.read();
      if(done) return {status:"unavailable"};
      buffer+=value;
      const lines=buffer.split("\n");
      buffer=lines.pop()??"";
      for(const line of lines) {
        if(!line) continue;
        const event:AgentEvent=JSON.parse(line);
        if(event.type==="progress") onProgress(event.phase);
        if(event.type==="result") return event.result;
      }
    }
  } finally {
    await reader.cancel().catch(()=>{});
    reader.releaseLock();
  }
}

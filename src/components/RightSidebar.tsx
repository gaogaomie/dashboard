import {
  Bot,
  CheckCircle2,
  Clock,
  Database,
  FileText,
  GitMerge,
  PieChart,
  Search,
  Sparkles,
  User,
} from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { InputArea } from "./InputArea";

const suggestions = [
  { icon: FileText, label: "日常办公协助", desc: "文案、报告撰写" },
  { icon: Search, label: "知识库问答", desc: "基于自有数据回答" },
  { icon: Database, label: "数据分析", desc: "报表与图表生成" },
  { icon: GitMerge, label: "流程自动化", desc: "SOP梳理与对接" },
  { icon: Clock, label: "定时调度", desc: "设置周期性任务" },
  { icon: PieChart, label: "复杂规划", desc: "多步骤任务拆解" },
];

export interface ChatMessage {
  id: string;
  sender: "user" | "ai" | "system";
  text: string;
  timestamp: string;
  isAutoTask?: boolean;
  taskDetail?: {
    title: string;
    date: string;
    time: string;
    targetObj: string;
    skills: string[];
  };
}

export function RightSidebar() {
  const [inputValue, setInputValue] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "ai",
      text: "您好！我是您的 硅基工作伙伴。我们可以帮您处理业务、梳理任务，通过强大的 Agent 引擎，您可以在关注事项上右键并选择「AI 自动执行」，我会自动为您完成分析并创建一笔定时任务，并在这里显示自动执行反馈！",
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  ]);

  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    const handleQuickAddConfirm = (e: any) => {
      const data = e.detail;
      if (data && data.taskName) {
        const timeNow = new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
        const autoMsg: ChatMessage = {
          id: `auto-${Date.now()}`,
          sender: "ai",
          text: `定时任务创建报告：已成功针对「${data.targetObj}」创建了关于「${data.taskName}」的定时日程。`,
          timestamp: timeNow,
          isAutoTask: true,
          taskDetail: {
            title: data.taskName,
            date: data.date,
            time: data.time || "全天",
            targetObj: data.targetObj,
            skills: data.skills || [],
          },
        };
        setMessages((prev) => [...prev, autoMsg]);
      }
    };

    window.addEventListener("ai_auto_executed_log", handleQuickAddConfirm);
    return () => {
      window.removeEventListener("ai_auto_executed_log", handleQuickAddConfirm);
    };
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    try {
      const dataStr = e.dataTransfer.getData("application/json");
      if (dataStr) {
        const data = JSON.parse(dataStr);
        if (data.type === "event_card" && data.taskName) {
          let text = "执行事项：" + data.taskName;
          if (data.skillNames && data.skillNames.length > 0) {
            text +=
              " " + data.skillNames.map((name: string) => `@${name}`).join(" ");
          }
          setInputValue((prev) => (prev ? prev + "\n" + text : text));
        }
      }
    } catch (err) {
      // ignore
    }
  };

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;
    const timeNow = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: "user",
      text: inputValue,
      timestamp: timeNow,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");

    // Simulate AI response response
    setTimeout(() => {
      const replies = [
        "好的，我正在为您处理和分析该需求。如有定时调度或具体任务要求，我会尽快规划并呈报为您。",
        "收到。已经关联后台相关的知识库。您还可以直接右键点击左侧任何一个「关注事项」卡片，并点击「AI 自动执行」快速创建定时任务！",
        "已经分析了您发送的指令，相关的流贷、信贷和审计资料已归档，需要我帮您在日程面板中新增备忘栏吗？",
      ];
      const randomReply = replies[Math.floor(Math.random() * replies.length)];
      setMessages((prev) => [
        ...prev,
        {
          id: `reply-${Date.now()}`,
          sender: "ai",
          text: randomReply,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    }, 800);
  };

  return (
    <div
      className={`w-[420px] flex-shrink-0 bg-white flex flex-col h-full border-l border-slate-200 shadow-[-4px_0_24px_rgba(0,0,0,0.02)] z-10 transition-colors relative ${isDragOver ? "bg-indigo-50/30" : ""}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {isDragOver && (
        <div className="absolute inset-0 z-50 border-2 border-dashed border-indigo-400 bg-indigo-50/50 flex flex-col items-center justify-center pointer-events-none transition-all">
          <div className="bg-white p-3 rounded-full shadow-sm mb-3">
            <Sparkles className="w-6 h-6 text-indigo-500" />
          </div>
          <span className="font-semibold text-indigo-700">
            松开以快速调用 Skills 自动执行
          </span>
        </div>
      )}

      {/* Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-slate-100 flex-shrink-0">
        <div className="flex items-center gap-2 text-slate-800 font-sans">
          <div className="p-1.5 bg-indigo-50 rounded-lg">
            <Sparkles className="w-4 h-4 text-indigo-600" />
          </div>
          <span className="font-bold text-sm tracking-tight">
            AI Mate 智能助手
          </span>
        </div>
        <div className="flex items-center gap-1.5 bg-indigo-50/50 border border-indigo-100 rounded-full px-2.5 py-1">
          <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse"></span>
          <span className="text-[11px] font-semibold text-indigo-700">
            Agent Online
          </span>
        </div>
      </div>

      {/* Main Conversation List */}
      <div
        ref={listRef}
        className="flex-1 overflow-y-auto p-5 space-y-4 no-scrollbar bg-slate-50/50"
      >
        {messages.map((msg) => {
          if (msg.isAutoTask && msg.taskDetail) {
            return (
              <div
                key={msg.id}
                className="flex flex-col gap-1 items-start max-w-[90%]"
              >
                <div className="flex items-center gap-1 text-[11px] text-slate-400">
                  <Bot className="w-3.5 h-3.5 text-indigo-500" />
                  <span>AI 自动执行终端 • {msg.timestamp}</span>
                </div>
                <div className="w-full p-4 rounded-2xl bg-indigo-50/65 border border-indigo-100 text-slate-800 text-[13px] leading-relaxed shadow-sm">
                  <div className="flex items-center gap-1.5 font-bold text-indigo-700 mb-2.5 border-b border-indigo-100 pb-1.5">
                    <Sparkles className="w-4 h-4 animate-spin-slow text-indigo-600" />
                    AI 自动化执行报告
                  </div>
                  <div className="space-y-2 text-slate-700">
                    <div className="flex items-start gap-1">
                      <span className="text-slate-400 font-medium shrink-0 w-16">
                        日程主题:
                      </span>
                      <span className="text-slate-800 font-semibold">
                        {msg.taskDetail.title}
                      </span>
                    </div>
                    <div className="flex items-start gap-1">
                      <span className="text-slate-400 font-medium shrink-0 w-16">
                        关联客户:
                      </span>
                      <span className="text-slate-800 font-medium">
                        {msg.taskDetail.targetObj}
                      </span>
                    </div>
                    <div className="flex items-start gap-1">
                      <span className="text-slate-400 font-medium shrink-0 w-16">
                        计划时间:
                      </span>
                      <span className="text-slate-800 font-medium text-indigo-600 font-mono text-[12px] bg-indigo-50 px-1.5 py-0.5 rounded font-bold">
                        {msg.taskDetail.date} ({msg.taskDetail.time})
                      </span>
                    </div>
                    {msg.taskDetail.skills &&
                      msg.taskDetail.skills.length > 0 && (
                        <div className="flex items-start gap-1 flex-wrap pt-0.5">
                          <span className="text-slate-400 font-medium shrink-0 w-16">
                            联动技能:
                          </span>
                          <div className="flex flex-wrap gap-1 flex-1">
                            {msg.taskDetail.skills.map((skill, idx) => (
                              <span
                                key={idx}
                                className="bg-indigo-100/60 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-indigo-200"
                              >
                                @{skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    <div className="pt-2.5 border-t border-indigo-100/60 flex items-center gap-1.5 text-emerald-600 text-[12px] font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      已自动将定时任务部署至日程管理面板！
                    </div>
                  </div>
                </div>
              </div>
            );
          }

          const isAI = msg.sender === "ai";
          return (
            <div
              key={msg.id}
              className={`flex flex-col gap-1 max-w-[85%] ${isAI ? "items-start mr-auto" : "items-end ml-auto"}`}
            >
              <div className="flex items-center gap-1 text-[11px] text-slate-400">
                {isAI ? (
                  <Bot className="w-3.5 h-3.5 text-indigo-500" />
                ) : (
                  <User className="w-3.5 h-3.5 text-slate-500" />
                )}
                <span>
                  {isAI ? "AI Mate" : "我"} • {msg.timestamp}
                </span>
              </div>
              <div
                className={`p-3.5 text-[13px] leading-relaxed shadow-sm ${
                  isAI
                    ? "bg-white border border-slate-200 text-slate-800 rounded-tr-2xl rounded-br-2xl rounded-bl-2xl"
                    : "bg-indigo-600 text-white rounded-tl-2xl rounded-bl-2xl rounded-br-2xl font-medium"
                }`}
              >
                {msg.text}
              </div>
            </div>
          );
        })}
      </div>

      {/* Suggested Fast Tool Buttons */}
      <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-100 flex overflow-x-auto gap-2 no-scrollbar flex-shrink-0">
        {suggestions.map((item, idx) => (
          <button
            key={idx}
            onClick={() => {
              setInputValue(`使用 [${item.label}] 技能协助我完成规划：`);
            }}
            className="flex items-center flex-shrink-0 gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-full hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 text-[11px] font-semibold text-slate-600 transition-all cursor-pointer shadow-sm"
          >
            <item.icon className="w-3 h-3 text-indigo-500" />
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Input Area Bottom */}
      <div className="p-4 bg-white border-t border-slate-100 flex-shrink-0">
        <InputArea
          value={inputValue}
          onChange={setInputValue}
          onSubmit={handleSendMessage}
        />
      </div>
    </div>
  );
}

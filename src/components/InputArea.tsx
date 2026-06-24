import React from 'react';
import { Paperclip, ArrowUp, ChevronDown, Search, AtSign, Sparkles, FileBarChart, Briefcase, FileText } from 'lucide-react';

const toolPills = [
  { icon: FileBarChart, label: '财报分析引擎' },
  { icon: Briefcase, label: '尽职调查报告' },
  { icon: FileText, label: '征信信息提取' },
];

export function InputArea({ 
  value = '', 
  onChange, 
  onSubmit 
}: { 
  value?: string, 
  onChange?: (val: string) => void,
  onSubmit?: () => void 
}) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && onSubmit) {
        onSubmit();
      }
    }
  };

  const hasContent = value.trim().length > 0;

  return (
    <div className="w-full flex flex-col relative">
      
      {/* Floating Tool Pills */}
      <div className="flex overflow-x-auto gap-2 pb-3 no-scrollbar mask-gradient">
        {toolPills.map((pill, idx) => (
          <button 
            key={idx}
            className="flex items-center flex-shrink-0 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-full hover:bg-slate-100 hover:border-slate-300 transition-all group cursor-pointer"
            onClick={() => {
              if (onChange) {
                onChange(value ? value + "\n需求及分析: " + pill.label : "分析需求: " + pill.label);
              }
            }}
          >
            <pill.icon className="w-3.5 h-3.5 text-indigo-600 mr-2" />
            <span className="text-xs font-medium text-slate-600">{pill.label}</span>
          </button>
        ))}
      </div>

      {/* Main Input Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_2px_12px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all">
        <textarea 
          className="w-full min-h-[72px] max-h-[200px] resize-none outline-none text-sm px-4 pt-4 pb-2 text-slate-800 placeholder-slate-400 font-sans"
          placeholder="输入任务指令、提问或 @其他Agent..."
          rows={2}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        
        {/* Bottom Toolbar inside input */}
        <div className="flex items-center justify-between px-3 pb-3 pt-1">
          <div className="flex items-center gap-1">
            <button className="flex items-center px-2 py-1.5 hover:bg-slate-100 rounded-lg text-slate-600 font-medium transition-colors">
              <Sparkles className="w-4 h-4 mr-1.5 text-indigo-600" />
              <span className="text-xs">通用 Agent</span>
              <ChevronDown className="w-3.5 h-3.5 ml-1 text-slate-400" />
            </button>
            <div className="w-px h-4 bg-slate-200 mx-1"></div>
            <button className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors tooltip-trigger relative">
              <AtSign className="w-4 h-4" />
            </button>
            <button className="flex items-center px-2 py-1.5 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors">
              <Search className="w-4 h-4 mr-1.5" />
              <span className="text-xs">联网</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
              <Paperclip className="w-4 h-4" />
            </button>
            <button 
              type="button"
              onClick={() => {
                if (hasContent && onSubmit) {
                  onSubmit();
                }
              }}
              disabled={!hasContent}
              className={`p-2 rounded-lg shadow-sm transition-all text-white ${
                hasContent 
                  ? "bg-indigo-600 hover:bg-indigo-700 cursor-pointer opacity-100" 
                  : "bg-slate-300 cursor-not-allowed opacity-80"
              }`}
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

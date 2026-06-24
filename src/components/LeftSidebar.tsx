import React from 'react';
import { Layers, MessageSquare, Calendar, RefreshCcw, ArrowLeft, FileText, BookOpen, Search, Plus, Folder, ChevronDown, ChevronRight } from 'lucide-react';
import { historyData, fileSpaceData, knowledgeSpaceData } from '../data';
import { SpaceType, FileNode } from '../types';

interface LeftSidebarProps {
  activeSpace: SpaceType;
  onSpaceChange: (space: SpaceType) => void;
  onOpenFile: (file: FileNode) => void;
}

export function LeftSidebar({ activeSpace, onSpaceChange, onOpenFile }: LeftSidebarProps) {
  return (
    <div className="w-[260px] md:w-[280px] lg:w-[300px] xl:w-[340px] transition-all flex-shrink-0 flex flex-col bg-[#f8fafc] border-r border-slate-200 h-full z-10 box-border">
      {/* Header */}
      <div className="h-14 flex items-center px-4">
        <button className="flex items-center gap-2 hover:bg-slate-200/50 p-1.5 rounded-lg transition-colors -ml-1">
          <ArrowLeft className="w-5 h-5 text-slate-700" />
          <span className="font-bold text-[15px] text-slate-800 tracking-wide">工作空间</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="px-3 xl:px-4 pb-3">
        <div className="flex bg-[#e2e8f0]/80 p-0.5 xl:p-1 rounded-lg gap-0.5">
          <button 
            onClick={() => onSpaceChange('task')}
            className={`flex-1 py-1.5 px-0.5 xl:px-2 text-[12px] xl:text-[13px] font-medium rounded flex justify-center items-center gap-1 xl:gap-1.5 transition-all ${activeSpace === 'task' ? 'bg-indigo-600 shadow-md shadow-indigo-600/20 text-white' : 'text-slate-600 hover:text-slate-800 hover:bg-slate-200/50'}`}
            title="任务空间"
          >
            <Layers className="w-4 h-4 block md:hidden xl:block shrink-0" />
            <span className="hidden md:block whitespace-nowrap tracking-tight">任务空间</span>
          </button>
          <button 
            onClick={() => onSpaceChange('file')}
            className={`flex-1 py-1.5 px-0.5 xl:px-2 text-[12px] xl:text-[13px] font-medium rounded flex justify-center items-center gap-1 xl:gap-1.5 transition-all ${activeSpace === 'file' ? 'bg-indigo-600 shadow-md shadow-indigo-600/20 text-white' : 'text-slate-600 hover:text-slate-800 hover:bg-slate-200/50'}`}
            title="文件空间"
          >
            <FileText className="w-4 h-4 block md:hidden xl:block shrink-0" />
            <span className="hidden md:block whitespace-nowrap tracking-tight">文件空间</span>
          </button>
          <button 
            onClick={() => onSpaceChange('knowledge')}
            className={`flex-1 py-1.5 px-0.5 xl:px-2 text-[12px] xl:text-[13px] font-medium rounded flex justify-center items-center gap-1 xl:gap-1.5 transition-all ${activeSpace === 'knowledge' ? 'bg-indigo-600 shadow-md shadow-indigo-600/20 text-white' : 'text-slate-600 hover:text-slate-800 hover:bg-slate-200/50'}`}
            title="知识库空间"
          >
            <BookOpen className="w-4 h-4 block md:hidden xl:block shrink-0" />
            <span className="hidden md:block whitespace-nowrap tracking-tight">知识库空间</span>
          </button>
        </div>
      </div>

      {activeSpace !== 'task' && (
        <div className="px-4 pb-3 flex items-center gap-2">
          <div className="flex-1 flex items-center bg-white border border-slate-200 rounded px-2.5 py-1.5 focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600 transition-all shadow-sm">
             <input type="text" placeholder={activeSpace === 'file' ? '搜索文件' : '搜索知识库'} className="bg-transparent border-none outline-none text-[13px] w-full text-slate-700 placeholder-slate-400" />
             <Search className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <button className="p-1.5 text-slate-500 hover:text-slate-800 transition-colors">
            <RefreshCcw className="w-4 h-4" />
          </button>
          {activeSpace === 'file' && (
            <button className="p-1 text-slate-500 hover:text-slate-800 transition-colors border border-slate-200 rounded shadow-sm bg-white hover:bg-slate-50">
              <Plus className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto px-2 pb-6 no-scrollbar">
        {activeSpace === 'task' && historyData.map((group, groupIdx) => (
          <div key={groupIdx} className="mt-4 first:mt-1">
            <div className="flex items-center justify-between px-2 mb-2">
              <span className="text-[11px] font-medium text-slate-500">{group.date}</span>
              {group.date === '今天' && (
                <button className="text-slate-400 hover:text-slate-600 transition-colors">
                  <RefreshCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.id}>
                  <button className="w-full flex items-start px-2 py-1.5 hover:bg-slate-200/50 rounded-lg text-left group transition-all">
                    <span className="mt-0.5 text-slate-400 shrink-0 mr-2 group-hover:text-slate-600 transition-colors">
                      {item.type === 'message' && <MessageSquare className="w-4 h-4" />}
                      {(item.type === 'calendar' || item.type === 'scheduled') && (
                        <Calendar className="w-4 h-4" />
                      )}
                    </span>
                    
                    <div className="flex flex-col flex-1 min-w-0">
                      <span className="text-[13px] text-slate-700 truncate leading-snug group-hover:text-slate-900 transition-colors">
                        {item.title}
                      </span>
                      {item.type === 'scheduled' && (
                        <span className="mt-1 w-fit text-[10px] font-medium px-1.5 py-0.5 border border-indigo-200 bg-indigo-50 text-indigo-600 rounded">
                          定时触发
                        </span>
                      )}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {activeSpace === 'file' && <FileTree data={fileSpaceData} onOpenFile={onOpenFile} />}
        {activeSpace === 'knowledge' && <FileTree data={knowledgeSpaceData} onOpenFile={onOpenFile} />}
      </div>
    </div>
  );
}

function FileTree({ data, onOpenFile }: { data: FileNode[], onOpenFile: (f: FileNode) => void }) {
  return (
    <div className="flex flex-col space-y-0.5 py-1">
      {data.map(node => (
        <FileTreeNode key={node.id} node={node} level={0} onOpenFile={onOpenFile} />
      ))}
    </div>
  );
}

const FileTreeNode: React.FC<{ node: FileNode, level: number, onOpenFile: (f: FileNode) => void }> = ({ node, level, onOpenFile }) => {
  const [isOpen, setIsOpen] = React.useState(true);
  const paddingLeft = `${level * 16 + 8}px`;
  const isFolder = node.type === 'folder';

  return (
    <div>
      <button
        className="w-full flex items-center py-1.5 pr-2 hover:bg-slate-200/50 rounded-md transition-colors text-left group"
        style={{ paddingLeft }}
        onClick={() => isFolder ? setIsOpen(!isOpen) : undefined}
        onDoubleClick={() => !isFolder ? onOpenFile(node) : undefined}
      >
        <span className="w-4 h-4 flex items-center justify-center shrink-0 mr-1 text-slate-400">
          {isFolder && (isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />)}
        </span>
        <span className="shrink-0 mr-2">
          {isFolder ? (
            <Folder className="w-4 h-4 text-yellow-400 fill-yellow-400" />
          ) : (
            <FileText className="w-4 h-4 text-slate-400" />
          )}
        </span>
        <span className="text-[13px] text-slate-700 truncate group-hover:text-slate-900 select-none">
          {node.name}
        </span>
      </button>
      
      {isFolder && isOpen && node.children && (
        <div className="flex flex-col mt-0.5">
          {node.children.map(child => (
            <FileTreeNode key={child.id} node={child} level={level + 1} onOpenFile={onOpenFile} />
          ))}
        </div>
      )}
    </div>
  );
}

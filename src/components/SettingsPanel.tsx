import React, { useState } from "react";
import {
  Check,
  ChevronRight,
  Settings2,
  Users,
  Bell,
  Sparkles,
} from "lucide-react";

export function SettingsPanel({ onClose }: { onClose?: () => void }) {
  const [activeMenu, setActiveMenu] = useState<
    "workflow" | "ai" | "notification"
  >("workflow");

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Settings Header */}
      <div className="bg-white border-b border-slate-200 shrink-0 px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-slate-600 cursor-pointer shrink-0"
              title="关闭设置"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
          <h2 className="text-base font-bold text-slate-800 shrink-0 font-sans">系统设置</h2>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Settings Sidebar */}
        <div className="w-48 xl:w-56 bg-slate-50 border-r border-slate-200 shrink-0 p-3 sm:p-4 flex flex-col gap-1 overflow-y-auto">
        <h2 className="text-[13px] font-semibold text-slate-500 mb-2 px-2 uppercase tracking-wider">
          系统设置
        </h2>
        <button
          onClick={() => setActiveMenu("workflow")}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${activeMenu === "workflow" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100"}`}
        >
          <Users className="w-4 h-4" />
          客户流转规则
        </button>
        <button
          onClick={() => setActiveMenu("ai")}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${activeMenu === "ai" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100"}`}
        >
          <Sparkles className="w-4 h-4" />
          智能推荐配置
        </button>
        <button
          onClick={() => setActiveMenu("notification")}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${activeMenu === "notification" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100"}`}
        >
          <Bell className="w-4 h-4" />
          消息与提醒配置
        </button>
      </div>

      {/* Settings Content */}
      <div className="flex-1 p-6 sm:p-8 overflow-y-auto w-full">
        <div className="max-w-2xl mx-auto">
          {activeMenu === "workflow" && <WorkflowSettings />}
          {activeMenu === "ai" && <AISettings />}
          {activeMenu === "notification" && <NotificationSettings />}
        </div>
      </div>
    </div>
  </div>
  );
}

function WorkflowSettings() {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-600" />
          客户池流转规则
        </h1>
        <p className="text-[13px] text-slate-500 mt-1">
          配置全量池客户进入工单池和关注客户列表的准入条件。
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5 mb-5 shadow-sm">
        <h3 className="text-[14px] font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-indigo-50 text-indigo-600 flex items-center justify-center text-[12px]">
            1
          </span>
          全量池 ➔ 工单池
        </h3>

        <div className="space-y-4 px-2">
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              defaultChecked
              className="mt-1 rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4 border-slate-300"
            />
            <div>
              <div className="text-[14px] font-medium text-slate-700">
                AUM 大于自动流转阈值
              </div>
              <div className="text-[12px] text-slate-500 mt-0.5">
                当客户资产总额（AUM）超过设定金额时，自动生成分配工单。
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-[12px] text-slate-500">阈值：</span>
                <input
                  type="number"
                  defaultValue="500000"
                  className="px-2 py-1 border border-slate-200 rounded text-[13px] w-32 focus:outline-none focus:border-indigo-500"
                />
                <span className="text-[12px] text-slate-500">元</span>
              </div>
            </div>
          </label>
          <div className="h-px bg-slate-100" />
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              defaultChecked
              className="mt-1 rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4 border-slate-300"
            />
            <div>
              <div className="text-[14px] font-medium text-slate-700">
                大额资金异动
              </div>
              <div className="text-[12px] text-slate-500 mt-0.5">
                当客户单日资金流出/流入大于设定比例或金额时，生成风险核查或营销工单。
              </div>
            </div>
          </label>
          <div className="h-px bg-slate-100" />
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              defaultChecked
              className="mt-1 rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4 border-slate-300"
            />
            <div>
              <div className="text-[14px] font-medium text-slate-700">
                到期产品未续做
              </div>
              <div className="text-[12px] text-slate-500 mt-0.5">
                理财/存款产品到期后 3 个工作日内未进行续期操作，生成挽回工单。
              </div>
            </div>
          </label>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <h3 className="text-[14px] font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-indigo-50 text-indigo-600 flex items-center justify-center text-[12px]">
            2
          </span>
          工单池 ➔ 关注客户/事项
        </h3>

        <div className="space-y-4 px-2">
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              defaultChecked
              className="mt-1 rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4 border-slate-300"
            />
            <div>
              <div className="text-[14px] font-medium text-slate-700">
                手动认领并设为关注
              </div>
              <div className="text-[12px] text-slate-500 mt-0.5">
                客户经理在工单池中手动认领工单后，客户和工单自动进入“关注客户”及“关注事项”页面。
              </div>
            </div>
          </label>
          <div className="h-px bg-slate-100" />
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              defaultChecked
              className="mt-1 rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4 border-slate-300"
            />
            <div>
              <div className="text-[14px] font-medium text-slate-700">
                重点名单强制派发
              </div>
              <div className="text-[12px] text-slate-500 mt-0.5">
                分行下发的高潜名单或重点风险名单直接推送到归属客户经理的“关注客户”列表中。
              </div>
            </div>
          </label>
        </div>
      </div>

      <div className="flex justify-end mt-6">
        <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-[13px] font-medium rounded-lg shadow-sm transition-colors">
          保存修改
        </button>
      </div>
    </div>
  );
}

function AISettings() {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-600" />
          智能推荐配置
        </h1>
        <p className="text-[13px] text-slate-500 mt-1">
          配置 AI 模型生成“推荐跟进”话术、产品匹配的特征偏好和风险阈值。
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-5">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-[14px] font-semibold text-slate-800">
            营销推荐侧重
          </h3>
        </div>
        <div className="p-5 space-y-4">
          <label className="flex items-center justify-between">
            <div>
              <div className="text-[14px] font-medium text-slate-700">
                结合近期行情推荐基金
              </div>
              <div className="text-[12px] text-slate-500 mt-0.5">
                允许大模型拉取本周研报，结合客户风险等级生成个股或板块类基金建议。
              </div>
            </div>
            <div className="relative inline-block w-10 h-5 align-middle select-none transition duration-200 ease-in">
              <input
                type="checkbox"
                defaultChecked
                name="toggle"
                id="toggle1"
                className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 border-indigo-600 appearance-none cursor-pointer"
                style={{ transform: "translateX(100%)" }}
              />
              <label
                htmlFor="toggle1"
                className="toggle-label block overflow-hidden h-5 rounded-full bg-indigo-600 cursor-pointer"
              ></label>
            </div>
          </label>
          <div className="h-px bg-slate-100" />
          <label className="flex items-center justify-between">
            <div>
              <div className="text-[14px] font-medium text-slate-700">
                保守类产品优先
              </div>
              <div className="text-[12px] text-slate-500 mt-0.5">
                对于 60 岁以上或风险偏好为 R1/R2
                的客户，强制屏蔽激进类衍生品的推荐生成。
              </div>
            </div>
            <div className="relative inline-block w-10 h-5 align-middle select-none transition duration-200 ease-in">
              <input
                type="checkbox"
                defaultChecked
                name="toggle"
                id="toggle2"
                className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 border-indigo-600 appearance-none cursor-pointer"
                style={{ transform: "translateX(100%)" }}
              />
              <label
                htmlFor="toggle2"
                className="toggle-label block overflow-hidden h-5 rounded-full bg-indigo-600 cursor-pointer"
              ></label>
            </div>
          </label>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden border-indigo-100">
        <div className="px-5 py-4 border-b border-indigo-50 bg-indigo-50/30">
          <h3 className="text-[14px] font-semibold text-slate-800 flex items-center gap-2">
            AI 话术生成风格
          </h3>
        </div>
        <div className="p-5">
          <div className="grid grid-cols-2 gap-3">
            <label className="cursor-pointer">
              <input
                type="radio"
                name="tone"
                className="peer sr-only"
                defaultChecked
              />
              <div className="p-3 border border-slate-200 rounded-lg hover:bg-slate-50 peer-checked:border-indigo-600 peer-checked:bg-indigo-50/50 peer-checked:ring-1 peer-checked:ring-indigo-600 transition-all">
                <span className="block text-[14px] font-medium text-slate-800 mb-1">
                  专业严谨
                </span>
                <span className="block text-[12px] text-slate-500">
                  多用术语，客观分析数据，适合高净值理性客户。
                </span>
              </div>
            </label>
            <label className="cursor-pointer">
              <input type="radio" name="tone" className="peer sr-only" />
              <div className="p-3 border border-slate-200 rounded-lg hover:bg-slate-50 peer-checked:border-indigo-600 peer-checked:bg-indigo-50/50 peer-checked:ring-1 peer-checked:ring-indigo-600 transition-all">
                <span className="block text-[14px] font-medium text-slate-800 mb-1">
                  亲切关怀
                </span>
                <span className="block text-[12px] text-slate-500">
                  语气温和，注重情绪价值，适合中老年客群。
                </span>
              </div>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}

function NotificationSettings() {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Bell className="w-5 h-5 text-indigo-600" />
          消息与提醒配置
        </h1>
        <p className="text-[13px] text-slate-500 mt-1">
          设置何种系统事件会触发通知，以及主动日程提醒的默认提前量。
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-5">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-[14px] font-semibold text-slate-800">
            触发“通知”的事件类型
          </h3>
        </div>
        <div className="p-5 space-y-4">
          <label className="flex items-center justify-between">
            <div>
              <div className="text-[14px] font-medium text-slate-700">
                审批结果通知
              </div>
              <div className="text-[12px] text-slate-500 mt-0.5">
                工单、贷款、授信等审批状态发生变更时。
              </div>
            </div>
            <input
              type="checkbox"
              defaultChecked
              className="w-4 h-4 rounded text-indigo-600"
            />
          </label>
          <div className="h-px bg-slate-100" />
          <label className="flex items-center justify-between">
            <div>
              <div className="text-[14px] font-medium text-slate-700">
                系统维护通知
              </div>
              <div className="text-[12px] text-slate-500 mt-0.5">
                分行行规、系统升级等全员广播。
              </div>
            </div>
            <input
              type="checkbox"
              defaultChecked
              className="w-4 h-4 rounded text-indigo-600"
            />
          </label>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-5">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-[14px] font-semibold text-slate-800">
            触发“提醒”的事件类型
          </h3>
        </div>
        <div className="p-5 space-y-4">
          <label className="flex items-center justify-between">
            <div>
              <div className="text-[14px] font-medium text-slate-700">
                客户关键日期（如生日/产品到期）
              </div>
            </div>
            <input
              type="checkbox"
              defaultChecked
              className="w-4 h-4 rounded text-indigo-600"
            />
          </label>
          <div className="h-px bg-slate-100" />
          <label className="flex items-center justify-between">
            <div>
              <div className="text-[14px] font-medium text-slate-700">
                日程与待办事项即将开始
              </div>
            </div>
            <input
              type="checkbox"
              defaultChecked
              className="w-4 h-4 rounded text-indigo-600"
            />
          </label>
          <div className="mt-2 ml-1">
            <span className="text-[12px] text-slate-500 mr-2">默认提前量:</span>
            <select className="text-[13px] border border-slate-200 rounded px-2 py-1 outline-none text-slate-700">
              <option>10 分钟</option>
              <option>30 分钟</option>
              <option>1 小时</option>
              <option>1 天</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from "react";
import {
  FileText,
  Sparkles,
  Plus,
  RefreshCw,
  CheckCircle2,
  X,
  Upload,
  AlertCircle,
  TrendingUp,
  FileCheck2,
  Calendar
} from "lucide-react";
import { MOCK_EVENTS } from "./EventsDashboard";

interface LedgerItem {
  id: number;
  time: string;
  target: string;
  desc: string;
  result: string;
  action: "无" | "添加材料" | "补充材料" | "查看详情" | "办理工单" | "已完成";
}

// 从关注事项实时统计：待处理总数、当日已办结，以及风险/营销等分类口径
const ACTIVE_STATUSES = new Set(["已完成", "已关闭", "已取消"]);
const isDone = (status?: string) => !!status && ACTIVE_STATUSES.has(status);
const eventCategory = (raw: string) => {
  if (raw.includes("风险") || raw.includes("洗钱") || raw.includes("贷后"))
    return "风险预警";
  if (raw.includes("营销") || raw.includes("财富") || raw.includes("对公"))
    return "营销机会";
  if (raw.includes("审批") || raw.includes("信贷") || raw.includes("流程"))
    return "流程待办";
  if (raw.includes("服务") || raw.includes("维护")) return "客户服务";
  return "其他事项";
};
const pendingTotal = MOCK_EVENTS.filter((e) => !isDone(e.status)).length;
const todayDoneTotal = MOCK_EVENTS.filter(
  (e) => e.status === "已完成" && e.time.includes("今日"),
).length;
const riskEvents = MOCK_EVENTS.filter(
  (e) => eventCategory(e.category) === "风险预警",
);
const riskPending = riskEvents.filter((e) => !isDone(e.status)).length;

export function StatsPanel() {
  const [timeRange, setTimeRange] = useState<"今日" | "本周" | "本月">("今日");
  const [isGeneratingAI, setIsGeneratingAI] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Detail Modal / Interactive sidebar state
  const [selectedItem, setSelectedItem] = useState<LedgerItem | null>(null);
  const [modalActionType, setModalActionType] = useState<string>("");
  const [inputValue, setInputValue] = useState("");
  const [fileUploaded, setFileUploaded] = useState(false);

  // Ledger state to allow interactive modification
  const [ledger, setLedger] = useState<LedgerItem[]>([
    {
      id: 1,
      time: "09:30",
      target: "星海科技",
      desc: "流贷续约审批结果通知客户，并收集客户最新季度财务报表。",
      result: "已完成",
      action: "查看详情",
    },
    {
      id: 2,
      time: "11:15",
      target: "王建国",
      desc: "按揭贷款提前还款挽留，需沟通利率优惠方案并上传挽留说明。",
      result: "挽留成功",
      action: "添加材料",
    },
    {
      id: 3,
      time: "14:00",
      target: "绿城地产三期",
      desc: "实地看盘回返，需要完善项目的最新按揭放款进度进度报告。",
      result: "跟进中",
      action: "补充材料",
    },
    {
      id: 4,
      time: "16:30",
      target: "李小冉",
      desc: "大额资金流出预警核实，属于购房网签尾款，需登记录入工单。",
      result: "待核实",
      action: "办理工单",
    },
  ]);

  useEffect(() => {
    setIsGeneratingAI(true);
    const timer = setTimeout(() => {
      setIsGeneratingAI(false);
    }, 800);
    return () => clearTimeout(timer);
  }, [timeRange]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleActionClick = (item: LedgerItem) => {
    setSelectedItem(item);
    setModalActionType(item.action);
    setInputValue("");
    setFileUploaded(false);
  };

  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    // Update the ledger row state
    setLedger((prev) =>
      prev.map((item) => {
        if (item.id === selectedItem.id) {
          let updatedResult = item.result;
          let updatedAction = item.action;

          if (modalActionType === "添加材料" || modalActionType === "补充材料") {
            updatedResult = "已补充";
            updatedAction = "查看详情";
          } else if (modalActionType === "办理工单") {
            updatedResult = "已核实";
            updatedAction = "查看详情";
          }

          return {
            ...item,
            desc: inputValue ? `${item.desc} (备注: ${inputValue})` : item.desc,
            result: updatedResult,
            action: updatedAction,
          };
        }
        return item;
      })
    );

    showToast(`成功为 【${selectedItem.target}】 提交并跟进该项业务流程！`);
    setSelectedItem(null);
  };

  const reportName =
    timeRange === "今日"
      ? "生成今日日报"
      : timeRange === "本周"
        ? "生成本周周报"
        : "生成本月月报";

  return (
    <div className="flex flex-col h-full overflow-y-auto bg-slate-50 border-t border-slate-200 lg:border-t-0 p-4 sm:p-6 lg:p-8">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-lg border border-emerald-500/20 text-[13px] font-medium animate-in fade-in slide-in-from-top-4 duration-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {toastMessage}
        </div>
      )}

      <div className="max-w-6xl mx-auto w-full flex flex-col gap-6">
        {/* Top Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 bg-slate-200/50 p-0.5 rounded-lg">
            {["今日", "本周", "本月"].map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range as any)}
                className={`px-4 py-1.5 text-[13px] font-medium rounded-md transition-all ${
                  timeRange === range
                    ? "bg-white text-indigo-600 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {range}
              </button>
            ))}
          </div>
          <button
            onClick={() => showToast(`${reportName}成功！已保存至文件工作区。`)}
            className="flex items-center gap-2 px-4 py-1.5 bg-indigo-600 text-white text-[13px] font-medium rounded-lg hover:bg-indigo-700 shadow-sm transition-colors"
          >
            <FileText className="w-4 h-4" />
            {reportName}
          </button>
        </div>

        {/* 4 Metrics (业务指标) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in duration-500">
          <MetricCard
            title="资产类 (新增/单)"
            value={
              timeRange === "今日"
                ? "¥ 12,500,000"
                : timeRange === "本周"
                  ? "¥ 48,900,000"
                  : "¥ 192,400,000"
            }
            subValue={timeRange === "今日" ? "+3 单" : timeRange === "本周" ? "+11 单" : "+45 单"}
            trend="+12.4%"
          />
          <MetricCard
            title="挽留类 (成功/单)"
            value={
              timeRange === "今日"
                ? "¥ 8,800,000"
                : timeRange === "本周"
                  ? "¥ 24,000,000"
                  : "¥ 89,300,000"
            }
            subValue={timeRange === "今日" ? "成功 2 单" : timeRange === "本周" ? "成功 6 单" : "成功 21 单"}
            trend="+8.5%"
          />
          <MetricCard
            title="负债类 (新增/单)"
            value={
              timeRange === "今日"
                ? "¥ 4,500,000"
                : timeRange === "本周"
                  ? "¥ 18,200,000"
                  : "¥ 65,000,000"
            }
            subValue={timeRange === "今日" ? "+5 单" : timeRange === "本周" ? "+19 单" : "+62 单"}
            trend="+4.1%"
          />
          <MetricCard
            title="中间收入 (创利)"
            value={
              timeRange === "今日"
                ? "¥ 125,000"
                : timeRange === "本周"
                  ? "¥ 680,000"
                  : "¥ 2,450,000"
            }
            subValue="完成进度 92.5%"
            trend="+15.2%"
          />
        </div>

        {/* 3 Metrics (跟进指标) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <MetricCard
            title="营销类 (跟进次数)"
            value={timeRange === "今日" ? "12 次" : timeRange === "本周" ? "54 次" : "188 次"}
            subValue={timeRange === "今日" ? "今日转化 2 单" : timeRange === "本周" ? "本周转化 9 单" : "本月转化 34 单"}
          />
          <MetricCard
            title="风险类 (待处理/总数)"
            value={
              timeRange === "今日"
                ? `${riskPending} / ${riskEvents.length}`
                : timeRange === "本周"
                  ? "14 / 18"
                  : "42 / 46"
            }
            subValue={
              timeRange === "今日"
                ? `待处置 ${riskPending} 项`
                : timeRange === "本周"
                  ? "处置率 77.7%"
                  : "处置率 91.3%"
            }
          />
          <MetricCard
            title="关注事项 (待处理/已办结)"
            value={
              timeRange === "今日"
                ? `${pendingTotal} 项`
                : timeRange === "本周"
                  ? "68 件"
                  : "245 件"
            }
            subValue={
              timeRange === "今日"
                ? `今日已办结 ${todayDoneTotal} 项`
                : "办结率 100%"
            }
          />
        </div>

        {/* 明细台账 */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-[15px] font-bold text-slate-800">明细台账</h3>
              <p className="text-[12px] text-slate-400 mt-0.5">记录当前选定时间范围内的跟进明细及业务档案状态</p>
            </div>
            <span className="text-[11px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full font-medium">
              实时更新
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-5 py-3 text-[12px] font-semibold text-slate-500 w-24 border-b border-slate-100">
                    时间
                  </th>
                  <th className="px-5 py-3 text-[12px] font-semibold text-slate-500 w-32 border-b border-slate-100">
                    跟进对象
                  </th>
                  <th className="px-5 py-3 text-[12px] font-semibold text-slate-500 border-b border-slate-100">
                    事项描述
                  </th>
                  <th className="px-5 py-3 text-[12px] font-semibold text-slate-500 w-24 border-b border-slate-100">
                    结果反馈
                  </th>
                  <th className="px-5 py-3 text-[12px] font-semibold text-slate-500 w-32 border-b border-slate-100 text-center">
                    办理操作
                  </th>
                </tr>
              </thead>
              <tbody>
                {ledger.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors border-b border-slate-100 last:border-b-0"
                  >
                    <td className="px-5 py-3.5 text-[13px] text-slate-500 font-mono">{item.time}</td>
                    <td className="px-5 py-3.5 text-[13px] font-semibold text-slate-800">
                      {item.target}
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-slate-600 whitespace-normal min-w-[240px] max-w-sm">
                      {item.desc}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded text-[11px] font-medium ${
                          item.result.includes("完成") || item.result.includes("成功") || item.result.includes("已核实") || item.result.includes("已补充")
                            ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                            : item.result.includes("跟进")
                              ? "bg-blue-50 text-blue-600 border border-blue-100"
                              : "bg-amber-50 text-amber-600 border border-amber-100"
                        }`}
                      >
                        {item.result}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      {item.action === "无" ? (
                        <span className="text-slate-400 text-[13px]">--</span>
                      ) : (
                        <button
                          onClick={() => handleActionClick(item)}
                          className={`inline-flex items-center gap-1 text-[12px] font-semibold px-2.5 py-1 rounded-md transition-colors ${
                            item.action === "查看详情"
                              ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
                              : item.action === "办理工单"
                                ? "bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200/50"
                                : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200/50"
                          }`}
                        >
                          {item.action === "查看详情" ? null : <Plus className="w-3.5 h-3.5" />}
                          {item.action}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Interactive Action Side-over / Modal Sheet */}
        {selectedItem && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div>
                  <h3 className="text-[15px] font-bold text-slate-800 flex items-center gap-2">
                    <FileCheck2 className="w-4 h-4 text-indigo-600" />
                    {modalActionType} - {selectedItem.target}
                  </h3>
                  <p className="text-[12px] text-slate-400 mt-0.5">请录入或更新此台账项目的具体材料或跟进备忘</p>
                </div>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleModalSubmit} className="p-6 space-y-5">
                <div>
                  <label className="block text-[12px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                    事项背景
                  </label>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-[13px] text-slate-600 leading-relaxed">
                    {selectedItem.desc}
                  </div>
                </div>

                {modalActionType !== "查看详情" ? (
                  <>
                    <div>
                      <label className="block text-[12px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                        工作说明 / 备注内容
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="请输入具体跟进纪要或审批批件编号..."
                        className="w-full text-[13px] border border-slate-200 rounded-xl px-3.5 py-2.5 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-400"
                      />
                    </div>

                    {(modalActionType === "添加材料" || modalActionType === "补充材料") && (
                      <div>
                        <label className="block text-[12px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                          附件上传 (支持 PDF, Word, 报表图片)
                        </label>
                        <div
                          onClick={() => setFileUploaded(true)}
                          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
                            fileUploaded
                              ? "border-emerald-500 bg-emerald-50/30 text-emerald-700"
                              : "border-slate-200 hover:border-indigo-400 text-slate-500 hover:text-slate-600"
                          }`}
                        >
                          {fileUploaded ? (
                            <div className="flex flex-col items-center justify-center gap-1">
                              <CheckCircle2 className="w-8 h-8 text-emerald-500 animate-[bounce_0.5s_ease-out]" />
                              <span className="text-[13px] font-semibold">资料附件已准备妥当</span>
                              <span className="text-[11px] text-slate-400">
                                core_financial_report_checked.pdf (1.2 MB)
                              </span>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center justify-center gap-1">
                              <Upload className="w-8 h-8 text-slate-300 mb-1" />
                              <span className="text-[13px] font-medium">点击或拖拽文件至此区域上传</span>
                              <span className="text-[11px] text-slate-400">支持最大 20MB 的归档理财、授信证明件</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div>
                    <label className="block text-[12px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                      系统详情记录
                    </label>
                    <div className="space-y-2 text-[13px] text-slate-600 bg-emerald-50/20 border border-emerald-500/10 rounded-xl p-3.5">
                      <div className="flex justify-between border-b border-emerald-500/5 pb-2">
                        <span className="font-medium text-slate-500">业务完成时间:</span>
                        <span className="font-mono">今日 {selectedItem.time}</span>
                      </div>
                      <div className="flex justify-between pt-1">
                        <span className="font-medium text-slate-500">当前归档状态:</span>
                        <span className="text-emerald-600 font-medium">正式归档已生效</span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedItem(null)}
                    className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 text-[13px] font-medium transition-colors"
                  >
                    取消
                  </button>
                  {modalActionType !== "查看详情" && (
                    <button
                      type="submit"
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[13px] font-medium shadow-sm transition-colors"
                    >
                      保存并核销
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        )}

        {/* AI 智能复盘与建议 */}
        <div className="bg-indigo-50/50 rounded-xl border border-indigo-100/50 shadow-sm overflow-hidden relative">
          <div className="px-5 py-4 border-b border-indigo-100/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <h3 className="text-[15px] font-bold text-indigo-900">AI 智能复盘与周期建议</h3>
            </div>
            <span className="text-[11px] bg-indigo-100/80 text-indigo-700 px-2.5 py-0.5 rounded-full font-semibold flex items-center gap-1">
              <RefreshCw className="w-3 h-3" />
              大模型生成
            </span>
          </div>
          <div className="p-5">
            {isGeneratingAI ? (
              <div className="flex items-center gap-3 text-indigo-600 text-[13px] py-6 justify-center">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>正在为您整理 {timeRange} 的海量业务资产与跟进数据...</span>
              </div>
            ) : (
              <div className="text-[13px] text-slate-700 leading-loose space-y-4 animate-in fade-in zoom-in-95 duration-500">
                {timeRange === "今日" && (
                  <>
                    <p>
                      <strong>今日大盘诊断：</strong>
                      今日整体表现强劲。王建国的按揭还款挽留成功（挽回
                      880万资产，成功率100%），保障了分支机构储蓄底座稳定性。星海科技的流贷续借手续已办结归档，资产链条无断裂。今日大额资金流出管理表现优异。
                    </p>
                    <div className="bg-white border border-indigo-100/60 rounded-xl p-3.5 flex items-start gap-2 text-[12px] text-slate-600">
                      <AlertCircle className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                      <div>
                        <strong>待跟进预警</strong>: 事务类工单李小冉资金变动仍处于"待核实"状态，请在下班前认领并落实具体的合同。
                      </div>
                    </div>
                    <p>
                      <strong>明日关键日程建议：</strong>
                    </p>
                    <ul className="list-disc pl-5 space-y-1 text-slate-600">
                      <li>优先跟进绿城地产三期的合作贷款额度，确保周报统计周期内及时发放。</li>
                      <li>
                        对于今日新增的高净值池客户，使用「专业严谨」风格话术建立首屏推送。
                      </li>
                    </ul>
                  </>
                )}

                {timeRange === "本周" && (
                  <>
                    <p>
                      <strong>本周大盘诊断：</strong>
                      本周各项管理效能达到了本季度最高峰。新增资产
                      ¥ 48,900,000，大额存款挽留完成率为同期均值的
                      1.25倍。累计营销触达 54 次，平均转化周期相较上周缩短了 15个小时。
                    </p>
                    <p>
                      <strong>下周跟进风险与策略：</strong>
                    </p>
                    <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
                      <li>
                        <strong>理财到期防流失</strong>
                        : 下周有3名高资产级别（AUM &gt; 150w）客户理财到期，流向其他竞品的风控倾向为中等，建议前置推送本周专享产品。
                      </li>
                      <li>
                        <strong>额度调整建议</strong>
                        : 星海科技因业务扩张有新增授信意愿，可引导其从“全量池”平稳过渡，做增授信二次转化。
                      </li>
                    </ul>
                  </>
                )}

                {timeRange === "本月" && (
                  <>
                    <p>
                      <strong>本月度经营大盘总结：</strong>
                      本月整体管户 AUM 强劲拉升 1.92
                      亿元，中间收入达标率 92.5%，各项关键绩效指标（KPI）完成卓越。存款、国债、中收产品交叉销售率达到
                      35%，较上季度初上涨 5.5 个百分点。
                    </p>
                    <p>
                      <strong>下月展业宏观规划：</strong>
                    </p>
                    <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
                      <li>
                        <strong>深耕重点产业园区</strong>
                        : 针对星海科技等科技创新型企业的投融资需求，联合普惠金融部下沉展业。
                      </li>
                      <li>
                        <strong>强化营销推荐配置</strong>
                        : R2以下保守类产品配置规则建议维持严密，针对大额挽留成功名单，重新规划中长期家庭理财配置比例。
                      </li>
                    </ul>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  title,
  value,
  subValue,
  trend,
}: {
  title: string;
  value: string;
  subValue: string;
  trend?: string;
}) {
  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden group hover:border-indigo-200 transition-all duration-300 flex flex-col justify-between">
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-indigo-50/80 to-transparent rounded-bl-full opacity-50 group-hover:opacity-100 transition-opacity"></div>
      <div>
        <div className="text-[12px] font-medium text-slate-500 mb-2 relative z-10 w-full truncate flex justify-between items-center">
          <span>{title}</span>
          {trend && (
            <span className="text-[11px] font-mono text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" />
              {trend}
            </span>
          )}
        </div>
        <div className="flex items-baseline gap-3 relative z-10">
          <span className="text-[20px] font-extrabold text-slate-800 leading-none">{value}</span>
        </div>
      </div>
      <div className="text-[12px] text-slate-400 mt-2 relative z-10 flex items-center justify-between border-t border-slate-50 pt-2">
        <span>{subValue}</span>
      </div>
    </div>
  );
}

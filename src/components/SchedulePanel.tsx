import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  CheckCircle2,
  XCircle,
  FileText,
  Sparkles,
  Copy,
  Upload,
  Trash2,
  Paperclip,
} from "lucide-react";
import { CustomerProfile } from "./CustomerProfile";
import { ContactCustomer } from "./ContactCustomer";
import { CustomerDetail } from "./CustomerDetail";
import { MOCK_EVENTS, CustomerQuickCardPopover } from "./EventsDashboard";
import { mockCustomers } from "./CenterPanel";

const getPopoverStyle = (rect?: DOMRect) => {
  if (!rect) {
    return { top: "50%", left: "50%", transform: "translate(-50%, -50%)" };
  }
  const viewportHeight =
    typeof window !== "undefined" ? window.innerHeight : 800;
  const viewportWidth =
    typeof window !== "undefined" ? window.innerWidth : 1200;

  let pos: React.CSSProperties = {};
  const spaceBelow = viewportHeight - rect.bottom;
  const spaceAbove = rect.top;

  if (spaceBelow < 350 && spaceAbove > spaceBelow) {
    pos.bottom = viewportHeight - rect.top + 8;
  } else {
    pos.top = rect.bottom + 8;
  }

  const popoverWidth = 320;
  if (rect.left + popoverWidth > viewportWidth) {
    pos.right = 16;
  } else {
    pos.left = Math.max(16, rect.left);
  }
  return pos;
};

// Utilities for dates
const formatDate = (date: Date) => {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const getRelativeDayName = (date: Date) => {
  const days = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  return days[date.getDay()];
};

// Mock data generation relative to today
const today = new Date();
const todayStr = formatDate(today);

const yesterday = new Date(today);
yesterday.setDate(yesterday.getDate() - 1);
const yesterdayStr = formatDate(yesterday);

const tomorrow = new Date(today);
tomorrow.setDate(tomorrow.getDate() + 1);
const tomorrowStr = formatDate(tomorrow);

const dayAfterTomorrow = new Date(today);
dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
const dayAfterTomorrowStr = formatDate(dayAfterTomorrow);

const generateMockSchedules = () => [
  // Yesterday (History)
  {
    id: "sched-y1",
    date: yesterdayStr,
    time: "上午 09:30 - 11:00",
    customerId: "c-3",
    customerName: "红太阳新能源集团",
    customerType: "龙头民企 / 储能",
    title: "信贷评级审核会",
    details: "核对集团前三季度电费回笼流，出具初审准入意见并提交系统录入。",
    status: "completed" as const,
    sourceTask: "来自：信贷审批 (授信评级临界预审跟进)",
    materials: [
      { name: "红太阳新能源集团前三季度电费回收流水账单.xlsx", size: "4.8 MB", uploadTime: "2026-06-13 14:15", status: "uploaded" },
      { name: "授信初审准入意见判定书-初审会讨论稿.pdf", size: "2.1 MB", uploadTime: "2026-06-13 16:30", status: "uploaded" },
      { name: "前三季度财务电费销账及资金回笼比对报告.docx", size: "1.2 MB", uploadTime: "2026-06-14 09:00", status: "uploaded" },
    ],
    processes: [
      { step: "日程创设", time: "2026-06-13 10:00", desc: "智能引擎分析企业授信评级倒计时，判定等级临界，自动创设此跟进日程。", isCompleted: true },
      { step: "预审准备", time: "2026-06-13 16:45", desc: "客户经理收集并预审评级相关涉电账单流水，上传判定意见讨论稿。", isCompleted: true },
      { step: "会议讨论", time: "2026-06-14 09:30", desc: "组织线上多方会商及流贷质押电费账户划扣条款核对，达成共识结晶。", isCompleted: true },
      { step: "评级归档", time: "2026-06-14 11:15", desc: "初审反馈单和会议纪要归档完毕，业务流程关闭，日程状态变更为已完成。", isCompleted: true }
    ]
  },
  {
    id: "sched-y2",
    date: yesterdayStr,
    time: "下午 15:30",
    customerId: "c-4",
    customerName: "中港疏浚建设",
    customerType: "央企分公司 / 城建",
    title: "线上多方合同会签",
    details: "讨论海关港口扩建项目二期保理业务条款，因法务审批延期临时取消。",
    status: "cancelled" as const,
    sourceTask: "来自：信贷审批 (海关保理条款审核会签)",
    materials: [
      { name: "海关港口扩建项目二期工程保理业务草案.docx", size: "3.5 MB", uploadTime: "2026-06-13 11:00", status: "uploaded" },
    ],
    processes: [
      { step: "合同筹开", time: "2026-06-13 09:00", desc: "商谈城建二期扩建中港保理会签，生成会签大纲。", isCompleted: true },
      { step: "中途顺延", time: "2026-06-14 15:00", desc: "因业主方法务临时发出审核阻力通知，会议暂时休议，日程变更为已取消。", isCompleted: true }
    ]
  },

  // Today (Current)
  {
    id: "sched-1",
    date: todayStr,
    time: "上午 10:00 - 11:30",
    customerId: "c-1",
    customerName: "星海科技有限公司",
    customerType: "专精特新 / 制造业",
    title: "跟进流贷续约情况",
    details: "流贷即将到期，需要了解企业的还款资金安排及续贷意愿。",
    status: "pending" as const,
    sourceTask: "来自：贷后管理 (流贷临期预警 10:00 待访)",
    materials: [
      { name: "2000万元信贷额度流贷还款计划书.docx", size: "1.4 MB", uploadTime: "2026-06-14 11:30", status: "uploaded" },
      { name: "续期还款能力判定评估意见表.pdf", size: "待补充", uploadTime: "-", status: "pending" }
    ],
    processes: [
      { step: "流贷临期预警", time: "24h前", desc: "智能引擎发出到期预警，自动创建该跟进日程并发送提醒。", isCompleted: true },
      { step: "续贷条款拟定", time: "进行中", desc: "与企业负责人对接其还款资金来源，准备续贷 or 还本资料包。", isCompleted: false },
      { step: "会签归档", time: "待定", desc: "报送业务部核准，完成续签落印及新授信文件入档公证。", isCompleted: false }
    ]
  },
  {
    id: "sched-2",
    date: todayStr,
    time: "下午 14:00",
    customerId: "c-5",
    customerName: "盛世华庭置业",
    customerType: "中型企业 / 房产开发",
    title: "现场拜访",
    details: "实地看盘，了解三期项目销售进度及按揭回款情况并做合规登记。",
    status: "pending" as const,
    sourceTask: "来自：贷后管理 (按揭回款进度异常监控)",
    materials: [
      { name: "盛世华庭置业三期预开发看盘合合规报告.docx", size: "待补充", uploadTime: "-", status: "pending" },
    ],
    processes: [
      { step: "拜访日程创设", time: "12h前", desc: "约定现场实地查看楼盘销售现状与网签回款数据。", isCompleted: true },
      { step: "现场核验看盘", time: "下午14:00", desc: "前往现场看盘并填写看盘报告与合规图片上传。", isCompleted: false }
    ]
  },

  // Tomorrow (Future)
  {
    id: "sched-3",
    date: tomorrowStr,
    time: "上午 11:00",
    customerId: "c-2",
    customerName: "蓝天环保集团",
    customerType: "绿色信贷 / 环保",
    title: "审批补充材料并审核批件",
    details: "收集绿电项目二期所需的排污许可证等补充文件并交由信审组专家确认。",
    status: "pending" as const,
    sourceTask: "来自：风险预警 (排污资质临期与绿电材料收集)",
    materials: [
      { name: "蓝天环保二期绿电配套电网接入意向性协议.pdf", size: "3.4 MB", uploadTime: "2026-06-14 17:00", status: "uploaded" },
      { name: "企业主要排污许可审批书 & 环评备案意见.pdf", size: "待补充", uploadTime: "-", status: "pending" },
    ],
    processes: [
      { step: "意向触发", time: "2026-06-14 11:00", desc: "企业申报二期绿电贷款意向，系统根据排污许可临期提示创建该日程督办。", isCompleted: true },
      { step: "补充收集", time: "进行中", desc: "客户经理需上门并要求客户在会审前提供最新的排污许可证及项目二期环评批文。", isCompleted: false },
      { step: "批件会签", time: "2026-06-15", desc: "批件材料交信审专家核验会签，出具最终信贷额度批件。", isCompleted: false }
    ]
  },

  // Day After Tomorrow (Future)
  {
    id: "sched-f1",
    date: dayAfterTomorrowStr,
    time: "下午 14:30 - 16:00",
    customerId: "c-6",
    customerName: "智汇高新软件园区",
    customerType: "科技园业主 / 平台",
    title: "商讨园区科技贷批贷额度",
    details: "商谈2026年度入驻中小科技新开户企业批量打包担保的新型双创信贷支持模式。",
    status: "pending" as const,
    sourceTask: "来自：对公营销 (双创打包集中开户及批量授信规划)",
    materials: [
      { name: "软件园区科技贷风险共担打包模式草稿.pdf", size: "1.9 MB", uploadTime: "2026-06-14 10:00", status: "uploaded" },
      { name: "首批拟申报中小科技企业资质名单清单.xlsx", size: "待补充", uploadTime: "-", status: "pending" },
    ],
    processes: [
      { step: "调研启动", time: "2026-06-14 09:00", desc: "高新软件园提出科技贷集中授信诉求，自动创设此业务对接安排。", isCompleted: true },
      { step: "额度商酌会签", time: "进行中", desc: "明确多方风险补偿共担机制及批量开户优惠，收集申请企业清单名单。", isCompleted: false }
    ]
  }
];

let globalSchedules = generateMockSchedules();

if (typeof window !== "undefined") {
  (window as any).__ai_add_schedule = (newSched: any) => {
    globalSchedules = [newSched, ...globalSchedules];
    window.dispatchEvent(new CustomEvent("global_schedules_updated"));
  };
}

const generateSpeechText = (
  customerName: string,
  title: string,
  details: string,
  style: "professional" | "warm" | "persuasive"
) => {
  const isCorp = customerName.includes("公司") || customerName.includes("集团") || customerName.includes("置业");
  const callPrefix = isCorp ? "张总" : "您";

  if (style === "professional") {
    return `【专业严谨风】\n${customerName}的${callPrefix}，您好！我是咱们银行专门负责的客户经理。针对咱们之前沟通的「${title}」相关规划，我特别整理了我们最新的行业支持标准和效率保障材料。为了确保您的申报和跟进没有漏洞，我计划今天下午现场拜访您，将具体的「${details || title}」政策红利以及我行在风控制度上的最优解向您当面汇报核实，争取本月顺利放款/获批。具体时间您看今天下午2点到3点之间合适吗？`;
  } else if (style === "warm") {
    return `【亲切温和风】\n${customerName}的${callPrefix}，下午好呀！我是咱们行的小王。最近天气有点热，您工作辛苦啦！今天我刚好去咱们地段附近办理项目，顺便就想看望一下您。关于咱们一直在关心的「${title}」，我带了一套刚跟我们产品线申请的专属增值礼包，顺带也实地了解并帮您理理「${details || title}」过程中的小疑问。时间大概只要十分钟，主要还是跟您叙叙旧，我下午过去给您捎杯清凉茶，您看今天下午哪个时段方便呀？`;
  } else {
    return `【高效说服风】\n${customerName}的${callPrefix}，您好！得知咱们公司目前正全力以赴于「${title}」项目。目前我们行业内部由于筹资周期，给到了极其优质的低息贷款额度。我行已经对「${details || title}」进行了前期的精细测算，预计这套定制化跟进方案能帮你们至少降低财务负债，并且流程缩减一半。这次实地拜访，我将带着最新的利益对比模型登门，相信您看完会非常有信心。我们下午见！`;
  }
};

const getSourceChipText = (sourceTask?: string, fallback: string = "自主创设") => {
  if (!sourceTask) return fallback;
  const match = sourceTask.match(/来自：\s*([^\s(（]+)/);
  if (match && match[1]) {
    return match[1];
  }
  return sourceTask.replace(/^来自：/, "");
};

export function SchedulePanel({
  pendingSchedule,
  clearPendingSchedule,
  onAddReminder,
  onViewEvents,
  onClose,
}: {
  pendingSchedule?: {
    date: string;
    time: string;
    title: string;
    details: string;
    customerId: string;
  } | null;
  clearPendingSchedule?: () => void;
  onAddReminder?: (title: string, desc: string, targetObj: string) => void;
  onViewEvents?: (taskName: string) => void;
  onClose?: () => void;
}) {
  const [schedules, setSchedules] = useState(globalSchedules);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  useEffect(() => {
    globalSchedules = schedules;
  }, [schedules]);

  useEffect(() => {
    const handleUpdate = () => {
      setSchedules([...globalSchedules]);
    };
    window.addEventListener("global_schedules_updated", handleUpdate);
    return () => window.removeEventListener("global_schedules_updated", handleUpdate);
  }, []);

  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    scheduleId: string;
    rect: DOMRect;
  } | null>(null);

  const [selectedProfileCustomer, setSelectedProfileCustomer] = useState<{
    name: string;
    customerId: string;
    type?: string;
    rect: DOMRect;
  } | null>(null);

  const [selectedContactCustomer, setSelectedContactCustomer] = useState<{
    name: string;
    customerId: string;
    type?: string;
    rect: DOMRect;
  } | null>(null);

  const [selectedCustomerDetail, setSelectedCustomerDetail] = useState<{
    name: string;
    customerId: string;
    type?: string;
  } | null>(null);

  const [selectedCompletedDetail, setSelectedCompletedDetail] = useState<any | null>(null);
  const [selectedFutureDetail, setSelectedFutureDetail] = useState<any | null>(null);

  const [uploadedFiles, setUploadedFiles] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    if (selectedFutureDetail) {
      setUploadedFiles(selectedFutureDetail.materials || []);
    } else {
      setUploadedFiles([]);
    }
    setIsUploading(false);
    setUploadProgress(0);
  }, [selectedFutureDetail]);

  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const triggerMockUpload = (fileName: string, fileSize?: number) => {
    setIsUploading(true);
    setUploadProgress(10);
    let progress = 10;
    const interval = setInterval(() => {
      progress += 20;
      if (progress >= 100) {
        setUploadProgress(100);
        clearInterval(interval);
        setTimeout(() => {
          const sizeStr = fileSize ? `${(fileSize / (1024 * 1024)).toFixed(2)} MB` : "1.2 MB";
          const newMat = {
            name: fileName,
            size: sizeStr,
            uploadTime: new Date().toISOString().replace("T", " ").substring(0, 16),
            status: "uploaded" as const,
          };
          setUploadedFiles((prev) => {
            const next = [...prev, newMat];
            setSchedules((prevSched) => {
              const updated = prevSched.map((s) => {
                if (s.id === selectedFutureDetail?.id) {
                  return { ...s, materials: next };
                }
                return s;
              });
              globalSchedules = updated;
              return updated;
            });
            return next;
          });
          setIsUploading(false);
        }, 200);
      } else {
        setUploadProgress(progress);
      }
    }, 100);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      triggerMockUpload(files[0].name, files[0].size);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      triggerMockUpload(files[0].name, files[0].size);
    }
  };

  const handleDeleteMaterial = (index: number) => {
    const next = uploadedFiles.filter((_, i) => i !== index);
    setUploadedFiles(next);
    setSchedules((prevSched) => {
      const updated = prevSched.map((s) => {
        if (s.id === selectedFutureDetail?.id) {
          return { ...s, materials: next };
        }
        return s;
              });
      globalSchedules = updated;
      return updated;
    });
  };

  const getOrGenerateMaterials = (sch: any) => {
    if (sch.materials && sch.materials.length > 0) return sch.materials;
    return [
      { name: `关于${sch.customerName}的《${sch.title}》准备会商备忘录.docx`, size: "1.4 MB", uploadTime: sch.date + " 09:10", status: "uploaded" },
      { name: "落实前置前提信贷会签申请表.pdf", size: "750 KB", uploadTime: sch.date + " 10:45", status: "uploaded" }
    ];
  };

  const getOrGenerateProcesses = (sch: any) => {
    if (sch.processes && sch.processes.length > 0) return sch.processes;
    return [
      { step: "日程发布时间", time: sch.date + " 08:30", desc: "自动同步/或客户经理自主创设本条日程追踪安排。", isCompleted: true },
      { step: "业务实质对标", time: sch.date + " 14:00", desc: "会商项目进展二期规划，电费质押，授信批件及还款安排对齐落实。", isCompleted: true },
      { step: "办结归档完毕", time: "已达成", desc: "业务结果同步归档至系统后，全过程闭环正常办结归档。", isCompleted: true }
    ];
  };

  const [isCreating, setIsCreating] = useState(!!pendingSchedule);
  const [newScheduleData, setNewScheduleData] = useState({
    date: pendingSchedule?.date || todayStr,
    time: pendingSchedule?.time || "上午",
    title: pendingSchedule?.title || "",
    details: pendingSchedule?.details || "",
    customerId: pendingSchedule?.customerId || "c-1",
  });

  const [selectedSpeechSchedule, setSelectedSpeechSchedule] = useState<any | null>(null);
  const [selectedSpeechStyle, setSelectedSpeechStyle] = useState<"professional" | "warm" | "persuasive">("professional");
  const [isGeneratingSpeech, setIsGeneratingSpeech] = useState(false);
  const [speechLoading, setSpeechLoading] = useState(false);
  const [copiedSpeech, setCopiedSpeech] = useState(false);

  useEffect(() => {
    if (pendingSchedule) {
      setNewScheduleData(pendingSchedule);
      setIsCreating(true);
      if (clearPendingSchedule) clearPendingSchedule();
    }
  }, [pendingSchedule, clearPendingSchedule]);

  useEffect(() => {
    const handleClick = () => {
      setContextMenu(null);
    };
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, []);

  // Smooth scroll to today's group on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      const todayEl = document.getElementById(`day-group-${todayStr}`);
      if (todayEl) {
        todayEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [schedules]);

  const handleUpdateStatus = (
    id: string,
    status: "pending" | "completed" | "cancelled",
  ) => {
    setSchedules((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status } : s)),
    );
  };

  // Group schedules by date
  const groupedSchedules: { [date: string]: typeof schedules } = {};
  schedules.forEach((s) => {
    if (!groupedSchedules[s.date]) {
      groupedSchedules[s.date] = [];
    }
    groupedSchedules[s.date].push(s);
  });

  // Sort dates chronologically
  const sortedDates = Object.keys(groupedSchedules).sort((a, b) => {
    return new Date(a).getTime() - new Date(b).getTime();
  });

  const getFriendlyDateLabel = (dateStr: string) => {
    if (dateStr === todayStr) return "今天 (当前)";
    if (dateStr === yesterdayStr) return "昨天 (底册历史)";
    if (dateStr === tomorrowStr) return "明天 (近期规划)";
    if (dateStr === dayAfterTomorrowStr) return "后天 (后续跟进)";
    
    try {
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        const month = d.getMonth() + 1;
        const date = d.getDate();
        const days = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
        const dayName = days[d.getDay()];
        return `${month}月${date}日 ${dayName}`;
      }
    } catch (e) {}
    return dateStr;
  };

  // Dynamic status summary calculations for "Locate Today / 今天"
  const todaySchedulesList = groupedSchedules[todayStr] || [];
  const todayPendingSchedules = todaySchedulesList.filter(s => s.status === "pending");
  const todayTotalCount = todaySchedulesList.length;
  
  let nextTimeLabel = "已完结";
  if (todayPendingSchedules.length > 0) {
    const firstPending = todayPendingSchedules[0];
    const timeMatch = firstPending.time.match(/\d+:\d+/);
    nextTimeLabel = timeMatch ? timeMatch[0] : firstPending.time.replace(/^(上午|下午)\s*/, "");
  } else if (todayTotalCount === 0) {
    nextTimeLabel = "无日程";
  }
  
  const needPrepCount = todayPendingSchedules.length;

  return (
    <div className="relative w-full h-full flex flex-col bg-slate-50">
      {toast && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[2000] bg-slate-900/90 text-white text-[12px] font-bold px-4 py-2 rounded-full shadow-lg flex items-center gap-1.5 animate-in fade-in slide-in-from-top-3 duration-200">
          <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-amber-400 animate-pulse" />
          <span>{toast}</span>
        </div>
      )}
      {/* Top Header */}
      <div className="bg-white border-b border-slate-200 shrink-0">
        <div className="px-5 py-4 flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-ellipsis overflow-hidden">
              {onClose && (
                <button
                  onClick={onClose}
                  className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-slate-600 cursor-pointer shrink-0"
                  title="关闭日程"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
              <h2 className="text-base font-bold text-slate-800 shrink-0">日程安排</h2>
              <button
                onClick={() => {
                  const todayEl = document.getElementById(`day-group-${todayStr}`);
                  if (todayEl) {
                    todayEl.scrollIntoView({ behavior: "smooth", block: "start" });
                  }
                }}
                className="ml-2 px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition-all rounded-md text-[11px] font-bold shadow-2xs flex items-center gap-1 cursor-pointer shrink-0"
                title="快速滚动到今天"
              >
                <Clock className="w-3.5 h-3.5" />
                定位今日
              </button>
            </div>
            <button
              onClick={() => {
                setNewScheduleData((prev) => ({
                  ...prev,
                  date: todayStr,
                }));
                setIsCreating(true);
              }}
              className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 text-white rounded-md text-[13px] font-semibold hover:bg-indigo-700 transition-colors shadow-sm cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              新建日程
            </button>
          </div>
          {/* Today Status Summary Strip */}
          <div className="bg-indigo-50/50 border border-indigo-100/60 rounded-lg px-3 py-1.5 flex items-center justify-between text-[11px] font-semibold text-slate-650 mt-1 shadow-xs">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                <span>今日 <strong>{todayTotalCount}</strong> 项</span>
              </span>
              <span className="text-slate-300">·</span>
              <span className="flex items-center gap-1">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                <span>下一项 <strong>{nextTimeLabel}</strong></span>
              </span>
              <span className="text-slate-300">·</span>
              <span className="flex items-center gap-1">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
                <span>需准备 <strong>{needPrepCount}</strong> 项</span>
              </span>
            </div>
            <span className="text-[10px] text-indigo-700 font-bold bg-indigo-100/50 px-1.5 py-0.5 rounded font-mono">
              量度: {needPrepCount > 1 ? "饱满" : "适中"}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-medium flex items-center gap-1 pl-1 line-clamp-1">
            <Sparkles className="w-3 h-3 text-indigo-400" />
            连续时间轴：向上滑动返回历史归档，向下滑动规划未来日程
          </p>
        </div>
      </div>

      {/* Main Content Area: Continuous Timeline Scroll Feed */}
      <div className="flex-1 overflow-y-auto w-full p-4 scroll-smooth">
        <div className="w-full max-w-4xl mx-auto pb-16">
          {sortedDates.length === 0 ? (
            <div className="text-center py-16 text-slate-500 flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-3">
                <Clock className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-[14px]">日程表空空如也</p>
            </div>
          ) : (
            <div className="space-y-6">
              {sortedDates.map((dateStr) => {
                const daySchedules = groupedSchedules[dateStr] || [];
                const isTodayDate = dateStr === todayStr;

                return (
                  <div
                    key={dateStr}
                    id={`day-group-${dateStr}`}
                    className={`rounded-xl p-3.5 transition-all duration-300 border ${
                      isTodayDate
                        ? "bg-indigo-50/25 border-indigo-100 shadow-2xs"
                        : "bg-white/40 border-transparent"
                    }`}
                  >
                    {/* Day Group Header */}
                    <div className="flex items-center justify-between mb-3.5 pb-2 border-b border-dashed border-slate-200/80">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shadow-2xs ${
                            isTodayDate
                              ? "bg-indigo-600 text-white font-semibold"
                              : dateStr === yesterdayStr
                                ? "bg-slate-200 text-slate-600 font-medium"
                                : "bg-slate-100 text-slate-500 font-medium"
                          }`}
                        >
                          {getFriendlyDateLabel(dateStr)}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono font-medium">
                          {dateStr}
                        </span>
                      </div>
                      <span className="text-[11px] bg-slate-100 px-2 py-0.5 rounded text-slate-400 font-semibold font-mono">
                        {daySchedules.length} 项日程
                      </span>
                    </div>

                    {/* Timeline Node List */}
                    <div className="relative border-l border-indigo-100/80 ml-3 pl-5 space-y-5">
                      {daySchedules.map((schedule) => {
                        const correspondingEvent = MOCK_EVENTS.find((evt) => {
                          const tTitle = schedule.title.toLowerCase().trim();
                          const eTitle = evt.taskName.toLowerCase().trim();
                          const sourceTaskText = (schedule.sourceTask || "").toLowerCase();
                          
                          // 1. Direct or substring match
                          if (tTitle === eTitle || tTitle.includes(eTitle) || eTitle.includes(tTitle)) {
                            return true;
                          }
                          
                          // 2. Customer name and category match, or strong keyword matches in the title/source task
                          const hasSameCustomer = evt.targetObj.toLowerCase().includes(schedule.customerName.toLowerCase()) || 
                            schedule.customerName.toLowerCase().includes(evt.targetObj.toLowerCase());
                          
                          if (hasSameCustomer) {
                            const keywords = ["流贷", "续贷", "续约", "到期", "涉诉", "资质", "排污", "绿电", "批贷", "额度", "回款", "按揭"];
                            for (const kw of keywords) {
                              if ((tTitle.includes(kw) || sourceTaskText.includes(kw)) && eTitle.includes(kw)) {
                                return true;
                              }
                            }
                          }
                          
                          // 3. Exact mock ID falls
                          if (schedule.id === "sched-1" && evt.id === "e-1") return true; 
                          if (schedule.id === "sched-y1" && evt.targetObj.includes("绿能新能源")) return true;
                          if (schedule.id === "sched-3" && evt.targetObj.includes("蓝天环保")) return true;

                          return false;
                        });

                        return (
                          <div key={schedule.id} className="relative group">
                            {/* Timeline Node Badge over the left border line */}
                            <div
                              className={`absolute -left-[30px] top-[14px] w-4.5 h-4.5 rounded-full border bg-white flex items-center justify-center shadow-xs z-10 transition-all duration-200 group-hover:scale-110
                                ${
                                  schedule.status === "completed"
                                    ? "border-emerald-500 text-emerald-500 bg-emerald-50"
                                    : schedule.status === "cancelled"
                                      ? "border-slate-300 text-slate-400 bg-slate-50"
                                      : "border-indigo-500 text-indigo-500 bg-indigo-50"
                                }
                              `}
                            >
                              {schedule.status === "completed" ? (
                                <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                              ) : schedule.status === "cancelled" ? (
                                <XCircle className="w-2.5 h-2.5 text-slate-400" />
                              ) : (
                                <span className="relative flex h-2 w-2">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-indigo-600"></span>
                                </span>
                              )}
                            </div>

                            {/* Main Card Content */}
                            <div
                              onClick={() => {
                                if (schedule.status === "completed") {
                                  setSelectedCompletedDetail(schedule);
                                }
                              }}
                              className={`bg-white px-4 py-3 rounded-lg border transition-all duration-200 flex flex-col gap-2 relative select-none shadow-sm
                                ${
                                  schedule.status === "completed"
                                    ? "border-emerald-100 bg-emerald-50/10 hover:border-emerald-200 hover:bg-emerald-50/30 cursor-pointer shadow-subtle"
                                    : schedule.status === "cancelled"
                                      ? "border-slate-100 bg-slate-50/50 opacity-60"
                                      : "border-slate-200"
                                }
                              `}
                              onContextMenu={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setContextMenu({
                                  x: e.clientX,
                                  y: e.clientY,
                                  scheduleId: schedule.id,
                                  rect: e.currentTarget.getBoundingClientRect(),
                                });
                              }}
                            >
                              {/* State corner flag */}
                              {schedule.status === "completed" && (
                                <div className="absolute top-3 right-3 flex items-center gap-1 text-emerald-600 text-[10px] font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                                  已完成
                                </div>
                              )}
                              {schedule.status === "cancelled" && (
                                <div className="absolute top-3 right-3 flex items-center gap-1 text-slate-400 text-[10px] font-bold bg-slate-100 px-2 py-0.5 rounded-full">
                                  已取消
                                </div>
                              )}

                              {/* Top Row: Time Badge & AI Auto Indicator */}
                              <div className="flex items-center flex-wrap gap-1.5">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50/75 text-indigo-700">
                                  <Clock className="w-3 h-3" />
                                  {schedule.time}
                                </span>
                                {(schedule.isAuto || schedule.id?.startsWith("sched-auto-")) && (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200/50 shadow-xs">
                                    <Sparkles className="w-2.5 h-2.5 text-amber-500 animate-pulse" />
                                    AI 自动执行
                                  </span>
                                )}
                              </div>

                              {/* Customer Info row */}
                              <div className="flex items-center gap-1 flex-wrap">
                                {(() => {
                                  const customerObj = mockCustomers.find(
                                    (mc) =>
                                      mc.id === schedule.customerId ||
                                      mc.name === schedule.customerName
                                  );
                                  return (
                                    <CustomerQuickCardPopover
                                      customerName={schedule.customerName}
                                      customer={customerObj}
                                      onViewCustomerDetail={(cust) => {
                                        setSelectedCustomerDetail({
                                          name: cust.name,
                                          customerId: cust.id,
                                          type: cust.customerType,
                                        });
                                      }}
                                    >
                                      <span className="text-[12px] font-extrabold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer">
                                        {schedule.customerName}
                                      </span>
                                    </CustomerQuickCardPopover>
                                  );
                                })()}
                                <span className="text-[10px] text-slate-400 font-mono font-medium">
                                  ({schedule.customerId})
                                </span>
                              </div>

                              {/* Titles & Description */}
                              <div>
                                {/* Light-weight association cue */}
                                <div className="flex items-center gap-1 mb-1.5">
                                  {correspondingEvent ? (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (onViewEvents) {
                                          onViewEvents(correspondingEvent.taskName);
                                          showToast(`正在跳转到关联待办：【${correspondingEvent.taskName}】...`);
                                        }
                                      }}
                                      className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-indigo-50/80 hover:bg-indigo-100/90 text-indigo-700 rounded text-[10px] font-bold border border-indigo-150/40 transition-all cursor-pointer shadow-3xs active:scale-95 group/cue"
                                      title={`关联事项：${correspondingEvent.taskName}\n备注描述：${schedule.sourceTask || "未标明"}\n点击即可跳转定位`}
                                    >
                                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse group-hover/cue:scale-110"></span>
                                      <span>来源：{getSourceChipText(schedule.sourceTask, "主待办")}</span>
                                      <span className="text-[9px] font-normal text-indigo-400 ml-0.5">点击跳转 ↗</span>
                                    </button>
                                  ) : (
                                    <span 
                                      className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded text-[10px] font-medium border border-slate-200/40"
                                      title={schedule.sourceTask || "自主创建日程"}
                                    >
                                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                                      <span>来源：{getSourceChipText(schedule.sourceTask, "自主创设")}</span>
                                    </span>
                                  )}
                                </div>
                                <h4
                                  className={`text-[13px] font-bold mb-1 leading-snug ${schedule.status === "pending" ? "text-slate-800" : "text-slate-500 line-through decoration-slate-400"}`}
                                >
                                  {schedule.title}
                                </h4>
                                {schedule.details && (
                                  <p
                                    className={`text-[12px] leading-relaxed ${schedule.status === "pending" ? "text-slate-500 font-medium" : "text-slate-400 line-clamp-1"}`}
                                  >
                                    {schedule.details}
                                  </p>
                                )}
                                
                                {/* Interactive Pre-meeting Actions & Return Feed */}
                                {schedule.status === "pending" && (
                                  <div className="mt-2.5 pt-2 border-t border-slate-100 flex flex-col gap-2">
                                    {/* Action row 1: Pre-meeting preparation */}
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <div className="text-[10px] text-indigo-600 font-bold flex items-center gap-1">
                                        <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
                                        会前准备：
                                      </div>
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setSelectedSpeechSchedule(schedule);
                                          setSelectedSpeechStyle("professional");
                                          setIsGeneratingSpeech(true);
                                          setSpeechLoading(true);
                                          setTimeout(() => setSpeechLoading(false), 450);
                                        }}
                                        className="px-2 py-0.5 text-[10px] bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded font-bold transition-all active:scale-95 cursor-pointer shadow-3xs"
                                      >
                                        生成拜访准备
                                      </button>
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          const customerObj = mockCustomers.find(
                                            (mc) => mc.id === schedule.customerId || mc.name === schedule.customerName
                                          );
                                          setSelectedCustomerDetail({
                                            name: customerObj ? customerObj.name : schedule.customerName,
                                            customerId: customerObj ? customerObj.id : (schedule.customerId || "c-1"),
                                            type: customerObj ? customerObj.customerType : (schedule.customerType || "普通客户"),
                                          });
                                        }}
                                        className="px-2 py-0.5 text-[10px] bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded font-bold transition-all active:scale-95 cursor-pointer"
                                      >
                                        查看客户摘要
                                      </button>
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setSelectedFutureDetail(schedule);
                                        }}
                                        className="px-2 py-0.5 text-[10px] bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200/40 rounded font-bold transition-all active:scale-95 cursor-pointer"
                                      >
                                        带入资料
                                      </button>
                                    </div>
                                  </div>
                                )}

                                {/* Action row for Completed schedule cards: Add conference follow-ups */}
                                {schedule.status === "completed" && (
                                  <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between gap-1.5">
                                    <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 fill-emerald-50" />
                                      已完结归档
                                    </span>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        const newEvt = {
                                          id: `e-follow-${Date.now()}`,
                                          time: "明日 09:30",
                                          targetObj: schedule.customerName,
                                          taskName: `添加会后跟进：落实 ${schedule.title} 的纪要及整改要求`,
                                          category: "日常维护",
                                          priority: "Medium" as const,
                                          skills: [],
                                          triggerReason: `由日程「${schedule.title}」完结后自动触发会后多方联调反馈`
                                        };
                                        window.dispatchEvent(new CustomEvent("add_global_event", { detail: newEvt }));
                                        showToast(`已生成会后跟进事项：【落实 ${schedule.title} 的纪要及整改要求】！`);
                                      }}
                                      className="text-[10px] text-indigo-700 hover:text-indigo-850 bg-indigo-50/50 hover:bg-indigo-100/70 border border-indigo-150/40 rounded px-2 py-0.5 transition-colors cursor-pointer font-bold select-none active:scale-95 shadow-3xs"
                                      title="对本次日程安排进行新一轮督办和会后回访推进"
                                    >
                                      添加会后跟进 🚀
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Context Menu Modal */}
      {contextMenu && (
        <div
          className="fixed z-50 bg-white rounded-lg shadow-xl border border-slate-200 py-1 w-40"
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={(e) => e.stopPropagation()}
        >
          {(() => {
            const sch = schedules.find((s) => s.id === contextMenu.scheduleId);
            if (!sch) return null;
            const correspondingEvent = MOCK_EVENTS.find((evt) => {
              const tTitle = sch.title.toLowerCase().trim();
              const eTitle = evt.taskName.toLowerCase().trim();
              const sourceTaskText = (sch.sourceTask || "").toLowerCase();
              
              if (tTitle === eTitle || tTitle.includes(eTitle) || eTitle.includes(tTitle)) {
                return true;
              }
              
              const hasSameCustomer = evt.targetObj.toLowerCase().includes(sch.customerName.toLowerCase()) || 
                sch.customerName.toLowerCase().includes(evt.targetObj.toLowerCase());
              
              if (hasSameCustomer) {
                const keywords = ["流贷", "续贷", "续约", "到期", "涉诉", "资质", "排污", "绿电", "批贷", "额度", "回款", "按揭"];
                for (const kw of keywords) {
                  if ((tTitle.includes(kw) || sourceTaskText.includes(kw)) && eTitle.includes(kw)) {
                    return true;
                  }
                }
              }
              
              if (sch.id === "sched-1" && evt.id === "e-1") return true; 
              if (sch.id === "sched-y1" && evt.targetObj.includes("绿能新能源")) return true;
              if (sch.id === "sched-3" && evt.targetObj.includes("蓝天环保")) return true;

              return false;
            });
            const isVisitTask =
              sch.title.includes("拜访") ||
              sch.details.includes("拜访") ||
              sch.title.toLowerCase().includes("visit") ||
              sch.details.toLowerCase().includes("visit");

            return (
              <>
                {sch.status === "pending" && (
                  <button
                    className="w-full text-left px-4 py-2.5 text-[13px] text-indigo-600 hover:bg-indigo-50/50 font-semibold flex items-center gap-1.5 border-b border-slate-100"
                    onClick={() => {
                      setSelectedFutureDetail(sch);
                      setContextMenu(null);
                    }}
                  >
                    <FileText className="w-3.5 h-3.5 text-indigo-500" />
                    详情与补充材料
                  </button>
                )}
                {correspondingEvent && (
                  <button
                    className="w-full text-left px-4 py-2 text-[13px] text-slate-700 hover:bg-slate-100 font-medium"
                    onClick={() => {
                      if (onViewEvents) {
                        onViewEvents(correspondingEvent.taskName);
                      }
                      setContextMenu(null);
                    }}
                  >
                    查看事项
                  </button>
                )}
                {isVisitTask && (
                  <button
                    className="w-full text-left px-4 py-2 text-[13px] text-indigo-600 hover:bg-indigo-50/50 font-semibold flex items-center gap-1.5"
                    onClick={() => {
                      setSelectedSpeechSchedule(sch);
                      setSelectedSpeechStyle("professional");
                      setIsGeneratingSpeech(true);
                      setContextMenu(null);
                      setSpeechLoading(true);
                      setTimeout(() => {
                        setSpeechLoading(false);
                      }, 500);
                    }}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
                    生成话术
                  </button>
                )}
                <button
                  className="w-full text-left px-4 py-2 text-[13px] text-slate-700 hover:bg-slate-100 font-medium"
                  onClick={() => {
                    if (onAddReminder) {
                      onAddReminder(sch.title, sch.details, sch.customerName);
                    }
                    setContextMenu(null);
                  }}
                >
                  添加提醒
                </button>
                {!correspondingEvent && (
                  <button
                    className="w-full text-left px-4 py-2 text-[13px] text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 font-medium flex items-center gap-1"
                    onClick={() => {
                      const newEvt = {
                        id: `e-convert-${Date.now()}`,
                        time: "今日 17:30",
                        targetObj: sch.customerName,
                        taskName: `${sch.title} (自日程转化)`,
                        category: "关注事项",
                        priority: "Medium" as const,
                        skills: [],
                        triggerReason: `由客户经理针对日程「${sch.title}」进行主动转化跟进`
                      };
                      window.dispatchEvent(new CustomEvent("add_global_event", { detail: newEvt }));
                      showToast(`已成功将日程【${sch.title}】转化为关注事项，请于主面板查阅！`);
                      setContextMenu(null);
                    }}
                    title="将本项安排重新退回到待确认的待办池中继续跟进"
                  >
                    <span>转为关注事项 ↩️</span>
                  </button>
                )}
                <div className="h-px bg-slate-100 my-1"></div>
                {sch.status !== "completed" && (
                  <button
                    className="w-full text-left px-4 py-2 text-[13px] text-emerald-600 hover:bg-emerald-50 font-medium flex items-center gap-2"
                    onClick={() => {
                      handleUpdateStatus(sch.id, "completed");
                      setContextMenu(null);
                    }}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    已完成
                  </button>
                )}
                {sch.status !== "cancelled" && (
                  <button
                    className="w-full text-left px-4 py-2 text-[13px] text-rose-600 hover:bg-rose-50 font-medium flex items-center gap-2"
                    onClick={() => {
                      handleUpdateStatus(sch.id, "cancelled");
                      setContextMenu(null);
                    }}
                  >
                    <XCircle className="w-4 h-4" />
                    取消日程
                  </button>
                )}
                {(sch.status === "completed" || sch.status === "cancelled") && (
                  <button
                    className="w-full text-left px-4 py-2 text-[13px] text-slate-600 hover:bg-slate-100 font-medium flex items-center gap-2"
                    onClick={() => {
                      handleUpdateStatus(sch.id, "pending");
                      setContextMenu(null);
                    }}
                  >
                    恢复为待办
                  </button>
                )}
              </>
            );
          })()}
        </div>
      )}

      {/* Customer Detail Modal */}
      <CustomerDetail
        isOpen={selectedCustomerDetail !== null}
        onClose={() => setSelectedCustomerDetail(null)}
        customerName={selectedCustomerDetail?.name || ""}
        customerId={selectedCustomerDetail?.customerId || ""}
        customerType={selectedCustomerDetail?.type}
      />

      {/* Customer Profile Popover */}
      {selectedProfileCustomer && (
        <div
          className="fixed inset-0 z-[1000]"
          onClick={() => setSelectedProfileCustomer(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="fixed animate-in fade-in zoom-in-95 duration-200"
            style={getPopoverStyle(selectedProfileCustomer.rect)}
          >
            <CustomerProfile
              customerName={selectedProfileCustomer.name}
              customerId={selectedProfileCustomer.customerId}
              customerType={selectedProfileCustomer.type}
              onClose={() => setSelectedProfileCustomer(null)}
            />
          </div>
        </div>
      )}

      {/* Contact Customer Popover */}
      {selectedContactCustomer && (
        <div
          className="fixed inset-0 z-[1000]"
          onClick={() => setSelectedContactCustomer(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="fixed animate-in fade-in zoom-in-95 duration-200"
            style={getPopoverStyle(selectedContactCustomer.rect)}
          >
            <ContactCustomer
              customerName={selectedContactCustomer.name}
              customerId={selectedContactCustomer.customerId}
              customerType={selectedContactCustomer.type}
              onClose={() => setSelectedContactCustomer(null)}
            />
          </div>
        </div>
      )}

      {/* Create Schedule Modal */}
      {isCreating && (
        <div className="absolute inset-0 z-[1050] bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-semibold text-slate-800">新建日程</h3>
              <button
                onClick={() => setIsCreating(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 flex flex-col gap-4">
              <div>
                <label className="block text-[13px] font-medium text-slate-700 mb-1">
                  日期
                </label>
                <input
                  type="date"
                  value={newScheduleData.date}
                  onChange={(e) =>
                    setNewScheduleData({
                      ...newScheduleData,
                      date: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-md text-[14px] focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-slate-700 mb-1">
                  时间
                </label>
                <input
                  type="text"
                  placeholder="例如：上午 10:00 - 11:30"
                  value={newScheduleData.time}
                  onChange={(e) =>
                    setNewScheduleData({
                      ...newScheduleData,
                      time: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-md text-[14px] focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-slate-700 mb-1">
                  关联客户
                </label>
                <select
                  value={newScheduleData.customerId}
                  onChange={(e) =>
                    setNewScheduleData({
                      ...newScheduleData,
                      customerId: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-md text-[14px] focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                >
                  {mockCustomers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[13px] font-medium text-slate-700 mb-1">
                  事项标题
                </label>
                <input
                  type="text"
                  placeholder="输入事项标题"
                  value={newScheduleData.title}
                  onChange={(e) =>
                    setNewScheduleData({
                      ...newScheduleData,
                      title: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-md text-[14px] focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-slate-700 mb-1">
                  事项详情
                </label>
                <textarea
                  placeholder="输入详情描述（选填）"
                  rows={3}
                  value={newScheduleData.details}
                  onChange={(e) =>
                    setNewScheduleData({
                      ...newScheduleData,
                      details: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-md text-[14px] focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
                />
              </div>
            </div>
            <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-end gap-3 bg-slate-50">
              <button
                onClick={() => setIsCreating(false)}
                className="px-4 py-2 text-[14px] text-slate-600 font-medium hover:text-slate-800 transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => {
                  const customer = mockCustomers.find(
                    (c) => c.id === newScheduleData.customerId,
                  );
                  if (customer && newScheduleData.title) {
                    setSchedules([
                      ...schedules,
                      {
                        id: "sched-" + Date.now(),
                        date: newScheduleData.date,
                        time: newScheduleData.time,
                        customerId: customer.id,
                        customerName: customer.name,
                        customerType: customer.customerType,
                        title: newScheduleData.title,
                        details: newScheduleData.details,
                        status: "pending",
                        sourceTask: "来自：客户经理自主创设",
                      },
                    ]);
                    setIsCreating(false);
                    setNewScheduleData({
                      ...newScheduleData,
                      title: "",
                      details: "",
                    });
                  } else {
                    alert("请填写事项标题");
                  }
                }}
                className="px-4 py-2 bg-indigo-600 text-white text-[14px] font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
              >
                保存日程
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Generate Speech Modal */}
      {isGeneratingSpeech && selectedSpeechSchedule && (
        <div className="absolute inset-0 z-[1060] bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-indigo-50/50 to-white">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse" />
                <h3 className="font-bold text-slate-800 text-[15px]">AI 智能拜访话术生成</h3>
              </div>
              <button
                onClick={() => {
                  setIsGeneratingSpeech(false);
                  setSelectedSpeechSchedule(null);
                  setCopiedSpeech(false);
                }}
                className="text-slate-400 hover:text-slate-600 transition-colors p-1 hover:bg-slate-50 rounded cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4">
              {/* Customer context info strip */}
              <div className="bg-slate-50 border border-slate-100/80 rounded-lg p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[12px] font-bold text-indigo-600 font-mono">
                    {selectedSpeechSchedule.customerId}
                  </span>
                  <span className="text-[11px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded font-medium">
                    {selectedSpeechSchedule.customerType || "重要客户"}
                  </span>
                </div>
                <h4 className="text-[14px] font-bold text-slate-800 mb-1">
                  {selectedSpeechSchedule.customerName}
                </h4>
                <p className="text-[12px] text-slate-500">
                  <span className="font-semibold text-slate-700">任务背景：</span>
                  {selectedSpeechSchedule.title} {selectedSpeechSchedule.details ? `- ${selectedSpeechSchedule.details}` : ""}
                </p>
              </div>

              {/* Style select badges */}
              <div>
                <label className="block text-[12px] font-semibold text-slate-600 mb-2">
                  选择话术生成风格
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "professional", label: "专业严谨", desc: "契合中大型企业申报" },
                    { id: "warm", label: "亲切温和", desc: "温润关怀、亲近省心" },
                    { id: "persuasive", label: "高效说服", desc: "直击核心、利益导向" },
                  ].map((style) => (
                    <button
                      key={style.id}
                      onClick={() => {
                        setSelectedSpeechStyle(style.id as any);
                        setSpeechLoading(true);
                        setCopiedSpeech(false);
                        setTimeout(() => {
                          setSpeechLoading(false);
                        }, 400);
                      }}
                      className={`px-3 py-2.5 rounded-lg border text-left transition-all relative cursor-pointer ${
                        selectedSpeechStyle === style.id
                          ? "border-indigo-500 bg-indigo-50/20 text-indigo-900 shadow-sm"
                          : "border-slate-100 hover:border-slate-300 bg-white text-slate-700"
                      }`}
                    >
                      <p className="text-[13px] font-bold">{style.label}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{style.desc}</p>
                      {selectedSpeechStyle === style.id && (
                        <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Speech container */}
              <div className="relative">
                <label className="block text-[12px] font-semibold text-slate-600 mb-1.5">
                  生成的话术文本
                </label>
                <div className="bg-slate-950 text-slate-100 p-4 rounded-xl font-sans text-[13px] leading-relaxed relative min-h-[160px] flex items-center justify-center border border-slate-900 shadow-inner">
                  {speechLoading ? (
                    <div className="flex flex-col items-center gap-2">
                      <Sparkles className="w-5 h-5 text-indigo-400 animate-spin" />
                      <span className="text-[12px] text-slate-400">智能大模型生成中...</span>
                    </div>
                  ) : (
                    <div className="w-full whitespace-pre-wrap select-all text-slate-200 leading-6 font-mono font-medium text-[13px]">
                      {generateSpeechText(
                        selectedSpeechSchedule.customerName,
                        selectedSpeechSchedule.title,
                        selectedSpeechSchedule.details,
                        selectedSpeechStyle
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50">
              <button
                onClick={() => {
                  setSpeechLoading(true);
                  setCopiedSpeech(false);
                  setTimeout(() => {
                    setSpeechLoading(false);
                  }, 600);
                }}
                className="flex items-center gap-1.5 text-[13px] text-indigo-600 font-semibold hover:text-indigo-700 transition-colors cursor-pointer"
                disabled={speechLoading}
              >
                <Sparkles className="w-4 h-4" />
                重新智能重构
              </button>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const text = generateSpeechText(
                      selectedSpeechSchedule.customerName,
                      selectedSpeechSchedule.title,
                      selectedSpeechSchedule.details,
                      selectedSpeechStyle
                    );
                    navigator.clipboard.writeText(text);
                    setCopiedSpeech(true);
                    setTimeout(() => setCopiedSpeech(false), 2000);
                  }}
                  disabled={speechLoading}
                  className={`px-4 py-2 text-[13px] font-semibold rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer ${
                    copiedSpeech
                      ? "bg-emerald-500 hover:bg-emerald-600 text-white"
                      : "bg-indigo-600 hover:bg-indigo-700 text-white"
                  }`}
                >
                  <Copy className="w-4 h-4" />
                  {copiedSpeech ? "已成功复制" : "复制此话术"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1. Completed Schedule Detail Modal (已完成日程详情) */}
      {selectedCompletedDetail && (
        <div className="absolute inset-0 z-[1060] bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[85vh]">
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-emerald-50/30 to-white shrink-0">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-800 text-[15px]">已完成日程详情</h3>
              </div>
              <button
                onClick={() => setSelectedCompletedDetail(null)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-1 hover:bg-slate-50 rounded cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Basic Details Dashboard */}
              <div className="bg-emerald-50/15 border border-emerald-100/50 rounded-xl p-4 space-y-3 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                    已完成归档
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono font-medium flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-300" />
                    {selectedCompletedDetail.date} ({selectedCompletedDetail.time})
                  </span>
                </div>
                <div>
                  <h4 className="text-[15px] font-extrabold text-slate-800 mb-1 leading-snug">
                    {selectedCompletedDetail.title}
                  </h4>
                  <p className="text-[12px] text-slate-500 leading-relaxed font-medium">
                    {selectedCompletedDetail.details}
                  </p>
                </div>
                <div className="h-px bg-slate-100/80 my-2"></div>
                <div className="flex items-center justify-between flex-wrap gap-2 text-[12px]">
                  <span className="text-slate-500 font-medium">
                    关联客户：<strong className="text-slate-800 font-bold">{selectedCompletedDetail.customerName}</strong>
                  </span>
                  <span className="text-slate-400 font-mono text-[11px]">
                    ID: {selectedCompletedDetail.customerId}
                  </span>
                </div>
              </div>

              {/* Related tasks/issues section */}
              <div>
                <h4 className="text-[13px] font-bold text-slate-800 mb-2.5 flex items-center gap-1.5 pl-0.5">
                  <span className="w-1 h-3.5 bg-indigo-500 rounded-full"></span>
                  关联的事项
                </h4>
                {(() => {
                  const items = MOCK_EVENTS.filter(
                    (evt) =>
                      evt.targetObj === selectedCompletedDetail.customerName ||
                      evt.taskName.includes(selectedCompletedDetail.title) ||
                      selectedCompletedDetail.title.includes(evt.taskName)
                  );
                  if (items.length === 0) {
                    return (
                      <div className="text-center py-5 bg-slate-50 rounded-lg border border-slate-100">
                        <span className="text-[12px] text-slate-400 font-medium">
                          未检索到直接相关的挂起事项
                        </span>
                      </div>
                    );
                  }
                  return (
                    <div className="space-y-2">
                      {items.map((evt) => (
                        <div
                          key={evt.id}
                          className="flex items-start justify-between p-3 bg-white border border-slate-100 rounded-lg shadow-2xs hover:border-indigo-100 transition-colors"
                        >
                          <div className="space-y-1 pr-4">
                            <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-bold rounded">
                              {evt.category}
                            </span>
                            <p className="text-[12.5px] font-bold text-slate-800 leading-snug mt-1">
                              {evt.taskName}
                            </p>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 shadow-3xs
                              ${
                                evt.priority === "High"
                                  ? "bg-rose-50 text-rose-700"
                                  : evt.priority === "Medium"
                                    ? "bg-amber-50 text-amber-700"
                                    : "bg-slate-50 text-slate-600"
                              }
                            `}
                          >
                            {evt.priority === "High" ? "高优" : evt.priority === "Medium" ? "中等" : "低优"}
                          </span>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>

              {/* Related materials checklist */}
              <div>
                <h4 className="text-[13px] font-bold text-slate-800 mb-2.5 flex items-center gap-1.5 pl-0.5">
                  <span className="w-1 h-3.5 bg-indigo-500 rounded-full"></span>
                  相关材料及凭证
                </h4>
                <div className="border border-slate-100 rounded-xl overflow-hidden divide-y divide-slate-100 shadow-2xs">
                  {getOrGenerateMaterials(selectedCompletedDetail).map((mat: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-3 bg-slate-50/50 hover:bg-slate-50 flex items-center justify-between gap-4 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4 text-indigo-500" />
                        </div>
                        <div className="min-w-0 pr-2">
                          <p className="text-[12.5px] font-bold text-slate-700 truncate">
                            {mat.name}
                          </p>
                          <span className="text-[11px] text-slate-400 font-mono">
                            {mat.size} · 上传时间: {mat.uploadTime}
                          </span>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold whitespace-nowrap">
                        已上传/核验
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Processing vertical pipeline log */}
              <div>
                <h4 className="text-[13px] font-bold text-slate-800 mb-3.5 flex items-center gap-1.5 pl-0.5">
                  <span className="w-1 h-3.5 bg-indigo-500 rounded-full"></span>
                  处理过程与轨迹
                </h4>
                <div className="relative border-l border-emerald-100 pl-4 space-y-4 ml-1">
                  {getOrGenerateProcesses(selectedCompletedDetail).map((proc: any, idx: number) => (
                    <div key={idx} className="relative">
                      {/* Timeline status point */}
                      <div className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white shadow-xs z-10" />
                      <div className="flex justify-between items-start flex-wrap gap-2">
                        <span className="text-[12px] font-extrabold text-slate-800">
                          {proc.step}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono font-semibold bg-slate-100 px-1.5 py-0.5 rounded">
                          {proc.time}
                        </span>
                      </div>
                      <p className="text-[11.5px] text-slate-500 mt-1 leading-relaxed">
                        {proc.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end shrink-0">
              <button
                onClick={() => setSelectedCompletedDetail(null)}
                className="px-5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-[13px] font-bold rounded-lg transition-colors cursor-pointer shadow-subtle"
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Future Schedule Detail & Supplementary Materials Modal (未来日程详情 & 补充材料) */}
      {selectedFutureDetail && (
        <div className="absolute inset-0 z-[1060] bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[85vh]">
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-indigo-50/30 to-white shrink-0">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-600 animate-pulse" />
                <h3 className="font-bold text-slate-800 text-[15px]">日程详情 & 补充材料</h3>
              </div>
              <button
                onClick={() => setSelectedFutureDetail(null)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-1 hover:bg-slate-50 rounded cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Basic Details Dashboard */}
              <div className="bg-indigo-50/10 border border-indigo-100/50 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                    待办规划中
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono font-medium flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-300" />
                    {selectedFutureDetail.date} ({selectedFutureDetail.time})
                  </span>
                </div>
                <div>
                  <h4 className="text-[15px] font-extrabold text-slate-800 mb-1 leading-snug">
                    {selectedFutureDetail.title}
                  </h4>
                  <p className="text-[12px] text-slate-500 leading-relaxed font-medium">
                    {selectedFutureDetail.details}
                  </p>
                </div>
                <div className="h-px bg-slate-100/80 my-2"></div>
                <div className="flex justify-between flex-wrap gap-2 text-[12px]">
                  <span className="text-slate-500 font-medium">
                    关联客户：<strong className="text-slate-800 font-bold">{selectedFutureDetail.customerName}</strong>
                  </span>
                  <span className="text-slate-400 font-mono text-[11px]">
                    ID: {selectedFutureDetail.customerId}
                  </span>
                </div>
              </div>

              {/* Materials list already supplementary/waiting */}
              <div>
                <h4 className="text-[13px] font-bold text-slate-800 mb-2.5 flex items-center gap-1.5 pl-0.5">
                  <span className="w-1 h-3.5 bg-indigo-500 rounded-full"></span>
                  当前补充的材料清单
                </h4>
                {uploadedFiles.length === 0 ? (
                  <div className="text-center py-6 bg-slate-50 border border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center">
                    <Paperclip className="w-6 h-6 text-slate-300 mb-1.5" />
                    <span className="text-[12px] text-slate-400 font-bold">
                      暂无关联材料文件
                    </span>
                    <span className="text-[10px] text-slate-400 mt-0.5">
                      通过下方框体进行拖放或浏览以补充证明材料
                    </span>
                  </div>
                ) : (
                  <div className="border border-slate-100 rounded-xl overflow-hidden divide-y divide-slate-100 shadow-2xs bg-white">
                    {uploadedFiles.map((mat, idx) => (
                      <div
                        key={idx}
                        className="p-3 hover:bg-slate-50 flex items-center justify-between gap-4 transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4 text-indigo-500" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[12.5px] font-bold text-slate-700 truncate pr-4">
                              {mat.name}
                            </p>
                            <span className="text-[11px] text-slate-400 font-mono">
                              {mat.size} {mat.uploadTime !== "-" && `· 提交: ${mat.uploadTime}`}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap
                              ${
                                mat.status === "pending"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-emerald-100 text-emerald-800"
                              }
                            `}
                          >
                            {mat.status === "pending" ? "待补件" : "已上传"}
                          </span>
                          <button
                            onClick={() => handleDeleteMaterial(idx)}
                            className="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-500 rounded transition-colors"
                            title="移除此附件"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Upload Dropzone Workspace */}
              <div>
                <h4 className="text-[13px] font-bold text-slate-800 mb-2.5 flex items-center gap-1.5 pl-0.5">
                  <span className="w-1 h-3.5 bg-indigo-500 rounded-full"></span>
                  补充新材料附件
                </h4>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center transition-all ${
                    isDragging
                      ? "border-indigo-500 bg-indigo-50/30 scale-[0.99]"
                      : "border-slate-200 hover:border-indigo-400 bg-slate-50/50 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="file"
                    id="future-upload-file-input"
                    className="hidden"
                    onChange={handleFileSelect}
                  />
                  {isUploading ? (
                    <div className="w-full text-center space-y-3">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Upload className="w-6 h-6 text-indigo-500 animate-bounce" />
                        <span className="text-[13px] font-bold text-slate-700">正在上传并核验文件材料...</span>
                      </div>
                      <div className="w-full max-w-[240px] mx-auto bg-slate-200 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-indigo-600 h-1.5 rounded-full transition-all duration-150"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono font-bold">
                        {uploadProgress}% Complete
                      </span>
                    </div>
                  ) : (
                    <label
                      htmlFor="future-upload-file-input"
                      className="flex flex-col items-center gap-2 cursor-pointer select-none"
                    >
                      <Upload className="w-8 h-8 text-indigo-400" />
                      <span className="text-[12.5px] font-bold text-slate-600">
                        拖拽补充的材料文件到此处，或 <span className="text-indigo-600 hover:underline">点击浏览文件</span>
                      </span>
                      <span className="text-[10.5px] text-slate-400 font-medium">
                        支持 pdf, docx, xlsx, png 等格式，最大 20MB
                      </span>
                    </label>
                  )}
                </div>
                <p className="text-[10.5px] text-slate-400 font-medium mt-2 pl-1 leading-relaxed">
                  💡 提示：文件上传完成后，系统将自动核对电费流水与批示，更新日程卡片附件进度。
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
              <span className="text-[11px] text-slate-400 font-medium italic">
                修改已实时自动存储至系统底册
              </span>
              <button
                onClick={() => setSelectedFutureDetail(null)}
                className="px-5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[13px] font-bold rounded-lg transition-colors cursor-pointer shadow-sm"
              >
                保存并关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

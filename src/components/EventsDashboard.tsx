import React, { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
} from "@dnd-kit/core";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import {
  Search,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Clock,
  User,
  AlertCircle,
  LayoutDashboard,
  Briefcase,
  Zap,
  Calendar,
  TrendingUp,
  CheckCircle2,
  Play,
  X,
  Sparkles,
  GripVertical,
} from "lucide-react";

// --- Types & Mock Data ---

import { Skill } from "../types";
import { MOCK_SKILLS } from "../data";
import { mockCustomers } from "./CenterPanel";
import { CustomerProfilePopover } from "./CustomerProfile";
import { ContactCustomerPopover } from "./ContactCustomer";
import { CustomerDetail } from "./CustomerDetail";

type AppEvent = {
  id: string;
  time: string;
  targetObj: string;
  taskName: string;
  category: string;
  priority: "High" | "Medium" | "Low";
  skills: string[];
  triggerReason?: string;
};

export const MOCK_EVENTS: AppEvent[] = [
  {
    id: "e-1",
    time: "今日 10:00",
    targetObj: "星海科技有限公司",
    taskName: "2000万流贷即将到期，确认还款资金",
    category: "贷后管理",
    priority: "High",
    skills: ["s-7"],
    triggerReason: "距到期 15 天，近 30 天结算账户流水下降 18.2%",
  },
  {
    id: "e-16",
    time: "今日 11:30",
    targetObj: "星海科技有限公司",
    taskName: "上游供应商付款情况异常波动确认",
    category: "风险预警",
    priority: "High",
    skills: ["s-5"],
    triggerReason: "核心供应商集中付款偏离往期均值，疑似存在履约风险或资金迟延",
  },
  {
    id: "e-17",
    time: "明日 09:00",
    targetObj: "星海科技有限公司",
    taskName: "跟进新一期高新技术企业补贴政采贷进度",
    category: "信贷跟进",
    priority: "Medium",
    skills: ["s-1"],
    triggerReason: "政采直连数据库识别出 120 万元补贴公示符合高新贷前置条件",
  },
  {
    id: "e-2",
    time: "今日 14:30",
    targetObj: "张三 (私行V8)",
    taskName: "跟进大额存单续作及推荐海外资产配置",
    category: "财富营销",
    priority: "Medium",
    skills: ["s-3"],
    triggerReason: "200万大额存单今日到期，系统评估其财富风险等级由稳健调整为成长型",
  },
  {
    id: "e-3",
    time: "明日 09:15",
    targetObj: "绿能新能源",
    taskName: "上门收集授信补充财务材料及流水",
    category: "信贷审批",
    priority: "High",
    skills: ["s-1", "s-2"],
    triggerReason: "信贷审批系统触发二季度评级更新要求，涉及该大户存续额度提额算力校验",
  },
  {
    id: "e-4",
    time: "本周四",
    targetObj: "蓝天环保集团",
    taskName: "企查查涉诉舆情关注及电话核审",
    category: "风险预警",
    priority: "Low",
    skills: ["s-5"],
    triggerReason: "系统监控到其昨日有一笔 50 万元纠纷立案，评级暂稳需电话排查实情",
  },
  {
    id: "e-5",
    time: "今日 16:00",
    targetObj: "优鲜食品供应链",
    taskName: "商超冷链扩建项目贷款放款前落实前提条件",
    category: "信贷审批",
    priority: "High",
    skills: ["s-2", "s-9"],
    triggerReason: "行内放款前审核库提示其：‘追加固定资产抵押登记’已成功过审",
  },
  {
    id: "e-6",
    time: "明日 11:00",
    targetObj: "王伟 (高管代发)",
    taskName: "企业年终奖发放，推荐定制理财与家族信托",
    category: "财富营销",
    priority: "Medium",
    skills: ["s-8"],
    triggerReason: "企业代发薪资专属存款户资金余额于 3 日内大涨 45%，可作定向代销导流",
  },
  {
    id: "e-7",
    time: "本周五",
    targetObj: "顺丰速运分拣中心",
    taskName: "现金管理平台跨行资金归集业务演示",
    category: "对公营销",
    priority: "Medium",
    skills: ["s-6"],
    triggerReason: "跨行资金总归集率降为 38.5%，偏离系统设定的同业均值指数偏置线",
  },
  {
    id: "e-8",
    time: "下周一",
    targetObj: "城市矿产科技",
    taskName: "环保补贴政策解读与绿色信贷产品对接",
    category: "政策对接",
    priority: "Low",
    skills: ["s-10"],
    triggerReason: "匹配到市绿色金融白皮书政策更新低息补贴指标，该司资质评定为 A 级",
  },
  {
    id: "e-9",
    time: "今日 13:30",
    targetObj: "金马物流集团",
    taskName: "法人账户涉诈可疑交易排查与情况说明",
    category: "反洗钱",
    priority: "High",
    skills: ["s-5"],
    triggerReason: "反洗钱自动筛查引擎报警：该公户昨夜 3 点触发连续小额高频异常对外划转",
  },
  {
    id: "e-10",
    time: "明日 15:00",
    targetObj: "远大贸易有限公司",
    taskName: "跨境信用证开立指导及外汇套期保值方案",
    category: "国际业务",
    priority: "Medium",
    skills: ["s-6", "s-8"],
    triggerReason: "离岸人民币单日剧烈震荡超 1.8%，企业名下美元购汇订单存在敞口敞露",
  },
  {
    id: "e-11",
    time: "本周三",
    targetObj: "李总 (私钻客户)",
    taskName: "高球俱乐部会员活动邀约及保险配置建议",
    category: "活动邀约",
    priority: "Low",
    skills: [],
    triggerReason: "客户持卡满周年活跃礼退坡，且寿险产品自动转换宽限期即将于下周届满",
  },
  {
    id: "e-12",
    time: "今日 09:30",
    targetObj: "安居物业管理",
    taskName: "智慧缴费系统接口联调沟通会",
    category: "系统接入",
    priority: "High",
    skills: [],
    triggerReason: "该物业收费云系统已部署沙盒联调测试，待银行配置核心应用 API 签名",
  },
  {
    id: "e-13",
    time: "下周二",
    targetObj: "光华精密制造",
    taskName: "二季度经营异常预警：电费连续下降核实",
    category: "贷后预警",
    priority: "Medium",
    skills: ["s-5"],
    triggerReason: "电力能耗异常偏低交叉钩稽预警：该企业平均电耗在近 3 个月内缩水超 26%",
  },
  {
    id: "e-14",
    time: "明日 10:30",
    targetObj: "陈阿姨 (大额拆迁款)",
    taskName: "拆迁补偿款到账留存，推荐稳健型固收+产品",
    category: "财富营销",
    priority: "High",
    skills: ["s-8"],
    triggerReason: "特大专项资金监测：450万拆迁款今晨 08:30 已成功确权划拔至其个人名下",
  },
  {
    id: "e-15",
    time: "本周五",
    targetObj: "恒泰建材批发",
    taskName: "沿街商铺聚合支付收款码巡检与费率活动宣传",
    category: "移动支付",
    priority: "Low",
    skills: ["s-6"],
    triggerReason: "优质小微商户交易表彰：其聚合收款日活表现极佳，系统自动派发优惠提报码",
  },
  {
    id: "e-18",
    time: "今日 14:00",
    targetObj: "卓越科技责任公司",
    taskName: "核实上月纳税异常申报情况",
    category: "风险预警",
    priority: "Medium",
    skills: ["s-2", "s-5"],
    triggerReason: "直连纳税数据库提示：上月申报的增值税进项留退额与行内销项钩稽偏离 12.3%",
  },
  {
    id: "e-19",
    time: "明日 10:00",
    targetObj: "比亚迪授权4S店",
    taskName: "沟通第二季度汽车分期营销活动及贴息方案",
    category: "消费信贷",
    priority: "High",
    skills: ["s-8"],
    triggerReason: "授权代销网点上周提件量环比倒数：特提批 20BP 政策性促销额度以重燃转化率",
  },
  {
    id: "e-20",
    time: "今日 16:30",
    targetObj: "永辉生活超市",
    taskName: "上门维护POS机及了解近期日均流水变化",
    category: "日常维护",
    priority: "Medium",
    skills: ["s-3"],
    triggerReason: "流失警戒预警：本月门店 POS 结算流水环比滑落 45%，交易频次出现死锁趋势",
  },
  {
    id: "e-21",
    time: "本周三",
    targetObj: "汇通物流园",
    taskName: "园区智慧物流系统升级对接沟通会",
    category: "系统接入",
    priority: "Medium",
    skills: ["s-6"],
    triggerReason: "核心线路技术割接：系统接口物理专网切换，需要商榷重置分行代扣代清算路由",
  },
];

const SKILL_TAGS = ["全部", "常用", "信贷", "营销", "风控"];

// --- Components ---

function getSkillDetails(skill: Skill) {
  let applicableTypes = "常规拜访, 日常办公, 信贷会签";
  let inputDesc = "业务走访记录 & 基础客户背景资料";
  let outputDesc = "标准化工作留痕报告、合规审批轨迹日志";

  if (skill.category === "信贷") {
    applicableTypes = "授信申报, 贷后检查, 授信准入, 业务呈报";
    inputDesc = "信贷流水账、企业财务材料包及申报凭证";
    outputDesc = "标准化贷前/贷后检查初稿与重点逻辑校验";
  } else if (skill.category === "风控") {
    applicableTypes = "准入红线合规排查, 财务数据质量初筛, 司法稽核";
    inputDesc = "报表勾稽表格、公开司法涉诉底账与工商日志";
    outputDesc = "红线红字一键扫描报告、交叉比对勾稽报警记录";
  } else if (skill.category === "营销") {
    applicableTypes = "企业拜访, 存量客户挖潜, 增量精准获客";
    inputDesc = "行业多维研究、链条画像及拓客行为汇总";
    outputDesc = "存量智能转介方案、新客营销思路大纲";
  }

  // Specific high-value overrides
  if (skill.id === "s-1") {
    applicableTypes = "财务报表审计、授信前置准入、客户风险排查";
    inputDesc = "企业财务三张表 (PDF/Excel 账套或财报扫描图片)";
    outputDesc = "资产负债平衡逻辑校验结果、异常变动异议科目提示";
  } else if (skill.id === "s-2") {
    applicableTypes = "信贷系统电子化预录、表单初筛校验、工作台预填";
    inputDesc = "客户资料包多合一压缩包或扫描件合集";
    outputDesc = "提取结构化财报与工商指标、自动推送预填表单";
  } else if (skill.id === "s-3") {
    applicableTypes = "授信偿还期限追踪、付息及履约周期、到期自动催收";
    inputDesc = "系统名下授信流贷明细账及到期日规则库";
    outputDesc = "触发短信/邮件催收提醒、自动挂牌高优关注待办";
  } else if (skill.id === "s-5") {
    applicableTypes = "每日敏捷备忘录规划、行程管理、限时流程提醒";
    inputDesc = "当天拜访日历、审贷流程阶段性截止及待办计划";
    outputDesc = "推荐排序的业务待办事项清单、全局时间卡片编排";
  } else if (skill.id === "s-8") {
    applicableTypes = "授信申报调查初稿、尽职调查标准化排版、授信提额";
    inputDesc = "工商360画像、行业合规脱水摘要、电费流水单据";
    outputDesc = "符合格式规范的授信调查报告初稿（直接推送打印）";
  }

  return { applicableTypes, inputDesc, outputDesc };
}

function SkillMetadataPopover({
  skill,
  children,
  isOpen,
  setIsOpen,
}: {
  skill: Skill;
  children: React.ReactNode;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}) {
  const triggerRef = React.useRef<HTMLDivElement>(null);
  const popoverRef = React.useRef<HTMLDivElement>(null);
  const [position, setPosition] = React.useState<{
    top: number;
    left: number;
  } | null>(null);

  const calculatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const popoverWidth = 340;
    let pos = {
      top: rect.bottom + 8,
      left: rect.left, // Left align beneath the skill card
    };

    if (pos.left + popoverWidth > window.innerWidth - 16) {
      pos.left = window.innerWidth - popoverWidth - 16;
    }
    if (pos.left < 16) pos.left = 16;

    setPosition(pos);
  };

  React.useLayoutEffect(() => {
    if (isOpen) {
      calculatePosition();
      window.addEventListener("scroll", calculatePosition, true);
      window.addEventListener("resize", calculatePosition);
    } else {
      setPosition(null);
    }
    return () => {
      window.removeEventListener("scroll", calculatePosition, true);
      window.removeEventListener("resize", calculatePosition);
    };
  }, [isOpen]);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const { applicableTypes, inputDesc, outputDesc } = getSkillDetails(skill);

  return (
    <>
      <div
        className="w-full block min-w-0 overflow-hidden"
        ref={triggerRef}
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
      >
        {children}
      </div>
      {isOpen &&
        position &&
        createPortal(
          <div
            ref={popoverRef}
            className="fixed z-[999] animate-in fade-in zoom-in-95 duration-200"
            style={position}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-[340px] bg-white border border-slate-200 shadow-xl rounded-xl p-4.5 text-left cursor-default select-none flex flex-col gap-3.5">
              {/* Header: Skill Name & Category Badge */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                    <Zap className="w-4.5 h-4.5 text-indigo-500" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-800 text-[14px] leading-snug">
                      {skill.name}
                    </h4>
                    <span className="inline-block mt-1 px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-extrabold rounded tracking-wider uppercase">
                      {skill.category}
                    </span>
                  </div>
                </div>
              </div>

              {/* One sentence description */}
              <div className="text-[12.5px] text-slate-600 leading-relaxed bg-slate-50 border border-slate-100 rounded-lg p-2.5 font-medium">
                {skill.metadata}
              </div>

              {/* Grid: Details */}
              <div className="space-y-3.5 text-[12px]">
                {/* 1. 适用事项类型 */}
                <div className="flex flex-col gap-1.5">
                  <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">
                    适用事项类型
                  </span>
                  <span className="text-slate-700 font-semibold leading-relaxed">
                    {applicableTypes}
                  </span>
                </div>

                {/* 2. 输入输出简述 */}
                <div className="border-t border-slate-100 pt-3.5 flex flex-col gap-2.5">
                  <div className="flex items-start gap-2">
                    <span className="text-rose-500 font-bold text-[9px] bg-rose-50 border border-rose-100/50 px-1.5 py-0.5 rounded uppercase font-mono shrink-0">
                      IN
                    </span>
                    <span className="text-slate-600 font-semibold leading-relaxed">
                      {inputDesc}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold text-[9px] bg-emerald-50 border border-emerald-100/50 px-1.5 py-0.5 rounded uppercase font-mono shrink-0">
                      OUT
                    </span>
                    <span className="text-slate-600 font-semibold leading-relaxed">
                      {outputDesc}
                    </span>
                  </div>
                </div>
              </div>

              
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

function DraggableSkillCard({
  skill,
  onClick,
  expanded,
}: {
  skill: Skill;
  onClick: () => void;
  expanded: boolean;
  key?: React.Key;
}) {
  const { attributes, listeners, setNodeRef, isDragging } =
    useDraggable({
      id: skill.id,
      data: { type: "skill", skill },
    });

  const style = {
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`border bg-white rounded-lg shadow-sm flex items-center transition-all ${
        isDragging
          ? "border-slate-200 ring-2 ring-indigo-500 shadow-lg z-50 bg-indigo-50/10"
          : expanded
          ? "border-indigo-400 shadow-md ring-1 ring-indigo-400/20 bg-indigo-50/5"
          : "border-slate-200 hover:border-indigo-300 hover:shadow-md"
      } w-full overflow-hidden`}
    >
      {/* Light drag handle on the left */}
      <div
        {...listeners}
        {...attributes}
        className="pl-1.5 pr-1 cursor-grab active:cursor-grabbing text-slate-300 hover:text-slate-500 hover:bg-slate-50/50 transition-colors shrink-0 flex items-center justify-center border-r border-slate-100 self-stretch"
        title="按住拖拽绑定至关注事项"
      >
        <GripVertical className="w-3.5 h-3.5" />
      </div>

      {/* Main clickable area for details popover */}
      <div className="flex-1 min-w-0">
        <SkillMetadataPopover skill={skill} isOpen={expanded} setIsOpen={onClick}>
          <div
            className={`flex items-center w-full pl-1.5 pr-1.5 py-1 min-h-[42px] font-medium text-[11.5px] leading-tight hover:text-indigo-600 transition-colors cursor-pointer select-none min-w-0 ${
              expanded ? "text-indigo-600" : "text-slate-700"
            }`}
          >
            <span className="line-clamp-2 flex-1 text-left break-all">
              {skill.name}
            </span>
          </div>
        </SkillMetadataPopover>
      </div>
    </div>
  );
}

interface CustomerQuickCardPopoverProps {
  children: React.ReactNode;
  customerName: string;
  customer: any;
  onViewCustomerDetail: (customer: any) => void;
  triggerReason?: string;
  taskCategory?: string;
  taskName?: string;
}

export function CustomerQuickCardPopover({
  children,
  customerName,
  customer,
  onViewCustomerDetail,
  triggerReason,
  taskCategory,
  taskName,
}: CustomerQuickCardPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<React.CSSProperties>({});
  const triggerRef = React.useRef<HTMLDivElement>(null);
  const popoverRef = React.useRef<HTMLDivElement>(null);

  const calculatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    let pos: React.CSSProperties = {};
    const popoverHeight = 355; // Estimated height with notice info
    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;

    // Dual axis flipping to make sure it never goes off-screen
    if (spaceBelow < popoverHeight && spaceAbove > spaceBelow) {
      pos.bottom = Math.max(8, viewportHeight - rect.top + 8);
    } else {
      pos.top = Math.min(viewportHeight - 16, rect.bottom + 8);
    }

    const popoverWidth = 320; // Matches physical w-80
    if (rect.left + popoverWidth > viewportWidth - 16) {
      pos.right = Math.max(8, viewportWidth - rect.right);
    } else {
      pos.left = Math.max(8, rect.left);
    }

    setPosition(pos);
  };

  React.useEffect(() => {
    if (isOpen) {
      calculatePosition();
      window.addEventListener("scroll", calculatePosition, true);
      window.addEventListener("resize", calculatePosition);
    }
    return () => {
      window.removeEventListener("scroll", calculatePosition, true);
      window.removeEventListener("resize", calculatePosition);
    };
  }, [isOpen]);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const isRisk = taskCategory?.includes("风险") || taskCategory?.includes("洗钱") || taskCategory?.includes("预警");
  const isContact = taskName?.includes("联系") || taskName?.includes("反馈") || taskName?.includes("邀约") || taskName?.includes("沟通") || taskName?.includes("排查") || taskName?.includes("电话") || taskCategory?.includes("活动") || taskCategory?.includes("维护");

  let primaryButtonType: "profile" | "contact" | "detail" = "detail";
  if (isRisk) {
    primaryButtonType = "profile";
  } else if (isContact) {
    primaryButtonType = "contact";
  }

  const primaryStyle = "px-3 py-1.5 text-[11px] bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg font-bold transition-all shadow-sm cursor-pointer outline-none active:scale-[0.98]";
  const secondaryStyle = "px-3 py-1.5 text-[11px] bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-lg font-semibold transition-all shadow-xs cursor-pointer outline-none active:scale-[0.98]";

  return (
    <>
      <div
        className="inline-block"
        ref={triggerRef}
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
      >
        {children}
      </div>
      {isOpen &&
        createPortal(
          <div
            ref={popoverRef}
            className="fixed z-[999] animate-in fade-in zoom-in-95 duration-250"
            style={position}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-80 bg-white border border-slate-200 shadow-2xl rounded-2xl p-4 text-left cursor-default select-text">
              {/* Header: Weakened ID visual weight */}
              <div className="border-b border-slate-100 pb-2 mb-3">
                <div className="text-[14.5px] font-extrabold text-slate-850">
                  {customer?.name || customerName}
                </div>
                <div className="text-[10.5px] font-medium text-slate-400 mt-0.5 flex gap-1 items-center font-mono uppercase tracking-wider">
                  <span>客户号:</span>
                  <span className="font-semibold text-slate-500">{customer?.customerId || "No. ———"}</span>
                </div>
              </div>

              {/* Key Notice Banner */}
              {(triggerReason || taskName) && (
                <div className={`mb-3 p-2.5 rounded-xl border text-[11.5px] leading-relaxed font-semibold ${
                  isRisk
                    ? "bg-rose-50/70 border-rose-100 text-rose-800"
                    : "bg-amber-50/70 border-amber-100/75 text-amber-850"
                }`}>
                  <div className="font-extrabold text-[10px] uppercase tracking-wider mb-1 flex items-center gap-1.5 select-none">
                    <span className={`inline-block w-1.5 h-1.5 rounded-full ${isRisk ? "bg-rose-500 animate-pulse" : "bg-amber-500"}`}></span>
                    关注原因
                  </div>
                  <div>
                    {triggerReason || `需跟进办理事项：${taskName}`}
                  </div>
                </div>
              )}
              
              <div className="space-y-2 text-[12px] text-slate-600 mb-3.5">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 shrink-0 font-medium">标签:</span>
                  <span className="text-slate-800 bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md font-semibold max-w-[200px] truncate block text-[11px]" title={customer?.customerType}>
                    {customer?.customerType || "——"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 shrink-0 font-medium">分类:</span>
                  <span className={`px-2 py-0.5 rounded-md font-semibold text-[11px] block ${
                    customer?.category === "风险类" 
                      ? "bg-red-50 text-red-650" 
                      : customer?.category === "营销类" 
                        ? "bg-emerald-50 text-emerald-600" 
                        : customer?.category === "事务类"
                          ? "bg-blue-50 text-blue-600"
                          : "bg-slate-100 text-slate-655"
                  }`}>
                    {customer?.category || "——"}
                  </span>
                </div>
              </div>

              {/* Action Buttons: Dynamically sorted or highlighted by priority context */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100 justify-end flex-wrap">
                {customer ? (
                  <>
                    <CustomerProfilePopover
                      customerName={customer.name}
                      customerId={customer.customerId}
                      customerType={customer.customerType}
                    >
                      <button className={primaryButtonType === "profile" ? primaryStyle : secondaryStyle}>
                        客户画像
                      </button>
                    </CustomerProfilePopover>
                    <ContactCustomerPopover
                      customerName={customer.name}
                      customerId={customer.customerId}
                      customerType={customer.customerType}
                    >
                      <button className={primaryButtonType === "contact" ? primaryStyle : secondaryStyle}>
                        联系方式
                      </button>
                    </ContactCustomerPopover>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        onViewCustomerDetail(customer);
                        setIsOpen(false);
                      }}
                      className={primaryButtonType === "detail" ? primaryStyle : secondaryStyle}
                    >
                      客户详情
                    </button>
                  </>
                ) : (
                  <span className="text-[11px] text-slate-400 italic">暂无该客户详细档案</span>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

function SkillManagerPopover({
  event,
  onAddSkill,
  onRemoveSkill,
  children,
}: {
  event: AppEvent;
  onAddSkill: (eventId: string, skillId: string) => void;
  onRemoveSkill: (eventId: string, skillId: string) => void;
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = React.useRef<HTMLDivElement>(null);
  const popoverRef = React.useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<React.CSSProperties>({});

  const calculatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    let pos: React.CSSProperties = {};
    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;

    if (spaceBelow < 250 && spaceAbove > spaceBelow) {
      pos.bottom = viewportHeight - rect.top + 6;
    } else {
      pos.top = rect.bottom + 6;
    }

    const spaceRight = viewportWidth - rect.left;
    if (spaceRight < 240) {
      pos.right = viewportWidth - rect.right;
    } else {
      pos.left = rect.left;
    }

    setPosition(pos);
  };

  React.useEffect(() => {
    if (isOpen) {
      calculatePosition();
      window.addEventListener("scroll", calculatePosition, true);
      window.addEventListener("resize", calculatePosition);
    }
    return () => {
      window.removeEventListener("scroll", calculatePosition, true);
      window.removeEventListener("resize", calculatePosition);
    };
  }, [isOpen]);

  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  return (
    <>
      <div
        ref={triggerRef}
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          setIsOpen(!isOpen);
        }}
        className="inline-block"
      >
        {children}
      </div>
      {isOpen &&
        createPortal(
          <div
            ref={popoverRef}
            className="fixed z-[999] bg-white border border-slate-200 shadow-2xl rounded-xl p-3 w-[260px] animate-in fade-in zoom-in-95 duration-150 cursor-default select-none text-left"
            style={position}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-[12px] font-bold text-slate-750 pb-2 mb-2 border-b border-slate-100 flex items-center justify-between">
              <span>配置 AI 执行计划</span>
              <span className="text-[10px] text-indigo-600 font-extrabold px-1.5 py-0.5 bg-indigo-50 rounded">已选 {event.skills.length}</span>
            </div>
            <div className="max-h-[180px] overflow-y-auto space-y-1.5 pr-1">
              {MOCK_SKILLS.map((skill) => {
                const isConfigured = event.skills.includes(skill.id);
                return (
                  <label
                    key={skill.id}
                    className="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded-lg cursor-pointer text-[12px] group/item transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={isConfigured}
                      onChange={() => {
                        if (isConfigured) {
                          onRemoveSkill(event.id, skill.id);
                        } else {
                          onAddSkill(event.id, skill.id);
                        }
                      }}
                      className="rounded border-slate-300 text-indigo-650 focus:ring-indigo-500 cursor-pointer"
                    />
                    <div className="flex-1 min-w-0">
                      <p className={`font-semibold ${isConfigured ? "text-indigo-600" : "text-slate-700"} group-hover/item:text-slate-900 truncate`}>
                        {skill.name}
                      </p>
                      <p className="text-[10.5px] text-slate-400 font-medium truncate">{skill.category}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

function DroppableEventCard({
  event,
  onContextMenu,
  onRemoveSkill,
  onAddSkill,
  onExecute,
  onArchive,
  onViewCustomerDetail,
}: {
  event: AppEvent;
  onContextMenu: (e: React.MouseEvent, id: string) => void;
  onRemoveSkill: (eventId: string, skillId: string) => void;
  onAddSkill: (eventId: string, skillId: string) => void;
  onExecute: (event: AppEvent) => void;
  onArchive: (eventId: string) => void;
  onViewCustomerDetail: (customer: any) => void;
  key?: React.Key;
}) {
  const { isOver, setNodeRef } = useDroppable({
    id: event.id,
    data: { type: "event" },
  });

  const customer = useMemo(() => {
    const cleanTarget = event.targetObj.split("（")[0].split("(")[0].trim();
    return mockCustomers.find(mc => {
      const cleanMc = mc.name.split("（")[0].split("(")[0].trim();
      return cleanMc === cleanTarget || mc.name.includes(cleanTarget) || cleanTarget.includes(cleanMc);
    });
  }, [event.targetObj]);

  const severityStyles = useMemo(() => {
    const textToSearch = `${event.priority} ${event.category} ${event.taskName} ${event.triggerReason || ""}`.toLowerCase();
    
    // 风险/逾期/资料缺失 or High priority
    const isSevere = 
      event.priority === "High" ||
      textToSearch.includes("风险") || 
      textToSearch.includes("洗钱") || 
      textToSearch.includes("逾期") || 
      textToSearch.includes("缺失") || 
      textToSearch.includes("预警");

    // Ordinary reminders, follow-ups (普通提醒 用浅黄)
    const isWarning = 
      !isSevere && (
        event.priority === "Medium" ||
        textToSearch.includes("提醒") || 
        textToSearch.includes("沟通") || 
        textToSearch.includes("反馈") || 
        textToSearch.includes("还款") || 
        textToSearch.includes("到期")
      );

    if (isSevere) {
      return {
        bgClass: "bg-rose-50/75 border-rose-150/70 text-rose-800",
        badgeClass: "text-rose-700 bg-rose-100/80 border border-rose-200/50",
        iconClass: "text-rose-500 animate-pulse",
      };
    } else if (isWarning) {
      return {
        bgClass: "bg-amber-50/75 border-amber-150/60 text-amber-800",
        badgeClass: "text-amber-700 bg-amber-150/60 border border-amber-250/40",
        iconClass: "text-amber-600",
      };
    } else {
      return {
        bgClass: "bg-slate-50 border-slate-200 text-slate-600",
        badgeClass: "text-slate-650 bg-slate-200/70 border border-slate-300/50",
        iconClass: "text-slate-400",
      };
    }
  }, [event]);

  return (
    <div
      ref={setNodeRef}
      onContextMenu={(e) => onContextMenu(e, event.id)}
      draggable={true}
      onDragStart={(e) => {
        const skillNames = event.skills
          .map((id) => MOCK_SKILLS.find((s) => s.id === id)?.name)
          .filter(Boolean);
        e.dataTransfer.setData(
          "application/json",
          JSON.stringify({
            type: "event_card",
            taskName: event.taskName,
            skillNames,
          }),
        );
      }}
      className={`bg-white rounded-xl border ${isOver ? "border-indigo-500 ring-2 ring-indigo-100" : "border-slate-200"} p-4 flex flex-col gap-3 shadow-sm hover:shadow-md transition-all relative overflow-hidden cursor-grab active:cursor-grabbing group`}
    >
      {/* Absolute Quick Actions: Customized Business Action Button */}
      <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5">
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (event.skills.length > 0) {
              onExecute(event);
            }
          }}
          disabled={event.skills.length === 0}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-[12px] font-extrabold shadow-xs hover:shadow-sm transition-all border select-none ${
            event.skills.length > 0
              ? "bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-600 cursor-pointer active:scale-[0.97]"
              : "bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed opacity-85"
          }`}
          title={event.skills.length > 0 ? `一键执行已配属的 ${event.skills.length} 个 AI 技能` : "暂未编排 AI 自动化步骤，请拖拽 AI 技能进行配置"}
        >
          <Sparkles className={`w-3.5 h-3.5 shrink-0 ${event.skills.length > 0 ? "text-indigo-250 animate-pulse" : "text-slate-400"}`} />
          <span>{event.skills.length > 0 ? "执行已选方案" : "配置后执行"}</span>
        </button>
      </div>

      <div className="flex flex-col gap-2.5 px-1">
        {/* Row 1: Priority, Target, Time, Category */}
        <div className="flex items-center flex-wrap gap-2 text-[12px] pr-32">
          <span
            className={`px-1.5 py-0.5 font-semibold rounded ${
              event.priority === "High"
                ? "bg-red-100 text-red-700"
                : event.priority === "Medium"
                  ? "bg-orange-100 text-orange-700"
                  : "bg-blue-100 text-blue-700"
            }`}
          >
            {event.priority === "High"
              ? "高优督办"
              : event.priority === "Medium"
                ? "中优提醒"
                : "常规跟进"}
          </span>
          <CustomerQuickCardPopover
            customerName={event.targetObj}
            customer={customer}
            onViewCustomerDetail={onViewCustomerDetail}
            triggerReason={event.triggerReason}
            taskCategory={event.category}
            taskName={event.taskName}
          >
            <button
              className="font-bold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer flex items-center gap-1 transition-colors outline-none"
              title="查看客户快捷卡片"
            >
              <User className="w-3.5 h-3.5 text-indigo-500" />
              {event.targetObj}
            </button>
          </CustomerQuickCardPopover>
          <span className="text-slate-350">•</span>
          <span className="flex items-center gap-1 text-slate-500 font-medium">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {event.time}
          </span>
          <span className="text-slate-355">•</span>
          <span
            className={`px-1.5 py-0.5 font-bold rounded text-[11px] ${
              event.category.includes("风险") || event.category.includes("洗钱")
                ? "bg-amber-50 text-amber-700 border border-amber-105"
                : "bg-slate-100 text-slate-705"
            }`}
          >
            {event.category}
          </span>
        </div>

        {/* Row 2: Event Description */}
        <h3 className="text-[14px] font-extrabold text-slate-800 leading-snug pr-32">
          {event.taskName}
        </h3>

        {/* Row 3: Trigger Reason Banner (为什么要处理) */}
        {event.triggerReason && (
          <div className={`text-[12px] border rounded-lg px-3 py-2 flex items-start gap-2.5 font-semibold leading-relaxed ${severityStyles.bgClass}`}>
            <AlertCircle className={`w-4 h-4 shrink-0 mt-0.5 ${severityStyles.iconClass}`} />
            <div className="flex-1">
              <span className={`font-extrabold mr-1.5 uppercase tracking-wider text-[10px] px-1.5 py-0.5 rounded shadow-3xs ${severityStyles.badgeClass}`}>触发依据</span>
              <span>{event.triggerReason}</span>
            </div>
          </div>
        )}

        {/* Row 4: Applied Skills (Execution Plan & Action Confirmation) */}
        <div className="mt-1 pt-2.5 border-t border-slate-100 flex items-center gap-2 w-full min-w-0">
          <span className="text-[12.5px] font-bold text-slate-500 shrink-0 flex items-center gap-1 whitespace-nowrap">
            <Zap className="w-3.5 h-3.5 text-indigo-500 fill-indigo-200" />
            AI 将执行：
          </span>
          {event.skills.length > 0 ? (
            <div className="flex items-center gap-1 text-[12px] font-semibold text-slate-700 min-w-0 leading-none overflow-hidden">
              {event.skills.slice(0, 2).map((sId, index) => {
                const s = MOCK_SKILLS.find((x) => x.id === sId);
                if (!s) return null;
                return (
                  <span key={s.id} className="inline-flex items-center shrink-0">
                    {index > 0 && <span className="text-slate-300 text-[11px] mx-1.5 font-normal">·</span>}
                    <span className="text-indigo-650 hover:text-indigo-800 bg-indigo-50 border border-indigo-100/50 px-2 py-0.5 rounded text-[11.5px] font-bold inline-flex items-center gap-1 transition-colors">
                      {s.name}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveSkill(event.id, sId);
                        }}
                        className="p-0.5 text-indigo-400 hover:bg-indigo-150 hover:text-indigo-700 rounded-full transition-colors cursor-pointer"
                        title="取消此子技能"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </span>
                  </span>
                );
              })}
              {event.skills.length > 2 && (
                <span className="inline-flex items-center shrink-0">
                  <span className="text-slate-300 text-[11px] mx-1.5 font-normal">·</span>
                  <span
                    className="text-indigo-600 bg-indigo-100/80 border border-indigo-200/50 px-1.5 py-0.5 rounded-full text-[11px] font-extrabold hover:bg-indigo-200 transition-colors cursor-help"
                    title={`其他待执行步骤:\n${event.skills.slice(2).map(id => MOCK_SKILLS.find(x => x.id === id)?.name || id).join('\n')}`}
                  >
                    +{event.skills.length - 2}
                  </span>
                </span>
              )}
            </div>
          ) : (
            <span className="text-[12px] text-slate-400 font-semibold italic min-w-0 truncate">暂未编排 AI 自动化步骤，将采取手动业务流接管</span>
          )}
        </div>
      </div>

      {isOver && (
        <div className="absolute inset-0 bg-indigo-50/80 backdrop-blur-[1px] flex items-center justify-center z-10 text-indigo-600 font-bold text-sm">
          松开以应用此 Skill
        </div>
      )}
    </div>
  );
}

export default function EventsDashboard({
  initialSearch = "",
  onAddToSchedule,
  onAddReminder,
}: {
  initialSearch?: string;
  onAddToSchedule?: (
    date: string,
    time: string,
    title: string,
    details: string,
    targetObj: string,
  ) => void;
  onAddReminder?: (title: string, desc: string, targetObj: string) => void;
}) {
  const [skillsSearch, setSkillsSearch] = useState("");
  const [eventsSearch, setEventsSearch] = useState(initialSearch);

  React.useEffect(() => {
    setEventsSearch(initialSearch);
  }, [initialSearch]);

  const [activeTag, setActiveTag] = useState("全部");
  const [expandedSkillId, setExpandedSkillId] = useState<string | null>(null);
  const [isSkillsTrayExpanded, setIsSkillsTrayExpanded] = useState(false);
  const [cols, setCols] = useState(4);
  const gridRef = React.useRef<HTMLDivElement>(null);

  // Filter skills
  const filteredSkills = useMemo(() => {
    return MOCK_SKILLS.filter((s) => {
      const matchSearch = s.name
        .toLowerCase()
        .includes(skillsSearch.toLowerCase());
      const matchTag = activeTag === "全部" || s.category === activeTag;
      return matchSearch && matchTag;
    });
  }, [skillsSearch, activeTag]);

  React.useLayoutEffect(() => {
    if (!gridRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === gridRef.current) {
          const styles = window.getComputedStyle(gridRef.current);
          const gridColsStr = styles.getPropertyValue("grid-template-columns");
          if (gridColsStr !== "none") {
            const gridColsCount = gridColsStr.split(" ").length;
            if (gridColsCount > 0) setCols(gridColsCount);
          }
        }
      }
    });

    observer.observe(gridRef.current);

    // Initial calculate
    const styles = window.getComputedStyle(gridRef.current);
    const gridColsStr = styles.getPropertyValue("grid-template-columns");
    if (gridColsStr !== "none") {
      const gridColsCount = gridColsStr.split(" ").length;
      if (gridColsCount > 0) setCols(gridColsCount);
    }

    return () => observer.disconnect();
  }, [filteredSkills.length]);

  const [events, setEvents] = useState<AppEvent[]>(MOCK_EVENTS);

  useEffect(() => {
    const handleGlobalAddEvent = (e: any) => {
      if (e.detail) {
        setEvents((prev) => {
          if (prev.some((ev) => ev.id === e.detail.id)) return prev;
          return [e.detail, ...prev];
        });
        showToast(`已成功联动：【${e.detail.taskName}】已置入待办列表！`);
      }
    };
    window.addEventListener("add_global_event" as any, handleGlobalAddEvent);
    return () => {
      window.removeEventListener("add_global_event" as any, handleGlobalAddEvent);
    };
  }, []);

  const [selectedDetailCustomer, setSelectedDetailCustomer] = useState<any | null>(null);
  const [eventContextMenu, setEventContextMenu] = useState<{
    x: number;
    y: number;
    id: string;
  } | null>(null);

  const [toast, setToast] = useState<{ message: string; type: "success" | "info" | "warning" } | null>(null);

  const showToast = (message: string, type: "success" | "info" | "warning" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({
    "今日必须处理": false,
    "风险预警": false,
    "待客户反馈": false,
    "已配置待执行": false,
    "未配置 Skills": false,
  });

  const toggleGroup = (groupName: string) => {
    setCollapsedGroups(prev => ({ ...prev, [groupName]: !prev[groupName] }));
  };

  const handleAddSkillToEvent = (eventId: string, skillId: string) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id === eventId) {
          if (!ev.skills.includes(skillId)) {
            return { ...ev, skills: [...ev.skills, skillId] };
          }
        }
        return ev;
      })
    );
    const s = MOCK_SKILLS.find(x => x.id === skillId);
    if (s) {
      showToast(`已成功将 AI 技能【${s.name}】配属至执行计划`);
    }
  };

  const handleRemoveSkillFromEvent = (eventId: string, skillId: string) => {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? { ...ev, skills: ev.skills.filter((id) => id !== skillId) }
          : ev,
      ),
    );
    const s = MOCK_SKILLS.find(x => x.id === skillId);
    if (s) {
      showToast(`已将 AI 技能【${s.name}】从执行计划中撤除`, "warning");
    }
  };

  const handleArchiveEvent = (eventId: string) => {
    setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
  };

  const handleExecuteEvent = (event: AppEvent) => {
    const skillNames = event.skills
      .map((id) => MOCK_SKILLS.find((s) => s.id === id)?.name)
      .filter(Boolean) as string[];

    // 1. Find customer details
    const cleanTarget = event.targetObj.split("（")[0].split("(")[0].trim();
    const customer = mockCustomers.find(mc => {
      const cleanMc = mc.name.split("（")[0].split("(")[0].trim();
      return cleanMc === cleanTarget || mc.name.includes(cleanTarget) || cleanTarget.includes(cleanMc);
    });

    // 2. Resolve date & time for the scheduled task
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const format = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

    let dateStr = format(today);
    let timeStr = event.time;

    if (event.time.includes("明日")) {
      dateStr = format(tomorrow);
      timeStr = event.time.replace("明日", "").trim();
    } else if (event.time.includes("今日")) {
      timeStr = event.time.replace("今日", "").trim();
    }

    const newSched = {
      id: `sched-auto-${Date.now()}`,
      date: dateStr,
      time: timeStr || "全天",
      customerId: customer ? customer.id : "c-1",
      customerName: customer ? customer.name : event.targetObj,
      customerType: customer ? customer.customerType : "重点企业",
      title: event.taskName,
      details: `【AI自动规划定时任务】由关注事项「${event.taskName}」通过大模型和联动技能自动部署编排。`,
      status: "pending" as const,
      isAuto: true,
    };

    // 3. Create direct timed task
    if (typeof (window as any).__ai_add_schedule === "function") {
      (window as any).__ai_add_schedule(newSched);
    }

    // 4. Send report log to RightSidebar chat dialog (dialogue linkage)
    window.dispatchEvent(
      new CustomEvent("ai_auto_executed_log", {
        detail: {
          taskName: event.taskName,
          targetObj: customer ? customer.name : event.targetObj,
          date: dateStr,
          time: timeStr || "全天",
          skills: skillNames,
        },
      }),
    );
  };

  // Filters for events
  const [eventFilterDate, setEventFilterDate] = useState("全部时间");

  // Skill row logic: limit items shown before expanding.
  const VISIBLE_COUNT = cols * 2;
  const showSkills = isSkillsTrayExpanded
    ? filteredSkills
    : filteredSkills.slice(0, VISIBLE_COUNT);
  const hasMoreSkills = filteredSkills.length > VISIBLE_COUNT;

  // Drag logic
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5, // minimum distance before declaring it a drag, allows clicking
      },
    }),
  );

  const [activeDragSkill, setActiveDragSkill] = useState<Skill | null>(null);

  const handleDragStart = (e: DragStartEvent) => {
    if (e.active.data.current?.type === "skill") {
      setActiveDragSkill(e.active.data.current.skill);
      setExpandedSkillId(null);
    }
  };

  const handleDragEnd = (e: DragEndEvent) => {
    setActiveDragSkill(null);
    const { active, over } = e;

    if (
      over &&
      over.data.current?.type === "event" &&
      active.data.current?.type === "skill"
    ) {
      const eventId = over.id;
      const skillId = active.id as string;

      setEvents((prev) =>
        prev.map((ev) => {
          if (ev.id === eventId) {
            if (!ev.skills.includes(skillId)) {
              return { ...ev, skills: [...ev.skills, skillId] };
            }
          }
          return ev;
        }),
      );
    }
  };

  const classifiedGroups = useMemo(() => {
    const groups: Record<string, AppEvent[]> = {
      "今日必须处理": [],
      "风险预警": [],
      "待客户反馈": [],
      "已配置待执行": [],
      "未配置 Skills": [],
    };

    const filtered = events.filter((evt) => {
      const matchSearch =
        evt.targetObj.toLowerCase().includes(eventsSearch.toLowerCase()) ||
        evt.taskName.toLowerCase().includes(eventsSearch.toLowerCase());

      let matchDate = true;
      if (eventFilterDate === "时间: 今日") {
        matchDate = evt.time.includes("今日") || evt.time.includes("10:00") || evt.time.includes("11:30") || evt.time.includes("14:30") || evt.time.includes("16:00");
      } else if (eventFilterDate === "时间: 本周") {
        matchDate = !evt.time.includes("下周");
      }

      return matchSearch && matchDate;
    });

    filtered.forEach((evt) => {
      if (evt.priority === "High") {
        groups["今日必须处理"].push(evt);
      } else if (
        evt.category.includes("风险") ||
        evt.category.includes("洗钱") ||
        evt.category.includes("预警")
      ) {
        groups["风险预警"].push(evt);
      } else if (
        evt.taskName.includes("反馈") ||
        evt.taskName.includes("邀约") ||
        evt.taskName.includes("沟通") ||
        evt.taskName.includes("排查") ||
        evt.taskName.includes("维护") ||
        evt.taskName.includes("上门") ||
        evt.taskName.includes("收集") ||
        evt.category.includes("维护") ||
        evt.category.includes("活动") ||
        evt.category.includes("系统")
      ) {
        groups["待客户反馈"].push(evt);
      } else if (evt.skills.length > 0) {
        groups["已配置待执行"].push(evt);
      } else {
        groups["未配置 Skills"].push(evt);
      }
    });

    return groups;
  }, [events, eventsSearch, eventFilterDate]);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div
        className="flex flex-col h-full overflow-hidden bg-slate-50"
        onClick={() => setEventContextMenu(null)}
      >
        {/* 1. Skills Section */}
        <div className="bg-white border-b border-slate-200 px-6 py-5 flex-shrink-0 z-10 shadow-sm">
          <div className="max-w-6xl mx-auto flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="text-[16px] font-bold text-slate-800 flex items-center gap-1.5">
                  <span className="text-[17px]">⚡</span> 智能辅助 Skills
                </h2>

                <div className="flex items-center gap-3">
                  {/* Tags */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    {SKILL_TAGS.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => setActiveTag(tag)}
                        className={`px-3 py-1.5 text-[13px] font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${activeTag === tag ? "bg-indigo-50 text-indigo-600 border border-indigo-200" : "bg-slate-50 border border-slate-200 text-slate-600 hover:bg-white hover:text-slate-800"}`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>

                  {/* Search */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="搜索技能..."
                      value={skillsSearch}
                      onChange={(e) => setSkillsSearch(e.target.value)}
                      className="pl-9 pr-4 py-1.5 border border-slate-200 rounded-md text-[13px] w-48 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50 transition-colors placeholder:text-slate-400"
                    />
                  </div>
                </div>
              </div>
              <p className="text-[12px] text-slate-600 font-semibold">
                点击查看说明，拖到关注事项上绑定计划（或通过卡片右下角管理配置）
              </p>
            </div>

            <div
              ref={gridRef}
              className="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] md:grid-cols-[repeat(auto-fill,minmax(136px,1fr))] gap-2 pt-2"
            >
              {showSkills.map((skill) => (
                <DraggableSkillCard
                  key={skill.id}
                  skill={skill}
                  expanded={expandedSkillId === skill.id}
                  onClick={() =>
                    setExpandedSkillId((prev) =>
                      prev === skill.id ? null : skill.id,
                    )
                  }
                />
              ))}
            </div>

            <DragOverlay>
              {activeDragSkill ? (
                <div className="border-2 border-indigo-500 bg-white shadow-2xl rounded-lg flex items-center transition-all cursor-grabbing w-[130px] md:w-[150px] overflow-hidden">
                  <div className="px-1.5 py-2.5 text-indigo-500 shrink-0 flex items-center justify-center border-r border-indigo-100 bg-indigo-50/20">
                    <GripVertical className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0 px-2 py-1.5">
                    <span className="font-bold text-slate-700 text-[12px] truncate block text-left">
                      {activeDragSkill.name}
                    </span>
                  </div>
                </div>
              ) : null}
            </DragOverlay>

            {/* Expander */}
            {hasMoreSkills && !isSkillsTrayExpanded && (
              <div className="flex justify-center mt-2">
                <button
                  onClick={() => setIsSkillsTrayExpanded(true)}
                  className="flex items-center gap-1.5 text-[12px] font-medium text-slate-500 hover:text-indigo-600 bg-white border border-slate-200 shadow-sm px-4 py-1.5 rounded-full transition-all cursor-pointer"
                >
                  <ChevronDown className="w-4 h-4" />
                  展开
                </button>
              </div>
            )}

            {hasMoreSkills && isSkillsTrayExpanded && (
              <div className="flex justify-center mt-2">
                <button
                  onClick={() => setIsSkillsTrayExpanded(false)}
                  className="flex items-center gap-1.5 text-[12px] font-medium text-slate-500 hover:text-indigo-600 bg-white border border-slate-200 shadow-sm px-4 py-1.5 rounded-full transition-all cursor-pointer"
                >
                  <ChevronUp className="w-4 h-4" />
                  收起
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 2. Events Section (bottom layer inside DndContext to receive drops) */}
        <div className="flex-1 overflow-y-auto px-6 py-6 pb-24 border-t border-slate-200/60 bg-slate-50/50 relative z-0">
          <div className="max-w-6xl mx-auto">
            {/* Filters */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-start gap-4 mb-6">
              <div className="flex items-center gap-3 w-full sm:w-auto overflow-x-auto no-scrollbar">
                {/* Status */}
                <div className="relative shrink-0">
                  <select className="appearance-none bg-white border border-slate-200 text-slate-600 text-[13px] font-medium py-1.5 pl-3 pr-8 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 hover:border-indigo-300 transition-colors cursor-pointer">
                    <option>工作流: 待处理</option>
                    <option>工作流: 处理中</option>
                    <option>工作流: 已结案</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
                {/* Priority */}
                <div className="relative shrink-0">
                  <select className="appearance-none bg-white border border-slate-200 text-slate-600 text-[13px] font-medium py-1.5 pl-3 pr-8 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 hover:border-indigo-300 transition-colors cursor-pointer">
                    <option>优先: 全部</option>
                    <option>优先: 高</option>
                    <option>优先: 中</option>
                    <option>优先: 低</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
                {/* Date */}
                <div className="relative shrink-0">
                  <select
                    value={eventFilterDate}
                    onChange={(e) => setEventFilterDate(e.target.value)}
                    className="appearance-none bg-white border border-slate-200 text-slate-600 text-[13px] font-medium py-1.5 pl-3 pr-8 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 hover:border-indigo-300 transition-colors cursor-pointer"
                  >
                    <option>时间: 全部</option>
                    <option>时间: 今日</option>
                    <option>时间: 本周</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
                <div className="relative shrink-0 ml-2">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={eventsSearch}
                    onChange={(e) => setEventsSearch(e.target.value)}
                    placeholder="业务搜索..."
                    className="pl-9 pr-4 py-1.5 border border-slate-200 rounded-md text-[13px] w-48 sm:w-64 focus:outline-none focus:ring-1 focus:ring-indigo-500 hover:border-indigo-300 bg-white transition-colors placeholder:text-slate-400"
                  />
                </div>
              </div>
            </div>

            {/* Dynamic Groupings List with Accordion support */}
            <div className="flex flex-col gap-6">
              {(Object.entries(classifiedGroups) as [string, AppEvent[]][]).map(([groupName, groupEvents]) => {
                const isCollapsed = collapsedGroups[groupName];
                const count = groupEvents.length;

                // Icons and color presets
                let groupStyle = {
                  bg: "bg-slate-50 border-slate-200",
                  text: "text-slate-800",
                  badge: "bg-slate-200 text-slate-700 border-slate-300",
                  icon: <Briefcase className="w-4 h-4 text-slate-500" />,
                };

                if (groupName === "今日必须处理") {
                  groupStyle = {
                    bg: "bg-rose-50/40 border-rose-100",
                    text: "text-rose-950",
                    badge: "bg-rose-100 text-rose-700 border-rose-200",
                    icon: <AlertCircle className="w-4 h-4 text-rose-500 animate-pulse" />,
                  };
                } else if (groupName === "风险预警") {
                  groupStyle = {
                    bg: "bg-amber-50/40 border-amber-100",
                    text: "text-amber-950",
                    badge: "bg-amber-100 text-amber-700 border-amber-200",
                    icon: <TrendingUp className="w-4 h-4 text-amber-500" />,
                  };
                } else if (groupName === "待客户反馈") {
                  groupStyle = {
                    bg: "bg-sky-50/40 border-sky-00",
                    text: "text-sky-950",
                    badge: "bg-sky-100 text-sky-700 border-sky-200",
                    icon: <User className="w-4 h-4 text-sky-500" />,
                  };
                } else if (groupName === "已配置待执行") {
                  groupStyle = {
                    bg: "bg-indigo-50/20 border-indigo-100/50",
                    text: "text-indigo-950",
                    badge: "bg-indigo-100 text-indigo-700 border-indigo-250",
                    icon: <Zap className="w-4 h-4 text-indigo-500 fill-indigo-100 animate-bounce" />,
                  };
                }

                return (
                  <div key={groupName} className={`rounded-xl border ${groupStyle.bg} p-4.5 flex flex-col gap-3.5 transition-all duration-300 shadow-3xs`}>
                    {/* Collapsible Header */}
                    <div
                      onClick={() => toggleGroup(groupName)}
                      className="flex items-center justify-between cursor-pointer select-none group/hdr"
                    >
                      <div className="flex items-center gap-2">
                        {groupStyle.icon}
                        <h3 className={`text-[13.5px] font-extrabold ${groupStyle.text}`}>
                          {groupName}
                        </h3>
                        <span className={`px-2 py-0.5 text-[10.5px] font-extrabold border rounded-full ${groupStyle.badge}`}>
                          {count}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-slate-400 group-hover/hdr:text-slate-600 transition-colors">
                        <span className="text-[11.5px] font-semibold">{isCollapsed ? "展开" : "折叠"}</span>
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-250 ${isCollapsed ? "" : "rotate-180"}`} />
                      </div>
                    </div>

                    {/* Group Children */}
                    {!isCollapsed && (
                      <div className="grid grid-cols-1 gap-3.5 pt-1">
                        {count > 0 ? (
                          groupEvents.map((event) => (
                            <DroppableEventCard
                              key={event.id}
                              event={event}
                              onContextMenu={(e, id) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setEventContextMenu({ x: e.clientX, y: e.clientY, id });
                              }}
                              onRemoveSkill={handleRemoveSkillFromEvent}
                              onAddSkill={handleAddSkillToEvent}
                              onExecute={handleExecuteEvent}
                              onArchive={handleArchiveEvent}
                              onViewCustomerDetail={setSelectedDetailCustomer}
                            />
                          ))
                        ) : (
                          <div className="text-[12.5px] text-slate-400 py-3 text-center bg-white/50 border border-dashed border-slate-200 rounded-lg font-semibold italic">
                            ☕ 暂无待办事项
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Structured banking right-click menu */}
      {eventContextMenu && (
        <div
          className="fixed z-[999] bg-white rounded-xl shadow-2xl border border-slate-200 py-1.5 min-w-[200px] animate-in fade-in slide-in-from-top-1.5 duration-100"
          style={{ top: eventContextMenu.y, left: eventContextMenu.x }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="w-full text-left px-4 py-2.5 text-[13px] text-indigo-650 hover:bg-indigo-50/50 flex items-center gap-2 font-extrabold transition-colors cursor-pointer border-b border-slate-100 mb-1"
            onClick={() => {
              const event = events.find((e) => e.id === eventContextMenu.id);
              if (event) {
                handleExecuteEvent(event);
                showToast(`🚀 已成功启动大模型自动处理事项【${event.targetObj}】！`);
              }
              setEventContextMenu(null);
            }}
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
            AI 自动执行
          </button>

          <button
            className="w-full text-left px-4 py-2 text-[12.5px] text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-semibold transition-colors cursor-pointer"
            onClick={() => {
              const event = events.find((e) => e.id === eventContextMenu.id);
              if (event) {
                const cleanTarget = event.targetObj.split("（")[0].split("(")[0].trim();
                const matchedCustomer = mockCustomers.find(mc => mc.name.includes(cleanTarget) || cleanTarget.includes(mc.name));
                if (matchedCustomer) {
                  setSelectedDetailCustomer(matchedCustomer);
                } else {
                  showToast(`🔍 未找到【${event.targetObj}】的详细画像`, "warning");
                }
              }
              setEventContextMenu(null);
            }}
          >
            <User className="w-3.5 h-3.5 text-slate-400" />
            查看客户画像
          </button>

          <button
            className="w-full text-left px-4 py-2 text-[12.5px] text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-semibold transition-colors cursor-pointer"
            onClick={() => {
              const event = events.find((e) => e.id === eventContextMenu.id);
              if (event) {
                showToast(`📑 已拉取【${event.targetObj}】授信余额：3,500万元，已用信：2,200万元，近六个月抵押率54%稳定性良好`, "info");
              }
              setEventContextMenu(null);
            }}
          >
            <TrendingUp className="w-3.5 h-3.5 text-slate-400" />
            查看授信/贷款信息
          </button>

          <button
            className="w-full text-left px-4 py-2 text-[12.5px] text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-semibold transition-colors cursor-pointer"
            onClick={() => {
              const event = events.find((e) => e.id === eventContextMenu.id);
              if (event) {
                showToast(`📞 本地呼叫权限就绪，正在拨通该司主管客户经理预留电话...`, "info");
              }
              setEventContextMenu(null);
            }}
          >
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            联系客户
          </button>

          <button
            className="w-full text-left px-4 py-2 text-[12.5px] text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-semibold transition-colors cursor-pointer"
            onClick={() => {
              const event = events.find((e) => e.id === eventContextMenu.id);
              if (event) {
                if (onAddToSchedule) {
                  const today = new Date();
                  const format = (d: Date) =>
                    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
                  onAddToSchedule(
                    format(today),
                    "今日 10:00",
                    `[重点跟进] ${event.taskName}`,
                    event.category,
                    event.targetObj
                  );
                  showToast(`📅 已成功将跟进计划编排至今日重点日程规划中！`);
                } else {
                  showToast(`📅 日程规划服务尚未初始化`, "warning");
                }
              }
              setEventContextMenu(null);
            }}
          >
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            加入今日跟进
          </button>

          <button
            className="w-full text-left px-4 py-2 text-[12.5px] text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-semibold transition-colors cursor-pointer"
            onClick={() => {
              const event = events.find((e) => e.id === eventContextMenu.id);
              if (event) {
                showToast(`💼 已启动内部派工，该业务单流转记录已安全抄送至协同审批工作流`, "success");
              }
              setEventContextMenu(null);
            }}
          >
            <ChevronUp className="w-3.5 h-3.5 text-slate-400 rotate-90" />
            指派/转交
          </button>

          <button
            className="w-full text-left px-4 py-2 text-[12.5px] text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-semibold transition-colors cursor-pointer"
            onClick={() => {
              const event = events.find((e) => e.id === eventContextMenu.id);
              if (event && onAddReminder) {
                onAddReminder(event.taskName, `到期催收提醒`, event.targetObj);
                showToast(`🔔 重大业务提醒注册成功！`);
              }
              setEventContextMenu(null);
            }}
          >
            <Briefcase className="w-3.5 h-3.5 text-slate-400" />
            设置提醒
          </button>

          <button
            className="w-full text-left px-4 py-2 text-[12.5px] text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-semibold transition-colors cursor-pointer border-t border-slate-100 mt-1"
            onClick={() => {
              const event = events.find((e) => e.id === eventContextMenu.id);
              if (event) {
                showToast(`📝 信贷工作留痕底稿自动生成中，已上传至云盘留存中心，已标记水印。`);
              }
              setEventContextMenu(null);
            }}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" />
            生成工作留痕
          </button>

          <button
            className="w-full text-left px-4 py-2 text-[12.5px] text-emerald-600 hover:bg-emerald-50 flex items-center gap-2 font-extrabold transition-colors cursor-pointer"
            onClick={() => {
              handleArchiveEvent(eventContextMenu.id);
              showToast(`✓ 已将该业务事项归档标定为“已处理”现状`, "success");
              setEventContextMenu(null);
            }}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            标记已处理
          </button>

          <button
            className="w-full text-left px-4 py-2 text-[12.5px] text-slate-500 hover:bg-slate-50 flex items-center gap-2 font-medium transition-colors cursor-pointer"
            onClick={() => {
              const event = events.find((e) => e.id === eventContextMenu.id);
              if (event) {
                setEvents(prev => prev.map(ev => {
                  if (ev.id === event.id) {
                    return { ...ev, time: "下周一 09:00" };
                  }
                  return ev;
                }));
                showToast(`⏸ 事项已暂缓执行并延期至下周首个工作时间段`, "info");
              }
              setEventContextMenu(null);
            }}
          >
            <X className="w-3.5 h-3.5 text-slate-400" />
            暂缓处理
          </button>
        </div>
      )}

      {selectedDetailCustomer && (
        <CustomerDetail
          isOpen={selectedDetailCustomer !== null}
          onClose={() => setSelectedDetailCustomer(null)}
          customerName={selectedDetailCustomer.name}
          customerId={selectedDetailCustomer.customerId}
          customerType={selectedDetailCustomer.customerType}
        />
      )}

      {/* Elevated notification action toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[9999] animate-in fade-in slide-in-from-bottom-5 duration-300">
          <div className={`px-4.5 py-3 rounded-xl shadow-2xl border flex items-center gap-2.5 max-w-sm ${
            toast.type === "success"
              ? "bg-emerald-600 border-emerald-500 text-white shadow-emerald-250/20"
              : toast.type === "warning"
                ? "bg-rose-600 border-rose-500 text-white shadow-rose-250/20"
                : "bg-slate-900 border-slate-950 text-white shadow-slate-900/40"
          }`}>
            <Zap className={`w-4 h-4 shrink-0 ${
              toast.type === "success"
                ? "text-emerald-200 animate-pulse"
                : toast.type === "warning"
                  ? "text-rose-200 animate-pulse"
                  : "text-indigo-200 animate-pulse"
            }`} />
            <p className="text-[12.5px] font-extrabold leading-relaxed">{toast.message}</p>
          </div>
        </div>
      )}
    </DndContext>
  );
}

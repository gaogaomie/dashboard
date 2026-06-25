import {
  closestCenter,
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Calendar,
  CalendarRange,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  GripVertical,
  History,
  Play,
  Plus,
  Search,
  SlidersHorizontal,
  TrendingUp,
  User,
  X,
  Zap,
} from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

// --- Types & Mock Data ---

import { MOCK_SKILLS } from "../data";
import { Skill } from "../types";
import { mockCustomers } from "./CenterPanel";
import { CustomerDetail } from "./CustomerDetail";

type AppEvent = {
  id: string;
  time: string;
  targetObj: string;
  /** 显式关联客户 ID，指向 mockCustomers，使 事项↔客户 形成强联动 */
  customerId?: string;
  taskName: string;
  category: string;
  /** 事项场景，用于匹配场景化处理流程（SCENARIO_WORKFLOWS） */
  scenario?: string;
  priority: "High" | "Medium" | "Low";
  skills: string[];
  triggerReason?: string;
  status?: EventStatus;
  source?: EventSource;
  stepStatus?: EventStepStatus;
  currentStepIndex?: number;
};

type EventStatus =
  | "待处理"
  | "执行中"
  | "待审核 AI 结果"
  | "待反馈"
  | "后续跟进"
  | "已暂缓"
  | "已完成"
  | "已关闭"
  | "已取消";

type EventSource =
  | "360 度客户全景表加配置筛选"
  | "用户手动表单创建"
  | "AI Mate 自然语言创建"
  | "外部系统推送";

type EventStepStatus =
  | "not_started"
  | "running"
  | "failed"
  | "result_ready"
  | "offline_pending"
  | "feedback"
  | "completed";

type WorkflowStepType = "AI 处理" | "线下处理";

type WorkflowStep = {
  name: string;
  desc?: string;
  type: WorkflowStepType;
  recommendedSkillIds: string[];
  /** 是否必做步骤（未完成不可直接标记已处理） */
  required?: boolean;
};

type WorkflowResolution = {
  scenario: string;
  steps: WorkflowStep[];
  currentStep: WorkflowStep;
  currentIndex: number;
  totalSteps: number;
};

type EventActionState = {
  label: string;
  disabled: boolean;
  title: string;
  tone: "primary" | "muted" | "warning" | "success";
};

const EVENT_CATEGORIES = [
  "全部分类",
  "风险预警",
  "营销机会",
  "流程待办",
  "客户服务",
  "其他事项",
];

const EVENT_STATUSES: Array<"全部状态" | EventStatus> = [
  "全部状态",
  "待处理",
  "执行中",
  "待审核 AI 结果",
  "待反馈",
  "后续跟进",
  "已暂缓",
  "已完成",
  "已关闭",
  "已取消",
];

const mapEventCategory = (category: string) => {
  if (
    category.includes("风险") ||
    category.includes("洗钱") ||
    category.includes("贷后")
  )
    return "风险预警";
  if (
    category.includes("营销") ||
    category.includes("财富") ||
    category.includes("消费") ||
    category.includes("对公")
  )
    return "营销机会";
  if (
    category.includes("审批") ||
    category.includes("信贷") ||
    category.includes("系统") ||
    category.includes("国际")
  )
    return "流程待办";
  if (
    category.includes("维护") ||
    category.includes("活动") ||
    category.includes("接入")
  )
    return "客户服务";
  return "其他事项";
};

const inferEventStatus = (event: AppEvent): EventStatus => {
  if (event.status) return event.status;
  if (event.time.includes("下周")) return "后续跟进";
  if (
    event.taskName.includes("反馈") ||
    event.taskName.includes("沟通") ||
    event.taskName.includes("排查") ||
    event.taskName.includes("维护") ||
    event.taskName.includes("上门")
  ) {
    return "待反馈";
  }
  if (event.skills.length > 1) return "待审核 AI 结果";
  if (event.skills.length === 1) return "执行中";
  return "待处理";
};

const WORKFLOW_TEMPLATES: Record<string, WorkflowStep[]> = {
  风险预警: [
    {
      name: "核验客户风险信号与资金覆盖",
      type: "AI 处理",
      recommendedSkillIds: ["s-4", "s-15", "s-17"],
    },
    {
      name: "生成风险摘要及客户沟通口径",
      type: "AI 处理",
      recommendedSkillIds: ["s-17", "s-20", "s-3"],
    },
    {
      name: "触达客户核实经营与还款安排",
      type: "线下处理",
      recommendedSkillIds: ["s-5"],
    },
    {
      name: "落地风险处置并完成闭环记录",
      type: "线下处理",
      recommendedSkillIds: ["s-7", "s-9"],
    },
  ],
  营销机会: [
    {
      name: "核验客户营销潜力与适配产品",
      type: "AI 处理",
      recommendedSkillIds: ["s-23", "s-24", "s-17"],
    },
    {
      name: "生成客户画像及精准营销话术",
      type: "AI 处理",
      recommendedSkillIds: ["s-17", "s-24"],
    },
    {
      name: "客户触达并确认金融需求",
      type: "线下处理",
      recommendedSkillIds: ["s-5"],
    },
    {
      name: "跟进产品签约与意向归档",
      type: "线下处理",
      recommendedSkillIds: ["s-6", "s-7"],
    },
  ],
  流程待办: [
    {
      name: "核验待办有效性及时效要求",
      type: "AI 处理",
      recommendedSkillIds: ["s-6", "s-11"],
    },
    {
      name: "生成办理要点及材料清单",
      type: "AI 处理",
      recommendedSkillIds: ["s-10", "s-11"],
    },
    {
      name: "通知客户补齐资料",
      type: "线下处理",
      recommendedSkillIds: ["s-5"],
    },
    {
      name: "完成流程办理并归档凭证",
      type: "线下处理",
      recommendedSkillIds: ["s-2", "s-7"],
    },
  ],
  客户服务: [
    {
      name: "核验服务事项与管户归属",
      type: "AI 处理",
      recommendedSkillIds: ["s-17", "s-21"],
    },
    {
      name: "生成客户通知话术与维护清单",
      type: "AI 处理",
      recommendedSkillIds: ["s-5", "s-13"],
    },
    {
      name: "联系客户完成信息维护",
      type: "线下处理",
      recommendedSkillIds: ["s-5"],
    },
    {
      name: "上传维护结果并更新台账",
      type: "线下处理",
      recommendedSkillIds: ["s-7"],
    },
  ],
  其他事项: [
    {
      name: "核验事项有效性与处理价值",
      type: "AI 处理",
      recommendedSkillIds: ["s-17", "s-21"],
    },
    {
      name: "补充事项摘要与处理建议",
      type: "AI 处理",
      recommendedSkillIds: ["s-13"],
    },
    {
      name: "确认处理动作并完成跟进",
      type: "线下处理",
      recommendedSkillIds: ["s-5"],
    },
    {
      name: "归档处理记录",
      type: "线下处理",
      recommendedSkillIds: ["s-7"],
    },
  ],
};

/**
 * 场景化事项处理流程：按事项 scenario 索引，步骤差异化（3–5 步），
 * 每步绑定 MOCK_SKILLS 内真实技能 ID。结构与 SettingsPanel 全局工作流模板对齐。
 * resolveWorkflow 优先按 scenario 解析，其次按分类 WORKFLOW_TEMPLATES 兜底。
 */
const SCENARIO_WORKFLOWS: Record<string, WorkflowStep[]> = {
  短期大额贷款到期: [
    {
      name: "核验客户贷款风险与还款能力",
      desc: "基于贷款余额、到期天数、近期存款流水、资金覆盖情况核验到期风险真实性，剔除资金充足、已落实还款的无效事项。",
      type: "AI 处理",
      required: true,
      recommendedSkillIds: ["s-4", "s-15", "s-17"],
    },
    {
      name: "生成客户画像及到期续贷沟通话术",
      desc: "结合客户行业、经营层级、历史合作等级、资金习性，输出差异化跟进重点、风险提示和续贷话术。",
      type: "AI 处理",
      required: true,
      recommendedSkillIds: ["s-17", "s-8", "s-31"],
    },
    {
      name: "客户触达核实还款及续贷意向",
      desc: "联系企业财务/负责人，确认到期还款资金筹措计划，核实是否需要无还本续贷、展期等服务。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-5"],
    },
    {
      name: "落地风险处置及授信服务",
      desc: "根据客户意向跟进还款落实、续贷资料收集、流程上报，防范贷款逾期风险。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-3"],
    },
    {
      name: "上传跟进结果闭环归档",
      desc: "录入沟通记录、客户意向、处置进度、落地结果，完成事项留痕闭环。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-7"],
    },
  ],
  企业资金大幅流失: [
    {
      name: "核验资金异动真实性、剔除假性波动",
      desc: "甄别季节性结算、周期性回款等良性波动，锁定真实高危风险。",
      type: "AI 处理",
      required: true,
      recommendedSkillIds: ["s-15", "s-20"],
    },
    {
      name: "梳理资金流水经营特征并生成调研话术",
      desc: "整合近期流水、日均存款变化、经营资质、授信情况，生成分层风险核查话术。",
      type: "AI 处理",
      required: true,
      recommendedSkillIds: ["s-17", "s-31"],
    },
    {
      name: "上门/线上核实资金变动原因",
      desc: "实地走访企业或线上约谈，核实资金去向、经营困难、资产转移等情况。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-5", "s-25"],
    },
    {
      name: "落实风险管控及客户挽留",
      desc: "根据核查结果落实授信压降、风险预警、客户挽留等措施。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-4"],
    },
    {
      name: "上传调研及风险处置记录闭环",
      desc: "归档尽调记录、风险判定结果、处置方案与后续管控计划。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-7"],
    },
  ],
  高存款无授信营销: [
    {
      name: "核验客户营销潜力、剔除无效商机",
      desc: "甄别资金属性，剔除临时周转、空壳企业入账，锁定稳定经营优质客群。",
      type: "AI 处理",
      required: true,
      recommendedSkillIds: ["s-23", "s-17"],
    },
    {
      name: "生成客户资质画像及精准营销话术",
      desc: "基于客户分层、行业、经营规模、资金沉淀规律，差异化匹配经营贷/理财/结算产品并生成话术。",
      type: "AI 处理",
      required: true,
      recommendedSkillIds: ["s-17", "s-24", "s-31"],
    },
    {
      name: "一对一触达客户挖掘金融需求",
      desc: "电话或上门对接客户，了解经营融资、信贷及闲置资金增值需求。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-5"],
    },
    {
      name: "跟进产品签约及业务落地",
      desc: "针对客户意向协助准备授信资料、开通产品权限、跟进审批落地。",
      type: "线下处理",
      required: false,
      recommendedSkillIds: ["s-2"],
    },
    {
      name: "归档营销跟进及客户意向台账",
      desc: "记录跟进过程、客户意向、未转化原因、后续跟进计划。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-7"],
    },
  ],
  跨境外汇营销: [
    {
      name: "核验跨境业务稳定性及营销价值",
      desc: "区分普通汇兑需求与高端套期保值、跨境投融资需求。",
      type: "AI 处理",
      required: true,
      recommendedSkillIds: ["s-17", "s-23"],
    },
    {
      name: "生成跨境产品适配方案及沟通话术",
      desc: "结合汇率敞口、交易场景、结算习惯，匹配远期结售汇、跨境贷、汇率避险产品。",
      type: "AI 处理",
      required: true,
      recommendedSkillIds: ["s-29", "s-31"],
    },
    {
      name: "客户触达推介外汇适配产品",
      desc: "对接企业财务，讲解汇率避险优势、产品办理流程、费率政策。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-5"],
    },
    {
      name: "跟进产品签约落地",
      desc: "协助客户完成签约、资料报备、系统开通，锁定跨境资金留存。",
      type: "线下处理",
      required: false,
      recommendedSkillIds: ["s-6"],
    },
    {
      name: "归档跨境营销跟进记录",
      desc: "记录客户意向、签约情况、后续维护计划，完善跨境客户营销台账。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-7"],
    },
  ],
  理财到期续作: [
    {
      name: "识别客户持仓与风险偏好",
      desc: "汇总到期产品、当前持仓、风险等级与资金习性，识别再配置窗口。",
      type: "AI 处理",
      required: true,
      recommendedSkillIds: ["s-17", "s-28"],
    },
    {
      name: "生成推荐方案与可编辑话术",
      desc: "基于客户偏好生成稳健/成长型产品组合建议与沟通话术。",
      type: "AI 处理",
      required: false,
      recommendedSkillIds: ["s-24", "s-31"],
    },
    {
      name: "客户经理触达客户",
      desc: "电话或当面沟通，确认资金去向并完成产品续作或新配置。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-5"],
    },
  ],
  授信年审待办: [
    {
      name: "核验待办有效性及时效要求",
      desc: "剔除已办结、已失效待办，确认刚性待办清单与时效。",
      type: "AI 处理",
      required: true,
      recommendedSkillIds: ["s-6", "s-11"],
    },
    {
      name: "生成年审办理要点及材料清单",
      desc: "针对客群生成办理资料清单与话术，覆盖集团、小微、普通客户。",
      type: "AI 处理",
      required: true,
      recommendedSkillIds: ["s-10", "s-11"],
    },
    {
      name: "通知客户补齐年审资料",
      desc: "告知客户年审时效、所需材料、办理流程，协助整理完善资料。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-5"],
    },
    {
      name: "完成授信年审流程审批",
      desc: "线上提交年审资料、完成系统录入与流程审批，办结待办事项。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-2"],
    },
    {
      name: "上传凭证完成待办闭环",
      desc: "归档审批截图、客户资料、沟通记录，完成待办清零留痕。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-7"],
    },
  ],
  授信材料补充: [
    {
      name: "检查缺失材料清单",
      desc: "自动比对申贷材料要件，检出缺失或瑕疵（如授权书、财报、流水）。",
      type: "AI 处理",
      required: true,
      recommendedSkillIds: ["s-11", "s-16"],
    },
    {
      name: "联系客户补充材料",
      desc: "联系客户重新签署授权、补交财报或流水等缺失要件。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-5"],
    },
    {
      name: "预填信贷系统字段",
      desc: "提取结构化数据，自动往信贷系统表单预填报。",
      type: "AI 处理",
      required: false,
      recommendedSkillIds: ["s-2"],
    },
    {
      name: "材料归档与审批上报",
      desc: "整理补充材料归档，完成审批上报与留痕。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-7"],
    },
  ],
  营业执照到期维护: [
    {
      name: "核验证照到期合规风险有效性",
      desc: "复核合规状态，剔除已办结、已注销事项，锁定待维护客户。",
      type: "AI 处理",
      required: true,
      recommendedSkillIds: ["s-17", "s-21"],
    },
    {
      name: "生成换证材料清单及合规提醒话术",
      desc: "按客户类型差异化输出资料清单与提醒话术。",
      type: "AI 处理",
      required: true,
      recommendedSkillIds: ["s-31"],
    },
    {
      name: "提醒客户完成证照换证更新",
      desc: "电话或上门告知到期合规风险，督促客户及时换证更新。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-5"],
    },
    {
      name: "归档合规维护记录闭环",
      desc: "上传证照更新凭证、沟通记录，完成合规服务事项闭环留痕。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-7"],
    },
  ],
  流水异动上门核验: [
    {
      name: "账户流水核验",
      desc: "智能分析近期结算流水，识别大额对手变动、交易频次死锁等异动信号。",
      type: "AI 处理",
      required: true,
      recommendedSkillIds: ["s-15", "s-17"],
    },
    {
      name: "上门实地核实",
      desc: "上门维护 POS 机/收款码，实地核实经营状况与流水变化原因。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-5", "s-25"],
    },
    {
      name: "业务资料归档",
      desc: "归档上门记录、流水核实结论与处置建议，形成留痕。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-7"],
    },
  ],
  年度回访: [
    {
      name: "核验客户回访必要性及风险等级",
      desc: "按标准分层筛选待回访客群，结合资产/经营异动标记差异化风险等级。",
      type: "AI 处理",
      required: true,
      recommendedSkillIds: ["s-17", "s-28"],
    },
    {
      name: "生成差异化年度回访提纲",
      desc: "基于客户分层与风险等级，定制回访提纲，覆盖资产配置、经营排查、合规核验。",
      type: "AI 处理",
      required: true,
      recommendedSkillIds: ["s-8"],
    },
    {
      name: "开展线上/线下年度客户回访",
      desc: "按优先级完成回访，排查经营、资产风险，采集新需求，更新档案。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-5", "s-25"],
    },
    {
      name: "记录客户经营变化及潜在需求",
      desc: "整理回访信息，记录经营/资产变动、风险隐患、金融需求，更新客户画像。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-7"],
    },
    {
      name: "归档年度回访台账完成闭环",
      desc: "上传回访记录、现场照片、需求台账，完成年度回访事务闭环。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-7"],
    },
  ],
  通用兜底: [
    {
      name: "核验事项有效性及归属对象",
      desc: "确认事项标题、业务对象、管户归属和建议处理时间，剔除无效归属候选。",
      type: "AI 处理",
      required: true,
      recommendedSkillIds: ["s-17", "s-21"],
    },
    {
      name: "补充客户摘要及处理建议",
      desc: "补齐客户画像、关联业务信息、触发原因和下一步建议，形成可处理事项摘要。",
      type: "AI 处理",
      required: false,
      recommendedSkillIds: ["s-3"],
    },
    {
      name: "客户经理确认处理动作",
      desc: "客户经理根据事项摘要选择联系客户、设置提醒、加入日程、暂缓或关闭。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-5"],
    },
    {
      name: "记录处理结果并归档",
      desc: "记录处理结论、后续计划和必要附件，形成历史事项留痕。",
      type: "线下处理",
      required: true,
      recommendedSkillIds: ["s-7"],
    },
  ],
};

const getPriorityLabel = (priority: AppEvent["priority"]) => {
  if (priority === "High") return "高";
  if (priority === "Medium") return "中";
  return "低";
};

const getEventSource = (event: AppEvent): EventSource => {
  if (event.source) return event.source;
  if (event.id.startsWith("manual-")) return "用户手动表单创建";
  if (event.id.startsWith("ai-")) return "AI Mate 自然语言创建";
  if (event.category.includes("系统") || event.category.includes("审批"))
    return "外部系统推送";
  return "360 度客户全景表加配置筛选";
};

/** 事项→客户匹配：优先按显式 customerId 精确关联，退化为名称模糊匹配 */
const findEventCustomer = (event: AppEvent) => {
  if (event.customerId) {
    const byId = mockCustomers.find((mc) => mc.id === event.customerId);
    if (byId) return byId;
  }
  const cleanTarget = event.targetObj.split("（")[0].split("(")[0].trim();
  return mockCustomers.find((mc) => {
    const cleanMc = mc.name.split("（")[0].split("(")[0].trim();
    return (
      cleanMc === cleanTarget ||
      mc.name.includes(cleanTarget) ||
      cleanTarget.includes(cleanMc)
    );
  });
};

const resolveWorkflow = (event: AppEvent): WorkflowResolution => {
  const category = mapEventCategory(event.category);
  // 优先按事项场景匹配场景化流程，其次按分类兜底，最后通用兜底
  const steps =
    (event.scenario && SCENARIO_WORKFLOWS[event.scenario]) ||
    WORKFLOW_TEMPLATES[category] ||
    WORKFLOW_TEMPLATES["其他事项"];
  const status = inferEventStatus(event);
  let currentIndex = event.currentStepIndex || 1;

  if (!event.currentStepIndex) {
    if (event.stepStatus === "result_ready" || status === "待审核 AI 结果") {
      currentIndex = Math.min(2, steps.length);
    } else if (event.stepStatus === "feedback" || status === "待反馈") {
      currentIndex = Math.min(3, steps.length);
    } else if (event.stepStatus === "completed" || status === "已完成") {
      currentIndex = steps.length;
    } else if (
      event.stepStatus === "offline_pending" ||
      status === "后续跟进"
    ) {
      currentIndex = Math.min(3, steps.length);
    }
  }

  currentIndex = Math.max(1, Math.min(currentIndex, steps.length));

  return {
    scenario: event.scenario || category,
    steps,
    currentStep: steps[currentIndex - 1],
    currentIndex,
    totalSteps: steps.length,
  };
};

const getEventActionState = (
  event: AppEvent,
  workflow: WorkflowResolution,
): EventActionState => {
  const status = inferEventStatus(event);
  const stepStatus = event.stepStatus;
  const hasBoundSkill = event.skills.length > 0;

  if (status === "已完成" || stepStatus === "completed") {
    return {
      label: "查看记录",
      disabled: false,
      title: "查看该事项的处理记录",
      tone: "success",
    };
  }
  if (status === "待反馈" || stepStatus === "feedback") {
    return {
      label: "更新进展",
      disabled: false,
      title: "补充客户反馈与后续动作",
      tone: "primary",
    };
  }
  if (status === "执行中" || stepStatus === "running") {
    return {
      label: "执行中",
      disabled: true,
      title: "Skill 正在后台执行，AI Mate 不展示执行过程和结果",
      tone: "muted",
    };
  }
  if (stepStatus === "failed") {
    return {
      label: "重新执行",
      disabled: false,
      title: "重新执行当前步骤绑定的 Skill",
      tone: "warning",
    };
  }
  if (status === "待审核 AI 结果" || stepStatus === "result_ready") {
    return {
      label: "审核结果",
      disabled: false,
      title: "Skill 已生成结果，请审核后进入下一步",
      tone: "primary",
    };
  }
  if (workflow.currentStep.type === "线下处理") {
    return {
      label: "记录处理结果",
      disabled: false,
      title: "记录本步骤的线下处理结果",
      tone: "primary",
    };
  }
  if (!hasBoundSkill) {
    return {
      label: "请选择 Skill",
      disabled: true,
      title: "请选择 Skill",
      tone: "muted",
    };
  }
  return {
    label: "执行",
    disabled: false,
    title: "后台执行当前步骤绑定的 Skill",
    tone: "primary",
  };
};

export const MOCK_EVENTS: AppEvent[] = [
  // ========== 风险预警（4 条）==========
  {
    id: "e-1",
    time: "今日 10:00",
    targetObj: "星海科技有限公司",
    customerId: "c-1",
    taskName: "短期大额贷款到期风险提醒",
    category: "风险预警",
    scenario: "短期大额贷款到期",
    priority: "High",
    skills: ["s-3", "s-8"],
    triggerReason:
      "对公流贷余额 2000 万、距到期 15 天、无续贷审批记录，资金覆盖不足存在逾期风险",
    source: "360 度客户全景表加配置筛选",
    status: "待处理",
    stepStatus: "not_started",
    currentStepIndex: 1,
  },
  {
    id: "e-2",
    time: "今日 11:00",
    targetObj: "卓越科技责任公司",
    customerId: "c-3",
    taskName: "企业对公存款大幅下跌预警",
    category: "风险预警",
    scenario: "企业资金大幅流失",
    priority: "High",
    skills: ["s-1", "s-5"],
    triggerReason:
      "近 3 月对公日均存款环比下跌 52%，客户存续授信且无大额投资支出备案记录",
    source: "外部系统推送",
    status: "待审核 AI 结果",
    stepStatus: "result_ready",
    currentStepIndex: 2,
  },
  {
    id: "e-3",
    time: "今日 13:30",
    targetObj: "金马物流集团有限公司",
    customerId: "c-33",
    taskName: "法人账户涉诈可疑交易排查与情况说明",
    category: "风险预警",
    scenario: "企业资金大幅流失",
    priority: "High",
    skills: ["s-4", "s-15"],
    triggerReason:
      "反洗钱引擎报警：法人账户昨夜触发连续小额高频异常对外划转，需核实交易背景",
    source: "外部系统推送",
    status: "执行中",
    stepStatus: "running",
    currentStepIndex: 1,
  },
  {
    id: "e-4",
    time: "今日 09:00",
    targetObj: "蓝天环保集团",
    customerId: "c-2",
    taskName: "涉诉舆情电话核审已办结",
    category: "风险预警",
    scenario: "企业资金大幅流失",
    priority: "Low",
    skills: ["s-4"],
    triggerReason:
      "系统监控到其昨日新增一笔 50 万元纠纷立案，经电话核审已确认无重大影响并归档",
    source: "360 度客户全景表加配置筛选",
    status: "已完成",
    stepStatus: "completed",
    currentStepIndex: 5,
  },

  // ========== 营销机会（3 条）==========
  {
    id: "e-5",
    time: "今日 14:30",
    targetObj: "海天信息技术",
    customerId: "c-9",
    taskName: "高日均存款无授信客户精准营销",
    category: "营销机会",
    scenario: "高存款无授信营销",
    priority: "High",
    skills: ["s-2", "s-8"],
    triggerReason:
      "近 6 月日均存款 680 万、无有效对公授信、账户交易活跃，具备经营贷/理财营销潜力",
    source: "360 度客户全景表加配置筛选",
    status: "待处理",
    stepStatus: "not_started",
    currentStepIndex: 1,
  },
  {
    id: "e-6",
    time: "明日 15:00",
    targetObj: "远大贸易有限公司",
    customerId: "c-34",
    taskName: "高频跨境交易企业外汇产品营销",
    category: "营销机会",
    scenario: "跨境外汇营销",
    priority: "Medium",
    skills: ["s-29", "s-24"],
    triggerReason:
      "近 1 年结售汇 18 笔、年跨境交易额超 300 万，未签约远期结售汇及跨境融资产品",
    source: "360 度客户全景表加配置筛选",
    status: "待审核 AI 结果",
    stepStatus: "result_ready",
    currentStepIndex: 2,
  },
  {
    id: "e-7",
    time: "今日 14:30",
    targetObj: "李建国（私行）",
    customerId: "c-12",
    taskName: "大额存单到期续作及海外资产配置",
    category: "营销机会",
    scenario: "理财到期续作",
    priority: "Medium",
    skills: ["s-28", "s-31"],
    triggerReason:
      "200 万大额存单今日到期，客户风险等级由稳健调整为成长型，资金待再配置",
    source: "360 度客户全景表加配置筛选",
    status: "待反馈",
    stepStatus: "feedback",
    currentStepIndex: 3,
  },

  // ========== 流程待办（2 条）==========
  {
    id: "e-8",
    time: "今日 16:00",
    targetObj: "天悦城商业管理",
    customerId: "c-6",
    taskName: "授信年审材料待补充",
    category: "流程待办",
    scenario: "授信年审待办",
    priority: "High",
    skills: ["s-2", "s-5"],
    triggerReason:
      "授信年审时限将至，客户提交资料存在缺失（实控人征信授权、最新财报）",
    source: "外部系统推送",
    status: "待处理",
    stepStatus: "not_started",
    currentStepIndex: 1,
  },
  {
    id: "e-9",
    time: "明日 09:15",
    targetObj: "绿能新能源",
    taskName: "上门收集授信补充财务材料及流水",
    category: "流程待办",
    scenario: "授信材料补充",
    priority: "Medium",
    skills: ["s-1", "s-2"],
    triggerReason:
      "信贷审批系统触发评级更新，需补充实控人征信授权及近期结算流水",
    source: "外部系统推送",
    status: "待审核 AI 结果",
    stepStatus: "result_ready",
    currentStepIndex: 2,
  },

  // ========== 客户服务（2 条）==========
  {
    id: "e-10",
    time: "明日 10:00",
    targetObj: "刘芳（个体餐饮）",
    customerId: "c-31",
    taskName: "营业执照到期换证提醒",
    category: "客户服务",
    scenario: "营业执照到期维护",
    priority: "Medium",
    skills: ["s-5", "s-8"],
    triggerReason:
      "个体餐饮营业执照剩余有效期不足 60 天，暂未提交更新材料，需提醒换证",
    source: "360 度客户全景表加配置筛选",
    status: "待审核 AI 结果",
    stepStatus: "result_ready",
    currentStepIndex: 2,
  },
  {
    id: "e-11",
    time: "今日 16:30",
    targetObj: "永辉生活超市",
    customerId: "c-17",
    taskName: "企业 POS 机维护及流水核实",
    category: "客户服务",
    scenario: "流水异动上门核验",
    priority: "Medium",
    skills: ["s-15", "s-5"],
    triggerReason:
      "本月门店 POS 结算流水环比滑落 45%，需上门维护 POS 机并核实近期日均流水变化",
    source: "外部系统推送",
    status: "待反馈",
    stepStatus: "feedback",
    currentStepIndex: 3,
  },

  // ========== 其他事项（2 条）==========
  {
    id: "e-12",
    time: "明日 11:00",
    targetObj: "智汇管理咨询有限公司",
    customerId: "c-32",
    taskName: "长期静默对公账户唤醒跟进",
    category: "其他事项",
    scenario: "通用兜底",
    priority: "Medium",
    skills: ["s-3", "s-5"],
    triggerReason:
      "对公账户连续 6 个月无主动交易流水，账户余额 12 万、状态正常，具备唤醒价值",
    source: "360 度客户全景表加配置筛选",
    status: "待处理",
    stepStatus: "not_started",
    currentStepIndex: 1,
  },
  {
    id: "e-13",
    time: "本周五",
    targetObj: "中联重工",
    customerId: "c-29",
    taskName: "存量授信客户年度例行回访",
    category: "其他事项",
    scenario: "年度回访",
    priority: "Low",
    skills: ["s-17", "s-5"],
    triggerReason:
      "存量有效授信客户，距上一次回访满 12 个月，本年度尚无回访记录",
    source: "360 度客户全景表加配置筛选",
  },

  // ========== 历史事项（1 条，演示当日已办结）==========
  {
    id: "e-14",
    time: "今日 09:30",
    targetObj: "东方重工集团",
    customerId: "c-10",
    taskName: "银承贴现报价对接已办结",
    category: "营销机会",
    scenario: "跨境外汇营销",
    priority: "Medium",
    skills: ["s-6", "s-24"],
    triggerReason:
      "监测到他行开立 500 万银承汇票，已完成本周最优贴现利率报价与对接",
    source: "360 度客户全景表加配置筛选",
    status: "已完成",
    stepStatus: "completed",
    currentStepIndex: 5,
  },
  {
    id: "e-15",
    time: "今日 09:40",
    targetObj: "万达广场管理方",
    customerId: "c-22",
    taskName: "入驻商户代发工资拓展办结",
    category: "营销机会",
    scenario: "通用兜底",
    priority: "Medium",
    skills: ["s-24", "s-5"],
    triggerReason: "商场新增 50 家入驻商户，已完成批量代发工资营销对接与签约",
    source: "360 度客户全景表加配置筛选",
    status: "已完成",
    stepStatus: "completed",
    currentStepIndex: 4,
  },
  {
    id: "e-16",
    time: "今日 11:30",
    targetObj: "比亚迪授权4S店",
    customerId: "c-16",
    taskName: "汽车分期贴息方案沟通办结",
    category: "流程待办",
    scenario: "通用兜底",
    priority: "Medium",
    skills: ["s-6", "s-31"],
    triggerReason: "二季度汽车分期营销活动贴息方案已与授权网点沟通确认并归档",
    source: "外部系统推送",
    status: "已完成",
    stepStatus: "completed",
    currentStepIndex: 4,
  },
  {
    id: "e-17",
    time: "今日 14:00",
    targetObj: "春华教育培训",
    customerId: "c-27",
    taskName: "对公账户年检办理办结",
    category: "客户服务",
    scenario: "通用兜底",
    priority: "Low",
    skills: ["s-5", "s-7"],
    triggerReason: "对公账户年检已逾期 30 天，已通知法人来网点办结并更新台账",
    source: "360 度客户全景表加配置筛选",
    status: "已完成",
    stepStatus: "completed",
    currentStepIndex: 4,
  },

  // ========== 今日关注（2 条：Medium，AI 结果待审核 / 执行中）==========
  {
    id: "e-18",
    time: "今日 10:30",
    targetObj: "光芒新能源科技",
    customerId: "c-15",
    taskName: "授信补充材料清单核验",
    category: "流程待办",
    scenario: "授信材料补充",
    priority: "Medium",
    skills: ["s-11", "s-2"],
    triggerReason:
      "分行审查员退回要求补充实控人征信授权及近期流水，AI 已生成缺失材料清单待审核",
    source: "外部系统推送",
    status: "待审核 AI 结果",
    stepStatus: "result_ready",
    currentStepIndex: 2,
  },
  {
    id: "e-19",
    time: "今日 11:00",
    targetObj: "中建三局分包商",
    customerId: "c-11",
    taskName: "供应链金融垫资方案生成",
    category: "营销机会",
    scenario: "高存款无授信营销",
    priority: "Medium",
    skills: ["s-23", "s-24"],
    triggerReason:
      "企业已中标总包合同、存在上游采购垫资缺口，AI 正在生成供应链金融/订单贷适配方案",
    source: "360 度客户全景表加配置筛选",
    status: "执行中",
    stepStatus: "running",
    currentStepIndex: 1,
  },

  // ========== 后续跟进（1 条：已触达，待持续推进）==========
  {
    id: "e-20",
    time: "今日 11:30",
    targetObj: "红星机械制造厂",
    customerId: "c-5",
    taskName: "关联担保链风险约谈跟进",
    category: "风险预警",
    scenario: "企业资金大幅流失",
    priority: "Low",
    skills: ["s-4", "s-19"],
    triggerReason:
      "为其担保的关联企业已被列为被执行人，已约谈实控人，待后续排查代偿敞口与反担保物",
    source: "外部系统推送",
    status: "后续跟进",
    stepStatus: "offline_pending",
    currentStepIndex: 3,
  },

  // ========== 历史事项（续：演示更多已办结留痕）==========
  {
    id: "e-21",
    time: "今日 12:00",
    targetObj: "长城餐饮连锁",
    customerId: "c-21",
    taskName: "收单流水下滑电话回访办结",
    category: "风险预警",
    scenario: "流水异动上门核验",
    priority: "Medium",
    skills: ["s-15", "s-5"],
    triggerReason:
      "近三月收单流水连续下滑，已电话回访核实经营正常、无闭店，风险解除并归档",
    source: "360 度客户全景表加配置筛选",
    status: "已完成",
    stepStatus: "completed",
  },
  {
    id: "e-22",
    time: "今日 13:00",
    targetObj: "天天生鲜农业",
    customerId: "c-7",
    taskName: "台风受灾贷款展期审批办结",
    category: "风险预警",
    scenario: "企业资金大幅流失",
    priority: "Medium",
    skills: ["s-4", "s-9"],
    triggerReason:
      "台风致冷链物流受阻、库存生鲜损毁，已启动并办结贷款展期审批，缓解还款压力",
    source: "外部系统推送",
    status: "已完成",
    stepStatus: "completed",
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
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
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
        <SkillMetadataPopover
          skill={skill}
          isOpen={expanded}
          setIsOpen={onClick}
        >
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

  const isRisk =
    taskCategory?.includes("风险") ||
    taskCategory?.includes("洗钱") ||
    taskCategory?.includes("预警");
  const insight = buildCustomerInsight(customer, {
    taskCategory,
    triggerReason,
    taskName,
  });

  const primaryStyle =
    "px-3 py-1.5 text-[11px] bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg font-bold transition-all shadow-sm cursor-pointer outline-none active:scale-[0.98]";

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
            <div className="w-[360px] bg-white border border-slate-200 shadow-2xl rounded-2xl p-4 text-left cursor-default select-text">
              {/* Header: Weakened ID visual weight */}
              <div className="border-b border-slate-100 pb-2 mb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[14.5px] font-extrabold text-slate-850 truncate">
                      {customer?.name || customerName}
                    </div>
                    <div className="text-[10.5px] font-medium text-slate-400 mt-0.5 flex gap-1 items-center font-mono uppercase tracking-wider">
                      <span>客户号:</span>
                      <span className="font-semibold text-slate-500">
                        {customer?.customerId || "No. ———"}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-[10.5px] font-black ${
                      insight.windowLevel === "高"
                        ? "bg-rose-50 text-rose-700"
                        : insight.windowLevel === "中"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {insight.windowLevel}等级
                  </span>
                </div>
                <div className="mt-2 text-[11px] font-bold text-slate-500">
                  {insight.lifecycleStage}
                </div>
              </div>

              <div className="space-y-3 text-[12px]">
                <div>
                  <div className="text-[10.5px] font-black text-slate-400 mb-1">
                    基础事实
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      ["客户类型", insight.facts.customerType],
                      ["等级", insight.facts.level],
                      ["AUM", insight.facts.aum],
                      ["贷款余额", insight.facts.loanBalance],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-lg bg-slate-50 px-2 py-1.5"
                      >
                        <div className="text-[10px] text-slate-400 font-bold">
                          {label}
                        </div>
                        <div className="mt-0.5 text-[11.5px] text-slate-700 font-extrabold leading-snug">
                          {value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[10.5px] font-black text-slate-400 mb-1">
                    预测判断
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      ["违约率", insight.predictions.defaultRate],
                      ["流失率", insight.predictions.churnRate],
                      ["营销可能", insight.predictions.marketingRate],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-lg border border-slate-100 bg-white px-2 py-1.5 text-center"
                      >
                        <div className="text-[10px] font-bold text-slate-400">
                          {label}
                        </div>
                        <div className="mt-0.5 text-[13px] font-black text-slate-800">
                          {value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  className={`rounded-xl border p-2.5 leading-relaxed ${
                    isRisk
                      ? "bg-rose-50/70 border-rose-100 text-rose-800"
                      : "bg-indigo-50/70 border-indigo-100 text-indigo-900"
                  }`}
                >
                  <div className="font-black text-[10.5px] mb-1">
                    当前事项线索
                  </div>
                  <div className="font-semibold">{insight.facts.keyStatus}</div>
                  <div className="mt-1 text-[11.5px] font-bold opacity-90">
                    {insight.predictions.mainSignal}
                  </div>
                </div>

                <div>
                  <div className="text-[10.5px] font-black text-slate-400 mb-1">
                    AI 建议
                  </div>
                  <ul className="space-y-1 text-[11.5px] text-slate-650 font-semibold leading-relaxed">
                    {insight.aiAdvice.slice(0, 2).map((advice) => (
                      <li key={advice}>• {advice}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3 mt-3 border-t border-slate-100 justify-end flex-wrap">
                {customer ? (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        onViewCustomerDetail(customer);
                        setIsOpen(false);
                      }}
                      className={primaryStyle}
                    >
                      客户详情
                    </button>
                  </>
                ) : (
                  <span className="text-[11px] text-slate-400 italic">
                    暂无该客户详细档案
                  </span>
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
              <span className="text-[10px] text-indigo-600 font-extrabold px-1.5 py-0.5 bg-indigo-50 rounded">
                已选 {event.skills.length}
              </span>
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
                      <p
                        className={`font-semibold ${isConfigured ? "text-indigo-600" : "text-slate-700"} group-hover/item:text-slate-900 truncate`}
                      >
                        {skill.name}
                      </p>
                      <p className="text-[10.5px] text-slate-400 font-medium truncate">
                        {skill.category}
                      </p>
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

type CustomerInsight = {
  isCorporate: boolean;
  lifecycleStage: string;
  windowLevel: "低" | "中" | "高";
  facts: {
    customerType: string;
    level: string;
    aum: string;
    loanBalance: string;
    keyStatus: string;
  };
  predictions: {
    defaultRate: string;
    churnRate: string;
    marketingRate: string;
    mainSignal: string;
  };
  aiAdvice: string[];
  detailFacts: string[];
  valuableData: string[];
};

const buildCustomerInsight = (
  customer: any,
  context: {
    scenario?: string;
    taskCategory?: string;
    triggerReason?: string;
    taskName?: string;
  },
): CustomerInsight => {
  const scenario =
    context.scenario ||
    (context.taskCategory
      ? mapEventCategory(context.taskCategory)
      : "其他事项");
  const customerType = customer?.customerType || "待识别客户";
  // 优先用显式 nature 判定对公/对私；无 nature 时按明确的对私标记推断，
  // 不再把"零售"(行业)误判为对私，避免永辉生活超市一类企业被当成自然人。
  const isCorporate = customer?.nature
    ? customer.nature === "对公"
    : !customerType.includes("个人") &&
      !customerType.includes("私行") &&
      !customerType.includes("高净值") &&
      !customerType.includes("财富客户");
  const isRisk = scenario === "风险预警";
  const isMarketing = scenario === "营销机会";
  const isService = scenario === "客户服务";
  const trigger =
    context.triggerReason || customer?.reasonDesc || context.taskName;

  if (isRisk) {
    return {
      isCorporate,
      lifecycleStage: "阶段4：风险预警 / 高危挽留客户",
      windowLevel: "高",
      facts: {
        customerType,
        level: isCorporate ? "存量授信重点客户" : "高净值风险关注客户",
        aum: isCorporate ? "近30日对公日均 120万" : "AUM 520万，近月下降 18%",
        loanBalance: isCorporate ? "贷款余额 2,000万" : "按揭及信用余额 186万",
        keyStatus: trigger || "贷款临近到期且资金覆盖不足",
      },
      predictions: {
        defaultRate: isCorporate ? "37%" : "18%",
        churnRate: isCorporate ? "24%" : "41%",
        marketingRate: "16%",
        mainSignal: "资金覆盖不足，需优先核实还款安排",
      },
      aiAdvice: [
        "先联系企业财务确认还款资金来源、到账时间和续贷意向。",
        "同步核验近30日流水与可用授信，必要时准备无还本续贷或展期预案。",
      ],
      detailFacts: [
        "CIMS 近30日结算流水下降，日均存款低于到期贷款本金覆盖要求。",
        "征信摘要：当前无逾期，近12个月按期付息，但短期资金压力升高。",
        "涉诉/处罚：未见新增重大司法冻结，需持续监测供应商履约波动。",
        "最近走访：2026-06-10 与财务总监沟通回款周期拉长问题。",
      ],
      valuableData: [
        "授信余额 2,000万，15天内到期，当前日均存款约120万。",
        "近3个月主要回款客户付款周期由45天拉长至62天。",
        "客户履约意愿仍较好，历史贷款本息均按期归还。",
      ],
    };
  }

  if (isMarketing) {
    return {
      isCorporate,
      lifecycleStage: "阶段3：成熟价值客户（经营期）",
      windowLevel: "中",
      facts: {
        customerType,
        level: isCorporate ? "高价值经营客户" : "财富/私行潜力客户",
        aum: isCorporate ? "近6月日均存款 680万" : "AUM 800万，资金刚赎回",
        loanBalance: isCorporate ? "无有效对公授信" : "贷款余额 0",
        keyStatus: trigger || "出现可转化营销窗口",
      },
      predictions: {
        defaultRate: "6%",
        churnRate: "14%",
        marketingRate: "72%",
        mainSignal: "资金稳定且产品空白，适合转化授信/财富产品",
      },
      aiAdvice: [
        "以客户近期资金变化为切入点，先给出低门槛产品建议。",
        "准备同业对比、收益测算和一页式产品方案，提高触达转化率。",
      ],
      detailFacts: [
        "存款/理财：资金留存稳定，近一周有大额资金流入或产品到期。",
        "产品贡献：基础结算贡献稳定，交叉销售空间较大。",
        "历史营销记录：客户对收益稳健、流程简单的产品接受度更高。",
      ],
      valuableData: [
        "预计转化价值 35-80万授信或 300-500万资产配置。",
        "适合产品：流动资金贷、现金管理、固收+、大额存单。",
        "营销时机：资金到账/产品到期后48小时内触达效果最佳。",
      ],
    };
  }

  return {
    isCorporate,
    lifecycleStage: isService
      ? "阶段2：新开户 / 激活客户（培育期）"
      : "阶段3：成熟价值客户（经营期）",
    windowLevel: isService ? "中" : "低",
    facts: {
      customerType,
      level: isCorporate ? "存量维护客户" : "常规维护客户",
      aum: isCorporate ? "近30日对公日均 210万" : "AUM 86万",
      loanBalance: isCorporate ? "授信余额 500万" : "贷款余额 32万",
      keyStatus: trigger || "需要完成客户服务或台账维护",
    },
    predictions: {
      defaultRate: "9%",
      churnRate: isService ? "23%" : "12%",
      marketingRate: "38%",
      mainSignal: isService
        ? "服务体验会影响留存，需要及时响应"
        : "常规维护窗口",
    },
    aiAdvice: [
      "先完成客户服务动作，避免因流程延迟影响体验。",
      "处理结束后沉淀服务记录，作为后续经营和交叉营销依据。",
    ],
    detailFacts: [
      "账户状态正常，未见冻结、止付等异常标记。",
      "服务记录：近30日有系统维护、资料补录或联系方式更新需求。",
      "客户偏好：更倾向微信/企微沟通，电话需提前预约。",
    ],
    valuableData: [
      "维护优先级：中，建议在当前工作日内完成闭环。",
      "潜在机会：服务完成后可顺带确认结算、代发或理财需求。",
      "满意度风险：若超过48小时未处理，投诉/流失概率上升。",
    ],
  };
};

function DroppableEventCard({
  event,
  onContextMenu,
  onRemoveSkill,
  onAddSkill,
  onPrimaryAction,
  onOpenDetail,
  onViewCustomerDetail,
}: {
  event: AppEvent;
  onContextMenu: (e: React.MouseEvent, id: string) => void;
  onRemoveSkill: (eventId: string, skillId: string) => void;
  onAddSkill: (eventId: string, skillId: string) => void;
  onPrimaryAction: (event: AppEvent, actionLabel: string) => void;
  onOpenDetail: (eventId: string) => void;
  onViewCustomerDetail: (customer: any) => void;
  key?: React.Key;
}) {
  const { isOver, setNodeRef } = useDroppable({
    id: event.id,
    data: { type: "event" },
  });

  const customer = useMemo(() => findEventCustomer(event), [event]);

  const severityStyles = useMemo(() => {
    const textToSearch =
      `${event.priority} ${event.category} ${event.taskName} ${event.triggerReason || ""}`.toLowerCase();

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
      !isSevere &&
      (event.priority === "Medium" ||
        textToSearch.includes("提醒") ||
        textToSearch.includes("沟通") ||
        textToSearch.includes("反馈") ||
        textToSearch.includes("还款") ||
        textToSearch.includes("到期"));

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

  const workflow = useMemo(() => resolveWorkflow(event), [event]);
  const actionState = useMemo(
    () => getEventActionState(event, workflow),
    [event, workflow],
  );
  const eventStatus = inferEventStatus(event);
  const eventSource = getEventSource(event);
  const boundSkills = event.skills
    .map((id) => MOCK_SKILLS.find((s) => s.id === id))
    .filter(Boolean) as Skill[];
  const recommendedSkills = workflow.currentStep.recommendedSkillIds
    .map((id) => MOCK_SKILLS.find((s) => s.id === id))
    .filter(Boolean) as Skill[];
  const actionClass =
    actionState.tone === "success"
      ? "bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600 cursor-pointer"
      : actionState.tone === "warning"
        ? "bg-amber-500 hover:bg-amber-600 text-white border-amber-500 cursor-pointer"
        : actionState.tone === "muted"
          ? "bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed"
          : "bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-600 cursor-pointer active:scale-[0.98]";

  return (
    <div
      ref={setNodeRef}
      onClick={() => onOpenDetail(event.id)}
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
      className={`bg-white rounded-xl border ${
        isOver
          ? "border-indigo-500 ring-2 ring-indigo-100"
          : "border-slate-200/80"
      } p-4 flex flex-col gap-3.5 shadow-xs hover:shadow-md transition-all relative overflow-hidden cursor-grab active:cursor-grabbing group`}
    >
      {/* ========================================================= */}
      {/* 第一优先级区 (Hero Zone：任务、客户、原因、大按钮) */}
      {/* ========================================================= */}
      <div className="flex items-start justify-between gap-4 pl-1.5">
        <div className="min-w-0 flex-1">
          {/* 第一行：优先级Badge + 事项名称 */}
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-extrabold ${
                event.priority === "High"
                  ? "bg-rose-50 text-rose-700 border border-rose-150"
                  : event.priority === "Medium"
                    ? "bg-amber-50 text-amber-700 border border-amber-150"
                    : "bg-blue-50 text-blue-700 border border-blue-150"
              }`}
            >
              {getPriorityLabel(event.priority)}
            </span>
            <h3 className="text-[17px] font-black text-slate-900 leading-snug tracking-tight truncate">
              {event.taskName}
            </h3>
          </div>

          {/* 第二行：关联对象(强视觉锚点) + 状态时间 */}
          <div className="mt-2 flex items-center gap-2 flex-wrap">
            <CustomerQuickCardPopover
              customerName={event.targetObj}
              customer={customer}
              onViewCustomerDetail={onViewCustomerDetail}
              triggerReason={event.triggerReason}
              taskCategory={event.category}
              taskName={event.taskName}
            >
              <button
                className="max-w-full inline-flex items-center gap-1.5 rounded-md bg-indigo-50/70 px-2 py-0.5 text-[12.5px] font-extrabold text-indigo-700 hover:bg-indigo-100 transition-colors outline-none cursor-pointer"
                title="查看客户快捷卡片"
              >
                <User className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span className="truncate">{event.targetObj}</span>
              </button>
            </CustomerQuickCardPopover>

            <span className="text-slate-300">|</span>

            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
              <span className="text-slate-600">{eventStatus}</span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {event.time}
              </span>
            </div>
          </div>
        </div>

        {/* 右侧主操作按钮：绝对吸右，高度居中对齐头部 */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (!actionState.disabled)
              onPrimaryAction(event, actionState.label);
          }}
          disabled={actionState.disabled}
          className={`shrink-0 mt-0.5 flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-[13px] font-extrabold shadow-xs hover:shadow-sm transition-all border select-none ${actionClass}`}
          title={actionState.title}
        >
          {actionState.label === "执行中" ? (
            <Clock className="w-3.5 h-3.5 shrink-0 animate-pulse" />
          ) : actionState.label === "审核结果" ? (
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <Play className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>{actionState.label}</span>
        </button>
      </div>

      {/* 触发原因：作为 P1 的上下文直接贴在下方，去除生硬边框，改用轻柔微圆角背景 */}
      <div
        className={`ml-1.5 rounded-lg px-3 py-2 flex items-start gap-2 text-xs leading-relaxed ${severityStyles.bgClass}`}
      >
        <AlertCircle
          className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${severityStyles.iconClass}`}
        />
        <div className="flex-1 min-w-0">
          <span className="font-extrabold mr-1.5 opacity-90">触发原因：</span>
          <span className="font-medium">
            {event.triggerReason ||
              "命中关注事项生成规则，已进入客户经理工作台待处理。"}
          </span>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 第二/三优先级区：当前步骤在前，进度与来源弱化 */}
      {/* ========================================================= */}
      <div className="ml-1.5 flex items-center flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-400 font-medium pt-0.5">
        <div className="min-w-0 max-w-full">
          当前步骤{" "}
          <span
            className={`mr-1 rounded px-1.5 py-0.5 text-[10px] font-extrabold ${
              workflow.currentStep.type === "AI 处理"
                ? "bg-indigo-50 text-indigo-700"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            {workflow.currentStep.type}
          </span>
          <span className="font-bold text-slate-700">
            {workflow.currentStep.name}
          </span>
        </div>
        <span className="text-slate-200">|</span>
        <div>
          进度{" "}
          <span className="font-bold text-slate-600">
            {workflow.currentIndex}/{workflow.totalSteps}
          </span>
        </div>
        <span className="text-slate-200">|</span>
        <div>
          来源 <span className="font-bold text-slate-600">{eventSource}</span>
        </div>
        <span className="text-slate-200">|</span>
        <div>
          场景{" "}
          <span className="font-bold text-slate-600">{workflow.scenario}</span>
        </div>
      </div>

      {/* Skill 配置区：置底独立一行，不抢事项主体信息 */}
      <div className="ml-1.5 border-t border-slate-100 pt-2.5 flex items-center gap-2 min-w-0 flex-wrap">
        <div className="text-[11px] text-slate-400 font-extrabold flex items-center gap-1 shrink-0">
          <Zap className="w-3.5 h-3.5 text-indigo-500" />
          {boundSkills.length > 0 ? "已绑定 Skill" : "推荐 Skill"}
        </div>

        <div className="flex items-center gap-1.5 min-w-0 flex-wrap flex-1">
          {(boundSkills.length > 0 ? boundSkills : recommendedSkills)
            .slice(0, 4)
            .map((skill) => {
              const isBound = event.skills.includes(skill.id);
              return (
                <span
                  key={skill.id}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11.5px] font-bold ${
                    isBound
                      ? "bg-indigo-50 text-indigo-700 border border-indigo-150"
                      : "bg-slate-100 text-slate-600 border border-slate-200"
                  }`}
                  title={skill.metadata}
                >
                  {skill.name}
                  {isBound && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveSkill(event.id, skill.id);
                      }}
                      className="text-indigo-400 hover:text-indigo-700 cursor-pointer"
                      title="取消此 Skill"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  )}
                </span>
              );
            })}

          {boundSkills.length === 0 && recommendedSkills.length === 0 && (
            <span className="text-[11.5px] text-slate-400 font-semibold italic">
              当前步骤暂无默认 Skill，可手动选择
            </span>
          )}

          {boundSkills.length > 4 && (
            <span className="text-[10px] font-extrabold text-indigo-600 bg-indigo-100 px-1.5 py-0.5 rounded-full">
              +{boundSkills.length - 4}
            </span>
          )}
        </div>

        <SkillManagerPopover
          event={event}
          onAddSkill={onAddSkill}
          onRemoveSkill={onRemoveSkill}
        >
          <button className="text-[11.5px] text-indigo-600 hover:text-indigo-800 font-black cursor-pointer shrink-0">
            配置 Skill
          </button>
        </SkillManagerPopover>
      </div>

      {isOver && (
        <div className="absolute inset-0 bg-indigo-50/80 backdrop-blur-[1px] flex items-center justify-center z-10 text-indigo-600 font-bold text-sm">
          松开以应用此 Skill
        </div>
      )}
    </div>
  );
}

function EventDetailDrawer({
  event,
  onClose,
  onPrimaryAction,
  onOpenAudit,
  onViewCustomerDetail,
}: {
  event: AppEvent;
  onClose: () => void;
  onPrimaryAction: (event: AppEvent, actionLabel: string) => void;
  onOpenAudit: (event: AppEvent) => void;
  onViewCustomerDetail: (customer: any) => void;
}) {
  const workflow = resolveWorkflow(event);
  const actionState = getEventActionState(event, workflow);
  const eventStatus = inferEventStatus(event);
  const eventSource = getEventSource(event);
  const customer = findEventCustomer(event);
  const boundSkills = event.skills
    .map((id) => MOCK_SKILLS.find((s) => s.id === id))
    .filter(Boolean) as Skill[];
  const recommendedSkills = workflow.currentStep.recommendedSkillIds
    .map((id) => MOCK_SKILLS.find((s) => s.id === id))
    .filter(Boolean) as Skill[];
  const displayedSkills =
    boundSkills.length > 0 ? boundSkills : recommendedSkills;
  const customerInsight = buildCustomerInsight(customer, {
    scenario: workflow.scenario,
    taskCategory: event.category,
    triggerReason: event.triggerReason,
    taskName: event.taskName,
  });
  const hasFailure = event.stepStatus === "failed";

  const stepLabel = (index: number) => {
    if (index + 1 < workflow.currentIndex) return "已完成";
    if (index + 1 === workflow.currentIndex) return eventStatus;
    return "未开始";
  };

  const getStepResultSummary = (step: WorkflowStep, index: number) => {
    const stepNo = index + 1;
    const isPastStep = stepNo < workflow.currentIndex;
    const isCurrentStep = stepNo === workflow.currentIndex;
    const skillNames = step.recommendedSkillIds
      .map((skillId) => MOCK_SKILLS.find((skill) => skill.id === skillId)?.name)
      .filter(Boolean)
      .slice(0, 2)
      .join("、");
    const resultText = `${step.name}：AI 基于${event.targetObj}的${workflow.scenario}上下文、触发原因与${skillNames || "当前步骤配置"}生成判断摘要，建议继续围绕「${event.triggerReason || event.taskName}」推进处理。`;

    if (isPastStep) {
      return {
        status: "已生成",
        text: resultText,
      };
    }
    if (isCurrentStep && event.stepStatus === "result_ready") {
      return {
        status: "待审核",
        text: `${resultText} 当前结果待审核，审核通过后将沉淀为本步骤正式结果。`,
      };
    }
    if (isCurrentStep && event.stepStatus === "running") {
      return {
        status: "生成中",
        text: "当前步骤正在后台执行，AI Mate 不展示执行过程，完成后将在此生成结果摘要。",
      };
    }
    if (isCurrentStep && event.stepStatus === "failed") {
      return {
        status: "执行失败",
        text: "上次执行失败：客户流水数据暂不可用，请重新执行当前步骤。",
      };
    }
    return {
      status: "暂无 AI 结果",
      text: "该步骤尚未开始或尚未执行，因此暂不展示 AI 生成结果。",
    };
  };

  const actionClass =
    actionState.tone === "success"
      ? "bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600"
      : actionState.tone === "warning"
        ? "bg-amber-500 hover:bg-amber-600 text-white border-amber-500"
        : actionState.tone === "muted"
          ? "bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed"
          : "bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-600";

  return (
    <div className="absolute inset-0 z-[60] flex justify-end">
      <div
        className="absolute inset-0 bg-slate-950/30 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <aside className="relative h-full w-full max-w-[780px] bg-slate-50 shadow-2xl border-l border-slate-200 animate-in slide-in-from-right duration-200 flex flex-col">
        <div className="px-6 py-4 bg-white border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-extrabold text-slate-400">
              <span>事项详情</span>
              <span className="text-slate-300">/</span>
              <span>{eventSource}</span>
            </div>
            <h2 className="mt-1 text-[20px] font-black text-slate-900 leading-tight">
              {event.taskName}
            </h2>
            <div className="mt-2 flex items-center gap-2 flex-wrap text-[12px] font-bold text-slate-500">
              <span className="rounded-md bg-indigo-50 px-2 py-1 text-indigo-700">
                {event.targetObj}
              </span>
              <span>{eventStatus}</span>
              <span>建议处理：{event.time}</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700"
            title="关闭"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h3 className="text-[14px] font-black text-slate-800">
                  事项概览
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
                  <b className="text-slate-800">触发原因：</b>
                  {event.triggerReason ||
                    "命中关注事项生成规则，已进入客户经理工作台待处理。"}
                </p>
                <div className="mt-3 flex flex-wrap gap-2 text-[11.5px] font-bold">
                  <span className="rounded-full bg-rose-50 px-2.5 py-1 text-rose-700">
                    优先级：{getPriorityLabel(event.priority)}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
                    场景：{workflow.scenario}
                  </span>
                </div>
              </div>
              <div className="shrink-0 flex flex-col gap-2">
                <button
                  onClick={() => {
                    if (!actionState.disabled)
                      onPrimaryAction(event, actionState.label);
                  }}
                  disabled={actionState.disabled}
                  className={`px-4 py-2.5 rounded-xl border text-[13px] font-extrabold shadow-sm ${actionClass}`}
                  title={actionState.title}
                >
                  {actionState.label === "审核结果"
                    ? "审核结果"
                    : actionState.label}
                </button>
                {hasFailure && (
                  <button className="px-4 py-2 rounded-xl border border-rose-100 bg-rose-50 text-[12px] font-extrabold text-rose-700">
                    查看失败记录
                  </button>
                )}
              </div>
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-[14px] font-black text-slate-800">
                完整步骤流
              </h3>
              <span className="text-[11px] font-extrabold text-slate-400">
                当前 {workflow.currentIndex}/{workflow.totalSteps}
              </span>
            </div>
            <div className="mt-4 space-y-3">
              {workflow.steps.map((step, index) => {
                const isCurrent = index + 1 === workflow.currentIndex;
                const isDone = index + 1 < workflow.currentIndex;
                return (
                  <div
                    key={step.name}
                    className={`flex gap-3 rounded-xl border p-3 ${
                      isCurrent
                        ? "border-indigo-200 bg-indigo-50/60"
                        : isDone
                          ? "border-emerald-100 bg-emerald-50/40"
                          : "border-slate-200 bg-slate-50/60"
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-black ${
                        isDone
                          ? "bg-emerald-500 text-white"
                          : isCurrent
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-200 text-slate-500"
                      }`}
                    >
                      {index + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[13px] font-black text-slate-800">
                          {step.name}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10.5px] font-extrabold ${
                            step.type === "AI 处理"
                              ? "bg-indigo-100 text-indigo-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {step.type}
                        </span>
                        {step.required && (
                          <span className="rounded px-1.5 py-0.5 text-[10.5px] font-extrabold bg-rose-50 text-rose-600 border border-rose-100">
                            必做
                          </span>
                        )}
                        <span className="text-[11px] font-bold text-slate-400">
                          {stepLabel(index)}
                        </span>
                      </div>
                      {step.desc && (
                        <p className="mt-1.5 text-[11.5px] text-slate-500 leading-relaxed">
                          {step.desc}
                        </p>
                      )}
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {step.recommendedSkillIds.slice(0, 3).map((skillId) => {
                          const skill = MOCK_SKILLS.find(
                            (s) => s.id === skillId,
                          );
                          if (!skill) return null;
                          return (
                            <span
                              key={skill.id}
                              className="rounded-md bg-white border border-slate-200 px-2 py-1 text-[11px] font-bold text-slate-600"
                            >
                              {skill.name}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-[14px] font-black text-slate-800">
                    关联对象
                  </h3>
                  <div className="mt-1 text-[13px] font-black text-slate-900">
                    {customer?.name || event.targetObj}
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-black ${
                    customerInsight.windowLevel === "高"
                      ? "bg-rose-50 text-rose-700"
                      : customerInsight.windowLevel === "中"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {customerInsight.windowLevel}等级
                </span>
              </div>

              <div className="mt-3 space-y-3 text-[12px] text-slate-600">
                <div>
                  <div className="text-[11px] font-black text-slate-400 mb-1">
                    完整详情信息 / 客观与软信息
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      ["客户号", customer?.customerId || "暂未匹配"],
                      ["客户类型", customerInsight.facts.customerType],
                      ["客户等级", customerInsight.facts.level],
                      ["生命周期", customerInsight.lifecycleStage],
                      ["AUM", customerInsight.facts.aum],
                      ["贷款余额", customerInsight.facts.loanBalance],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-lg bg-slate-50 px-2 py-1.5"
                      >
                        <div className="text-[10px] text-slate-400 font-bold">
                          {label}
                        </div>
                        <div className="mt-0.5 font-extrabold text-slate-700 leading-snug">
                          {value}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 rounded-xl bg-slate-50 p-3 leading-relaxed">
                    {customerInsight.detailFacts.slice(0, 3).map((item) => (
                      <div key={item}>• {item}</div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-black text-slate-400 mb-1">
                    透视与推断信息
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      ["违约可能性", customerInsight.predictions.defaultRate],
                      ["流失可能性", customerInsight.predictions.churnRate],
                      ["营销可能性", customerInsight.predictions.marketingRate],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-lg border border-slate-100 bg-white px-2 py-1.5 text-center"
                      >
                        <div className="text-[10px] text-slate-400 font-bold">
                          {label}
                        </div>
                        <div className="mt-0.5 text-[13px] font-black text-slate-800">
                          {value}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 rounded-xl bg-indigo-50 p-3 leading-relaxed text-indigo-900">
                    <div className="font-black mb-1">
                      {customerInsight.predictions.mainSignal}
                    </div>
                    {customerInsight.valuableData.slice(0, 3).map((item) => (
                      <div key={item}>• {item}</div>
                    ))}
                  </div>
                  <div className="mt-2 rounded-xl bg-amber-50 p-3 leading-relaxed text-amber-900">
                    <div className="font-black mb-1">AI 策略与话术</div>
                    {customerInsight.aiAdvice.map((item) => (
                      <div key={item}>• {item}</div>
                    ))}
                  </div>
                </div>
              </div>

              {customer && (
                <button
                  onClick={() => onViewCustomerDetail(customer)}
                  className="mt-3 text-[12px] font-extrabold text-indigo-600 hover:text-indigo-800"
                >
                  查看客户详情
                </button>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <h3 className="text-[14px] font-black text-slate-800">
                结果汇总
              </h3>
              <div className="mt-3 space-y-2">
                {workflow.steps.map((step, index) => {
                  const result = getStepResultSummary(step, index);
                  const hasResult =
                    result.status === "已生成" || result.status === "待审核";
                  return (
                    <div
                      key={step.name}
                      className={`rounded-xl border px-3 py-2.5 text-[12px] leading-relaxed ${
                        hasResult
                          ? "border-indigo-100 bg-indigo-50/70 text-indigo-900"
                          : result.status === "执行失败"
                            ? "border-rose-100 bg-rose-50 text-rose-800"
                            : "border-slate-200 bg-slate-50 text-slate-500"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-black text-slate-800 truncate">
                          步骤 {index + 1}：{step.name}
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-extrabold ${
                            hasResult
                              ? "bg-indigo-100 text-indigo-700"
                              : result.status === "执行失败"
                                ? "bg-rose-100 text-rose-700"
                                : "bg-slate-200 text-slate-500"
                          }`}
                        >
                          {result.status}
                        </span>
                      </div>
                      <div className="mt-1">{result.text}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <h3 className="text-[14px] font-black text-slate-800">处理记录</h3>
            <div className="mt-3 space-y-3">
              {[
                {
                  time: "今日 09:02",
                  text: `事项由${eventSource}生成，命中场景「${workflow.scenario}」。`,
                },
                {
                  time: "今日 09:08",
                  text: `进入步骤「${workflow.currentStep.name}」，当前状态为「${eventStatus}」。`,
                },
                {
                  time: "今日 09:12",
                  text:
                    displayedSkills.length > 0
                      ? `已配置 Skill：${displayedSkills.map((skill) => skill.name).join("、")}。`
                      : "当前步骤暂无 Skill 配置记录。",
                },
              ].map((record) => (
                <div key={record.time} className="flex gap-3 text-[12.5px]">
                  <div className="w-20 shrink-0 font-bold text-slate-400">
                    {record.time}
                  </div>
                  <div className="flex-1 text-slate-600">{record.text}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}

/** 生成当前 AI 步骤的执行结果摘要，用于「审核结果」弹窗展示 */
const describeCurrentStepResult = (event: AppEvent): string => {
  const wf = resolveWorkflow(event);
  const step = wf.currentStep;
  const skillIds = event.skills.length
    ? event.skills
    : step.recommendedSkillIds;
  const skillNames = skillIds
    .map((id) => MOCK_SKILLS.find((s) => s.id === id)?.name)
    .filter(Boolean)
    .slice(0, 3)
    .join("、");
  return `AI 已基于「${event.targetObj}」的${wf.scenario}上下文与触发原因，调用${
    skillNames || "当前步骤配置 Skill"
  } 完成【${step.name}】。请审核以下结果，确认无误后将进入下一步。`;
};

type StepActionMode = "audit" | "feedback";
type StepActionState = { event: AppEvent; mode: StepActionMode } | null;
type FeedbackOutcome = "done" | "followUp" | "defer";

function StepActionModal({
  state,
  onClose,
  onConfirmAudit,
  onConfirmFeedback,
}: {
  state: StepActionState;
  onClose: () => void;
  onConfirmAudit: (event: AppEvent) => void;
  onConfirmFeedback: (
    event: AppEvent,
    payload: { text: string; outcome: FeedbackOutcome },
  ) => void;
}) {
  const [feedbackText, setFeedbackText] = useState("");
  const [outcome, setOutcome] = useState<FeedbackOutcome>("done");

  useEffect(() => {
    if (state?.mode === "feedback") {
      setFeedbackText("");
      setOutcome("done");
    }
  }, [state]);

  if (!state) return null;
  const { event, mode } = state;
  const wf = resolveWorkflow(event);
  const nextStep = wf.steps[wf.currentIndex] || null; // currentIndex 为 1-based，下一个即 steps[currentIndex]
  const boundSkills = (
    event.skills.length ? event.skills : wf.currentStep.recommendedSkillIds
  )
    .map((id) => MOCK_SKILLS.find((s) => s.id === id))
    .filter(Boolean) as Skill[];

  const outcomeOptions: {
    value: FeedbackOutcome;
    label: string;
    desc: string;
  }[] = [
    {
      value: "done",
      label: "办结并归档",
      desc: "完成本轮处理，事项进入历史留痕",
    },
    { value: "followUp", label: "继续跟进", desc: "已联系客户，仍需后续推进" },
    { value: "defer", label: "暂缓处理", desc: "暂时搁置，稍后再处理" },
  ];

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative w-full max-w-[520px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[16px] font-black text-slate-900">
              {mode === "audit" ? "AI 执行结果审核" : "更新处理进展"}
            </h3>
            <p className="mt-0.5 text-[12px] font-bold text-slate-500 truncate">
              {event.taskName}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 shrink-0"
            title="关闭"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 overflow-y-auto space-y-3">
          <div className="flex items-center gap-2 flex-wrap text-[11.5px] font-bold">
            <span className="rounded px-1.5 py-0.5 bg-indigo-50 text-indigo-700">
              步骤 {wf.currentIndex}/{wf.totalSteps}
            </span>
            <span className="text-slate-800">{wf.currentStep.name}</span>
            <span
              className={`rounded px-1.5 py-0.5 ${
                wf.currentStep.type === "AI 处理"
                  ? "bg-indigo-100 text-indigo-700"
                  : "bg-emerald-100 text-emerald-700"
              }`}
            >
              {wf.currentStep.type}
            </span>
          </div>

          {mode === "audit" ? (
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-3.5 text-[12.5px] leading-relaxed text-indigo-900">
              <div className="font-black text-[11px] mb-1.5 uppercase tracking-wider text-indigo-500">
                本次执行结果
              </div>
              <p>{describeCurrentStepResult(event)}</p>
              {boundSkills.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {boundSkills.slice(0, 3).map((s) => (
                    <span
                      key={s.id}
                      className="rounded-md bg-white border border-indigo-100 px-2 py-0.5 text-[11px] font-bold text-slate-600"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
              <div>
                <label className="text-[11.5px] font-black text-slate-500 uppercase tracking-wider">
                  处理结果 / 客户反馈
                </label>
                <textarea
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  rows={4}
                  placeholder="请填写本次线下处理的结果、客户反馈与后续安排…"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-[12.5px] leading-relaxed text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 resize-none"
                />
              </div>
              <div>
                <label className="text-[11.5px] font-black text-slate-500 uppercase tracking-wider">
                  处理结论
                </label>
                <div className="mt-1.5 grid grid-cols-1 gap-1.5">
                  {outcomeOptions.map((opt) => (
                    <label
                      key={opt.value}
                      className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 cursor-pointer transition-colors ${
                        outcome === opt.value
                          ? "border-indigo-400 bg-indigo-50/60"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="feedback-outcome"
                        checked={outcome === opt.value}
                        onChange={() => setOutcome(opt.value)}
                        className="mt-0.5 text-indigo-600 focus:ring-indigo-500"
                      />
                      <div className="min-w-0">
                        <div className="text-[12.5px] font-bold text-slate-800">
                          {opt.label}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {opt.desc}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </>
          )}

          {nextStep && (
            <div className="rounded-lg bg-slate-50 px-3 py-2 text-[11.5px] text-slate-500">
              确认后将进入下一步：
              <span className="font-bold text-slate-700">{nextStep.name}</span>
              （{nextStep.type}）
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-3.5 py-2 rounded-lg text-[12.5px] font-bold text-slate-600 hover:bg-slate-100"
          >
            取消
          </button>
          {mode === "audit" ? (
            <button
              onClick={() => onConfirmAudit(event)}
              className="px-4 py-2 rounded-lg text-[12.5px] font-extrabold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              确认结果，进入下一步
            </button>
          ) : (
            <button
              onClick={() =>
                onConfirmFeedback(event, { text: feedbackText, outcome })
              }
              className="px-4 py-2 rounded-lg text-[12.5px] font-extrabold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              提交反馈
            </button>
          )}
        </div>
      </div>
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
  const [eventTimeView, setEventTimeView] = useState<"今日" | "本周">("今日");
  const [eventCategoryFilter, setEventCategoryFilter] = useState("全部分类");
  const [eventStatusFilter, setEventStatusFilter] = useState<
    "全部状态" | EventStatus
  >("全部状态");
  const [isMoreFiltersOpen, setIsMoreFiltersOpen] = useState(false);
  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");
  const [isCreateEventOpen, setIsCreateEventOpen] = useState(false);
  const [isHistoryPageOpen, setIsHistoryPageOpen] = useState(false);
  const [newEventDraft, setNewEventDraft] = useState({
    taskName: "",
    targetObj: "",
    category: "风险预警",
    time: "今日 17:00",
    priority: "Medium" as AppEvent["priority"],
  });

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
        const incomingEvent: AppEvent = {
          ...e.detail,
          source: e.detail.source || "AI Mate 自然语言创建",
          status: e.detail.status || "待处理",
          stepStatus: e.detail.stepStatus || "not_started",
        };
        setEvents((prev) => {
          if (prev.some((ev) => ev.id === incomingEvent.id)) return prev;
          return [incomingEvent, ...prev];
        });
        showToast(`已成功联动：【${incomingEvent.taskName}】已置入待办列表！`);
      }
    };
    window.addEventListener("add_global_event" as any, handleGlobalAddEvent);
    return () => {
      window.removeEventListener(
        "add_global_event" as any,
        handleGlobalAddEvent,
      );
    };
  }, []);

  const [selectedDetailCustomer, setSelectedDetailCustomer] = useState<
    any | null
  >(null);
  const [selectedDetailEventId, setSelectedDetailEventId] = useState<
    string | null
  >(null);
  const [eventContextMenu, setEventContextMenu] = useState<{
    x: number;
    y: number;
    id: string;
  } | null>(null);

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "info" | "warning";
  } | null>(null);

  const showToast = (
    message: string,
    type: "success" | "info" | "warning" = "success",
  ) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // 步骤动作弹窗：审核结果 / 更新进展（确认后再推进步骤）
  const [stepActionModal, setStepActionModal] = useState<StepActionState>(null);

  const handleConfirmAudit = (event: AppEvent) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== event.id) return ev;
        const wf = resolveWorkflow(ev);
        const nextIndex = wf.currentIndex + 1;
        if (nextIndex > wf.totalSteps) {
          return { ...ev, status: "已完成", stepStatus: "completed" };
        }
        const nextStep = wf.steps[nextIndex - 1];
        const nextIsOffline = nextStep?.type === "线下处理";
        return {
          ...ev,
          currentStepIndex: nextIndex,
          status: nextIsOffline ? "待反馈" : "待处理",
          stepStatus: nextIsOffline ? "feedback" : "not_started",
        };
      }),
    );
    setStepActionModal(null);
    showToast("AI 结果已确认，事项进入下一步", "success");
  };

  const handleConfirmFeedback = (
    event: AppEvent,
    { text, outcome }: { text: string; outcome: FeedbackOutcome },
  ) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== event.id) return ev;
        if (outcome === "done") {
          return { ...ev, status: "已完成", stepStatus: "completed" };
        }
        if (outcome === "followUp") {
          return { ...ev, status: "后续跟进", stepStatus: "offline_pending" };
        }
        return { ...ev, status: "已暂缓", stepStatus: "offline_pending" };
      }),
    );
    setStepActionModal(null);
    const msg =
      outcome === "done"
        ? "已记录反馈并完成事项闭环"
        : outcome === "followUp"
          ? "已记录反馈，事项转为后续跟进"
          : "已记录反馈，事项已暂缓";
    const tail = text.trim()
      ? `：${text.trim().slice(0, 30)}${text.trim().length > 30 ? "…" : ""}`
      : "";
    showToast(`${msg}${tail}`, "success");
  };

  const eventQueueTabs = [
    "立即处理",
    "今日关注",
    "待反馈",
    "后续跟进",
  ] as const;
  type EventQueueTab = (typeof eventQueueTabs)[number];
  const [activeEventQueueTab, setActiveEventQueueTab] =
    useState<EventQueueTab>("立即处理");
  const selectedDetailEvent =
    events.find((event) => event.id === selectedDetailEventId) || null;

  const handleAddSkillToEvent = (eventId: string, skillId: string) => {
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
    const s = MOCK_SKILLS.find((x) => x.id === skillId);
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
    const s = MOCK_SKILLS.find((x) => x.id === skillId);
    if (s) {
      showToast(`已将 AI 技能【${s.name}】从执行计划中撤除`, "warning");
    }
  };

  const handleArchiveEvent = (eventId: string) => {
    setEvents((prev) =>
      prev.map((ev) => (ev.id === eventId ? { ...ev, status: "已完成" } : ev)),
    );
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const createdEvent: AppEvent = {
      id: `manual-${Date.now()}`,
      time: newEventDraft.time,
      targetObj: newEventDraft.targetObj || "待补充关联对象",
      taskName: newEventDraft.taskName || "未命名关注事项",
      category: newEventDraft.category,
      priority: newEventDraft.priority,
      skills: [],
      status: "待处理",
      source: "用户手动表单创建",
      stepStatus: "not_started",
      currentStepIndex: 1,
      triggerReason: "客户经理手动创建，已进入首页工作队列等待处理。",
    };
    setEvents((prev) => [createdEvent, ...prev]);
    setIsCreateEventOpen(false);
    setEventTimeView(createdEvent.time.includes("今日") ? "今日" : "本周");
    setEventCategoryFilter("全部分类");
    setEventStatusFilter("全部状态");
    setNewEventDraft({
      taskName: "",
      targetObj: "",
      category: "风险预警",
      time: "今日 17:00",
      priority: "Medium",
    });
    showToast(`已创建关注事项【${createdEvent.taskName}】`);
  };

  const handlePrimaryAction = (event: AppEvent, actionLabel: string) => {
    if (actionLabel === "执行" || actionLabel === "重新执行") {
      const workflow = resolveWorkflow(event);
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === event.id
            ? {
                ...ev,
                status: "执行中",
                stepStatus: "running",
                currentStepIndex: workflow.currentIndex,
              }
            : ev,
        ),
      );
      showToast(`已开始后台执行【${workflow.currentStep.name}】`, "info");

      window.setTimeout(() => {
        setEvents((prev) =>
          prev.map((ev) =>
            ev.id === event.id
              ? {
                  ...ev,
                  status: "待审核 AI 结果",
                  stepStatus: "result_ready",
                  currentStepIndex: workflow.currentIndex,
                }
              : ev,
          ),
        );
        if (onAddReminder) {
          onAddReminder(
            `待审核 AI 结果：${event.taskName}`,
            "Skill 已生成结果，请在关注事项卡片中审核。",
            event.targetObj,
          );
        }
        showToast(`Skill 已生成结果，请审核【${event.taskName}】`, "success");
      }, 1400);
      return;
    }

    if (actionLabel === "审核结果") {
      // 先弹窗展示本次 AI 执行结果，用户确认后再推进到下一步
      setStepActionModal({ event, mode: "audit" });
      return;
    }

    if (actionLabel === "记录处理结果") {
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === event.id
            ? { ...ev, status: "待反馈", stepStatus: "feedback" }
            : ev,
        ),
      );
      showToast(`已记录线下处理结果，等待更新客户反馈`, "success");
      return;
    }

    if (actionLabel === "更新进展") {
      // 先弹窗让用户反馈线下处理结果，提交后再推进 / 办结 / 暂缓
      setStepActionModal({ event, mode: "feedback" });
      return;
    }

    if (actionLabel === "查看记录") {
      showToast(`已打开【${event.taskName}】处理记录摘要`, "info");
    }
  };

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
      立即处理: [],
      今日关注: [],
      待反馈: [],
      后续跟进: [],
    };

    const filtered = events.filter((evt) => {
      const matchSearch =
        evt.targetObj.toLowerCase().includes(eventsSearch.toLowerCase()) ||
        evt.taskName.toLowerCase().includes(eventsSearch.toLowerCase()) ||
        (evt.triggerReason || "")
          .toLowerCase()
          .includes(eventsSearch.toLowerCase());

      let matchDate = true;
      if (eventTimeView === "今日") {
        matchDate =
          evt.time.includes("今日") ||
          evt.time.includes("10:00") ||
          evt.time.includes("11:30") ||
          evt.time.includes("14:30") ||
          evt.time.includes("16:00");
      } else if (eventTimeView === "本周") {
        matchDate = !evt.time.includes("下周");
      }

      const normalizedCategory = mapEventCategory(evt.category);
      const matchCategory =
        eventCategoryFilter === "全部分类" ||
        eventCategoryFilter === normalizedCategory;
      const status = inferEventStatus(evt);
      const matchStatus =
        eventStatusFilter === "全部状态" || eventStatusFilter === status;
      const isActive = !["已完成", "已关闭", "已取消"].includes(status);

      return (
        matchSearch && matchDate && matchCategory && matchStatus && isActive
      );
    });

    filtered.forEach((evt) => {
      const status = inferEventStatus(evt);
      if (evt.priority === "High" || status === "待处理") {
        groups["立即处理"].push(evt);
      } else if (status === "待反馈") {
        groups["待反馈"].push(evt);
      } else if (status === "后续跟进" || evt.time.includes("本周")) {
        groups["后续跟进"].push(evt);
      } else {
        groups["今日关注"].push(evt);
      }
    });

    return groups;
  }, [
    events,
    eventsSearch,
    eventTimeView,
    eventCategoryFilter,
    eventStatusFilter,
  ]);

  const historyEvents = useMemo(() => {
    return events.filter((evt) =>
      ["已完成", "已关闭", "已取消", "已暂缓"].includes(inferEventStatus(evt)),
    );
  }, [events]);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div
        className="relative flex flex-col h-full overflow-hidden bg-slate-50"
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
            {isHistoryPageOpen ? (
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setIsHistoryPageOpen(false)}
                      className="p-2 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-indigo-700 hover:border-indigo-200"
                      title="返回关注事项"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div>
                      <h2 className="text-[16px] font-extrabold text-slate-850">
                        历史事项
                      </h2>
                      <p className="text-[12px] text-slate-500 font-semibold mt-0.5">
                        展示已完成、已关闭、已取消和已暂缓的事项记录
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[12px] font-extrabold">
                    {historyEvents.length} 条
                  </span>
                </div>
                <div className="divide-y divide-slate-100">
                  {historyEvents.length > 0 ? (
                    historyEvents.map((event) => (
                      <div
                        key={event.id}
                        className="px-5 py-4 hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <span className="text-[11px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded px-2 py-0.5">
                                {inferEventStatus(event)}
                              </span>
                              <span className="text-[11px] font-bold text-slate-500 bg-slate-100 rounded px-2 py-0.5">
                                {mapEventCategory(event.category)}
                              </span>
                              <span className="text-[11.5px] font-semibold text-slate-400">
                                {event.time}
                              </span>
                            </div>
                            <h3 className="text-[14px] font-extrabold text-slate-800 truncate">
                              {event.taskName}
                            </h3>
                            <p className="text-[12.5px] text-slate-500 font-semibold mt-1">
                              关联对象：{event.targetObj}
                            </p>
                          </div>
                          {/* <button
                            onClick={() => {
                              setEvents((prev) =>
                                prev.map((ev) =>
                                  ev.id === event.id
                                    ? { ...ev, status: "待处理" }
                                    : ev,
                                ),
                              );
                              setIsHistoryPageOpen(false);
                              showToast(
                                `已重新打开事项【${event.taskName}】`,
                                "info",
                              );
                            }}
                            className="shrink-0 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-[12px] font-extrabold text-slate-600 hover:text-indigo-700 hover:border-indigo-200 hover:bg-indigo-50"
                          >
                            重新打开
                          </button> */}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-16 text-center">
                      <History className="w-9 h-9 text-slate-200 mx-auto mb-3" />
                      <p className="text-[13px] font-semibold text-slate-400">
                        暂无历史事项
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                {/* Filters */}
                <div className="mb-6 rounded-2xl border border-slate-200 bg-white shadow-sm p-3.5">
                  <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                      <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-slate-200 shrink-0">
                        {(["今日", "本周"] as const).map((item) => (
                          <button
                            key={item}
                            onClick={() => setEventTimeView(item)}
                            className={`px-3.5 py-1.5 rounded-md text-[12.5px] font-extrabold transition-all ${
                              eventTimeView === item
                                ? "bg-white text-indigo-700 shadow-sm"
                                : "text-slate-500 hover:text-slate-800"
                            }`}
                          >
                            {item}
                          </button>
                        ))}
                      </div>

                      <div className="relative shrink-0">
                        <select
                          value={eventCategoryFilter}
                          onChange={(e) =>
                            setEventCategoryFilter(e.target.value)
                          }
                          className="appearance-none bg-white border border-slate-200 text-slate-650 text-[13px] font-bold py-2 pl-3 pr-8 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 hover:border-indigo-300 transition-colors"
                        >
                          {EVENT_CATEGORIES.map((category) => (
                            <option key={category}>{category}</option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>

                      <div className="relative shrink-0">
                        <select
                          value={eventStatusFilter}
                          onChange={(e) =>
                            setEventStatusFilter(
                              e.target.value as "全部状态" | EventStatus,
                            )
                          }
                          className="appearance-none bg-white border border-slate-200 text-slate-650 text-[13px] font-bold py-2 pl-3 pr-8 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 hover:border-indigo-300 transition-colors"
                        >
                          {EVENT_STATUSES.map((status) => (
                            <option key={status}>{status}</option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>

                      <div className="relative shrink-0">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={eventsSearch}
                          onChange={(e) => setEventsSearch(e.target.value)}
                          placeholder="搜索事项、客户、触发原因"
                          className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-[13px] w-64 focus:outline-none focus:ring-1 focus:ring-indigo-500 hover:border-indigo-300 bg-white transition-colors placeholder:text-slate-400"
                        />
                      </div>

                      <div className="relative shrink-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsMoreFiltersOpen((open) => !open);
                          }}
                          className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-[13px] font-extrabold transition-all ${
                            isMoreFiltersOpen ||
                            customStartDate ||
                            customEndDate
                              ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                              : "bg-white border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
                          }`}
                        >
                          <SlidersHorizontal className="w-4 h-4" />
                          更多筛选
                        </button>
                        {isMoreFiltersOpen && (
                          <div
                            className="absolute left-0 top-full mt-2 z-40 w-[340px] rounded-xl border border-slate-200 bg-white shadow-2xl p-4"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex items-center gap-2 text-[13px] font-extrabold text-slate-800 mb-3">
                              <CalendarRange className="w-4 h-4 text-indigo-500" />
                              自定义时间范围
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="date"
                                value={customStartDate}
                                onChange={(e) =>
                                  setCustomStartDate(e.target.value)
                                }
                                className="border border-slate-200 rounded-lg px-3 py-2 text-[12px] font-semibold text-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                              />
                              <input
                                type="date"
                                value={customEndDate}
                                onChange={(e) =>
                                  setCustomEndDate(e.target.value)
                                }
                                className="border border-slate-200 rounded-lg px-3 py-2 text-[12px] font-semibold text-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                              />
                            </div>
                            <div className="mt-3 flex justify-between items-center">
                              <span className="text-[11.5px] text-slate-400 font-semibold">
                                静态演示：范围用于展示筛选条件
                              </span>
                              <button
                                onClick={() => {
                                  setCustomStartDate("");
                                  setCustomEndDate("");
                                }}
                                className="text-[12px] font-bold text-slate-500 hover:text-rose-600"
                              >
                                清空
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setIsHistoryPageOpen(true)}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-slate-650 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 text-[13px] font-extrabold transition-all"
                      >
                        <History className="w-4 h-4" />
                        历史事项
                      </button>
                      <button
                        onClick={() => setIsCreateEventOpen(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700 text-[13px] font-extrabold shadow-sm shadow-indigo-600/20 transition-all"
                      >
                        <Plus className="w-4 h-4" />
                        新建事项
                      </button>
                    </div>
                  </div>
                </div>

                {/* Queue Tabs */}
                <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                  <div className="flex items-center gap-1 border-b border-slate-100 bg-slate-50/70 px-3 py-2 overflow-x-auto no-scrollbar">
                    {eventQueueTabs.map((tab) => {
                      const count = classifiedGroups[tab].length;
                      const isActive = activeEventQueueTab === tab;
                      const icon =
                        tab === "立即处理" ? (
                          <AlertCircle className="w-4 h-4" />
                        ) : tab === "今日关注" ? (
                          <TrendingUp className="w-4 h-4" />
                        ) : tab === "待反馈" ? (
                          <User className="w-4 h-4" />
                        ) : (
                          <Calendar className="w-4 h-4" />
                        );

                      return (
                        <button
                          key={tab}
                          onClick={() => setActiveEventQueueTab(tab)}
                          className={`min-w-[132px] inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-[13px] font-extrabold transition-all ${
                            isActive
                              ? "bg-white text-indigo-700 shadow-sm ring-1 ring-slate-200"
                              : "text-slate-500 hover:bg-white/70 hover:text-slate-800"
                          }`}
                        >
                          <span
                            className={
                              isActive ? "text-indigo-600" : "text-slate-400"
                            }
                          >
                            {icon}
                          </span>
                          <span>{tab}</span>
                          <span
                            className={`min-w-[22px] rounded-full px-1.5 py-0.5 text-[10.5px] leading-none ${
                              isActive
                                ? "bg-indigo-100 text-indigo-700"
                                : "bg-slate-200 text-slate-600"
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-4 bg-slate-50/30">
                    {classifiedGroups[activeEventQueueTab].length > 0 ? (
                      <div className="grid grid-cols-1 gap-3.5">
                        {classifiedGroups[activeEventQueueTab].map((event) => (
                          <DroppableEventCard
                            key={event.id}
                            event={event}
                            onContextMenu={(e, id) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setEventContextMenu({
                                x: e.clientX,
                                y: e.clientY,
                                id,
                              });
                            }}
                            onRemoveSkill={handleRemoveSkillFromEvent}
                            onAddSkill={handleAddSkillToEvent}
                            onPrimaryAction={handlePrimaryAction}
                            onOpenDetail={setSelectedDetailEventId}
                            onViewCustomerDetail={setSelectedDetailCustomer}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="text-[12.5px] text-slate-400 py-12 text-center bg-white/70 border border-dashed border-slate-200 rounded-xl font-semibold">
                        当前队列暂无事项
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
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
            className="w-full text-left px-4 py-2 text-[12.5px] text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-semibold transition-colors cursor-pointer"
            onClick={() => {
              const event = events.find((e) => e.id === eventContextMenu.id);
              if (event) {
                showToast(
                  `📞 本地呼叫权限就绪，正在拨通该司主管客户经理预留电话...`,
                  "info",
                );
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
                    event.targetObj,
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
            加入日程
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
            className="w-full text-left px-4 py-2 text-[12.5px] text-emerald-600 hover:bg-emerald-50 flex items-center gap-2 font-extrabold transition-colors cursor-pointer border-t border-slate-100 mt-1"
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
                setEvents((prev) =>
                  prev.map((ev) => {
                    if (ev.id === event.id) {
                      return {
                        ...ev,
                        time: "下周一 09:00",
                        status: "已暂缓",
                        stepStatus: "offline_pending",
                      };
                    }
                    return ev;
                  }),
                );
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

      {isCreateEventOpen && (
        <div
          className="fixed inset-0 z-[9998] bg-slate-950/30 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setIsCreateEventOpen(false)}
        >
          <form
            onSubmit={handleCreateEvent}
            className="w-full max-w-[520px] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-start justify-between bg-slate-50/60">
              <div>
                <h2 className="text-[16px] font-extrabold text-slate-850">
                  新建关注事项
                </h2>
                <p className="text-[12px] text-slate-500 font-semibold mt-1">
                  表单创建后自动进入首页工作队列
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateEventOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white border border-transparent hover:border-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <label className="block">
                <span className="text-[12px] font-extrabold text-slate-600">
                  事项标题
                </span>
                <input
                  required
                  value={newEventDraft.taskName}
                  onChange={(e) =>
                    setNewEventDraft((draft) => ({
                      ...draft,
                      taskName: e.target.value,
                    }))
                  }
                  placeholder="例如：联系星海科技确认流贷还款安排"
                  className="mt-1.5 w-full border border-slate-200 rounded-lg px-3 py-2.5 text-[13px] font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </label>

              <label className="block">
                <span className="text-[12px] font-extrabold text-slate-600">
                  关联对象
                </span>
                <input
                  required
                  value={newEventDraft.targetObj}
                  onChange={(e) =>
                    setNewEventDraft((draft) => ({
                      ...draft,
                      targetObj: e.target.value,
                    }))
                  }
                  placeholder="客户、流程、账户产品或事件名称"
                  className="mt-1.5 w-full border border-slate-200 rounded-lg px-3 py-2.5 text-[13px] font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block">
                  <span className="text-[12px] font-extrabold text-slate-600">
                    事项分类
                  </span>
                  <select
                    value={newEventDraft.category}
                    onChange={(e) =>
                      setNewEventDraft((draft) => ({
                        ...draft,
                        category: e.target.value,
                      }))
                    }
                    className="mt-1.5 w-full border border-slate-200 rounded-lg px-3 py-2.5 text-[13px] font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                  >
                    {EVENT_CATEGORIES.filter((item) => item !== "全部分类").map(
                      (category) => (
                        <option key={category}>{category}</option>
                      ),
                    )}
                  </select>
                </label>

                <label className="block">
                  <span className="text-[12px] font-extrabold text-slate-600">
                    建议时间
                  </span>
                  <select
                    value={newEventDraft.time}
                    onChange={(e) =>
                      setNewEventDraft((draft) => ({
                        ...draft,
                        time: e.target.value,
                      }))
                    }
                    className="mt-1.5 w-full border border-slate-200 rounded-lg px-3 py-2.5 text-[13px] font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                  >
                    <option>今日 17:00</option>
                    <option>明日 09:00</option>
                    <option>本周五</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-[12px] font-extrabold text-slate-600">
                    优先级
                  </span>
                  <select
                    value={newEventDraft.priority}
                    onChange={(e) =>
                      setNewEventDraft((draft) => ({
                        ...draft,
                        priority: e.target.value as AppEvent["priority"],
                      }))
                    }
                    className="mt-1.5 w-full border border-slate-200 rounded-lg px-3 py-2.5 text-[13px] font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                  >
                    <option value="High">高</option>
                    <option value="Medium">中</option>
                    <option value="Low">低</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/60 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsCreateEventOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-[13px] font-extrabold text-slate-600 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg border border-indigo-600 bg-indigo-600 text-[13px] font-extrabold text-white hover:bg-indigo-700 shadow-sm shadow-indigo-600/20"
              >
                创建并入队
              </button>
            </div>
          </form>
        </div>
      )}

      {selectedDetailEvent && (
        <EventDetailDrawer
          event={selectedDetailEvent}
          onClose={() => setSelectedDetailEventId(null)}
          onPrimaryAction={handlePrimaryAction}
          onOpenAudit={(event) =>
            showToast(
              `已打开【${event.taskName}】的 AI 结果审核弹窗入口`,
              "info",
            )
          }
          onViewCustomerDetail={setSelectedDetailCustomer}
        />
      )}

      {selectedDetailCustomer && (
        <CustomerDetail
          isOpen={selectedDetailCustomer !== null}
          onClose={() => setSelectedDetailCustomer(null)}
          customerName={selectedDetailCustomer.name}
          customerId={selectedDetailCustomer.customerId}
          customerType={selectedDetailCustomer.customerType}
          customer={selectedDetailCustomer}
        />
      )}

      {/* 步骤动作弹窗：审核结果 / 更新进展 */}
      <StepActionModal
        state={stepActionModal}
        onClose={() => setStepActionModal(null)}
        onConfirmAudit={handleConfirmAudit}
        onConfirmFeedback={handleConfirmFeedback}
      />

      {/* Elevated notification action toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[9999] animate-in fade-in slide-in-from-bottom-5 duration-300">
          <div
            className={`px-4.5 py-3 rounded-xl shadow-2xl border flex items-center gap-2.5 max-w-sm ${
              toast.type === "success"
                ? "bg-emerald-600 border-emerald-500 text-white shadow-emerald-250/20"
                : toast.type === "warning"
                  ? "bg-rose-600 border-rose-500 text-white shadow-rose-250/20"
                  : "bg-slate-900 border-slate-950 text-white shadow-slate-900/40"
            }`}
          >
            <Zap
              className={`w-4 h-4 shrink-0 ${
                toast.type === "success"
                  ? "text-emerald-200 animate-pulse"
                  : toast.type === "warning"
                    ? "text-rose-200 animate-pulse"
                    : "text-indigo-200 animate-pulse"
              }`}
            />
            <p className="text-[12.5px] font-extrabold leading-relaxed">
              {toast.message}
            </p>
          </div>
        </div>
      )}
    </DndContext>
  );
}

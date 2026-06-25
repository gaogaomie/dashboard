import {
  CheckCircle2,
  ChevronRight,
  Database,
  Edit3,
  Filter,
  GitBranch,
  Lock,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserCog,
  X,
} from "lucide-react";
import React, { useState } from "react";

type Scope = "global" | "personal";
type Section = "rules" | "workflow";
type RulePriority = "高" | "中" | "低";
type RuleTemplate = {
  id: string;
  name: string;
  category: string;
  trigger: string;
  priority: RulePriority;
  convergence: string;
  enabled: boolean;
};
type WorkflowStep = {
  name: string;
  desc?: string;
  type: "AI处理" | "线下处理" | "AI 处理" | "线下处理";
  required: boolean;
  skills: string[];
};
type WorkflowTemplate = {
  scenario: string;
  category: string;
  priority?: RulePriority;
  source?: string;
  version?: string;
  enabled?: boolean;
  steps: WorkflowStep[];
};

const EVENT_CATEGORIES = [
  "风险预警",
  "营销机会",
  "流程待办",
  "客户服务",
  "其他事项",
];
const RULE_PRIORITIES: RulePriority[] = ["高", "中", "低"];
const WORKFLOW_STEP_TYPES: WorkflowStep["type"][] = ["AI处理", "线下处理"];

const emptyWorkflowDraft: WorkflowTemplate = {
  scenario: "新建流程模板",
  category: "其他事项",
  priority: "中",
  source: "小模型粗筛候选 + 规则刚性去噪 + 大模型语义收敛后触发",
  enabled: true,
  steps: [
    {
      name: "核验事项有效性",
      desc: "确认事项对象、触发原因、客户经理归属和处理时效。",
      type: "AI处理",
      required: true,
      skills: ["客户业务信息一键查询"],
    },
    {
      name: "线下处理并记录结果",
      desc: "客户经理完成实际处理动作，并记录处置结论。",
      type: "线下处理",
      required: true,
      skills: ["工作留痕自动生成"],
    },
  ],
};

const emptyRuleDraft: RuleTemplate = {
  id: "",
  name: "",
  category: "风险预警",
  trigger: "",
  priority: "高",
  convergence:
    "大模型基于本条规则口径进行语义核验、剔除假性命中，并对事项价值打分收敛。",
  enabled: true,
};

const initialRuleTemplates: RuleTemplate[] = [
  {
    id: "loan-due",
    name: "短期大额贷款即将到期重点风险提醒",
    category: "风险预警",
    trigger:
      "小模型命中贷款到期客户 & 对公贷款余额≥1000万 & 贷款到期日距当日≤30天 & 贷款未结清、无续贷审批记录",
    priority: "高",
    convergence:
      "基于规则阈值，核验客户近期日均存款、资金流水、还款能力，剔除客户自有资金充足、已落实还款计划的无效命中，仅留存资金覆盖不足、存在逾期风险的高价值事项。",
    enabled: true,
  },
  {
    id: "deposit-drop",
    name: "企业对公存款大幅环比下跌风险提醒",
    category: "风险预警",
    trigger:
      "小模型命中存款异动客户 & 近3月对公日均存款环比下跌≥50% & 客户为存续授信企业 & 无正常回款、无大额投资支出备案记录",
    priority: "高",
    convergence:
      "甄别存款下跌原因，剔除季节性结算、行业周期性波动等正常场景，精准锁定企业经营异常、资金出逃、经营收缩的真实风险客户。",
    enabled: true,
  },
  {
    id: "high-deposit-no-credit",
    name: "高日均存款无授信客户精准营销线索",
    category: "营销机会",
    trigger:
      "小模型命中高存款客户 & 近6月日均存款≥500万 & 无有效对公授信业务 & 账户交易活跃、非静默休眠账户",
    priority: "高",
    convergence:
      "结合企业成立年限、行业属性、经营规模、交易场景，剔除空壳企业、临时过路资金客户，筛选出经营稳定、具备贷款/理财营销潜力的优质线索。",
    enabled: true,
  },
  {
    id: "fx-active",
    name: "高频跨境交易企业外汇产品营销提醒",
    category: "营销机会",
    trigger:
      "小模型命中跨境交易客户 & 近1年结售汇交易笔数≥12笔 & 年跨境交易金额≥200万 & 未签约远期结售汇、跨境融资产品",
    priority: "中",
    convergence:
      "判断企业跨境交易稳定性、进出口业务规模，筛选出持续有跨境资金需求、适配外汇保值、跨境贷产品的高转化潜力客户。",
    enabled: true,
  },
  {
    id: "license-expiry",
    name: "企业营业执照临近到期合规维护提醒",
    category: "客户服务",
    trigger:
      "小模型命中证照异常客户 & 营业执照到期日距当日≤60天 & 未上传新证照、未完成信息更新",
    priority: "中",
    convergence:
      "核验客户管户归属、历史维护记录，剔除已通知待更新、客户已注销待销户的无效数据，保留需要主动上门/电话提醒的合规事项。",
    enabled: true,
  },
  {
    id: "core-info-change",
    name: "企业法人/经营地址变更客户维护提醒",
    category: "客户服务",
    trigger:
      "小模型命中信息变更客户 & 近30天发生法人/经营地址/注册资本核心信息变更 & 未完成系统台账更新维护",
    priority: "高",
    convergence:
      "判断信息变更影响范围，区分普通工商变更与重大经营变更，优先推送高影响、需要现场核验维护的客户事项。",
    enabled: true,
  },
  {
    id: "silent-account",
    name: "长期静默对公账户唤醒跟进提醒",
    category: "其他事项",
    trigger:
      "小模型命中静默账户 & 近6个月无主动交易流水 & 账户余额≥10万 & 账户状态正常未冻结",
    priority: "中",
    convergence:
      "剔除休眠空壳账户、关停企业遗留账户，筛选出存续经营、可唤醒激活、具备二次挖掘价值的客户。",
    enabled: true,
  },
  {
    id: "annual-review",
    name: "存量授信客户年度例行回访提醒",
    category: "其他事项",
    trigger:
      "小模型命中待回访客户 & 存量有效授信客户 & 距上一次回访时间≥12个月 & 无本年度回访记录",
    priority: "中",
    convergence:
      "结合客户近期经营异动、风险等级，对高风险客户优先拔高回访权重，常规客户正常批量推送，避免无效回访。",
    enabled: true,
  },
];

const personalWorkflowTemplates: WorkflowTemplate[] = [
  {
    scenario: "贷款临期风险",
    category: "风险预警",
    version: "V1.3",
    enabled: true,
    steps: [
      {
        name: "核验贷款与还款能力",
        type: "AI 处理",
        required: true,
        skills: ["风险预警信号实时推送", "流水智能分析"],
      },
      {
        name: "联系客户确认资金安排",
        type: "线下处理",
        required: true,
        skills: ["到期事项智能提醒"],
      },
      {
        name: "生成贷后处置留痕",
        type: "AI 处理",
        required: true,
        skills: ["工作留痕自动生成"],
      },
    ],
  },
  {
    scenario: "理财产品到期续作",
    category: "营销机会",
    version: "V1.1",
    enabled: true,
    steps: [
      {
        name: "识别客户持仓与风险偏好",
        type: "AI 处理",
        required: true,
        skills: ["客户360画像汇总与自动分析"],
      },
      {
        name: "生成推荐方案与可编辑话术",
        type: "AI 处理",
        required: false,
        skills: ["精准营销线索生成"],
      },
      {
        name: "客户经理触达客户",
        type: "线下处理",
        required: true,
        skills: ["任务待办智能提醒"],
      },
    ],
  },
  {
    scenario: "授信审批材料补充",
    category: "流程待办",
    version: "V1.2",
    enabled: true,
    steps: [
      {
        name: "检查缺失材料清单",
        type: "AI 处理",
        required: true,
        skills: ["材料完整性自动校验", "审批材料智能检查"],
      },
      {
        name: "联系客户补充材料",
        type: "线下处理",
        required: true,
        skills: ["任务待办智能提醒"],
      },
      {
        name: "预填信贷系统字段",
        type: "AI 处理",
        required: false,
        skills: ["信贷系统预填报"],
      },
    ],
  },
  {
    scenario: "客户投诉与回访",
    category: "客户服务",
    version: "V1.0",
    enabled: true,
    steps: [
      {
        name: "汇总客户历史服务记录",
        type: "AI 处理",
        required: true,
        skills: ["客户业务信息一键查询"],
      },
      {
        name: "线下回访并记录诉求",
        type: "线下处理",
        required: true,
        skills: ["任务待办智能提醒"],
      },
      {
        name: "生成服务处理摘要",
        type: "AI 处理",
        required: false,
        skills: ["工作留痕自动生成"],
      },
    ],
  },
  {
    scenario: "通用兜底流程",
    category: "其他事项",
    version: "V1.0",
    enabled: false,
    steps: [
      {
        name: "确认事项标题、对象与建议时间",
        type: "线下处理",
        required: true,
        skills: ["任务待办智能提醒"],
      },
      {
        name: "按需补充客户摘要",
        type: "AI 处理",
        required: false,
        skills: ["客户360画像汇总与自动分析"],
      },
      {
        name: "记录处理结论",
        type: "线下处理",
        required: true,
        skills: ["工作留痕自动生成"],
      },
    ],
  },
];

const globalWorkflowTemplates: WorkflowTemplate[] = [
  {
    scenario: "短期大额贷款到期风险预警",
    category: "风险预警",
    priority: "高",
    source:
      "小模型粗筛到期客户 + 规则阈值过滤（余额≥1000万、到期≤30天、无续贷/还款计划记录）+ 大模型风险收敛",
    steps: [
      {
        name: "核验客户贷款风险与还款能力",
        desc: "基于贷款余额、到期天数、近期存款流水、账户资金覆盖情况，核验到期风险真实性，剔除资金充足、已落实还款的无效事项。",
        type: "AI处理",
        required: true,
        skills: ["风险点初步筛查"],
      },
      {
        name: "生成客户画像及到期续贷沟通话术",
        desc: "结合客户行业/职业、经营/收入层级、客户分层、历史合作等级、资金习性，输出差异化跟进重点、风险提示和还款续贷话术。",
        type: "AI处理",
        required: true,
        skills: ["客户沟通话术生成", "客户沟通话术生成"],
      },
      {
        name: "客户触达核实还款及续贷意向",
        desc: "联系企业财务/负责人或个人客户本人，确认到期还款资金筹措计划，核实是否需要无还本续贷、展期等服务。",
        type: "线下处理",
        required: true,
        skills: ["任务待办智能提醒"],
      },
      {
        name: "落地风险处置及授信服务",
        desc: "根据客户意向跟进还款落实、续贷资料收集、流程上报，防范贷款逾期风险。",
        type: "线下处理",
        required: true,
        skills: ["授信方案智能拼图", "贷后检查报告辅助生成"],
      },
      {
        name: "上传跟进结果闭环归档",
        desc: "录入沟通记录、客户意向、处置进度、落地结果，完成事项留痕闭环。",
        type: "线下处理",
        required: true,
        skills: ["工作留痕自动生成"],
      },
    ],
  },
  {
    scenario: "企业资金大幅异常流失风险预警",
    category: "风险预警",
    priority: "高",
    source:
      "小模型粗筛存款异动客户 + 规则阈值过滤（3月环比下跌≥50%、授信存续、无备案大额支出）+ 大模型经营/资产风险收敛",
    steps: [
      {
        name: "核验资金异动真实性、剔除假性波动",
        desc: "甄别大众客户正常消费支取、小微企业季节性结算、大型企业周期性回款等良性波动，锁定真实高危风险。",
        type: "AI处理",
        required: true,
        skills: ["流水智能分析"],
      },
      {
        name: "梳理客户资金流水、经营特征、风险等级并生成调研话术",
        desc: "整合近三月流水、日均存款变化、经营资质/个人资产层级、授信贷款情况，生成分层风险核查话术。",
        type: "AI处理",
        required: true,
        skills: ["客户360画像汇总与自动分析", "客户沟通话术生成"],
      },
      {
        name: "上门核实企业经营及资金变动原因",
        desc: "实地走访企业或线上约谈个人客户，核实资金去向、经营困难、资产转移等情况。",
        type: "线下处理",
        required: true,
        skills: ["拜访准备智能助手"],
      },
      {
        name: "落实风险管控及客户挽留措施",
        desc: "根据核查结果落实授信压降、风险预警、客户挽留、结算绑定等风控及经营措施。",
        type: "线下处理",
        required: true,
        skills: ["风险点初步筛查", "存量客户分层维护"],
      },
      {
        name: "上传调研及风险处置记录闭环",
        desc: "归档现场尽调记录、风险判定结果、处置方案、后续管控计划。",
        type: "线下处理",
        required: true,
        skills: ["工作留痕自动生成"],
      },
    ],
  },
  {
    scenario: "高日均存款无授信客户精准营销",
    category: "营销机会",
    priority: "中",
    source:
      "小模型粗筛高存款客户 + 规则阈值过滤（6月日均≥500万、无授信/信贷/理财业务、交易活跃）+ 大模型营销潜力收敛",
    steps: [
      {
        name: "核验客户营销潜力、剔除无效商机",
        desc: "甄别资金属性，剔除临时周转资金、空壳企业无效入账，锁定小微稳定经营、VIP富裕、私行高净值等优质客群。",
        type: "AI处理",
        required: true,
        skills: ["潜在客户智能筛选与推荐"],
      },
      {
        name: "生成客户资质画像及精准营销话术",
        desc: "基于客户分层、行业/职业、经营规模、资金沉淀规律，差异化匹配经营贷、理财、结算产品并生成话术。",
        type: "AI处理",
        required: true,
        skills: ["客户360画像汇总与自动分析", "客户沟通话术生成"],
      },
      {
        name: "一对一触达客户挖掘金融需求",
        desc: "电话或上门对接企业客户/个人客户，了解经营融资、信贷及闲置资金增值需求。",
        type: "线下处理",
        required: true,
        skills: ["精准营销线索生成"],
      },
      {
        name: "跟进产品签约及业务落地",
        desc: "针对客户意向协助准备授信资料、开通产品权限、跟进审批落地；无意向可终止。",
        type: "线下处理",
        required: false,
        skills: ["信贷系统预填报"],
      },
      {
        name: "归档营销跟进及客户意向台账",
        desc: "记录跟进过程、客户意向、未转化原因、后续跟进计划，沉淀营销数据。",
        type: "线下处理",
        required: true,
        skills: ["工作留痕自动生成"],
      },
    ],
  },
  {
    scenario: "高频跨境交易企业外汇产品营销",
    category: "营销机会",
    priority: "中",
    source:
      "小模型粗筛跨境客户 + 规则阈值过滤（年交易≥12笔、金额≥200万、未签约外汇产品）+ 大模型转化潜力收敛",
    steps: [
      {
        name: "核验跨境业务稳定性及营销价值",
        desc: "分层甄别跨境业务价值，区分普通汇兑需求与高端套期保值、跨境投融资需求。",
        type: "AI处理",
        required: true,
        skills: ["潜在客户智能筛选与推荐"],
      },
      {
        name: "生成跨境产品适配方案及沟通话术",
        desc: "结合汇率敞口、交易场景、结算习惯，匹配远期结售汇、跨境贷、汇率避险产品。",
        type: "AI处理",
        required: true,
        skills: ["综合金融服务智能推荐", "客户沟通话术生成"],
      },
      {
        name: "客户触达推介外汇适配产品",
        desc: "对接企业财务或个人客户，讲解汇率避险优势、产品办理流程、费率政策。",
        type: "线下处理",
        required: true,
        skills: ["综合金融服务智能推荐"],
      },
      {
        name: "跟进产品签约落地",
        desc: "协助客户完成签约、资料报备、系统开通，锁定客户跨境资金留存。",
        type: "线下处理",
        required: false,
        skills: ["信贷产品智能匹配"],
      },
      {
        name: "归档跨境营销跟进记录",
        desc: "记录客户意向、签约情况、后续维护计划，完善跨境客户营销台账。",
        type: "线下处理",
        required: true,
        skills: ["工作留痕自动生成"],
      },
    ],
  },
  {
    scenario: "授信年审待办事项",
    category: "流程待办",
    priority: "高",
    source:
      "小模型粗筛待年审/待资质核验客户 + 规则时效过滤 + 大模型待办有效性收敛",
    steps: [
      {
        name: "核验待办有效性及时效要求",
        desc: "分层核查客户待办有效性，剔除已办结、已失效待办，确认刚性待办清单。",
        type: "AI处理",
        required: true,
        skills: ["审批流程节点自动跟踪"],
      },
      {
        name: "生成年审办理要点及材料清单",
        desc: "针对不同客群生成办理资料清单与话术，覆盖集团、私行、小微、普通客户。",
        type: "AI处理",
        required: true,
        skills: ["申报材料模板化制作"],
      },
      {
        name: "通知客户补齐年审资料",
        desc: "告知客户年审时效、所需材料、办理流程，协助整理完善年审资料。",
        type: "线下处理",
        required: true,
        skills: ["任务待办智能提醒"],
      },
      {
        name: "完成授信年审流程审批",
        desc: "线上提交年审资料、完成系统录入、流程审批，办结待办事项。",
        type: "线下处理",
        required: true,
        skills: ["审批材料智能检查"],
      },
      {
        name: "上传凭证完成待办闭环",
        desc: "归档审批截图、客户资料、沟通记录，完成待办清零留痕。",
        type: "线下处理",
        required: true,
        skills: ["工作留痕自动生成"],
      },
    ],
  },
  {
    scenario: "企业营业执照临近到期合规维护",
    category: "客户服务",
    priority: "中",
    source:
      "小模型粗筛证照/证件到期客户 + 规则阈值过滤（到期≤60天、未更新）+ 大模型合规事项收敛",
    steps: [
      {
        name: "核验证照到期合规风险有效性",
        desc: "分层复核全客群合规状态，剔除无效、已办结事项，锁定分层待维护客户。",
        type: "AI处理",
        required: true,
        skills: ["材料完整性自动校验"],
      },
      {
        name: "生成换证材料清单及合规提醒话术",
        desc: "按客户分层差异化输出资料清单与提醒话术，适配银行分层合规服务体系。",
        type: "AI处理",
        required: true,
        skills: ["客户沟通话术生成", "业务知识智能问答"],
      },
      {
        name: "提醒客户完成证照换证更新",
        desc: "电话或上门告知证件到期合规风险，督促客户及时换证更新。",
        type: "线下处理",
        required: true,
        skills: ["客户业务信息一键查询"],
      },
      {
        name: "同步更新系统客户证照台账",
        desc: "客户换证完成后，同步更新ECIF客户档案、系统证照信息。",
        type: "线下处理",
        required: true,
        skills: ["工作留痕自动生成"],
      },
      {
        name: "归档合规维护记录闭环",
        desc: "上传证照更新凭证、沟通记录，完成合规服务事项闭环留痕。",
        type: "线下处理",
        required: true,
        skills: ["工作留痕自动生成"],
      },
    ],
  },
  {
    scenario: "存量授信客户年度例行回访",
    category: "其他事项",
    priority: "低",
    source:
      "小模型粗筛待回访客户 + 规则时效过滤（年度未回访）+ 大模型回访优先级收敛",
    steps: [
      {
        name: "核验客户回访必要性及风险等级",
        desc: "按银行标准分层筛选待回访客群，结合资产/经营异动标记差异化风险等级。",
        type: "AI处理",
        required: true,
        skills: ["存量客户分层维护"],
      },
      {
        name: "生成差异化年度回访提纲",
        desc: "基于客户分层与风险等级，定制差异化回访提纲，覆盖资产配置、经营排查、风险合规核验。",
        type: "AI处理",
        required: true,
        skills: ["申报材料模板化制作"],
      },
      {
        name: "开展线上/线下年度客户回访",
        desc: "按优先级完成对公/对私客户回访，排查经营、资产风险，采集新需求，更新档案。",
        type: "线下处理",
        required: true,
        skills: ["拜访准备智能助手"],
      },
      {
        name: "记录客户经营变化及潜在需求",
        desc: "整理回访信息，记录经营变动、资产变动、风险隐患、公私金融需求，同步更新客户画像。",
        type: "线下处理",
        required: true,
        skills: ["工作留痕自动生成"],
      },
      {
        name: "归档年度回访台账完成闭环",
        desc: "上传回访记录、现场照片、需求台账，完成年度回访事务闭环。",
        type: "线下处理",
        required: true,
        skills: ["工作留痕自动生成"],
      },
    ],
  },
  {
    scenario: "通用兜底流程",
    category: "其他事项",
    priority: "低",
    source:
      "未命中具体业务场景时启用：小模型粗筛候选 + 通用规则校验 + 大模型补齐事项标题、对象、建议时间与处理建议",
    steps: [
      {
        name: "核验事项有效性及归属对象",
        desc: "确认事项标题、业务对象、客户经理管户归属和建议处理时间，剔除缺少核心字段或无效归属的候选事项。",
        type: "AI处理",
        required: true,
        skills: ["客户业务信息一键查询"],
      },
      {
        name: "补充客户摘要及处理建议",
        desc: "按客户类型补齐客户画像、关联业务信息、触发原因和下一步建议，形成可处理事项摘要。",
        type: "AI处理",
        required: false,
        skills: ["客户360画像汇总与自动分析", "客户360画像汇总与自动分析"],
      },
      {
        name: "客户经理确认处理动作",
        desc: "客户经理根据事项摘要选择联系客户、设置提醒、加入日程、暂缓或关闭。",
        type: "线下处理",
        required: true,
        skills: ["任务待办智能提醒"],
      },
      {
        name: "记录处理结果并归档",
        desc: "记录处理结论、后续计划和必要附件，形成历史事项留痕。",
        type: "线下处理",
        required: true,
        skills: ["工作留痕自动生成"],
      },
    ],
  },
];

const personalSkills = [
  "客户360画像汇总与自动分析",
  "工作留痕自动生成",
  "任务待办智能提醒",
  "精准营销线索生成",
];

export function SettingsPanel({ onClose }: { onClose?: () => void }) {
  const [scope, setScope] = useState<Scope>("global");
  const [section, setSection] = useState<Section>("rules");

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="bg-white border-b border-slate-200 shrink-0 px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-1.5 min-w-0">
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-slate-600 shrink-0"
              title="关闭设置"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-800">系统设置</h2>
            <p className="text-[12px] text-slate-500 mt-0.5">
              配置关注事项如何生成、如何流转、以及个人首页偏好
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 p-1  border border-slate-200">
          {[
            { id: "global" as const, label: "全局设置", icon: ShieldCheck },
            { id: "personal" as const, label: "个人设置", icon: UserCog },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setScope(item.id)}
                className={`px-3 py-1.5 rounded-lg text-[12.5px] font-extrabold flex items-center gap-1.5 transition-all ${
                  scope === item.id
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="w-52 xl:w-60 bg-slate-50 border-r border-slate-200 shrink-0 p-4 flex flex-col gap-2 overflow-y-auto">
          <div className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider px-2 mb-1">
            {scope === "global" ? "业务管理员配置" : "客户经理偏好"}
          </div>
          <SideButton
            active={section === "rules"}
            icon={<Database className="w-4 h-4" />}
            title="关注事项生成规则"
            desc="数据来源与入队规则"
            onClick={() => setSection("rules")}
          />
          <SideButton
            active={section === "workflow"}
            icon={<GitBranch className="w-4 h-4" />}
            title="事项处理流程"
            desc="步骤、Skill 与完成条件"
            onClick={() => setSection("workflow")}
          />

          <div className="mt-auto rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 text-[12px] text-indigo-800 font-semibold leading-relaxed">
            <div className="flex items-center gap-2 font-extrabold mb-1">
              <Lock className="w-3.5 h-3.5" />
              配置边界
            </div>
            {scope === "global"
              ? "全局规则影响所有客户经理首页，需业务管理员发布后生效。"
              : "个人偏好只影响本人首页展示与默认处理方式，不改变全局规则。"}
          </div>
        </div>

        <div className="flex-1 p-6 sm:p-8 overflow-y-auto w-full">
          <div className="max-w-5xl mx-auto">
            {scope === "global" && section === "rules" && <GlobalRules />}
            {scope === "global" && section === "workflow" && <GlobalWorkflow />}
            {scope === "personal" && section === "rules" && <PersonalRules />}
            {scope === "personal" && section === "workflow" && (
              <PersonalWorkflow />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SideButton({
  active,
  icon,
  title,
  desc,
  onClick,
}: {
  active: boolean;
  icon: React.ReactNode;
  title: string;
  desc: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`text-left rounded-xl border px-3 py-3 transition-all ${
        active
          ? "bg-white border-indigo-200 shadow-sm text-indigo-700"
          : "bg-transparent border-transparent text-slate-600 hover:bg-white hover:border-slate-200"
      }`}
    >
      <div className="flex items-center gap-2 text-[13px] font-extrabold">
        {icon}
        {title}
      </div>
      <div className="text-[11.5px] text-slate-400 font-semibold mt-1 pl-6">
        {desc}
      </div>
    </button>
  );
}

function GlobalRules() {
  const [rules, setRules] = useState<RuleTemplate[]>(initialRuleTemplates);
  const [editingRule, setEditingRule] = useState<RuleTemplate | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  const openCreateRule = () => {
    setEditingRule({
      ...emptyRuleDraft,
      id: `rule-${Date.now()}`,
      name: "新建规则模板",
      trigger: "小模型命中候选客户 & 请配置硬性字段、阈值和排除条件",
    });
    setIsEditorOpen(true);
  };

  const openEditRule = (rule: RuleTemplate) => {
    setEditingRule({ ...rule });
    setIsEditorOpen(true);
  };

  const saveRule = (rule: RuleTemplate) => {
    setRules((prev) => {
      const exists = prev.some((item) => item.id === rule.id);
      return exists
        ? prev.map((item) => (item.id === rule.id ? rule : item))
        : [rule, ...prev];
    });
    setIsEditorOpen(false);
    setEditingRule(null);
  };

  const toggleRule = (ruleId: string) => {
    setRules((prev) =>
      prev.map((rule) =>
        rule.id === ruleId ? { ...rule, enabled: !rule.enabled } : rule,
      ),
    );
  };

  return (
    <PanelShell
      eyebrow="全局设置"
      title="关注事项生成规则"
      desc="这里配置的是小模型粗筛后的业务规则刚性去噪模板：规则命中后，大模型按同一规则口径做语义核验、价值打分收敛，最终高价值事项入库关注事项。"
      icon={<Database className="w-5 h-5 text-indigo-600" />}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-5">
        <Metric label="规则模板" value={`${rules.length} 条`} desc="" />
        <Metric
          label="启用中"
          value={`${rules.filter((rule) => rule.enabled).length} 条`}
          desc=""
        />
        <Metric label="入库对象" value="高价值事项" desc="进入关注事项队列" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-5">
        <div className="xl:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-[14px] font-extrabold text-slate-800 mb-3">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            生成链路
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <InfoBlock
              icon={<Database className="w-4 h-4" />}
              label="输入"
              value="原始客户数据经小模型批量粗筛，形成全域候选数据集，不在此阶段剔除。"
            />
            <InfoBlock
              icon={<CheckCircle2 className="w-4 h-4" />}
              label="本模板生效"
              value="业务规则用硬性字段与阈值刚性去噪，作为大模型复核的唯一判定口径。"
            />
            <InfoBlock
              icon={<Sparkles className="w-4 h-4" />}
              label="输出"
              value="大模型语义核验、剔除假性命中、价值打分收敛后，高价值事项入库。"
            />
          </div>
        </div>
        <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-5 shadow-sm">
          <div className="flex items-center gap-2 text-[14px] font-extrabold text-indigo-900 mb-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            大模型收敛边界
          </div>
          <p className="text-[12.5px] text-indigo-900/75 font-semibold leading-relaxed">
            大模型不能另起口径判断是否命中，只能基于本条触发字段/阈值表达式做语义核验、排除假性命中和价值评分。
          </p>
          <div className="mt-3 text-[11.5px] text-indigo-700 font-extrabold bg-white/60 border border-indigo-100 rounded-lg px-3 py-2">
            关闭规则后，本条规则不参与候选数据去噪，也不会进入后续大模型收敛。
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-5 py-4 flex items-center justify-between mb-4">
        <div>
          <h3 className="text-[14px] font-extrabold text-slate-800">
            规则模板
          </h3>
          <p className="text-[12px] text-slate-500 font-semibold mt-0.5">
            字段包含规则名称、业务场景分类、启用状态、触发条件和阈值规则、默认优先级和大模型收敛复核逻辑
          </p>
        </div>
        <button
          onClick={openCreateRule}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-[12px] font-extrabold hover:bg-indigo-700"
        >
          <Plus className="w-3.5 h-3.5" />
          新增规则
        </button>
      </div>

      <div className="space-y-3">
        {rules.map((rule) => (
          <RuleCard
            key={rule.id}
            rule={rule}
            scope="global"
            onToggle={toggleRule}
            onEdit={openEditRule}
          />
        ))}
      </div>

      <SaveBar label="发布全局生成规则" />
      {isEditorOpen && editingRule && (
        <RuleEditorModal
          rule={editingRule}
          onChange={setEditingRule}
          onClose={() => {
            setIsEditorOpen(false);
            setEditingRule(null);
          }}
          onSave={saveRule}
        />
      )}
    </PanelShell>
  );
}

function GlobalWorkflow() {
  const [templates, setTemplates] = useState<WorkflowTemplate[]>(
    globalWorkflowTemplates,
  );
  const [editingTemplate, setEditingTemplate] =
    useState<WorkflowTemplate | null>(null);
  const [isTemplateEditorOpen, setIsTemplateEditorOpen] = useState(false);

  const openCreateTemplate = () => {
    setEditingTemplate({ ...emptyWorkflowDraft, scenario: "新建流程模板" });
    setIsTemplateEditorOpen(true);
  };

  const openEditTemplate = (template: WorkflowTemplate) => {
    setEditingTemplate({
      ...template,
      steps: template.steps.map((step) => ({
        ...step,
        skills: [...step.skills],
      })),
    });
    setIsTemplateEditorOpen(true);
  };

  const saveTemplate = (template: WorkflowTemplate) => {
    setTemplates((prev) => {
      const exists = prev.some((item) => item.scenario === template.scenario);
      return exists
        ? prev.map((item) =>
            item.scenario === template.scenario ? template : item,
          )
        : [template, ...prev];
    });
    setIsTemplateEditorOpen(false);
    setEditingTemplate(null);
  };

  return (
    <PanelShell
      eyebrow="全局设置"
      title="事项处理流程"
      desc="展示系统级五大场景标准化流程模板库，覆盖风险预警、营销机会、流程待办、客户服务、其他事项及通用兜底流程。"
      icon={<GitBranch className="w-5 h-5 text-indigo-600" />}
    >
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 mb-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-[14px] font-extrabold text-slate-800">
              标准化流程模板库
            </h3>
            <p className="text-[12px] text-slate-500 font-semibold mt-1">
              小模型粗筛、规则去噪、大模型收敛生成关注事项后，按业务场景触发对应流程模板
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone="green">系统模板 {templates.length} 个</Badge>
            <Badge tone="indigo">含通用兜底</Badge>
            <button
              onClick={openCreateTemplate}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-[12px] font-extrabold hover:bg-indigo-700"
            >
              <Plus className="w-3.5 h-3.5" />
              新增模板
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {templates.map((template) => (
          <WorkflowTemplateCard
            key={template.scenario}
            template={template}
            primaryActionLabel="编辑模板"
            secondaryActionLabel="复制"
            onPrimaryAction={() => openEditTemplate(template)}
            onSecondaryAction={() => {
              setEditingTemplate({
                ...template,
                scenario: `${template.scenario} 副本`,
                steps: template.steps.map((step) => ({
                  ...step,
                  skills: [...step.skills],
                })),
              });
              setIsTemplateEditorOpen(true);
            }}
          />
        ))}
      </div>

      <SaveBar label="发布流程模板" />
      {isTemplateEditorOpen && editingTemplate && (
        <WorkflowTemplateEditorModal
          template={editingTemplate}
          onChange={setEditingTemplate}
          onClose={() => {
            setIsTemplateEditorOpen(false);
            setEditingTemplate(null);
          }}
          onSave={saveTemplate}
        />
      )}
    </PanelShell>
  );
}

function WorkflowTemplateCard({
  template,
  primaryActionLabel,
  secondaryActionLabel,
  onPrimaryAction,
  onSecondaryAction,
}: {
  key?: React.Key;
  template: WorkflowTemplate;
  primaryActionLabel: string;
  secondaryActionLabel: string;
  onPrimaryAction: () => void;
  onSecondaryAction: () => void;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/70 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <h4 className="text-[15px] font-extrabold text-slate-850">
              {template.scenario}
            </h4>
            <Badge>{template.category}</Badge>
            {template.priority && (
              <Badge
                tone={
                  template.priority === "高"
                    ? "red"
                    : template.priority === "中"
                      ? "amber"
                      : "slate"
                }
              >
                {template.priority}优先级
              </Badge>
            )}
            {typeof template.enabled === "boolean" && (
              <Badge tone={template.enabled ? "green" : "slate"}>
                {template.enabled ? "启用" : "停用"}
              </Badge>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold">
            <span className="text-slate-400">关注事项来源</span>
            <span className="text-slate-600 leading-relaxed">
              {template.source || "基于全局模板派生的个人自定义处理流程"}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onPrimaryAction}
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-[12px] font-extrabold text-slate-600 hover:text-indigo-700 hover:border-indigo-200"
          >
            {primaryActionLabel}
          </button>
          <button
            onClick={onSecondaryAction}
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-[12px] font-extrabold text-slate-600 hover:text-indigo-700 hover:border-indigo-200"
          >
            {secondaryActionLabel}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-left table-fixed">
          <colgroup>
            <col className="w-[23%]" />
            <col className="w-[31%]" />
            <col className="w-[12%]" />
            <col className="w-[9%]" />
            <col className="w-[25%]" />
          </colgroup>
          <thead className="bg-white border-b border-slate-100">
            <tr className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
              <th className="px-4 py-3">步骤列表</th>
              <th className="px-4 py-3">步骤说明</th>
              <th className="px-4 py-3">步骤类型</th>
              <th className="px-4 py-3">是否必做</th>
              <th className="px-4 py-3">默认 Skill 绑定</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {template.steps.map((step, index) => (
              <tr
                key={`${template.scenario}-${step.name}`}
                className="hover:bg-slate-50/70 transition-colors"
              >
                <td className="px-4 py-4 align-top">
                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 flex items-center justify-center text-[11px] font-extrabold shrink-0">
                      {index + 1}
                    </span>
                    <div className="text-[13px] font-extrabold text-slate-800 leading-snug">
                      {step.name}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 align-top text-[12.5px] text-slate-600 font-semibold leading-relaxed">
                  {step.desc || "按顺序执行，完成后进入下一步骤"}
                </td>
                <td className="px-4 py-4 align-top">
                  <Badge tone={step.type.includes("AI") ? "indigo" : "slate"}>
                    {step.type}
                  </Badge>
                </td>
                <td className="px-4 py-4 align-top">
                  <span
                    className={`inline-flex items-center gap-1.5 text-[12px] font-extrabold ${
                      step.required ? "text-rose-600" : "text-slate-500"
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    {step.required ? "必做" : "可选"}
                  </span>
                </td>
                <td className="px-4 py-4 align-top">
                  <div className="flex flex-wrap gap-1.5">
                    {step.skills.map((skill) => (
                      <Badge key={`${step.name}-${skill}`} tone="indigo">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function WorkflowTemplateEditorModal({
  template,
  onChange,
  onClose,
  onSave,
}: {
  template: WorkflowTemplate;
  onChange: (template: WorkflowTemplate) => void;
  onClose: () => void;
  onSave: (template: WorkflowTemplate) => void;
}) {
  const inputClass =
    "w-full border border-slate-200 rounded-lg px-3 py-2.5 text-[13px] font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 placeholder:text-slate-400";

  const update = <K extends keyof WorkflowTemplate>(
    key: K,
    value: WorkflowTemplate[K],
  ) => {
    onChange({ ...template, [key]: value });
  };

  const updateStep = <K extends keyof WorkflowStep>(
    index: number,
    key: K,
    value: WorkflowStep[K],
  ) => {
    onChange({
      ...template,
      steps: template.steps.map((step, stepIndex) =>
        stepIndex === index ? { ...step, [key]: value } : step,
      ),
    });
  };

  const addStep = () => {
    onChange({
      ...template,
      steps: [
        ...template.steps,
        {
          name: "新步骤",
          desc: "请填写步骤说明。",
          type: "AI处理",
          required: true,
          skills: ["任务待办智能提醒"],
        },
      ],
    });
  };

  return (
    <div
      className="fixed inset-0 z-[9998] bg-slate-950/30 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[880px] max-h-[88vh] overflow-hidden bg-white rounded-2xl border border-slate-200 shadow-2xl animate-in fade-in zoom-in-95 duration-200 flex flex-col"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/70 flex items-start justify-between">
          <div>
            <h2 className="text-[16px] font-extrabold text-slate-850">
              流程模板配置
            </h2>
            <p className="text-[12px] text-slate-500 font-semibold mt-1">
              配置场景、分类、优先级、关注事项来源，以及每个步骤的类型、必做状态和默认
              Skill。
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white border border-transparent hover:border-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="场景名称">
              <input
                value={template.scenario}
                onChange={(event) => update("scenario", event.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="业务场景分类">
              <select
                value={template.category}
                onChange={(event) => update("category", event.target.value)}
                className={`${inputClass} bg-white`}
              >
                {EVENT_CATEGORIES.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </Field>
            <Field label="默认优先级">
              <select
                value={template.priority || "中"}
                onChange={(event) =>
                  update("priority", event.target.value as RulePriority)
                }
                className={`${inputClass} bg-white`}
              >
                {RULE_PRIORITIES.map((priority) => (
                  <option key={priority}>{priority}</option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="关注事项来源">
            <textarea
              value={template.source || ""}
              onChange={(event) => update("source", event.target.value)}
              className={`${inputClass} min-h-[76px] resize-none`}
            />
          </Field>

          <div className="rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 bg-slate-50/70 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-[13px] font-extrabold text-slate-800">
                步骤配置
              </h3>
              <button
                onClick={addStep}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-[12px] font-extrabold text-slate-600 hover:text-indigo-700 hover:border-indigo-200"
              >
                新增步骤
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {template.steps.map((step, index) => (
                <div
                  key={`${step.name}-${index}`}
                  className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3"
                >
                  <Field label={`步骤 ${index + 1} 名称`}>
                    <input
                      value={step.name}
                      onChange={(event) =>
                        updateStep(index, "name", event.target.value)
                      }
                      className={inputClass}
                    />
                  </Field>
                  <Field label="步骤类型">
                    <select
                      value={step.type}
                      onChange={(event) =>
                        updateStep(
                          index,
                          "type",
                          event.target.value as WorkflowStep["type"],
                        )
                      }
                      className={`${inputClass} bg-white`}
                    >
                      {WORKFLOW_STEP_TYPES.map((type) => (
                        <option key={type}>{type}</option>
                      ))}
                    </select>
                  </Field>
                  <div className="md:col-span-2">
                    <Field label="步骤说明">
                      <textarea
                        value={step.desc}
                        onChange={(event) =>
                          updateStep(index, "desc", event.target.value)
                        }
                        className={`${inputClass} min-h-[68px] resize-none`}
                      />
                    </Field>
                  </div>
                  <Field label="默认 Skill 绑定（用顿号或逗号分隔）">
                    <input
                      value={step.skills.join("、")}
                      onChange={(event) =>
                        updateStep(
                          index,
                          "skills",
                          event.target.value
                            .split(/[、,，]/)
                            .map((item) => item.trim())
                            .filter(Boolean),
                        )
                      }
                      className={inputClass}
                    />
                  </Field>
                  <label className="inline-flex items-center gap-2 text-[13px] font-bold text-slate-700 self-end pb-2">
                    <input
                      type="checkbox"
                      checked={step.required}
                      onChange={(event) =>
                        updateStep(index, "required", event.target.checked)
                      }
                      className="w-4 h-4 rounded text-indigo-600 border-slate-300"
                    />
                    是否必做
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-[13px] font-extrabold text-slate-600 hover:bg-slate-50"
          >
            取消
          </button>
          <button
            onClick={() => onSave(template)}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-[13px] font-extrabold hover:bg-indigo-700"
          >
            保存模板
          </button>
        </div>
      </div>
    </div>
  );
}

function RuleEditorModal({
  rule,
  onChange,
  onClose,
  onSave,
}: {
  rule: RuleTemplate;
  onChange: (rule: RuleTemplate) => void;
  onClose: () => void;
  onSave: (rule: RuleTemplate) => void;
}) {
  const inputClass =
    "w-full border border-slate-200 rounded-lg px-3 py-2.5 text-[13px] font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 placeholder:text-slate-400";
  const update = <K extends keyof RuleTemplate>(
    key: K,
    value: RuleTemplate[K],
  ) => {
    onChange({ ...rule, [key]: value });
  };

  return (
    <div
      className="fixed inset-0 z-[9998] bg-slate-950/30 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[760px] max-h-[88vh] overflow-hidden bg-white rounded-2xl border border-slate-200 shadow-2xl animate-in fade-in zoom-in-95 duration-200 flex flex-col"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/70 flex items-start justify-between">
          <div>
            <h2 className="text-[16px] font-extrabold text-slate-850">
              关注事项生成规则配置
            </h2>
            <p className="text-[12px] text-slate-500 font-semibold mt-1">
              作用于小模型粗筛候选集；触发字段/阈值表达式是大模型复核的唯一判定口径
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white border border-transparent hover:border-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="规则名称">
              <input
                value={rule.name}
                onChange={(event) => update("name", event.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="业务场景分类">
              <select
                value={rule.category}
                onChange={(event) => update("category", event.target.value)}
                className={`${inputClass} bg-white`}
              >
                {EVENT_CATEGORIES.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </Field>
            <Field label="默认优先级">
              <select
                value={rule.priority}
                onChange={(event) =>
                  update("priority", event.target.value as RulePriority)
                }
                className={`${inputClass} bg-white`}
              >
                {RULE_PRIORITIES.map((priority) => (
                  <option key={priority}>{priority}</option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="触发条件和阈值规则">
            <textarea
              value={rule.trigger}
              onChange={(event) => update("trigger", event.target.value)}
              className={`${inputClass} min-h-[104px] resize-none`}
              placeholder="例如：小模型命中贷款到期客户 & 对公贷款余额≥1000万 & 贷款到期日距当日≤30天"
            />
          </Field>

          <Field label="大模型收敛复核逻辑">
            <textarea
              value={rule.convergence}
              onChange={(event) => update("convergence", event.target.value)}
              className={`${inputClass} min-h-[104px] resize-none`}
              placeholder="说明大模型如何按本条规则口径语义核验、剔除假性命中、价值打分收敛"
            />
          </Field>

          <label className="inline-flex items-center gap-2 text-[13px] font-bold text-slate-700">
            <input
              type="checkbox"
              checked={rule.enabled}
              onChange={(event) => update("enabled", event.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 border-slate-300"
            />
            启用此规则模板
          </label>
        </div>

        <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-[13px] font-extrabold text-slate-600 hover:bg-slate-50"
          >
            取消
          </button>
          <button
            onClick={() => onSave(rule)}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-[13px] font-extrabold hover:bg-indigo-700"
          >
            保存规则
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-[12px] font-extrabold text-slate-600 mb-1.5">
        {label}
      </span>
      {children}
    </label>
  );
}

function RuleCard({
  rule,
  scope,
  onToggle,
  onEdit,
}: {
  key?: React.Key;
  rule: RuleTemplate;
  scope: "global" | "personal";
  onToggle: (id: string) => void;
  onEdit: (rule: RuleTemplate) => void;
}) {
  const priorityTone: "red" | "amber" | "slate" =
    rule.priority === "高" ? "red" : rule.priority === "中" ? "amber" : "slate";
  const isGlobal = scope === "global";

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm p-5 hover:border-indigo-200 transition-colors">
      {/* 一级 · 规则名称（主） + 操作 */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11.5px] font-bold text-slate-400 mb-1">
            规则名称
          </div>
          <h4 className="text-[15px] font-extrabold text-slate-850 leading-tight">
            {rule.name}
          </h4>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <label className="flex items-center gap-1.5 text-[12px] font-bold text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={rule.enabled}
              onChange={() => onToggle(rule.id)}
              className="w-4 h-4 rounded text-indigo-600 border-slate-300"
            />
            启用
          </label>
          <button
            onClick={() => onEdit(rule)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-[12px] font-extrabold text-slate-600 hover:text-indigo-700 hover:border-indigo-200"
          >
            <Edit3 className="w-3.5 h-3.5" />
            编辑
          </button>
        </div>
      </div>

      {/* 二级 · 触发条件和阈值规则（核心，强调） */}
      <div className="mt-4 rounded-xl border border-indigo-100 border-l-[3px] border-l-indigo-400 bg-indigo-50/50 px-4 py-3">
        <div className="flex items-center gap-1.5 mb-1.5">
          <Filter className="w-3.5 h-3.5 text-indigo-600" />
          <span className="text-[11.5px] font-extrabold text-indigo-700">
            触发条件和阈值规则
          </span>
        </div>
        <p className="text-[12.5px] font-bold text-slate-800 leading-relaxed">
          {rule.trigger}
        </p>
      </div>

      {/* 三级 · 大模型收敛复核（辅助） */}
      <div className="mt-3">
        <div className="text-[11.5px] font-bold text-slate-400 mb-1">
          大模型收敛复核
        </div>
        <p className="text-[12px] font-semibold text-slate-600 leading-relaxed">
          {rule.convergence}
        </p>
      </div>

      {/* 元信息 · 分类 / 优先级 / 状态（保留字段 key） */}
      <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <div className="text-[11.5px] font-bold text-slate-400 mb-1.5">
            业务场景分类
          </div>
          <Badge>{rule.category}</Badge>
        </div>
        <div>
          <div className="text-[11.5px] font-bold text-slate-400 mb-1.5">
            默认优先级
          </div>
          <Badge tone={priorityTone}>{rule.priority}</Badge>
        </div>
        <div>
          <div className="text-[11.5px] font-bold text-slate-400 mb-1.5">
            规则启用状态
          </div>
          <Badge tone={rule.enabled ? "green" : "slate"}>
            {rule.enabled ? "启用" : "停用"}
          </Badge>
        </div>
      </div>
    </div>
  );
}

function PersonalRules() {
  const [rules, setRules] = useState<RuleTemplate[]>([
    {
      id: "personal-marketing-focus",
      name: "重点维护客户营销机会优先提醒",
      category: "营销机会",
      trigger:
        "小模型命中营销候选客户 & 客户属于本人重点维护名单 & 近30天无触达记录 & 不属于全局高风险事项",
      priority: "中",
      convergence:
        "大模型按全局规则口径先排除风险冲突，再结合客户维护等级、近期互动记录、产品适配度收敛为个人关注事项。",
      enabled: true,
    },
    {
      id: "personal-follow-up",
      name: "暂缓事项到期前跟进提醒",
      category: "其他事项",
      trigger:
        "小模型命中待跟进事项 & 事项由本人暂缓 & 距暂缓到期时间≤1天 & 全局事项状态未关闭",
      priority: "中",
      convergence:
        "大模型核验事项是否已被全局流程关闭或升级，剔除已处理事项，保留仍需本人跟进的有效提醒。",
      enabled: true,
    },
  ]);
  const [editingRule, setEditingRule] = useState<RuleTemplate | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  const openCreateRule = () => {
    setEditingRule({
      ...emptyRuleDraft,
      id: `personal-rule-${Date.now()}`,
      name: "新建个人规则",
      trigger: "小模型命中候选客户 & 请配置个人偏好的补充条件",
      convergence: "大模型先校验是否与全局规则冲突，再按个人偏好进行语义收敛。",
    });
    setIsEditorOpen(true);
  };

  const openEditRule = (rule: RuleTemplate) => {
    setEditingRule({ ...rule });
    setIsEditorOpen(true);
  };

  const saveRule = (rule: RuleTemplate) => {
    setRules((prev) => {
      const exists = prev.some((item) => item.id === rule.id);
      return exists
        ? prev.map((item) => (item.id === rule.id ? rule : item))
        : [rule, ...prev];
    });
    setIsEditorOpen(false);
    setEditingRule(null);
  };

  const toggleRule = (ruleId: string) => {
    setRules((prev) =>
      prev.map((rule) =>
        rule.id === ruleId ? { ...rule, enabled: !rule.enabled } : rule,
      ),
    );
  };

  return (
    <PanelShell
      eyebrow="个人设置"
      title="我的关注事项生成规则"
      desc="可在全局规则基础上配置个人补充规则；若个人规则与全局冲突，系统以全局规则为准。"
      icon={<SlidersHorizontal className="w-5 h-5 text-indigo-600" />}
    >
      <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 flex items-start gap-3">
        <Lock className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
        <div>
          <div className="text-[13px] font-extrabold text-amber-900">
            全局规则优先级最高
          </div>
          <p className="text-[12.5px] text-amber-800/80 font-semibold leading-relaxed mt-1">
            个人规则只作为本人补充偏好。若与全局规则、风险强制规则、合规闭环规则冲突，系统将自动采用全局规则，请勿覆盖全局强制口径。
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
        <PreferenceCard
          title="默认时间视角"
          desc="打开首页后默认进入哪个时间范围"
          control={
            <select className="border border-slate-200 rounded-lg px-3 py-2 text-[13px] font-semibold text-slate-700 bg-white">
              <option>今日</option>
              <option>本周</option>
            </select>
          }
        />
        <PreferenceCard
          title="默认队列"
          desc="打开关注事项后优先展示哪个队列"
          control={
            <select className="border border-slate-200 rounded-lg px-3 py-2 text-[13px] font-semibold text-slate-700 bg-white">
              <option>立即处理</option>
              <option>今日关注</option>
              <option>待反馈</option>
              <option>后续跟进</option>
            </select>
          }
        />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-5 py-4 flex items-center justify-between mb-4">
        <div>
          <h3 className="text-[14px] font-extrabold text-slate-800">
            个人规则模板
          </h3>
          <p className="text-[12px] text-slate-500 font-semibold mt-0.5">
            字段结构与全局规则一致，但只影响本人首页候选事项收敛
          </p>
        </div>
        <button
          onClick={openCreateRule}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-[12px] font-extrabold hover:bg-indigo-700"
        >
          <Plus className="w-3.5 h-3.5" />
          新增个人规则
        </button>
      </div>

      <div className="space-y-3">
        {rules.map((rule) => (
          <RuleCard
            key={rule.id}
            rule={rule}
            scope="personal"
            onToggle={toggleRule}
            onEdit={openEditRule}
          />
        ))}
      </div>

      <SaveBar label="保存个人生成偏好" />
      {isEditorOpen && editingRule && (
        <RuleEditorModal
          rule={editingRule}
          onChange={setEditingRule}
          onClose={() => {
            setIsEditorOpen(false);
            setEditingRule(null);
          }}
          onSave={saveRule}
        />
      )}
    </PanelShell>
  );
}

function PersonalWorkflow() {
  return (
    <PanelShell
      eyebrow="个人设置"
      title="我的处理流程设置"
      desc="可在全局标准模板基础上配置个人自定义流程；未命中个人配置或与全局冲突时，以全局模板为最高优先级。"
      icon={<UserCog className="w-5 h-5 text-indigo-600" />}
    >
      <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 flex items-start gap-3">
        <Lock className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
        <div>
          <div className="text-[13px] font-extrabold text-amber-900">
            全局模板优先级最高
          </div>
          <p className="text-[12.5px] text-amber-800/80 font-semibold leading-relaxed mt-1">
            个人配置只作为本人处理偏好。若个人流程未命中、缺少必做步骤，或与全局风险/合规模板冲突，系统将自动采用全局事项处理流程，请勿覆盖全局强制闭环要求。
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-5">
        <PreferenceCard
          title="完成后动作"
          desc="处理完成后默认关闭事项或进入待反馈"
          control={
            <select className="border border-slate-200 rounded-lg px-3 py-2 text-[13px] font-semibold text-slate-700 bg-white">
              <option>需要客户反馈时进入待反馈</option>
              <option>直接标记已完成</option>
            </select>
          }
        />
        <PreferenceCard
          title="提醒提前量"
          desc="后续跟进事项触发提醒的默认时间"
          control={
            <select className="border border-slate-200 rounded-lg px-3 py-2 text-[13px] font-semibold text-slate-700 bg-white">
              <option>30 分钟</option>
              <option>1 小时</option>
              <option>1 天</option>
            </select>
          }
        />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
          <div>
            <h3 className="text-[14px] font-extrabold text-slate-800">
              我的自定义流程模板
            </h3>
            <p className="text-[12px] text-slate-500 font-semibold mt-0.5">
              支持本人基于全局模板补充默认 Skill、完成后动作和个人处理顺序
            </p>
          </div>
          <button className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-[12px] font-extrabold text-slate-600 hover:text-indigo-700 hover:border-indigo-200">
            新增个人模板
          </button>
        </div>
        <div className="divide-y divide-slate-100">
          {personalWorkflowTemplates.map((template) => (
            <div key={template.scenario} className="p-5">
              <WorkflowTemplateCard
                template={{
                  ...template,
                  source:
                    "个人模板仅在不违反全局模板必做步骤和合规闭环要求时生效",
                }}
                primaryActionLabel="编辑个人配置"
                secondaryActionLabel="恢复全局默认"
                onPrimaryAction={() => {}}
                onSecondaryAction={() => {}}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
          <div>
            <h3 className="text-[14px] font-extrabold text-slate-800">
              常用 Skill 优先绑定
            </h3>
            <p className="text-[12px] text-slate-500 font-semibold mt-0.5">
              创建事项或处理步骤时优先推荐这些 Skill
            </p>
          </div>
          <button className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-[12px] font-extrabold text-slate-600 hover:text-indigo-700 hover:border-indigo-200">
            管理排序
          </button>
        </div>
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-3">
          {personalSkills.map((skill, index) => (
            <div
              key={skill}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex items-start gap-3"
            >
              <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 flex items-center justify-center text-[12px] font-extrabold shrink-0">
                {index + 1}
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-extrabold text-slate-800">
                  {skill}
                </div>
                <div className="text-[12px] text-slate-500 font-semibold mt-1">
                  默认用于风险识别、客户摘要、处理留痕或营销线索生成
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <SaveBar label="保存个人流程偏好" />
    </PanelShell>
  );
}

function PanelShell({
  eyebrow,
  title,
  desc,
  icon,
  children,
}: {
  eyebrow: string;
  title: string;
  desc: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="mb-6">
        <div className="text-[11px] font-extrabold text-indigo-600 uppercase tracking-wider mb-2">
          {eyebrow}
        </div>
        <h1 className="text-xl font-extrabold text-slate-850 flex items-center gap-2">
          {icon}
          {title}
        </h1>
        <p className="text-[13px] text-slate-500 mt-1 font-semibold leading-relaxed">
          {desc}
        </p>
      </div>
      {children}
    </div>
  );
}

function Metric({
  label,
  value,
  desc,
}: {
  label: string;
  value: string;
  desc: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="text-[12px] font-bold text-slate-400">{label}</div>
      <div className="text-[20px] font-extrabold text-slate-850 mt-1">
        {value}
      </div>
      <div className="text-[11.5px] font-semibold text-slate-500 mt-1">
        {desc}
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px] font-extrabold text-slate-400 mb-1">
        {label}
      </div>
      <div className="text-slate-700 leading-relaxed">{value}</div>
    </div>
  );
}

function InfoBlock({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
      <SectionLabel icon={icon} label={label} />
      <div className="text-[12.5px] text-slate-700 font-semibold leading-relaxed mt-2">
        {value}
      </div>
    </div>
  );
}

function SectionLabel({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
      {icon}
      {label}
    </div>
  );
}

function Badge({
  children,
  tone = "slate",
}: {
  children: React.ReactNode;
  tone?: "slate" | "indigo" | "green" | "red" | "amber";
  key?: React.Key;
}) {
  const styles =
    tone === "indigo"
      ? "bg-indigo-50 text-indigo-700 border-indigo-100"
      : tone === "green"
        ? "bg-emerald-50 text-emerald-700 border-emerald-100"
        : tone === "red"
          ? "bg-rose-50 text-rose-700 border-rose-100"
          : tone === "amber"
            ? "bg-amber-50 text-amber-700 border-amber-100"
            : "bg-slate-100 text-slate-600 border-slate-200";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-extrabold ${styles}`}
    >
      {children}
    </span>
  );
}

function PreferenceCard({
  title,
  desc,
  control,
}: {
  title: string;
  desc: string;
  control: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col gap-3">
      <div>
        <h3 className="text-[14px] font-extrabold text-slate-800">{title}</h3>
        <p className="text-[12px] font-semibold text-slate-500 mt-1 leading-relaxed">
          {desc}
        </p>
      </div>
      <div>{control}</div>
    </div>
  );
}

function Toggle({ defaultChecked = false }: { defaultChecked?: boolean }) {
  return (
    <label className="inline-flex items-center gap-2 text-[13px] font-bold text-slate-700">
      <input
        type="checkbox"
        defaultChecked={defaultChecked}
        className="w-4 h-4 rounded text-indigo-600 border-slate-300"
      />
      开启
    </label>
  );
}

function SaveBar({ label }: { label: string }) {
  return (
    <div className="sticky bottom-0 mt-6 rounded-xl border border-slate-200 bg-white/90 backdrop-blur px-4 py-3 shadow-lg shadow-slate-200/60 flex items-center justify-between">
      <div className="flex items-center gap-2 text-[12.5px] font-semibold text-slate-500">
        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
        保存后展示即时反馈
      </div>
      <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-[13px] font-extrabold rounded-lg shadow-sm transition-colors">
        {label}
      </button>
    </div>
  );
}

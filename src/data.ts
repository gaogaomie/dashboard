import { ChatGroup, FileNode, Skill } from './types';

export const historyData: ChatGroup[] = [
  {
    date: '今天',
    items: [
      { id: '1', title: '分析星海科技财报异常', type: 'message' },
      { id: '2', title: '起草星海科技尽调报告...', type: 'message' },
      { id: '3', title: '帮我查询明天要走访的...', type: 'message' },
      { id: '4', title: '一键提取财报关键指标...', type: 'message' },
      { id: '5', title: '@credit_risk ...', type: 'message' },
      { id: '6', title: '跟踪昨天提交的授信审...', type: 'message' },
      { id: '7', title: '帮我做一个PPT，关...', type: 'message' },
      { id: '8', title: '定时扫描不良预警客群...', type: 'scheduled' },
    ]
  },
  {
    date: '昨天',
    items: [
      { id: '9', title: '整理昨天面签收集的材...', type: 'message' },
      { id: '10', title: '整理面签待办清单', type: 'calendar' },
      { id: '11', title: '下午3点拜访客户提醒', type: 'calendar' },
      { id: '12', title: '了解下实控人的名下企...', type: 'message' },
      { id: '13', title: '信贷系统录入辅助...', type: 'message' },
      { id: '14', title: '@compliance ...', type: 'message' },
      { id: '17', title: '监控重点客户司法涉诉...', type: 'scheduled' },
    ]
  }
];

export const fileSpaceData: FileNode[] = [
  {
    id: 'ws-1', name: '我的工作区', type: 'folder', children: [
      { 
        id: 'ws-1-1', name: '授信申报', type: 'folder', children: [
          { id: 'f-5', name: '星海科技_授信申报书_2023.docx', type: 'file', content: '# 星海科技 - 授信申报材料\n\n## 企业概况\n- 企业名称：星海科技有限公司\n- 所属行业：高端制造\n- 申请敞口：2000万元\n\n## 财务分析\n根据2023年前三季度财报显示，营收稳步增长，但应收账款周转率有所下降，建议关注关联方资金占用风险。' },
          { id: 'f-6', name: '星海科技_近期人行征信.pdf', type: 'file', content: '（征信报告扫描件）本报告仅供内部授信审批使用。' }
        ] 
      },
      { 
        id: 'ws-1-2', name: '贷前尽调', type: 'folder', children: [
          { id: 'f-7', name: '现场核查照片及记录.png', type: 'file', content: '[图片]' },
          { id: 'f-8', name: '水务税务明细交叉验证.xlsx', type: 'file', content: '纳税评级：A级\n近六个月电费呈现增长趋势，反映产能利用率较高。' }
        ] 
      },
      { id: 'ws-1-3', name: '贷后检查', type: 'folder', children: [] },
    ]
  }
];

export const knowledgeSpaceData: FileNode[] = [
  {
    id: 'wiki-1', name: '行内政策规定', type: 'folder', children: [
      {
        id: 'wiki-1-1', name: '最新下发信贷政策（2023）', type: 'folder', children: [
          { id: 'f-1', name: '2023小微专属信贷产品指引.md', type: 'file', content: '# 小微专属信贷产品指引\n\n## 准入条件\n- 经营实体成立满1年\n- 纳税评级B级以上\n- 借款人及配偶无不良征信记录\n\n## 额度测算\n主要参考上一年度纳税总额、开票收入或者年结算流水。' },
          { id: 'f-2', name: '制造业支持政策红头文件.pdf', type: 'file', content: '关于加大专精特新制造业支持力度的通知...' },
        ]
      },
      { id: 'wiki-1-2', name: '审批避坑指南（合规WIKI）', type: 'folder', children: [] },
    ]
  },
  { id: 'wiki-2', name: '行业分析报告（外部）', type: 'folder', children: [
      { id: 'f-9', name: '新能源汽车产业链分析.pdf', type: 'file', content: '当前政策补贴退坡，关注下游价格战向上游的传导效应。' },
      { id: 'f-10', name: '高端轴承国产替代趋势.docx', type: 'file', content: '分析报告...' }
  ] },
  { id: 'wiki-3', name: '公共知识库', type: 'folder', children: [] },
  { id: 'wiki-4', name: '尽调模板库', type: 'folder', children: [
      { id: 'f-11', name: '标准贷前尽调表.xlsx', type: 'file', content: '需填写字段：\n- 经营真实性核查\n- 隐形负债摸排\n- 资金用途监管' }
  ] },
];

export const MOCK_SKILLS: Skill[] = [
  {
    id: "s-1",
    name: "财报OCR自动识别与校验",
    metadata: "一键识别多种格式账套财报，自动校验平衡逻辑，发现异常科目变动并提示风险",
    category: "常用",
  },
  {
    id: "s-2",
    name: "信贷系统预填报",
    metadata: "一键分析客户资料包，提取核心工商及财务数据，自动往信贷系统表单预填报",
    category: "信贷",
  },
  {
    id: "s-3",
    name: "到期事项智能提醒",
    metadata: "智能监测名下客户授信、流贷及利息支付截止期，通过多渠道自动发出履约催收提醒",
    category: "常用",
  },
  {
    id: "s-4",
    name: "风险预警信号实时推送",
    metadata: "全网鹰眼扫描企业关联司法涉诉、股权变更或重大外部违约事件，实时推送至工作流",
    category: "风控",
  },
  {
    id: "s-5",
    name: "任务待办智能提醒",
    metadata: "根据当日拜访名录、紧急限时流程及重要面签计划，动态调整并智能规划代办事项",
    category: "常用",
  },
  {
    id: "s-6",
    name: "审批流程节点自动跟踪",
    metadata: "实时追踪上报审批流在分行、合规或审贷会各环节的驻留时长，自动定位当前审核人",
    category: "常用",
  },
  {
    id: "s-7",
    name: "工作留痕自动生成",
    metadata: "上门拜访走记完成后，一键录入拜访大纲，自动翻译并汇编成标准的信贷日志归档",
    category: "常用",
  },
  {
    id: "s-8",
    name: "授信调查报告智能生成",
    metadata: "基于公开工商、财报核算、水电底账等多元数据，一键智创标准版授信调查初稿",
    category: "信贷",
  },
  {
    id: "s-9",
    name: "贷后检查报告辅助生成",
    metadata: "自动整合放款后资金动向、现场勘察记录及最新还款流水，辅助生成季度贷后检查表",
    category: "信贷",
  },
  {
    id: "s-10",
    name: "申报材料模板化制作",
    metadata: "内置各类专属授信、保理、贴现模板，输入基础参数实现报告格式一键排版输出",
    category: "信贷",
  },
  {
    id: "s-11",
    name: "材料完整性自动校验",
    metadata: "OCR极速筛查申贷材料清单，自动检出缺失要件痕迹（如法人章模糊、纸张过期等）",
    category: "信贷",
  },
  {
    id: "s-12",
    name: "报告质量智能初筛",
    metadata: "引入审贷委员会准入红线规则库，对呈报报告进行关键财务和准入红线合规审查",
    category: "风控",
  },
  {
    id: "s-13",
    name: "日报/周报/月报自动撰写",
    metadata: "动态统计本期新客意向、放款规模、回本笔数及走访进度，一键快速输出总结汇报",
    category: "常用",
  },
  {
    id: "s-14",
    name: "非标单据智能解析",
    metadata: "解析物流签单、商业采购合同、税票等零散纸张，清洗分析上下游供应链真实贸易逻辑",
    category: "常用",
  },
  {
    id: "s-15",
    name: "流水智能分析",
    metadata: "一键分析企业中长期银行流水账，识别大额对手频繁变动、空壳回滚或自循环疑似风险",
    category: "风控",
  },
  {
    id: "s-16",
    name: "审批材料智能检查",
    metadata: "快速核验申报书、征信及抵质押证明之间的财务和权属交叉匹配度，规避欺诈隐患",
    category: "风控",
  },
  {
    id: "s-17",
    name: "客户360画像汇总与自动分析",
    metadata: "跨部门拉取并归流目标企业的税务、社保、知识产权及司法经营全景多维雷达图谱",
    category: "常用",
  },
  {
    id: "s-18",
    name: "行业研究报告脱水摘要",
    metadata: "自动脱水提炼数万字的研究院行业研报，精确抓取发展瓶颈、违约预示与主线图表",
    category: "常用",
  },
  {
    id: "s-19",
    name: "客户关联关系图谱自动构建",
    metadata: "智能识别多级参控股子公司、实控人名下交叉企业、配偶关联资产及集团空壳传导",
    category: "风控",
  },
  {
    id: "s-20",
    name: "风险点初步筛查",
    metadata: "过滤重点敏感领域红线，排摸存续期对外大额抵押，提示连带拆借互保隐性负债",
    category: "风控",
  },
  {
    id: "s-21",
    name: "客户业务信息一键查询",
    metadata: "秒级拉取目标客户及核心供应链上下游成员的企业主体、行政处罚及司法进展",
    category: "常用",
  },
  {
    id: "s-22",
    name: "行业风险实时推送",
    metadata: "依据全行授信风向标，每日更新主干行业（如房地产、冶金等）的政策与准入变动",
    category: "风控",
  },
  {
    id: "s-23",
    name: "潜在客户智能筛选与推荐",
    metadata: "定位支行周边园区、高新技术产业集群，基于准入偏好大数据模型筛选高收益白名单",
    category: "营销",
  },
  {
    id: "s-24",
    name: "精准营销线索生成",
    metadata: "自动抓取企业中标公示、新办重大工程、开桩动工等核心商业变动生成优质销售时机",
    category: "营销",
  },
  {
    id: "s-25",
    name: "客户拜访路线智能规划",
    metadata: "根据客户走访计划及实时拥堵路面网络，计算极佳的环线次序，大幅提升走访效率",
    category: "常用",
  },
  {
    id: "s-26",
    name: "拜访准备智能助手",
    metadata: "走访前极速汇编客户历史往来产品、决策层偏好、拜访目的及主推解决方案简章",
    category: "营销",
  },
  {
    id: "s-27",
    name: "客户关系图谱构建",
    metadata: "图可视化梳理存量客群的供应链生态圈及其关联个人利益实体，拓展拓客网络面",
    category: "常用",
  },
  {
    id: "s-28",
    name: "存量客户分层维护",
    metadata: "多指标测算存量客群流失概率与贡献价值度，精准给出阶梯化维系与交叉营销动作",
    category: "营销",
  },
  {
    id: "s-29",
    name: "综合金融服务智能推荐",
    metadata: "根据企业发展所处周期，定制设计零售/消费贷、薪代发、跨境结算的多维打包方案",
    category: "营销",
  },
  {
    id: "s-30",
    name: "信贷产品智能匹配",
    metadata: "根据客户的融资缺口、担保抓手和纳税评级状况，自动推荐最适信贷产品谱系",
    category: "营销",
  },
  {
    id: "s-31",
    name: "客户沟通话术生成",
    metadata: "根据客户不同行业标签、企业性格特征，自动适配生成温和利导的高效说服话术",
    category: "营销",
  },
  {
    id: "s-32",
    name: "业务知识智能问答",
    metadata: "24小时秒答全行授信细则指引、押品核验标准及最新下发的业务通报等问询需求",
    category: "常用",
  },
  {
    id: "s-33",
    name: "授信方案智能拼图",
    metadata: "多因素交叉对比担保条件、财务底账以及行内核额规则，组合输出合理多敞口授信方案",
    category: "信贷",
  },
  {
    id: "s-34",
    name: "同业竞品情报实时抓取",
    metadata: "自动抓取外部同业竞品的信贷产品利率红线、抵押率等关键数据，提供竞争对策建议",
    category: "营销",
  }
];



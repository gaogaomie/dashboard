import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  FileText,
  FileSpreadsheet,
  FileImage,
  FileCode,
  BrainCircuit,
  X,
  Compass,
  LayoutDashboard,
  Users,
  Calendar,
  BarChart2,
  Bell,
  Settings,
  Star,
} from "lucide-react";
import { BankCustomer, FileNode } from "../types";
import { CustomerProfilePopover, CustomerProfile } from "./CustomerProfile";
import { ContactCustomerPopover, ContactCustomer } from "./ContactCustomer";
import { CustomerDetail } from "./CustomerDetail";
import EventsDashboard, { MOCK_EVENTS } from "./EventsDashboard";
import { CustomerPool } from "./CustomerPool";
import { SchedulePanel } from "./SchedulePanel";
import { SettingsPanel } from "./SettingsPanel";
import { StatsPanel } from "./StatsPanel";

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

interface CenterPanelProps {
  openFiles: FileNode[];
  activeFileId: string | null;
  onCloseFile: (id: string) => void;
  onSelectFile: (id: string) => void;
  viewMode: "home" | "workspace";
  onViewModeChange: (mode: "home" | "workspace") => void;
  onReorderFiles: (files: FileNode[]) => void;
  onCloseOthers: (id: string) => void;
  onCloseRight: (id: string) => void;
  onCloseAll: () => void;
}

const getFileIcon = (name: string) => {
  const n = name.toLowerCase();
  if (n.endsWith(".xlsx") || n.endsWith(".xls") || n.endsWith(".csv"))
    return <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />;
  if (n.endsWith(".md") || n.endsWith(".json"))
    return <FileCode className="w-4 h-4 text-amber-600 shrink-0" />;
  if (n.endsWith(".png") || n.endsWith(".jpg") || n.endsWith(".jpeg"))
    return <FileImage className="w-4 h-4 text-purple-500 shrink-0" />;
  if (n.endsWith(".pdf"))
    return <FileText className="w-4 h-4 text-rose-500 shrink-0" />;
  if (n.endsWith(".docx") || n.endsWith(".doc"))
    return <FileText className="w-4 h-4 text-blue-600 shrink-0" />;
  return <FileText className="w-4 h-4 text-slate-500 shrink-0" />;
};

export const mockCustomers: BankCustomer[] = [
  // 风险类 (7条) —— 均为对公企业客户
  {
    id: "c-1",
    name: "星海科技有限公司",
    customerId: "No. 88392011",
    customerType: "专精特新 / 制造业",
    category: "风险类",
    nature: "对公",
    legalPerson: "张明",
    creditCode: "91310115MA1K38X92A",
    realController: "张明（家族持股 68%）",
    operateYears: 16,
    registeredCapital: "5000 万元",
    reasonTitle: "【风险预警】贷款即将到期",
    reasonDesc:
      "一笔 2000 万流动资金贷款将于 3 天后（10月25日）到期，目前无资金留存。",
    reasonAction: "建议：提前联系客户确认还款资金安排，防范逾期风险。",
  },
  {
    id: "c-2",
    name: "蓝天环保集团",
    customerId: "No. 55920394",
    customerType: "绿色信贷 / 环保",
    category: "风险类",
    nature: "对公",
    legalPerson: "陈志远",
    creditCode: "91330106MA2F7Q61X2",
    realController: "陈志远",
    operateYears: 12,
    registeredCapital: "8000 万元",
    reasonTitle: "【负面舆情】环保违规处罚",
    reasonDesc:
      "系统监控到该企业因排放超标被环保局处以 50 万罚款，停产整顿 10 天。",
    reasonAction: "建议：走访核实停产影响，重新评估还款能力。",
  },
  {
    id: "c-3",
    name: "卓越科技责任公司",
    customerId: "No. 11029384",
    customerType: "小微企业 / 软件开发",
    category: "风险类",
    nature: "对公",
    legalPerson: "林浩",
    creditCode: "91440300MA5N3R12T9",
    realController: "林浩",
    operateYears: 6,
    registeredCapital: "500 万元",
    reasonTitle: "【经营异常】账户流水断崖",
    reasonDesc:
      "近 3 个月日均结算资金环比下降超过 40%，且伴随频繁小额跨行汇出。",
    reasonAction: "建议：实地探访经营场所，了解订单流失情况。",
  },
  {
    id: "c-4",
    name: "华强北电子贸易",
    customerId: "No. 33929401",
    customerType: "普惠型 / 批发零售",
    category: "风险类",
    nature: "对公",
    legalPerson: "黄伟强",
    creditCode: "91440300MA5G8B47K1",
    realController: "黄伟强",
    operateYears: 9,
    registeredCapital: "300 万元",
    reasonTitle: "【涉诉预警】合同违约纠纷",
    reasonDesc:
      "企查查动态：昨日新增 2 起开庭公告，作为被告涉及金额超 200 万。",
    reasonAction: "建议：查验是否有账户被诉前保全冻结的风险。",
  },
  {
    id: "c-5",
    name: "红星机械制造厂",
    customerId: "No. 44820122",
    customerType: "传统工业 / 制造业",
    category: "风险类",
    nature: "对公",
    legalPerson: "周建红",
    creditCode: "91320200MA1W9Y33R7",
    realController: "周建红",
    operateYears: 22,
    registeredCapital: "1.2 亿元",
    reasonTitle: "【关联方风险】担保链风险",
    reasonDesc: "该客户为其担保的关联企业“红太阳建材”已被列为被执行人。",
    reasonAction: "建议：约谈实控人，排查代偿敞口与反担保物情况。",
  },
  {
    id: "c-6",
    name: "天悦城商业管理",
    customerId: "No. 77392811",
    customerType: "中型企业 / 房产开发",
    category: "风险类",
    nature: "对公",
    legalPerson: "郑国华",
    creditCode: "91330104MA2H6K88F5",
    realController: "郑国华（集团持股 55%）",
    operateYears: 11,
    registeredCapital: "1 亿元",
    reasonTitle: "【预警信号】信贷资金违规",
    reasonDesc: "上周发放的经营贷疑似发生违规流向房地产关联账户的行为。",
    reasonAction: "建议：追踪资金链路，准备要求提前结清贷款的法律函告。",
  },
  {
    id: "c-7",
    name: "天天生鲜农业",
    customerId: "No. 66291033",
    customerType: "农业扶贫 / 农林牧渔",
    category: "风险类",
    nature: "对公",
    legalPerson: "吴茂林",
    creditCode: "91350100MA349P72H8",
    realController: "吴茂林",
    operateYears: 8,
    registeredCapital: "2000 万元",
    reasonTitle: "【行业风险】冷链物流受阻",
    reasonDesc: "近期台风灾害导致物流瘫痪，企业部分库存生鲜损毁。",
    reasonAction: "建议：主动排查受灾情况，评估是否需要启动展期审批流程。",
  },

  // 营销类 (7条)
  {
    id: "c-8",
    name: "新希望双语学校",
    customerId: "No. 99302111",
    customerType: "机构客户 / 教育",
    category: "营销类",
    nature: "对公",
    legalPerson: "王校长",
    creditCode: "5131011542891XQ33L",
    realController: "王校长",
    operateYears: 15,
    registeredCapital: "3000 万元",
    reasonTitle: "【营销机会】学费代收项目",
    reasonDesc: "临近秋季开学，该校历史未在我行开通批量代收学费业务。",
    reasonAction: "建议：拜访校方财务负责人，提供学费代收费率优惠方案。",
  },
  {
    id: "c-9",
    name: "海天信息技术",
    customerId: "No. 88129302",
    customerType: "专精特新 / IT服务",
    category: "营销类",
    nature: "对公",
    legalPerson: "孙启航",
    creditCode: "91110108MA01TQ45B3",
    realController: "孙启航",
    operateYears: 7,
    registeredCapital: "1000 万元",
    reasonTitle: "【营销机会】代发工资业务",
    reasonDesc:
      "企业近期参保人数新增 30 人，人员扩张明显，目前未在我行代发工资。",
    reasonAction: "建议：跟进企业入账情况，推广代发及高管财富私行服务。",
  },
  {
    id: "c-10",
    name: "东方重工集团",
    customerId: "No. 77291000",
    customerType: "大型国企 / 制造业",
    category: "营销类",
    nature: "对公",
    legalPerson: "贺东方",
    creditCode: "91320200MA1H7N19W4",
    realController: "国资委（控股 60%）",
    operateYears: 28,
    registeredCapital: "5 亿元",
    reasonTitle: "【营销机会】银承贴现",
    reasonDesc: "监测到该企业近期收到他行开立的大额银承汇票 500 万。",
    reasonAction: "建议：主动联系企业财务，报价本周最优贴现利率。",
  },
  {
    id: "c-11",
    name: "中建三局分包商",
    customerId: "No. 66102938",
    customerType: "小微企业 / 建筑施工",
    category: "营销类",
    nature: "对公",
    legalPerson: "马建军",
    creditCode: "91420100MA4K7P22Q9",
    realController: "马建军",
    operateYears: 5,
    registeredCapital: "800 万元",
    reasonTitle: "【营销机会】供应链金融",
    reasonDesc: "该企业已中标总包合同，存在上游采购资金垫资缺口。",
    reasonAction: "建议：基于核心企业信用，向其推荐政采贷或订单贷。",
  },
  {
    id: "c-12",
    name: "李建国（私行）",
    customerId: "No. 55019283",
    customerType: "高净值个人 / 零售",
    category: "营销类",
    nature: "对私",
    personAge: 52,
    personIdCard: "33010619******1234",
    personOccupation: "制造业企业主 / 私行客户",
    personContact: "139****6801（微信沟通为主）",
    reasonTitle: "【财富营销】大额资金到账",
    reasonDesc:
      "该客户名下借记卡今日转入理财赎回资金 800 万元，目前为活期状态。",
    reasonAction: "建议：致电客户，推荐当前热销的定制大额存单或家族信托服务。",
  },
  {
    id: "c-13",
    name: "顺丰速运分拣中心",
    customerId: "No. 44920192",
    customerType: "中型企业 / 物流",
    category: "营销类",
    nature: "对公",
    legalPerson: "许文涛",
    creditCode: "91440300MA5K1L77M2",
    realController: "集团总公司",
    operateYears: 14,
    registeredCapital: "2 亿元",
    reasonTitle: "【营销机会】资金归集",
    reasonDesc: "该分中心拥有多家网点，目前资金分散在多个不同银行账户。",
    reasonAction: "建议：演示我行现金管理平台，营销跨行资金归集业务。",
  },
  {
    id: "c-14",
    name: "喜茶体验店",
    customerId: "No. 33829102",
    customerType: "优质商户 / 餐饮零售",
    category: "营销类",
    nature: "对公",
    legalPerson: "赵婷",
    creditCode: "91440300MA5F2Q19R6",
    realController: "赵婷",
    operateYears: 4,
    registeredCapital: "100 万元",
    reasonTitle: "【营销机会】聚合支付收单",
    reasonDesc: "观察到该店门前客流量大，但我行收单交易笔数连续两月无增长。",
    reasonAction: "建议：上门维护POS机及收款码，推介满减营销补贴活动。",
  },

  // 事务类 (6条)
  {
    id: "c-15",
    name: "光芒新能源科技",
    customerId: "No. 22910293",
    customerType: "新兴产业 / 制造业",
    category: "事务类",
    nature: "对公",
    legalPerson: "高翔",
    creditCode: "91310115MA1K9N22E8",
    realController: "高翔",
    operateYears: 5,
    registeredCapital: "3000 万元",
    reasonTitle: "【事务处理】授信审批退回",
    reasonDesc:
      "分行审查员意见：请补充实控人夫妻双方的个人征信授权书及近期流水。",
    reasonAction: "待办：联系客户重新签署授权文件，扫描后上传信贷审批系统。",
  },
  {
    id: "c-16",
    name: "比亚迪授权4S店",
    customerId: "No. 11829304",
    customerType: "小微企业 / 汽车销售",
    category: "事务类",
    nature: "对公",
    legalPerson: "钱多海",
    creditCode: "91440300MA5N7Q44T1",
    realController: "钱多海",
    operateYears: 6,
    registeredCapital: "500 万元",
    reasonTitle: "【事务处理】证照过期更新",
    reasonDesc: "核心业务系统提示：客户的营业执照将于 10 月 30 日到期。",
    reasonAction: "待办：通知客户尽早办理工商年检及换证，并来柜台更新信息。",
  },
  {
    id: "c-17",
    name: "永辉生活超市",
    customerId: "No. 99018273",
    customerType: "大中型企业 / 零售",
    category: "事务类",
    nature: "对公",
    legalPerson: "张志强",
    creditCode: "91350100MA2X8R47K3",
    realController: "张志强",
    operateYears: 18,
    registeredCapital: "5 亿元",
    reasonTitle: "【事务处理】对账单逾期",
    reasonDesc: "第三季度银企对账单已超过规定回复期限 5 天，属于违规预警项。",
    reasonAction: "待办：催促财务人员登录网银完成电子对账单的确认的校验。",
  },
  {
    id: "c-18",
    name: "华为授权体验店",
    customerId: "No. 88920193",
    customerType: "普惠型 / 电子产品销售",
    category: "事务类",
    nature: "对公",
    legalPerson: "梁伟",
    creditCode: "91440300MA5K8P22F7",
    realController: "梁伟",
    operateYears: 7,
    registeredCapital: "200 万元",
    reasonTitle: "【事务处理】贷后网格走访",
    reasonDesc: "本月度贷后例行检查任务：需进行现场拍照打卡并填报存货情况。",
    reasonAction: "待办：预约上门时间，实地考察库存手机及销售情况。",
  },
  {
    id: "c-19",
    name: "西门子医疗器械代理",
    customerId: "No. 77829104",
    customerType: "优良客户 / 医药医疗",
    category: "事务类",
    nature: "对公",
    legalPerson: "韩雪",
    creditCode: "91310104MA1F6K88T2",
    realController: "韩雪",
    operateYears: 10,
    registeredCapital: "1500 万元",
    reasonTitle: "【事务处理】评级数据跟进",
    reasonDesc: "内部双评级系统需要更新该企业本年度经审计的财务报表。",
    reasonAction: "待办：索要最新审计报告，录入财报系统以刷新该客户评级。",
  },
  {
    id: "c-20",
    name: "顺道网约车租赁",
    customerId: "No. 66728105",
    customerType: "小微企业 / 交通运输",
    category: "事务类",
    nature: "对公",
    legalPerson: "孙磊",
    creditCode: "91310115MA1K2L77H5",
    realController: "孙磊",
    operateYears: 4,
    registeredCapital: "600 万元",
    reasonTitle: "【事务处理】新开户尽调",
    reasonDesc: "网点转介的新开基本户企业，需客户经理双人上门核实经营场所。",
    reasonAction: "待办：联系辅助调查人员，上门拍摄经营场地铭牌及租赁合同。",
  },
  {
    id: "c-21",
    name: "长城餐饮连锁",
    customerId: "No. 33492011",
    customerType: "中小企业 / 餐饮",
    category: "风险类",
    nature: "对公",
    legalPerson: "蔡长城",
    creditCode: "91330106MA2F9Q33W8",
    realController: "蔡长城",
    operateYears: 9,
    registeredCapital: "2000 万元",
    reasonTitle: "【风险预警】营业额连续下滑",
    reasonDesc: "该客户近三个月通过我行收单的流水连续下滑超过30%。",
    reasonAction: "建议：电话回访客户，了解近期经营状况及是否有闭店情况。",
  },
  {
    id: "c-22",
    name: "万达广场管理方",
    customerId: "No. 11928475",
    customerType: "大型企业 / 商业地产",
    category: "营销类",
    nature: "对公",
    legalPerson: "邓建华",
    creditCode: "91330104MA2H7N19Q6",
    realController: "集团总公司",
    operateYears: 16,
    registeredCapital: "3 亿元",
    reasonTitle: "【营销机会】代发工资拓展",
    reasonDesc: "商场内新增50家入驻商户，可能存在员工代发工资需求。",
    reasonAction: "建议：拜访商场招商部，尝试批量获取商户资源营销代发业务。",
  },
  {
    id: "c-23",
    name: "蓝天环保科技",
    customerId: "No. 55667788",
    customerType: "拟上市公司 / 能源",
    category: "营销类",
    nature: "对公",
    legalPerson: "陈志远",
    creditCode: "91330106MA2F7Q61X2",
    realController: "陈志远",
    operateYears: 12,
    registeredCapital: "1.2 亿元",
    reasonTitle: "【财富营销】高管期权套现",
    reasonDesc: "企业科创板上市在即，预计有多名高管将有较多资金进账。",
    reasonAction: "建议：联合私行顾问，提前介入推荐高净值客户专属资产配置。",
  },
  {
    id: "c-24",
    name: "张丽（理财达人）",
    customerId: "No. 10293847",
    customerType: "财富客户 / 零售",
    category: "事务类",
    nature: "对私",
    personAge: 38,
    personIdCard: "33010619******6287",
    personOccupation: "自由职业 / 财富客户",
    personContact: "137****2298",
    reasonTitle: "【事务处理】到期理财兑付提醒",
    reasonDesc: "客户持有的“稳赢3号”理财产品将于本周五到期，金额150万。",
    reasonAction: "待办：联系客户确认资金去向，提前准备新理财产品推介。",
  },
  {
    id: "c-25",
    name: "汇通物流园",
    customerId: "No. 99887766",
    customerType: "大型企业 / 物流",
    category: "营销类",
    nature: "对公",
    legalPerson: "汪洋",
    creditCode: "91330104MA2H8P77R3",
    realController: "汪洋",
    operateYears: 13,
    registeredCapital: "2 亿元",
    reasonTitle: "【营销机会】智慧物流系统升级",
    reasonDesc: "客户近期正在升级园区信息系统，对我行银企直联有潜在需求。",
    reasonAction: "建议：安排科技部门及产品经理协同拜访，演示银企直联方案。",
  },
  {
    id: "c-26",
    name: "恒泰建材批发",
    customerId: "No. 44556677",
    customerType: "小微企业 / 批发零售",
    category: "风险类",
    nature: "对公",
    legalPerson: "刘恒泰",
    creditCode: "91330106MA2F2Q19T8",
    realController: "刘恒泰",
    operateYears: 8,
    registeredCapital: "300 万元",
    reasonTitle: "【风险预警】货款回笼变慢",
    reasonDesc: "该账户近期资金流入频率明显降低，疑受下游房地产不景气影响。",
    reasonAction: "建议：关注月底贷款还本付息情况，必要时采取风险缓释措施。",
  },
  {
    id: "c-27",
    name: "春华教育培训",
    customerId: "No. 22334455",
    customerType: "中型企业 / 教育服务",
    category: "事务类",
    nature: "对公",
    legalPerson: "方春华",
    creditCode: "91330104MA2H6K33F2",
    realController: "方春华",
    operateYears: 10,
    registeredCapital: "1000 万元",
    reasonTitle: "【事务处理】账户年检",
    reasonDesc: "企业对公账户需进行年度审核，已逾期30天。",
    reasonAction:
      "待办：发送通知邮件或短信，催促企业法人携带公章及证件来网点办理。",
  },
  {
    id: "c-28",
    name: "光年科技股份",
    customerId: "No. 66778899",
    customerType: "上市企业 / IT开发",
    category: "事务类",
    nature: "对公",
    legalPerson: "叶辰",
    creditCode: "91310115MA1K8N77Q5",
    realController: "叶辰（持股 42%）",
    operateYears: 9,
    registeredCapital: "1 亿元",
    reasonTitle: "【事务处理】股东变更信息收集",
    reasonDesc: "企业近期发生实际控制人变更，需更新我行授信客户信息库。",
    reasonAction: "待办：向客户收集新的工商备案回执及更新后的公司章程草案。",
  },
  {
    id: "c-29",
    name: "中联重工",
    customerId: "No. 77889900",
    customerType: "大型企业 / 机械制造",
    category: "推荐",
    nature: "对公",
    legalPerson: "魏中联",
    creditCode: "91320200MA1W7N19R4",
    realController: "魏中联",
    operateYears: 25,
    registeredCapital: "5 亿元",
    reasonTitle: "【日常维护】常驻关注",
    reasonDesc: "手动添加的常驻重点维护客户，需定期查看画像并保持联系。",
    reasonAction:
      "建议：保持日常沟通，结合企业年报及舆情信息主动提供金融服务。",
    hasEvents: false,
  },
  {
    id: "c-30",
    name: "赵明明（企业核心高管）",
    customerId: "No. 12903487",
    customerType: "高净值个人 / 零售",
    category: "推荐",
    nature: "对私",
    personAge: 47,
    personIdCard: "33010619****0012",
    personOccupation: "战略合作企业核心高管",
    personContact: "135****8866",
    reasonTitle: "【日常维护】常驻关注",
    reasonDesc: "重点战略合作企业核心高管，日常手动加入关注列表。",
    reasonAction:
      "建议：节假日关怀及生日问候，通过财富沙龙活动增进信任与黏性。",
    hasEvents: false,
  },

  // === 为关注事项全链路联动新增的客户 ===
  {
    // 餐饮个体户 —— 对私自然人，供「营业执照到期换证提醒」事项绑定
    id: "c-31",
    name: "刘芳（个体餐饮）",
    customerId: "No. 20260631",
    customerType: "个体工商户 / 餐饮",
    category: "事务类",
    nature: "对私",
    personAge: 41,
    personIdCard: "33010619****4529",
    personOccupation: "个体餐饮经营（老碗面门店）",
    personContact: "138****3517",
    reasonTitle: "【事务处理】营业执照到期",
    reasonDesc: "客户经营的个体餐饮营业执照将于 45 天后到期，暂未提交更新材料。",
    reasonAction: "待办：提醒客户及时办理工商换证，并来网点更新收单档案信息。",
  },
  {
    // 咨询公司 —— 对公，供「静默账户唤醒跟进」事项绑定
    id: "c-32",
    name: "智汇管理咨询有限公司",
    customerId: "No. 20260632",
    customerType: "小微企业 / 商务服务",
    category: "风险类",
    nature: "对公",
    legalPerson: "宋智",
    creditCode: "91310104MA1H9Q47F3",
    realController: "宋智",
    operateYears: 6,
    registeredCapital: "200 万元",
    reasonTitle: "【账户唤醒】长期静默",
    reasonDesc: "对公账户连续 6 个月无主动交易流水，账户余额 12 万，状态正常。",
    reasonAction: "待办：电话回访或上门走访，核实经营存续并唤醒激活。",
  },
  {
    // 金马物流 —— 对公，供「法人账户涉诈可疑交易排查」事项绑定
    id: "c-33",
    name: "金马物流集团有限公司",
    customerId: "No. 20260633",
    customerType: "中型企业 / 物流",
    category: "风险类",
    nature: "对公",
    legalPerson: "马千里",
    creditCode: "91330104MA2H8R33K7",
    realController: "马千里",
    operateYears: 12,
    registeredCapital: "8000 万元",
    reasonTitle: "【反洗钱】可疑交易预警",
    reasonDesc: "反洗钱引擎报警：法人账户昨夜触发连续小额高频异常对外划转。",
    reasonAction: "待办：核实交易背景，留存情况说明，必要时上报反洗钱中心。",
  },
  {
    // 远大贸易 —— 对公，供「高频跨境交易外汇产品营销」事项绑定
    id: "c-34",
    name: "远大贸易有限公司",
    customerId: "No. 20260634",
    customerType: "中型企业 / 进出口贸易",
    category: "营销类",
    nature: "对公",
    legalPerson: "周远航",
    creditCode: "91330106MA2F9N88T1",
    realController: "周远航",
    operateYears: 10,
    registeredCapital: "5000 万元",
    reasonTitle: "【营销机会】跨境结算营销",
    reasonDesc:
      "近 1 年结售汇交易 18 笔、年跨境交易额超 300 万，未签约远期结售汇产品。",
    reasonAction: "建议：匹配远期结售汇、跨境贷等外汇保值与融资产品。",
  },
];

const mockNotifications = [
  {
    id: "n-1",
    type: "notice" as const,
    title: "审批进展通知",
    desc: "您提交的星海科技有限公司流贷续约申请已通过行长审批。",
    time: "10分钟前",
    isRead: false,
  },
  {
    id: "n-2",
    type: "reminder" as const,
    title: "即将到期的日程",
    desc: "实地看盘，了解三期项目销售进度及按揭回款情况。",
    time: "下午 14:00",
    isRead: false,
    actionType: "view_schedule" as const,
  },
  {
    id: "n-3",
    type: "notice" as const,
    title: "系统维护提醒",
    desc: "系统将于本周日凌晨进行升级维护，请提前做好相关安排。",
    time: "2小时前",
    isRead: false,
  },
  {
    id: "n-4",
    type: "reminder" as const,
    title: "客户生日提醒",
    desc: "赵明明（企业核心高管）明天生日，建议发送祝福。",
    time: "明天",
    isRead: false,
    actionType: "view_customer" as const,
    targetId: "c-30",
  },
];

export function CenterPanel({
  openFiles,
  activeFileId,
  onCloseFile,
  onSelectFile,
  viewMode,
  onViewModeChange,
  onReorderFiles,
  onCloseOthers,
  onCloseRight,
  onCloseAll,
}: CenterPanelProps) {
  const activeFile = openFiles.find((f) => f.id === activeFileId);

  const [notifications, setNotifications] = useState(mockNotifications);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifTab, setNotifTab] = useState<"notice" | "reminder">("notice");

  useEffect(() => {
    const handleClick = () => {
      setContextMenu(null);
      setCustomerContextMenu(null);
      setIsNotifOpen(false);
    };
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, []);

  const [draggedFile, setDraggedFile] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    fileId: string;
  } | null>(null);
  const [homeTab, setHomeTab] = useState<
    "customers" | "events" | "pool" | "schedule" | "settings" | "stats"
  >("events");
  const [eventSearchText, setEventSearchText] = useState("");
  const [customerFilter, setCustomerFilter] = useState<
    "推荐" | "营销类" | "风险类" | "事务类"
  >("推荐");
  const [timeFilter, setTimeFilter] = useState<"日" | "周">("日");
  const [customerContextMenu, setCustomerContextMenu] = useState<{
    x: number;
    y: number;
    customerId: string;
    rect: DOMRect;
  } | null>(null);
  const [selectedCustomerDetail, setSelectedCustomerDetail] = useState<{
    name: string;
    customerId: string;
    type: string;
    reasonDesc: string;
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

  const [pendingSchedule, setPendingSchedule] = useState<{
    date: string;
    time: string;
    title: string;
    details: string;
    customerId: string;
  } | null>(null);

  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    if (pendingSchedule) {
      setIsScheduleOpen(true);
      setIsSettingsOpen(false);
    }
  }, [pendingSchedule]);

  const [specialAttentionIds, setSpecialAttentionIds] = useState<Set<string>>(
    () => {
      const initialSet = new Set<string>();
      mockCustomers.forEach((customer) => {
        const shortName = customer.name.split("（")[0].split("(")[0].trim();
        const hasEvents = MOCK_EVENTS.some((evt) =>
          evt.targetObj.includes(shortName),
        );
        if (!hasEvents) {
          initialSet.add(customer.id);
        }
      });
      return initialSet;
    },
  );

  useEffect(() => {
    const handleClick = () => {
      setContextMenu(null);
      setCustomerContextMenu(null);
    };
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, []);

  useEffect(() => {
    const handleViewEvent = (e: any) => {
      if (e.detail && e.detail.taskName) {
        setHomeTab("events");
        setEventSearchText(e.detail.taskName);
      }
    };
    window.addEventListener("view_m_event_in_dashboard", handleViewEvent);
    return () => window.removeEventListener("view_m_event_in_dashboard", handleViewEvent);
  }, []);

  const filteredCustomers = mockCustomers.filter((c) => {
    // 推荐页面单独判断，确保日、周都有足够的数量
    if (customerFilter === "推荐") {
      if (timeFilter === "日") {
        return [
          "c-1",
          "c-3",
          "c-8",
          "c-12",
          "c-16",
          "c-18",
          "c-2",
          "c-5",
          "c-9",
          "c-17",
          "c-4",
          "c-6",
          "c-10",
          "c-11",
          "c-14",
          "c-15",
          "c-22",
          "c-25",
          "c-28", // 19 items
          "c-29",
          "c-30",
        ].includes(c.id);
      } else {
        return [
          "c-1",
          "c-3",
          "c-8",
          "c-12",
          "c-16",
          "c-18",
          "c-2",
          "c-5",
          "c-9",
          "c-17",
          "c-4",
          "c-6",
          "c-10",
          "c-11",
          "c-14",
          "c-15",
          "c-22",
          "c-25",
          "c-28",
          "c-19",
          "c-20",
          "c-23",
          "c-26", // 23 items
          "c-29",
          "c-30",
        ].includes(c.id);
      }
    }

    // 模拟日/周筛选：如果是"日"，只展示部分数据
    const idNum = parseInt(c.id.split("-")[1] || "0");
    const isToday = idNum % 2 !== 0; // 假设奇数 ID 是今日需关注的
    if (timeFilter === "日" && !isToday) {
      return false;
    }

    return c.category === customerFilter;
  });

  const handleDragStart = (e: React.DragEvent, fileId: string) => {
    setDraggedFile(fileId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedFile || draggedFile === targetId) return;

    const draggedIdx = openFiles.findIndex((f) => f.id === draggedFile);
    const targetIdx = openFiles.findIndex((f) => f.id === targetId);

    if (draggedIdx !== -1 && targetIdx !== -1) {
      const newFiles = [...openFiles];
      const [moved] = newFiles.splice(draggedIdx, 1);
      newFiles.splice(targetIdx, 0, moved);
      onReorderFiles(newFiles);
    }
  };

  return (
    <div className="flex-1 h-full bg-[#f8fafc] relative flex flex-col z-0 min-w-0 overflow-hidden">
      {viewMode === "workspace" ? (
        openFiles.length > 0 ? (
          <>
            <div className="flex bg-[#e2e8f0]/40 border-b border-slate-200 overflow-x-auto no-scrollbar pt-2 px-2 shrink-0 user-select-none">
              {openFiles.map((file) => (
                <div
                  key={file.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, file.id)}
                  onDragOver={(e) => handleDragOver(e, file.id)}
                  onDragEnd={() => setDraggedFile(null)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setContextMenu({
                      x: e.clientX,
                      y: e.clientY,
                      fileId: file.id,
                    });
                  }}
                  className={`flex items-center group cursor-pointer border-t border-x rounded-t-lg mr-1 px-3 py-2 text-[13px] min-w-[140px] max-w-[220px] transition-all ${activeFileId === file.id ? "bg-white border-slate-200 text-indigo-600 font-medium z-10 -mb-[1px] shadow-sm" : "bg-transparent border-transparent text-slate-500 hover:bg-slate-200/50"}`}
                  onClick={() => onSelectFile(file.id)}
                >
                  {getFileIcon(file.name)}
                  <span className="truncate flex-1 ml-2">{file.name}</span>
                  <button
                    className={`ml-2 p-0.5 rounded-md hover:bg-slate-200 transition-colors ${activeFileId === file.id ? "text-slate-400 hover:text-slate-600" : "text-transparent group-hover:text-slate-400 hover:!text-slate-600"}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onCloseFile(file.id);
                    }}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex-1 bg-white overflow-y-auto p-8 shadow-sm text-sm relative">
              <div className="max-w-4xl mx-auto prose prose-slate">
                {activeFile?.content?.split("\n").map((line, i) => {
                  if (line.startsWith("# "))
                    return (
                      <h1
                        key={i}
                        className="text-2xl font-bold mb-6 text-slate-800 tracking-tight"
                      >
                        {line.slice(2)}
                      </h1>
                    );
                  if (line.startsWith("## "))
                    return (
                      <h2
                        key={i}
                        className="text-xl font-semibold mt-8 mb-4 text-slate-800 tracking-tight"
                      >
                        {line.slice(3)}
                      </h2>
                    );
                  if (line.startsWith("### "))
                    return (
                      <h3
                        key={i}
                        className="text-lg font-medium mt-6 mb-3 text-slate-800"
                      >
                        {line.slice(4)}
                      </h3>
                    );
                  if (line.startsWith("- "))
                    return (
                      <li
                        key={i}
                        className="ml-4 mb-2 text-slate-700 list-disc"
                      >
                        {line.slice(2)}
                      </li>
                    );
                  if (line === "") return <div key={i} className="h-4"></div>;
                  return (
                    <p
                      key={i}
                      className="mb-4 text-slate-700 leading-relaxed font-sans"
                    >
                      {line}
                    </p>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 bg-slate-50 flex flex-col items-center justify-center p-8">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center mb-4">
              <FileText className="w-8 h-8 text-indigo-300" />
            </div>
            <h3 className="text-slate-600 font-medium mb-1">
              暂无打开的文件或知识库
            </h3>
            <p className="text-[13px] text-slate-400">
              请在左侧侧边栏中选择需要查看或编辑的文件
            </p>
          </div>
        )
      ) : (
        <div className="flex-1 h-full relative flex flex-col z-0 bg-slate-50 min-w-0">
          {/* Top Bar */}
          <div className="flex items-center justify-between px-4 bg-white border-b border-slate-200 shrink-0">
            {/* Left Tabs */}
            <div className="flex items-center gap-4 h-full py-2.5">
              <span className="text-[14px] font-bold text-slate-800">
                {homeTab === "events"
                  ? ""
                  : homeTab === "pool"
                    ? "客户池"
                    : "效能感知"}
              </span>
            </div>
            {/* Right Action Icons */}
            <div className="flex items-center gap-1 py-1.5">
              <button
                title="日程"
                onClick={() => {
                  setIsScheduleOpen(!isScheduleOpen);
                  setIsSettingsOpen(false);
                }}
                className={`p-1.5 rounded-lg transition-colors ${isScheduleOpen ? "text-indigo-600 bg-indigo-50" : "text-slate-500 hover:text-indigo-600 hover:bg-indigo-50"}`}
              >
                <Calendar className="w-4 h-4" />
              </button>
              <div className="relative">
                <button
                  title="提醒"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsNotifOpen(!isNotifOpen);
                  }}
                  className={`relative p-1.5 rounded-lg transition-colors ${isNotifOpen ? "bg-indigo-50 text-indigo-600" : "text-slate-500 hover:text-indigo-600 hover:bg-indigo-50"}`}
                >
                  <Bell className="w-4 h-4" />
                  {notifications.filter((n) => !n.isRead).length > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 flex items-center justify-center bg-rose-500 rounded-full border border-white text-[9px] font-bold text-white shadow-sm">
                      {notifications.filter((n) => !n.isRead).length > 99
                        ? "99+"
                        : notifications.filter((n) => !n.isRead).length}
                    </span>
                  )}
                </button>

                {isNotifOpen && (
                  <div
                    className="absolute top-full right-0 mt-2 w-[340px] bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/50">
                      <div className="flex items-center gap-4">
                        <button
                          className={`text-[14px] font-medium transition-colors ${notifTab === "notice" ? "text-indigo-600" : "text-slate-500 hover:text-slate-800"}`}
                          onClick={() => setNotifTab("notice")}
                        >
                          通知
                          {notifications.filter(
                            (n) => n.type === "notice" && !n.isRead,
                          ).length > 0 && (
                            <span className="ml-1 px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-600 text-[10px] font-bold">
                              {
                                notifications.filter(
                                  (n) => n.type === "notice" && !n.isRead,
                                ).length
                              }
                            </span>
                          )}
                        </button>
                        <button
                          className={`text-[14px] font-medium transition-colors ${notifTab === "reminder" ? "text-indigo-600" : "text-slate-500 hover:text-slate-800"}`}
                          onClick={() => setNotifTab("reminder")}
                        >
                          提醒
                          {notifications.filter(
                            (n) => n.type === "reminder" && !n.isRead,
                          ).length > 0 && (
                            <span className="ml-1 px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-600 text-[10px] font-bold">
                              {
                                notifications.filter(
                                  (n) => n.type === "reminder" && !n.isRead,
                                ).length
                              }
                            </span>
                          )}
                        </button>
                      </div>
                      {notifTab === "notice" &&
                        notifications.filter(
                          (n) => n.type === "notice" && !n.isRead,
                        ).length > 0 && (
                          <button
                            onClick={() => {
                              setNotifications(
                                notifications.map((n) =>
                                  n.type === "notice"
                                    ? { ...n, isRead: true }
                                    : n,
                                ),
                              );
                            }}
                            className="text-[12px] text-indigo-600 hover:text-indigo-700 font-medium"
                          >
                            全部已读
                          </button>
                        )}
                    </div>

                    <div className="max-h-[360px] overflow-y-auto">
                      {notifications.filter(
                        (n) => n.type === notifTab && !n.isRead,
                      ).length === 0 ? (
                        <div className="py-12 text-center flex flex-col items-center justify-center">
                          <Bell className="w-8 h-8 text-slate-200 mb-2" />
                          <span className="text-[13px] text-slate-400">
                            暂无未读{notifTab === "notice" ? "通知" : "提醒"}
                          </span>
                        </div>
                      ) : (
                        notifications
                          .filter((n) => n.type === notifTab && !n.isRead)
                          .map((notif) => (
                            <div
                              key={notif.id}
                              className={`p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors ${!notif.isRead ? "bg-indigo-50/10" : ""}`}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                  <h4
                                    className={`text-[13px] mb-1 truncate ${!notif.isRead ? "font-semibold text-slate-800" : "font-medium text-slate-600"}`}
                                  >
                                    {notif.title}
                                  </h4>
                                  <p className="text-[12px] text-slate-500 leading-relaxed mb-1.5 break-words">
                                    {notif.desc}
                                  </p>
                                  <span className="text-[11px] text-slate-400">
                                    {notif.time}
                                  </span>
                                </div>
                                <div className="shrink-0 flex flex-col gap-2">
                                  {!notif.isRead && (
                                    <button
                                      onClick={() =>
                                        setNotifications(
                                          notifications.map((n) =>
                                            n.id === notif.id
                                              ? { ...n, isRead: true }
                                              : n,
                                          ),
                                        )
                                      }
                                      className="px-2 py-1 text-[11px] font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded"
                                    >
                                      已读
                                    </button>
                                  )}
                                  {notif.actionType === "view_customer" && (
                                    <button
                                      onClick={() => {
                                        const c = mockCustomers.find(
                                          (mc) => mc.id === notif.targetId,
                                        );
                                        if (c) {
                                          setSelectedCustomerDetail({
                                            name: c.name,
                                            customerId: c.customerId,
                                            type: c.customerType,
                                            reasonDesc: c.reasonDesc,
                                          });
                                        }
                                        setNotifications(
                                          notifications.map((n) =>
                                            n.id === notif.id
                                              ? { ...n, isRead: true }
                                              : n,
                                          ),
                                        );
                                        setIsNotifOpen(false);
                                      }}
                                      className="px-2 py-1 text-[11px] font-medium text-indigo-600 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 rounded"
                                    >
                                      查看客户
                                    </button>
                                  )}
                                  {notif.actionType === "view_schedule" && (
                                    <button
                                      onClick={() => {
                                        setIsScheduleOpen(true);
                                        setNotifications(
                                          notifications.map((n) =>
                                            n.id === notif.id
                                              ? { ...n, isRead: true }
                                              : n,
                                          ),
                                        );
                                        setIsNotifOpen(false);
                                      }}
                                      className="px-2 py-1 text-[11px] font-medium text-indigo-600 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 rounded"
                                    >
                                      查看日程
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                )}
              </div>
              <button
                title="设置"
                onClick={() => {
                  setIsSettingsOpen(!isSettingsOpen);
                  setIsScheduleOpen(false);
                }}
                className={`p-1.5 rounded-lg transition-colors ${isSettingsOpen ? "text-indigo-600 bg-indigo-50" : "text-slate-500 hover:text-indigo-600 hover:bg-indigo-50"}`}
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 w-full min-w-0 h-full overflow-hidden flex flex-col">
            {homeTab === "pool" ? (
              <CustomerPool
                onViewEvents={(shortName) => {
                  setEventSearchText(shortName);
                  setHomeTab("events");
                }}
              />
            ) : homeTab === "stats" ? (
              <StatsPanel />
            ) : (
              <div className="w-full h-full relative">
                <EventsDashboard
                  initialSearch={eventSearchText}
                  onAddToSchedule={(date, time, title, details, targetObj) => {
                    const c = mockCustomers.find((mc) => mc.name === targetObj);
                    setPendingSchedule({
                      date,
                      time,
                      title,
                      details,
                      customerId: c ? c.id : "c-1",
                    });
                    setIsScheduleOpen(true);
                  }}
                  onAddReminder={(title, desc, targetObj) => {
                    const c = mockCustomers.find((mc) => mc.name === targetObj);
                    const newNotif = {
                      id: `n-${Date.now()}`,
                      type: "reminder" as const,
                      title: `提醒：${title}`,
                      desc: desc || `来自事项的主动提醒。`,
                      time: "刚刚",
                      isRead: false,
                      actionType: "view_customer" as const,
                      targetId: c ? c.id : "c-1",
                    };
                    setNotifications([newNotif, ...notifications]);
                    setIsNotifOpen(true);
                    setNotifTab("reminder");
                  }}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Capsule Switch */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex items-center bg-white/90 backdrop-blur-md p-1 rounded-full shadow-lg border border-slate-200/60 ring-1 ring-slate-900/5">
        <button
          onClick={() => onViewModeChange("home")}
          className={`px-4 sm:px-5 py-1.5 rounded-full text-[13px] font-medium transition-all duration-300 whitespace-nowrap ${viewMode === "home" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20" : "text-slate-600 hover:bg-slate-100/80"}`}
        >
          首页
        </button>
        <button
          onClick={() => {
            onViewModeChange("workspace");
          }}
          className={`px-4 sm:px-5 py-1.5 rounded-full text-[13px] font-medium transition-all duration-300 flex items-center gap-1.5 sm:gap-2 whitespace-nowrap ${viewMode === "workspace" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20" : "text-slate-600 hover:bg-slate-100/80"}`}
        >
          文件工作区
          <div
            className={`px-1.5 py-0.5 rounded min-w-[20px] text-center text-[11px] font-bold transition-colors ${viewMode === "workspace" ? "bg-white/25 text-white" : "bg-slate-200 text-slate-500"}`}
          >
            {openFiles.length}
          </div>
        </button>
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <div
          className="fixed z-50 bg-white rounded-lg shadow-xl border border-slate-200 py-1"
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="w-full text-left px-4 py-1.5 text-[13px] text-slate-700 hover:bg-slate-100"
            onClick={() => {
              onCloseFile(contextMenu.fileId);
              setContextMenu(null);
            }}
          >
            关闭当前
          </button>
          <button
            className="w-full text-left px-4 py-1.5 text-[13px] text-slate-700 hover:bg-slate-100"
            onClick={() => {
              onCloseOthers(contextMenu.fileId);
              setContextMenu(null);
            }}
          >
            关闭其他
          </button>
          <button
            className="w-full text-left px-4 py-1.5 text-[13px] text-slate-700 hover:bg-slate-100"
            onClick={() => {
              onCloseRight(contextMenu.fileId);
              setContextMenu(null);
            }}
          >
            关闭右侧
          </button>
          <div className="h-px bg-slate-100 my-1"></div>
          <button
            className="w-full text-left px-4 py-1.5 text-[13px] text-rose-600 hover:bg-slate-100"
            onClick={() => {
              onCloseAll();
              setContextMenu(null);
            }}
          >
            关闭全部
          </button>
        </div>
      )}

      {/* Customer Context Menu */}
      {customerContextMenu && (
        <div
          className="fixed z-50 bg-white rounded-lg shadow-xl border border-slate-200 py-1 w-36"
          style={{ top: customerContextMenu.y, left: customerContextMenu.x }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="w-full text-left px-4 py-1.5 text-[13px] text-slate-700 hover:bg-slate-100"
            onClick={() => {
              const customer = mockCustomers.find(
                (c) => c.id === customerContextMenu.customerId,
              );
              if (customer) {
                setSelectedProfileCustomer({
                  name: customer.name,
                  customerId: customer.customerId,
                  type: customer.customerType,
                  rect: customerContextMenu.rect,
                });
              }
              setCustomerContextMenu(null);
            }}
          >
            查看客户画像
          </button>
          <button
            className="w-full text-left px-4 py-1.5 text-[13px] text-slate-700 hover:bg-slate-100"
            onClick={() => {
              const customer = mockCustomers.find(
                (c) => c.id === customerContextMenu.customerId,
              );
              if (customer) {
                setSelectedContactCustomer({
                  name: customer.name,
                  customerId: customer.customerId,
                  type: customer.customerType,
                  rect: customerContextMenu.rect,
                });
              }
              setCustomerContextMenu(null);
            }}
          >
            联系客户
          </button>
          <button
            className="w-full text-left px-4 py-1.5 text-[13px] text-slate-700 hover:bg-slate-100"
            onClick={() => {
              const customer = mockCustomers.find(
                (c) => c.id === customerContextMenu.customerId,
              );
              if (customer) {
                setSelectedCustomerDetail({
                  name: customer.name,
                  customerId: customer.customerId,
                  type: customer.customerType,
                  reasonDesc: customer.reasonDesc || "",
                });
              }
              setCustomerContextMenu(null);
            }}
          >
            查看详情
          </button>
          <div className="h-px bg-slate-100 my-1"></div>
          <button
            className="w-full text-left px-4 py-1.5 text-[13px] text-slate-700 hover:bg-slate-100"
            onClick={() => {
              setSpecialAttentionIds((prev) => {
                const next = new Set(prev);
                if (next.has(customerContextMenu.customerId)) {
                  next.delete(customerContextMenu.customerId);
                } else {
                  next.add(customerContextMenu.customerId);
                }
                return next;
              });
              setCustomerContextMenu(null);
            }}
          >
            {specialAttentionIds.has(customerContextMenu.customerId)
              ? "取消特别关注"
              : "设为特别关注"}
          </button>
        </div>
      )}

      {/* Customer Detail Modal */}
      <CustomerDetail
        isOpen={selectedCustomerDetail !== null}
        onClose={() => setSelectedCustomerDetail(null)}
        customerName={selectedCustomerDetail?.name || ""}
        customerId={selectedCustomerDetail?.customerId || ""}
        customerType={selectedCustomerDetail?.type}
        customer={mockCustomers.find(
          (c) => c.customerId === selectedCustomerDetail?.customerId,
        )}
      />

      {/* Customer Profile Modal (from context menu) */}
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

      {/* Contact Customer Modal (from context menu) */}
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

      {/* Schedule Drawer */}
      <AnimatePresence>
        {isScheduleOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsScheduleOpen(false)}
              className="absolute inset-0 bg-slate-950/20 backdrop-blur-xs z-[1040]"
            />
            {/* Slide-out Drawer */}
            <motion.div
              initial={{ x: "100%", opacity: 0.95 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0.95 }}
              transition={{ type: "spring", damping: 26, stiffness: 210 }}
              className="absolute top-0 right-0 h-full w-full bg-white shadow-2xl z-[1045] flex flex-col border-l border-slate-200 overflow-hidden"
            >
              <SchedulePanel
                pendingSchedule={pendingSchedule}
                clearPendingSchedule={() => setPendingSchedule(null)}
                onAddReminder={(title, desc, targetObj) => {
                  const c = mockCustomers.find((mc) => mc.name === targetObj);
                  const newNotif = {
                    id: `n-${Date.now()}`,
                    type: "reminder" as const,
                    title: `提醒：${title}`,
                    desc: desc || `来自日程的主动提醒。`,
                    time: "刚刚",
                    isRead: false,
                    actionType: "view_schedule" as const,
                    targetId: c ? c.id : "c-1",
                  };
                  setNotifications([newNotif, ...notifications]);
                  setIsNotifOpen(true);
                  setNotifTab("reminder");
                }}
                onViewEvents={(taskName) => {
                  setEventSearchText(taskName);
                  setHomeTab("events");
                  setIsScheduleOpen(false);
                }}
                onClose={() => setIsScheduleOpen(false)}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Settings Drawer */}
      <AnimatePresence>
        {isSettingsOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSettingsOpen(false)}
              className="absolute inset-0 bg-slate-950/20 backdrop-blur-xs z-[1040]"
            />
            {/* Slide-out Drawer */}
            <motion.div
              initial={{ x: "100%", opacity: 0.95 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0.95 }}
              transition={{ type: "spring", damping: 26, stiffness: 210 }}
              className="absolute top-0 right-0 h-full w-full bg-white shadow-2xl z-[1045] flex flex-col border-l border-slate-200 overflow-hidden"
            >
              <SettingsPanel onClose={() => setIsSettingsOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

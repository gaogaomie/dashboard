import React, { useState } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Phone,
  MessageSquare,
  Briefcase,
  ArrowRightLeft,
  Building2,
  Users,
  Box,
  LineChart,
  Target,
  AlertOctagon,
} from "lucide-react";

export interface CustomerDetailProps {
  isOpen: boolean;
  onClose: () => void;
  customerName: string;
  customerId: string;
  customerType?: string;
}

export function CustomerDetail({
  isOpen,
  onClose,
  customerName,
  customerId,
  customerType,
}: CustomerDetailProps) {
  const [activeTab, setActiveTab] = useState<"summary" | "history">("summary");

  if (!isOpen) return null;

  const isCorporate =
    customerType &&
    !customerType.includes("个人") &&
    !customerType.includes("零售");

  return (
    <div className="absolute inset-0 z-[1000] flex p-3">
      {/* 遮罩层 */}
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>

      {/* 弹窗内容 */}
      <div className="relative bg-slate-50 w-full h-full rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* 头部：客户信息与 Tab */}
        <div className="bg-white border-b border-slate-200 px-6 pt-6 shrink-0 flex flex-col gap-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-2xl">
                {customerName.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-bold text-slate-800">
                    {customerName}
                  </h2>
                  {customerType && (
                    <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded">
                      {customerType}
                    </span>
                  )}
                </div>
                <div className="text-sm text-slate-500 font-mono mt-1">
                  客户号：{customerId}
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex gap-6 border-b border-slate-200">
            <button
              onClick={() => setActiveTab("summary")}
              className={`pb-3 text-[15px] font-medium transition-colors relative ${
                activeTab === "summary"
                  ? "text-indigo-600"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              访前一页纸
              {activeTab === "summary" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-t-full"></div>
              )}
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`pb-3 text-[15px] font-medium transition-colors relative ${
                activeTab === "history"
                  ? "text-indigo-600"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              互动历史
              {activeTab === "history" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-t-full"></div>
              )}
            </button>
          </div>
        </div>

        {/* 内容区 */}
        <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
          {activeTab === "summary" && (
            <div className="max-w-3xl xl:max-w-6xl mx-auto bg-white border border-slate-200 rounded-xl p-6 xl:p-10 shadow-sm">
              <h3 className="text-[18px] font-bold text-center text-slate-800 mb-8 border-b border-slate-100 pb-4">
                目标{isCorporate ? "企业" : "客户"}：{customerName} 访前一页纸
              </h3>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-start">
                {/* 第一部分：基本情况 */}
                <section>
                  <div className="flex items-center gap-2 mb-3">
                    <Building2 className="w-5 h-5 text-indigo-500" />
                    <h4 className="text-[15px] font-bold text-slate-800">
                      一、
                      {isCorporate
                        ? "企业基本情况、资质"
                        : "客户基本情况、资质"}
                    </h4>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-4 grid grid-cols-2 gap-y-3 text-[13px]">
                    {isCorporate ? (
                      <>
                        <div>
                          <span className="text-slate-500">企业名称：</span>
                          <span className="text-slate-800">{customerName}</span>
                        </div>
                        <div>
                          <span className="text-slate-500">资质：</span>
                          <span className="text-slate-800">
                            国家级专精特新“小巨人”企业、高新技术企业
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500">成立日期：</span>
                          <span className="text-slate-800">2008年12月12日</span>
                        </div>
                        <div>
                          <span className="text-slate-500">注册资本：</span>
                          <span className="text-slate-800">5000万元人民币</span>
                        </div>
                        <div className="col-span-2">
                          <span className="text-slate-500">产值等：</span>
                          <span className="text-slate-800">
                            企业目前产能达产后年产值可达10亿元以上
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <span className="text-slate-500">客户姓名：</span>
                          <span className="text-slate-800">{customerName}</span>
                        </div>
                        <div>
                          <span className="text-slate-500">资质评级：</span>
                          <span className="text-slate-800">
                            私行重点客户 (V8)、上市公司高管
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500">年龄：</span>
                          <span className="text-slate-800">45岁</span>
                        </div>
                        <div>
                          <span className="text-slate-500">职业：</span>
                          <span className="text-slate-800">
                            制造业企业主/高管
                          </span>
                        </div>
                        <div className="col-span-2">
                          <span className="text-slate-500">资产概况：</span>
                          <span className="text-slate-800">
                            在本行AUM日均超1000万，持有大额存单及多套按揭房产
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </section>

                {/* 第二部分：核心团队 / 家庭结构 */}
                <section>
                  <div className="flex items-center gap-2 mb-3">
                    <Users className="w-5 h-5 text-indigo-500" />
                    <h4 className="text-[15px] font-bold text-slate-800">
                      二、
                      {isCorporate
                        ? "企业的核心团队（创始人）"
                        : "客户的家庭结构与圈层"}
                    </h4>
                  </div>
                  <div className="text-[13px] text-slate-700 leading-relaxed bg-slate-50 rounded-lg p-4 space-y-2">
                    {isCorporate ? (
                      <>
                        <p>
                          <strong>核心创始人：</strong>
                        </p>
                        <p>
                          经验丰富、眼光独到、深耕医疗器械行业多年的资深从业者。公司拥有百余人的研发团队，其中海外归国人才占比超20%。
                        </p>
                        <p>
                          <strong>技术团队：</strong>
                          创始团队一直致力于高端医疗耗材领域的研发，突破了多项“卡脖子”关键技术壁垒，产品具有核心竞争力。
                        </p>
                      </>
                    ) : (
                      <>
                        <p>
                          <strong>家庭情况：</strong>
                        </p>
                        <p>
                          已婚，配偶为高校教师，育有一子（目前在海外留学，有留学汇款及海外资产配置需求）。
                        </p>
                        <p>
                          <strong>社交圈层：</strong>
                          常出入本市高端高尔夫俱乐部，与多位本行重点企业客户为校友关系。
                        </p>
                      </>
                    )}
                  </div>
                </section>

                {/* 第三部分：主营产品 / 资产情况 */}
                <section>
                  <div className="flex items-center gap-2 mb-3">
                    <Box className="w-5 h-5 text-indigo-500" />
                    <h4 className="text-[15px] font-bold text-slate-800">
                      三、
                      {isCorporate
                        ? "企业的主营产品和核心技术"
                        : "客户的资产配置与偏好"}
                    </h4>
                  </div>
                  <div className="text-[13px] text-slate-700 leading-relaxed bg-slate-50 rounded-lg p-4">
                    {isCorporate ? (
                      <>
                        <p>
                          该企业主营医疗器械系列产品，包括无菌注射器、输液器、采血管等常规耗材，以及心脏支架、神经介入等高端植入介入耗材。
                        </p>
                        <p className="mt-2 text-indigo-700 font-medium">
                          其核心技术体现在高分子材料改性及精密加工方面，使得相关产品在同类竞品中具备更高的安全性和更佳的手术操作手感。
                        </p>
                      </>
                    ) : (
                      <>
                        <p>
                          客户性格较稳健，资产配置偏向固定收益及大额存单，股票类高风险投资占比较小（约10%）。
                        </p>
                        <p className="mt-2 text-indigo-700 font-medium">
                          近期有一笔 500
                          万大额存单即将到期，且有海外资产配置及财富传承的初步意向，对家族信托及高端保险产品表现出兴趣。
                        </p>
                      </>
                    )}
                  </div>
                </section>

                {/* 第四部分：如何触达 */}
                <section>
                  <div className="flex items-center gap-2 mb-3">
                    <Phone className="w-5 h-5 text-indigo-500" />
                    <h4 className="text-[15px] font-bold text-slate-800">
                      四、如何触达{isCorporate ? "企业" : "客户"}？
                    </h4>
                  </div>
                  <div className="text-[13px] text-slate-700 leading-relaxed bg-slate-50 rounded-lg p-4 space-y-2">
                    {isCorporate ? (
                      <>
                        <p>
                          <strong>初次触达：</strong>
                          通过本行对公客户经理引荐，或借由科创企业专项银企对接会建立初步联系。
                        </p>
                        <p>
                          <strong>关键决策人：</strong>
                          财务总监李总（负责日常资金调度），董事长张总（重大融资决策）。
                        </p>
                        <p>
                          <strong>拜访建议：</strong>
                          建议提前准备同业供应链保理案例及科创贷专属方案，直接切入其资金周转痛点。
                        </p>
                      </>
                    ) : (
                      <>
                        <p>
                          <strong>初次触达：</strong>
                          通过“大额存单到期提醒”及“私行客户生日答谢”为由，电话预约线下拜访。
                        </p>
                        <p>
                          <strong>联系方式：</strong>微信沟通较为顺畅（客户晚上
                          8 点后活跃），对于不熟悉的电话极少接听。
                        </p>
                        <p>
                          <strong>破冰话题：</strong>
                          可从子女海外留学地近期汇率波动及当地留学生活切入，延伸至海外资产配置需求。
                        </p>
                      </>
                    )}
                  </div>
                </section>

                {/* 第五部分：盈利结构 */}
                <section>
                  <div className="flex items-center gap-2 mb-3">
                    <LineChart className="w-5 h-5 text-indigo-500" />
                    <h4 className="text-[15px] font-bold text-slate-800">
                      五、
                      {isCorporate
                        ? "企业的盈利结构、现金流"
                        : "客户的收入结构、现金流"}
                    </h4>
                  </div>
                  <div className="overflow-hidden rounded-lg border border-slate-200">
                    <table className="w-full text-[13px] text-left">
                      <thead className="bg-slate-100 text-slate-600">
                        <tr>
                          <th className="px-4 py-2 font-medium">指标项</th>
                          <th className="px-4 py-2 font-medium w-1/3">
                            2023年（万元）
                          </th>
                          <th className="px-4 py-2 font-medium w-1/3">
                            2024年预估（万元）
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        <tr>
                          <td className="px-4 py-2 text-slate-500">
                            {isCorporate ? "营业收入" : "固定年收入（税后）"}
                          </td>
                          <td className="px-4 py-2 text-slate-800 font-mono">
                            {isCorporate ? "25,800" : "150"}
                          </td>
                          <td className="px-4 py-2 text-slate-800 font-mono">
                            {isCorporate ? "32,000" : "160"}
                          </td>
                        </tr>
                        <tr>
                          <td className="px-4 py-2 text-slate-500">
                            {isCorporate
                              ? "净利润 / 年终分红"
                              : "投资分红及其他收入"}
                          </td>
                          <td className="px-4 py-2 text-slate-800 font-mono">
                            {isCorporate ? "4,200" : "120"}
                          </td>
                          <td className="px-4 py-2 text-slate-800 font-mono">
                            {isCorporate ? "5,500" : "80"}
                          </td>
                        </tr>
                        <tr>
                          <td className="px-4 py-2 text-slate-500">
                            {isCorporate
                              ? "经营性净现金流"
                              : "年度可支配现金净额"}
                          </td>
                          <td className="px-4 py-2 text-emerald-600 font-mono">
                            {isCorporate ? "+ 3,800" : "+ 110"}
                          </td>
                          <td className="px-4 py-2 text-emerald-600 font-mono">
                            {isCorporate ? "+ 4,500" : "+ 90"}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* 第六部分：推荐问题 */}
                <section>
                  <div className="flex items-center gap-2 mb-3">
                    <MessageSquare className="w-5 h-5 text-indigo-500" />
                    <h4 className="text-[15px] font-bold text-slate-800">
                      六、10个推荐问题及答案
                    </h4>
                  </div>
                  <div className="text-[13px] text-slate-700 leading-relaxed bg-slate-50 rounded-lg p-4 space-y-3">
                    {isCorporate ? (
                      <ul className="space-y-4">
                        <li>
                          <p className="font-semibold text-slate-800">
                            Q1. 贵司近期扩产的新厂区资金筹配情况如何？
                          </p>
                          <p className="text-slate-600 mt-1">
                            A:
                            目前自有资金有部分缺口，正在接洽几家银行评估项目贷款额度及利率。
                          </p>
                        </li>
                        <li>
                          <p className="font-semibold text-slate-800">
                            Q2. 下游核心客户（如三甲医院）回款是否有变慢趋势？
                          </p>
                          <p className="text-slate-600 mt-1">
                            A:
                            是的，因医保结算周期等因素，近期回款周期平均拉长了1-2个月，占用较大营运资金。
                          </p>
                        </li>
                        <li>
                          <p className="font-semibold text-slate-800">
                            Q3. 是否有打算申报国家级“单项冠军”资质？
                          </p>
                          <p className="text-slate-600 mt-1">
                            A:
                            在三年规划内，目前正在冲刺相关研发指标，如果本行有联合科创辅导的话会比较感兴趣。
                          </p>
                        </li>
                        <p className="text-indigo-500 font-medium">
                          ...展开更多推荐问题 (共10个)
                        </p>
                      </ul>
                    ) : (
                      <ul className="space-y-4">
                        <li>
                          <p className="font-semibold text-slate-800">
                            Q1.
                            近期到期的大额存单，您是倾向于继续求稳还是想配置些抗通胀的资产？
                          </p>
                          <p className="text-slate-600 mt-1">
                            A:
                            还是想求稳，但如果收益能比定存高出一些，也可以接受低风险理财。
                          </p>
                        </li>
                        <li>
                          <p className="font-semibold text-slate-800">
                            Q2. 小孩在国外读书，跨境汇款及当地账单支付是否便利？
                          </p>
                          <p className="text-slate-600 mt-1">
                            A:
                            有时候额度受限，且手续费不低，一直想找个更顺畅的留学金融方案。
                          </p>
                        </li>
                        <li>
                          <p className="font-semibold text-slate-800">
                            Q3.
                            考虑到未来的家族财富传承，是否有接触过保险金信托？
                          </p>
                          <p className="text-slate-600 mt-1">
                            A:
                            听说过，但觉得门槛很高且比较复杂，目前还没太详细了解。
                          </p>
                        </li>
                        <p className="text-indigo-500 font-medium">
                          ...展开更多推荐问题 (共10个)
                        </p>
                      </ul>
                    )}
                  </div>
                </section>

                {/* 第七部分：推荐产品与话术 */}
                <section>
                  <div className="flex items-center gap-2 mb-3">
                    <Target className="w-5 h-5 text-indigo-500" />
                    <h4 className="text-[15px] font-bold text-slate-800">
                      七、5款推荐产品、营销话术
                    </h4>
                  </div>
                  <div className="text-[13px] text-slate-700 leading-relaxed bg-slate-50 rounded-lg p-4 space-y-4">
                    {isCorporate ? (
                      <>
                        <div className="border-l-2 border-indigo-400 pl-3">
                          <p className="font-semibold text-slate-800">
                            1. 科创企业专属信用贷
                          </p>
                          <p className="text-slate-600 mt-1">
                            <strong>营销话术：</strong>
                            “李总，了解到咱们刚获评‘小巨人’，我行刚好有针对此类资质的免抵押纯信用产品，利率能做到LPR-50BP，纯线上秒批，可以作为公司的灵活备用金。”
                          </p>
                        </div>
                        <div className="border-l-2 border-indigo-400 pl-3">
                          <p className="font-semibold text-slate-800">
                            2. 医疗供应链保理业务
                          </p>
                          <p className="text-slate-600 mt-1">
                            <strong>营销话术：</strong>
                            “针对核心医院回款拉长的问题，我们可以把您持有的医院应收账款转化为即期现金，不占您企业的授信额度，一次性缓解资金压力。”
                          </p>
                        </div>
                        <p className="text-indigo-500 font-medium">
                          ...展开其他推荐产品（如：代发工资、企业网银、项目贷款）
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="border-l-2 border-indigo-400 pl-3">
                          <p className="font-semibold text-slate-800">
                            1. 稳健型固收+理财产品
                          </p>
                          <p className="text-slate-600 mt-1">
                            <strong>营销话术：</strong>
                            “张总，这笔500万到期资金我帮您筛选了这款同业目前表现最优的‘固收+’，不仅保住了本金的安全底线，在当前降息通道还能帮您多稳住一部分收益。”
                          </p>
                        </div>
                        <div className="border-l-2 border-indigo-400 pl-3">
                          <p className="font-semibold text-slate-800">
                            2. 留学生专属跨境金融卡
                          </p>
                          <p className="text-slate-600 mt-1">
                            <strong>营销话术：</strong>
                            “考虑到孩子在海外，我行为咱们私行客户提供的这张子母双币卡，不仅免除境外取现手续费，还能让您在国内实时掌握额度，非常省心。”
                          </p>
                        </div>
                        <p className="text-indigo-500 font-medium">
                          ...展开其他推荐产品（如：大额存单、增额终身寿险、家族信托）
                        </p>
                      </>
                    )}
                  </div>
                </section>

                {/* 第八部分：风险点 */}
                <section>
                  <div className="flex items-center gap-2 mb-3">
                    <AlertOctagon className="w-5 h-5 text-orange-500" />
                    <h4 className="text-[15px] font-bold text-slate-800">
                      八、{isCorporate ? "企业" : "客户"}的风险点
                    </h4>
                  </div>
                  <div className="text-[13px] text-orange-800 leading-relaxed bg-orange-50 rounded-lg p-4 space-y-1">
                    {isCorporate ? (
                      <>
                        <p>
                          ›
                          部分高值耗材可能受未来“集采”降价影响，需密切关注其毛利率变动趋势。
                        </p>
                        <p>
                          ›
                          新厂区项目建设周期较长，如果下游回款进一步恶化，存在流动性资金链断裂及贷款展期的潜在风险。
                        </p>
                      </>
                    ) : (
                      <>
                        <p>
                          ›
                          客户名下关联的一家制造业企业近期有被环保部门处罚的记录，需关注对其企业分红收入及连带担保能力的影响。
                        </p>
                        <p>
                          ›
                          儿子在海外留学的学费开销较大，且近期汇率波动对其整体资产缩水有一定负向反馈，需提示汇率风险。
                        </p>
                      </>
                    )}
                  </div>
                </section>
              </div>
            </div>
          )}

          {activeTab === "history" && (
            <div className="max-w-2xl xl:max-w-4xl mx-auto">
              <div className="relative border-l-2 border-slate-200 ml-4 lg:ml-8 pl-8 py-2 space-y-8">
                {/* Timeline Item 1 */}
                <div className="relative">
                  <div className="absolute -left-[41px] top-1 w-8 h-8 rounded-full bg-blue-100 border-4 border-white flex items-center justify-center">
                    <Phone className="w-3.5 h-3.5 text-blue-600" />
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-[14px] font-bold text-slate-800 flex items-center gap-2">
                        电话沟通
                        <span className="text-[10px] font-medium bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">
                          去电
                        </span>
                      </h4>
                      <span className="text-[12px] text-slate-400 font-mono">
                        2026-06-10 14:30
                      </span>
                    </div>
                    <p className="text-[13px] text-slate-600 leading-relaxed">
                      与企业财务总监李总通话，确认了下周二现场拜访的行程，了解了二季度公立医院的回款情况，为下周推荐保理方案做准备。
                    </p>
                  </div>
                </div>

                {/* Timeline Item 2 */}
                <div className="relative">
                  <div className="absolute -left-[41px] top-1 w-8 h-8 rounded-full bg-emerald-100 border-4 border-white flex items-center justify-center">
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-[14px] font-bold text-slate-800">
                        微信聊天
                      </h4>
                      <span className="text-[12px] text-slate-400 font-mono">
                        2026-06-05 09:15
                      </span>
                    </div>
                    <p className="text-[13px] text-slate-600 leading-relaxed">
                      向客户发送了本行最新一期的专精特新企业信贷政策解读PPT，客户回复“已收到，研读中”。
                    </p>
                  </div>
                </div>

                {/* Timeline Item 3 */}
                <div className="relative">
                  <div className="absolute -left-[41px] top-1 w-8 h-8 rounded-full bg-indigo-100 border-4 border-white flex items-center justify-center">
                    <Briefcase className="w-3.5 h-3.5 text-indigo-600" />
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-r from-indigo-50/50 to-white">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-[14px] font-bold text-indigo-900 flex items-center gap-2">
                        业务往来
                        <span className="text-[10px] font-medium bg-indigo-100 text-indigo-600 px-1.5 py-0.5 rounded">
                          成单
                        </span>
                      </h4>
                      <span className="text-[12px] text-slate-400 font-mono">
                        2026-05-28 16:00
                      </span>
                    </div>
                    <div className="text-[13px] text-slate-700 leading-relaxed">
                      <p className="font-medium text-slate-800 mb-1">
                        成功落地代发工资业务
                      </p>
                      <p className="text-slate-600">
                        完成当月企业全员代发工资，总计发薪金额 864,500
                        元，覆盖员工 125 人。提升了结算存款沉淀。
                      </p>
                    </div>
                  </div>
                </div>

                {/* Timeline Item 4 */}
                <div className="relative">
                  <div className="absolute -left-[41px] top-1 w-8 h-8 rounded-full bg-blue-100 border-4 border-white flex items-center justify-center">
                    <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-[14px] font-bold text-slate-800">
                        企微聊天
                      </h4>
                      <span className="text-[12px] text-slate-400 font-mono">
                        2026-05-15 11:20
                      </span>
                    </div>
                    <p className="text-[13px] text-slate-600 leading-relaxed">
                      解答了客户对于企业网银跨行转账限额调整的操作疑问，通过企微发送了操作步骤截图引导客户完成设置。
                    </p>
                  </div>
                </div>

                {/* Timeline Item 5 */}
                <div className="relative">
                  <div className="absolute -left-[41px] top-1 w-8 h-8 rounded-full bg-rose-100 border-4 border-white flex items-center justify-center">
                    <ArrowRightLeft className="w-3.5 h-3.5 text-rose-600" />
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-r from-rose-50/50 to-white">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-[14px] font-bold text-rose-900">
                        业务往来
                      </h4>
                      <span className="text-[12px] text-slate-400 font-mono">
                        2026-04-10 09:30
                      </span>
                    </div>
                    <div className="text-[13px] text-slate-700 leading-relaxed">
                      <p className="font-medium text-slate-800 mb-1">
                        完成贷款本息按期收回
                      </p>
                      <p className="text-slate-600">
                        收回一笔流贷本金 200
                        万元及当期利息，无逾期记录，还款意愿良好。
                      </p>
                    </div>
                  </div>
                </div>

                {/* Timeline end padding */}
                <div className="h-4"></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

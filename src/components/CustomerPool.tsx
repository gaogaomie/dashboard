import React, { useState } from "react";
import { Search, Plus, Star } from "lucide-react";
import { mockCustomers } from "./CenterPanel";
import { CustomerProfilePopover, CustomerProfile } from "./CustomerProfile";
import { ContactCustomerPopover, ContactCustomer } from "./ContactCustomer";
import { CustomerDetail } from "./CustomerDetail";
import { MOCK_EVENTS } from "./EventsDashboard";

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

interface CustomerPoolProps {
  onClose?: () => void;
  onViewEvents?: (shortName: string) => void;
}

type PoolTab = "work_order" | "all" | "followed";

export function CustomerPool({ onClose, onViewEvents }: CustomerPoolProps) {
  const [activeTab, setActiveTab] = useState<PoolTab>("followed");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchType, setSearchType] = useState("");
  const [searchIndustry, setSearchIndustry] = useState("");
  const [customerFilter, setCustomerFilter] = useState<
    "推荐" | "营销类" | "风险类" | "事务类"
  >("推荐");
  const [timeFilter, setTimeFilter] = useState<"日" | "周">("日");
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
  const allTypes = Array.from(
    new Set(mockCustomers.map((c) => c.customerType.split(" / ")[0]?.trim())),
  ).filter(Boolean);

  const allIndustries = Array.from(
    new Set(mockCustomers.map((c) => c.customerType.split(" / ")[1]?.trim())),
  ).filter(Boolean);

  const [workOrderIds, setWorkOrderIds] = useState<Set<string>>(
    new Set(["c-2", "c-4", "c-7", "c-10"]),
  );
  const [followedIds, setFollowedIds] = useState<Set<string>>(new Set());

  const [selectedCustomerDetail, setSelectedCustomerDetail] = useState<{
    name: string;
    customerId: string;
    type: string;
    reasonDesc: string;
  } | null>(null);

  const [customerContextMenu, setCustomerContextMenu] = useState<{
    x: number;
    y: number;
    customerId: string;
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

  React.useEffect(() => {
    const handleClick = () => {
      setCustomerContextMenu(null);
    };
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, []);

  const filteredCustomers = mockCustomers.filter((c) => {
    // 1. Tab filter
    if (activeTab === "work_order") {
      if (!workOrderIds.has(c.id)) return false;
    }

    // 2. Text filters
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (
        !c.name.toLowerCase().includes(q) &&
        !c.customerId.toLowerCase().includes(q)
      ) {
        return false;
      }
    }

    const [cType, cIndustry] = c.customerType.split(" / ").map((s) => s.trim());
    if (searchType && !(cType || "").includes(searchType)) return false;
    if (
      searchIndustry &&
      !(cIndustry || c.customerType).includes(searchIndustry)
    )
      return false;

    return true;
  });

  const followedCustomers = mockCustomers.filter((c) => {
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
          "c-28",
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
          "c-26",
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

  const listCustomers = activeTab === "followed" ? followedCustomers : filteredCustomers;

  return (
    <div className="w-full h-full flex flex-col bg-slate-50">
      {/* Header / Filters */}
      <div className="bg-white border-b border-slate-200 px-4 py-3 shrink-0">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Tabs */}
          <div className="flex items-center shrink-0">
            <div className="flex bg-slate-100 p-1 rounded-lg">
              <button
                onClick={() => setActiveTab("followed")}
                className={`px-4 py-1.5 text-[13px] font-medium rounded-md transition-colors ${
                  activeTab === "followed"
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                我的关注
              </button>
              <button
                onClick={() => setActiveTab("work_order")}
                className={`px-4 py-1.5 text-[13px] font-medium rounded-md transition-colors ${
                  activeTab === "work_order"
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                工单池
              </button>
              <button
                onClick={() => setActiveTab("all")}
                className={`px-4 py-1.5 text-[13px] font-medium rounded-md transition-colors ${
                  activeTab === "all"
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                全量池
              </button>
            </div>
          </div>

          {/* Right: Filters */}
          {activeTab !== "followed" ? (
            <div className="flex items-center justify-end gap-3 flex-1 min-w-0">
              <div className="relative w-[220px] shrink-0">
                <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                  <Search className="w-4 h-4 text-slate-400" />
                </div>
                <input
                  type="text"
                  placeholder="客户名称 / ID"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-md text-[13px] placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div className="relative w-[140px] shrink-0">
                <select
                  value={searchType}
                  onChange={(e) => setSearchType(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-md text-[13px] text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 appearance-none"
                >
                  <option value="">全部客户类型</option>
                  {allTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none">
                  <svg
                    className="w-4 h-4 text-slate-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 9l-7 7-7-7"
                    ></path>
                  </svg>
                </div>
              </div>
              <div className="relative w-[140px] shrink-0">
                <select
                  value={searchIndustry}
                  onChange={(e) => setSearchIndustry(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-md text-[13px] text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 appearance-none"
                >
                  <option value="">全部所属行业</option>
                  {allIndustries.map((ind) => (
                    <option key={ind} value={ind}>
                      {ind}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none">
                  <svg
                    className="w-4 h-4 text-slate-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 9l-7 7-7-7"
                    ></path>
                  </svg>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 select-none">
              {/* Category Filter */}
              <div className="flex items-center gap-1 bg-slate-200/50 p-0.5 rounded-lg">
                {["推荐", "营销类", "风险类", "事务类"].map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setCustomerFilter(filter as any)}
                    className={`px-2.5 py-1 text-[12px] font-medium rounded-md transition-all ${
                      customerFilter === filter
                        ? "bg-white text-indigo-600 shadow-sm"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/80"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
              {/* Time Filter */}
              <div className="flex items-center gap-1 bg-slate-200/50 p-0.5 rounded-lg">
                {["日", "周"].map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setTimeFilter(filter as any)}
                    className={`px-2.5 py-1 text-[12px] font-medium rounded-md transition-all ${
                      timeFilter === filter
                        ? "bg-white text-indigo-600 shadow-sm"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/80"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto w-full p-4">
        <div className="w-full max-w-5xl mx-auto flex flex-col gap-3 pb-16">
          {listCustomers.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-[13px]">
              暂无匹配客户
            </div>
          ) : (
            listCustomers.map((customer) => (
              <div
                key={customer.id}
                className="bg-white px-4 py-2.5 rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center gap-4 hover:border-indigo-100 cursor-pointer"
                onClick={() => {
                  setSelectedCustomerDetail({
                    name: customer.name,
                    customerId: customer.customerId,
                    type: customer.customerType,
                    reasonDesc: customer.reasonDesc,
                  });
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setCustomerContextMenu({
                    x: e.clientX,
                    y: e.clientY,
                    customerId: customer.id,
                    rect: e.currentTarget.getBoundingClientRect(),
                  });
                }}
              >
                {/* 左侧：客户基本信息 */}
                <div className="flex-1 min-w-0 pr-4 flex flex-col justify-center">
                  <div className="flex items-center gap-2 mb-1.5">
                    <h3 className="text-[14px] font-bold text-slate-800 truncate">
                      {customer.name}
                    </h3>
                    {activeTab === "followed" && specialAttentionIds.has(customer.id) && (
                      <Star className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0" />
                    )}
                    {activeTab === "followed" && customerFilter === "推荐" && (
                      <span
                        className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border
                          ${
                            customer.category === "风险类"
                              ? "bg-orange-50 text-orange-600 border-orange-200"
                              : customer.category === "营销类"
                                ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                                : "bg-blue-50 text-blue-600 border-blue-200"
                          }`}
                      >
                        {customer.category}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[12px] text-slate-500 font-mono">
                      {customer.customerId}
                    </p>
                    <div className="w-px h-3 bg-slate-200"></div>
                    <span className="text-[11px] font-medium text-slate-600">
                      {customer.customerType}
                    </span>
                  </div>
                </div>

                {/* 右侧：操作 */}
                <div className="w-full sm:w-auto shrink-0 flex items-center gap-2 justify-end sm:pl-4 sm:border-l sm:border-slate-100">
                  <CustomerProfilePopover
                    customerName={customer.name}
                    customerId={customer.customerId}
                    customerType={customer.customerType}
                  >
                    <button className="px-2 py-1 text-[12px] bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded font-medium transition-colors">
                      客户画像
                    </button>
                  </CustomerProfilePopover>

                  <ContactCustomerPopover
                    customerName={customer.name}
                    customerId={customer.customerId}
                    customerType={customer.customerType}
                  >
                    <button className="px-2 py-1 text-[12px] bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded font-medium transition-colors shadow-sm">
                      联系客户
                    </button>
                  </ContactCustomerPopover>

                  {(() => {
                    if (activeTab !== "followed") return null;
                    const shortName = customer.name
                      .split("（")[0]
                      .split("(")[0]
                      .trim();
                    const hasEvents = MOCK_EVENTS.some((evt) =>
                      evt.targetObj.includes(shortName),
                    );
                    if (!hasEvents) return null;
                    return (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onViewEvents) {
                            onViewEvents(shortName);
                          }
                        }}
                        className="px-2 py-1 text-[12px] bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded font-medium transition-colors shadow-sm"
                      >
                        查看事项
                      </button>
                    );
                  })()}

                  {activeTab === "work_order" ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setFollowedIds((prev) =>
                          new Set(prev).add(customer.id),
                        );
                      }}
                      className={`px-2 py-1 text-[12px] bg-white border border-slate-200 rounded font-medium transition-colors shadow-sm
                        ${followedIds.has(customer.id) ? "text-emerald-600 bg-emerald-50 border-emerald-200" : "text-amber-600 hover:bg-amber-50 hover:border-amber-200"}
                      `}
                    >
                      {followedIds.has(customer.id) ? "已关注" : "加入关注"}
                    </button>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setWorkOrderIds((prev) =>
                          new Set(prev).add(customer.id),
                        );
                      }}
                      className={`px-2 py-1 text-[12px] bg-white border border-slate-200 rounded font-medium transition-colors shadow-sm
                        ${workOrderIds.has(customer.id) ? "text-slate-400 bg-slate-50 cursor-not-allowed" : "text-blue-600 hover:bg-blue-50"}
                      `}
                      disabled={workOrderIds.has(customer.id)}
                    >
                      {workOrderIds.has(customer.id)
                        ? "已在工单池"
                        : "加入工单池"}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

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
          {(() => {
            if (activeTab === "followed") {
              const isSpecial = specialAttentionIds.has(customerContextMenu.customerId);
              return (
                <>
                  <button
                    className="w-full text-left px-4 py-1.5 text-[13px] text-slate-700 hover:bg-slate-100"
                    onClick={() => {
                      setSpecialAttentionIds((prev) => {
                        const next = new Set(prev);
                        if (isSpecial) {
                          next.delete(customerContextMenu.customerId);
                        } else {
                          next.add(customerContextMenu.customerId);
                        }
                        return next;
                      });
                      setCustomerContextMenu(null);
                    }}
                  >
                    {isSpecial ? "取消特别关注" : "设为特别关注"}
                  </button>
                </>
              );
            } else if (activeTab === "work_order") {
              return (
                <button
                  className="w-full text-left px-4 py-1.5 text-[13px] text-slate-700 hover:bg-slate-100"
                  onClick={() => {
                    setFollowedIds((prev) => {
                      const next = new Set(prev);
                      next.add(customerContextMenu.customerId);
                      return next;
                    });
                    setCustomerContextMenu(null);
                  }}
                >
                  加入关注
                </button>
              );
            } else {
              return (
                <button
                  className="w-full text-left px-4 py-1.5 text-[13px] text-slate-700 hover:bg-slate-100"
                  onClick={() => {
                    setWorkOrderIds((prev) => {
                      const next = new Set(prev);
                      next.add(customerContextMenu.customerId);
                      return next;
                    });
                    setCustomerContextMenu(null);
                  }}
                >
                  加入工单池
                </button>
              );
            }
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
    </div>
  );
}

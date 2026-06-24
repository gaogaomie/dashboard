import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { User, Activity, Heart, Users, Coffee, Ban, X } from "lucide-react";

export interface CustomerProfileProps {
  customerName: string;
  customerId: string;
  customerType?: string;
  onClose?: () => void;
}

export function CustomerProfile({
  customerName,
  customerId,
  customerType,
  onClose,
}: CustomerProfileProps) {
  const isCorporate =
    customerType &&
    !customerType.includes("个人") &&
    !customerType.includes("零售");
  const displayTitle = isCorporate ? "张经理 (联系人)" : customerName;

  return (
    <div className="relative w-80 bg-white border border-slate-200 shadow-2xl rounded-xl p-4 z-[999] text-left cursor-default">
      {onClose && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-full transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
      {isCorporate && (
        <div className="text-[11px] text-indigo-600 bg-indigo-50 px-2 py-1 rounded mb-3 inline-block font-medium">
          对公客户联系人画像
        </div>
      )}
      <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-100 pr-6">
        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-lg">
          {displayTitle.charAt(0)}
        </div>
        <div>
          <h4 className="font-bold text-slate-800 text-[14px]">
            {displayTitle}
          </h4>
          <div className="text-[11px] text-slate-500 font-mono mt-0.5">
            关联企业: {customerName}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {/* 硬信息 */}
        <div>
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-700 mb-2 bg-slate-50 px-2 py-1.5 rounded-md">
            <User className="w-3.5 h-3.5 text-indigo-500" />
            硬信息
          </div>
          <div className="space-y-2.5 px-2">
            <div>
              <div className="text-[11px] text-slate-400 mb-0.5">基础信息</div>
              <div className="text-[12px] text-slate-700">
                年龄 45岁 | {isCorporate ? "企业高管" : "企业主"}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400 mb-0.5">
                账户变动信息
              </div>
              <div className="text-[12px] text-slate-700 leading-relaxed">
                近期大额转出频次增加，日均结算量环比下降20%。建议关注资金流向。
              </div>
            </div>
          </div>
        </div>

        {/* 软信息 */}
        <div>
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-700 mb-2 bg-slate-50 px-2 py-1.5 rounded-md">
            <Heart className="w-3.5 h-3.5 text-rose-500" />
            软信息
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-3 px-2">
            <div>
              <div className="text-[11px] text-slate-400 flex items-center gap-1 mb-0.5">
                <Coffee className="w-3 h-3" /> 偏好
              </div>
              <div className="text-[12px] text-slate-700">
                高风险高收益理财、高尔夫
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400 flex items-center gap-1 mb-0.5">
                <Users className="w-3 h-3" /> 家庭
              </div>
              <div className="text-[12px] text-slate-700">
                已婚，育有一子（海外留学）
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400 flex items-center gap-1 mb-0.5">
                <Activity className="w-3 h-3" /> 健康
              </div>
              <div className="text-[12px] text-slate-700">
                关注养生，有轻微高血压史
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400 flex items-center gap-1 mb-0.5">
                <Ban className="w-3 h-3" /> 禁忌
              </div>
              <div className="text-[12px] text-slate-700">
                不喜被打扰，忌午休时间推销
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface CustomerProfilePopoverProps {
  children: React.ReactNode;
  customerName: string;
  customerId: string;
  customerType?: string;
}

export function CustomerProfilePopover({
  children,
  customerName,
  customerId,
  customerType,
}: CustomerProfilePopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<React.CSSProperties>({});
  const triggerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const calculatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    let pos: React.CSSProperties = {};
    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;

    // Default to show below
    if (spaceBelow < 350 && spaceAbove > spaceBelow) {
      // Show above
      pos.bottom = viewportHeight - rect.top + 8;
    } else {
      // Show below
      pos.top = rect.bottom + 8;
    }

    // Horizontal positioning
    const spaceRight = viewportWidth - rect.left;
    if (spaceRight < 340) {
      // Align to right
      pos.right = viewportWidth - rect.right;
    } else {
      // Align to left
      pos.left = rect.left;
    }

    setPosition(pos);
  };

  useEffect(() => {
    if (isOpen) {
      calculatePosition();
      // Recalculate on scroll or resize
      window.addEventListener("scroll", calculatePosition, true);
      window.addEventListener("resize", calculatePosition);
    }
    return () => {
      window.removeEventListener("scroll", calculatePosition, true);
      window.removeEventListener("resize", calculatePosition);
    };
  }, [isOpen]);

  useEffect(() => {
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
            className="fixed z-[999] animate-in fade-in zoom-in-95 duration-200"
            style={position}
            onClick={(e) => e.stopPropagation()}
          >
            <CustomerProfile
              customerName={customerName}
              customerId={customerId}
              customerType={customerType}
              onClose={() => setIsOpen(false)}
            />
          </div>,
          document.body,
        )}
    </>
  );
}

import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  Phone,
  MessageCircle,
  Briefcase,
  MapPin,
  Copy,
  Navigation,
  Check,
  X,
} from "lucide-react";

export interface ContactCustomerProps {
  customerName: string;
  customerType?: string;
  customerId: string;
  onClose?: () => void;
}

export function ContactCustomer({
  customerName,
  customerType,
  customerId,
  onClose,
}: ContactCustomerProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const isCorporate =
    customerType &&
    !customerType.includes("个人") &&
    !customerType.includes("零售");
  const contactName = isCorporate ? "张经理" : customerName;
  const role = isCorporate ? "业务负责人" : "客户本人";
  const phone = "138-1234-5678";
  const wechat = "wx_business_888";
  const address = "福建省厦门市思明区软件园二期观日路8号";

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const copyCard = () => {
    const cardInfo = `客户: ${customerName}\n客户号: ${customerId}\n联系人: ${contactName}\n电话: ${phone}\n地址: ${address}`;
    handleCopy(cardInfo, "card");
  };

  const handleCall = () => {
    window.location.href = `tel:${phone.replace(/-/g, "")}`;
  };

  const CopyBtn = ({ text, field }: { text: string; field: string }) => (
    <button
      onClick={(e) => {
        e.stopPropagation();
        handleCopy(text, field);
      }}
      className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
      title="复制"
    >
      {copiedField === field ? (
        <Check className="w-3.5 h-3.5 text-emerald-500" />
      ) : (
        <Copy className="w-3.5 h-3.5" />
      )}
    </button>
  );

  return (
    <div className="relative w-[340px] bg-white border border-slate-200 shadow-2xl rounded-xl p-4 z-[999] text-left cursor-default">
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
      {/* 头部信息 */}
      <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-100 pr-6">
        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-lg shrink-0">
          {contactName.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="font-bold text-slate-800 text-[15px] truncate">
              {contactName}
            </h4>
            <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded flex-shrink-0">
              {role}
            </span>
          </div>
          <div
            className="text-[11px] text-slate-500 truncate mt-0.5"
            title={customerName}
          >
            关联: {customerName}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {/* 联系方式 */}
        <div>
          <div className="text-[12px] font-semibold text-slate-800 mb-2 px-1">
            联系方式
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between group px-1 py-0.5 hover:bg-slate-50 rounded-md">
              <div className="flex items-center gap-2 text-slate-600">
                <div className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center">
                  <Phone className="w-3.5 h-3.5 text-slate-500" />
                </div>
                <span className="text-[13px] font-mono">{phone}</span>
              </div>
              <CopyBtn text={phone} field="phone" />
            </div>

            <div className="flex items-center justify-between group px-1 py-0.5 hover:bg-slate-50 rounded-md">
              <div className="flex items-center gap-2 text-slate-600">
                <div className="w-6 h-6 rounded bg-emerald-50 flex items-center justify-center">
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-500" />
                </div>
                <span className="text-[13px] font-mono">{wechat}</span>
              </div>
              <CopyBtn text={wechat} field="wechat" />
            </div>

            <div className="flex items-center justify-between group px-1 py-0.5 hover:bg-slate-50 rounded-md">
              <div className="flex items-center gap-2 text-slate-600">
                <div className="w-6 h-6 rounded bg-blue-50 flex items-center justify-center">
                  <Briefcase className="w-3.5 h-3.5 text-blue-500" />
                </div>
                <span className="text-[13px] font-mono">{wechat}</span>
              </div>
              <CopyBtn text={wechat} field="ent_wechat" />
            </div>
          </div>
        </div>

        {/* 联系地址 */}
        <div>
          <div className="text-[12px] font-semibold text-slate-800 mb-2 px-1">
            联系地址
          </div>
          <div className="flex items-start justify-between group px-1 py-1 hover:bg-slate-50 rounded-md">
            <div className="flex items-start gap-2 text-slate-600 flex-1 pr-2">
              <div className="w-6 h-6 rounded bg-orange-50 flex items-center justify-center shrink-0 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-orange-500" />
              </div>
              <span className="text-[12px] leading-relaxed mt-1 line-clamp-2">
                {address}
              </span>
            </div>
            <div className="shrink-0 mt-0.5">
              <CopyBtn text={address} field="address" />
            </div>
          </div>
        </div>

        {/* 快捷操作区 */}
        <div className="grid grid-cols-5 gap-2 pt-3 border-t border-slate-100">
          <button
            onClick={handleCall}
            className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-lg hover:bg-slate-50 transition-colors group"
          >
            <div className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-blue-100 flex items-center justify-center transition-colors">
              <Phone className="w-4 h-4 text-slate-600 group-hover:text-blue-600" />
            </div>
            <span className="text-[10px] text-slate-500 group-hover:text-blue-600 font-medium">
              拨打
            </span>
          </button>

          <button
            onClick={() => alert("模拟跳转至：微信")}
            className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-lg hover:bg-slate-50 transition-colors group"
          >
            <div className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-emerald-100 flex items-center justify-center transition-colors">
              <MessageCircle className="w-4 h-4 text-slate-600 group-hover:text-emerald-600" />
            </div>
            <span className="text-[10px] text-slate-500 group-hover:text-emerald-600 font-medium">
              微信
            </span>
          </button>

          <button
            onClick={() => alert("模拟跳转至：企业微信")}
            className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-lg hover:bg-slate-50 transition-colors group"
          >
            <div className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-blue-100 flex items-center justify-center transition-colors">
              <Briefcase className="w-4 h-4 text-slate-600 group-hover:text-blue-600" />
            </div>
            <span className="text-[10px] text-slate-500 group-hover:text-blue-600 font-medium">
              企微
            </span>
          </button>

          <button
            onClick={() =>
              window.open(
                `https://maps.apple.com/?q=${encodeURIComponent(address)}`,
              )
            }
            className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-lg hover:bg-slate-50 transition-colors group"
          >
            <div className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-orange-100 flex items-center justify-center transition-colors">
              <Navigation className="w-4 h-4 text-slate-600 group-hover:text-orange-600" />
            </div>
            <span className="text-[10px] text-slate-500 group-hover:text-orange-600 font-medium">
              导航
            </span>
          </button>

          <button
            onClick={copyCard}
            className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-lg hover:bg-slate-50 transition-colors group relative"
          >
            <div className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-indigo-100 flex items-center justify-center transition-colors">
              {copiedField === "card" ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Copy className="w-4 h-4 text-slate-600 group-hover:text-indigo-600" />
              )}
            </div>
            <span className="text-[10px] text-slate-500 group-hover:text-indigo-600 font-medium">
              名片
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export interface ContactCustomerPopoverProps {
  children: React.ReactNode;
  customerName: string;
  customerType?: string;
  customerId: string;
}

export function ContactCustomerPopover({
  children,
  customerName,
  customerType,
  customerId,
}: ContactCustomerPopoverProps) {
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
    if (spaceBelow < 400 && spaceAbove > spaceBelow) {
      // Show above
      pos.bottom = viewportHeight - rect.top + 8;
    } else {
      // Show below
      pos.top = rect.bottom + 8;
    }

    // Horizontal positioning
    const spaceRight = viewportWidth - rect.left;
    if (spaceRight < 360) {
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
            <ContactCustomer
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

export type ChatItem = {
  id: string;
  title: string;
  type: 'message' | 'calendar' | 'scheduled';
};

export type ChatGroup = {
  date: string;
  items: ChatItem[];
};

export type SpaceType = 'task' | 'file' | 'knowledge';

export type FileNode = {
  id: string;
  name: string;
  type: 'folder' | 'file';
  children?: FileNode[];
  content?: string;
};

export type NotificationType = "notice" | "reminder";

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  desc?: string;
  time: string;
  isRead: boolean;
  actionType?: "view_customer" | "view_schedule" | "view_event";
  targetId?: string;
}

export interface Skill {
  id: string;
  name: string;
  metadata: string;
  category: string;
}

/** 客户主体性质：对公（企业/机构） vs 对私（自然人/个体） */
export type CustomerNature = "对公" | "对私";

/**
 * 银行客户统一模型。
 * 既保留现有展示字段（customerType 形如 "类型 / 行业"，被多处 split 使用），
 * 又新增显式 nature 与对公/对私专属字段，避免靠字符串推断主体性质。
 */
export interface BankCustomer {
  id: string;
  name: string;
  customerId: string;
  customerType: string;
  category: string;
  reasonTitle?: string;
  reasonDesc?: string;
  reasonAction?: string;
  hasEvents?: boolean;
  /** 主体性质，决定客户详情按对公/对私两套字段渲染 */
  nature: CustomerNature;
  // 对公专属字段
  legalPerson?: string;
  creditCode?: string;
  realController?: string;
  operateYears?: number;
  registeredCapital?: string;
  // 对私专属字段
  personAge?: number;
  personIdCard?: string;
  personOccupation?: string;
  personContact?: string;
}


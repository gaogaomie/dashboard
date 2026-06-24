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


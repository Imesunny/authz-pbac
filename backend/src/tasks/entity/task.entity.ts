export enum TaskStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  IN_REVIEW = 'IN_REVIEW',
  CLOSED = 'CLOSED',
  CANCELLED = 'CANCELLED',
}

export enum TaskAreaType {
  POLYHOUSE = 'POLYHOUSE',
  NURSERY = 'NURSERY',
  ZONE = 'ZONE',
}
export class TaskEntity {
  id: string;
  farmId: string;
  polyhouseId?: string;
  nurseryId?: string;
  zoneId?: string;
  workFlowId?: string;
  inventoryId?: string;
  severity: number;
  taskName: string;
  taskAreaId?: string;
  taskAreaType?: string;
  category: string;
  organisationId: string;
  dueDate: Date;
  startTime: Date;
  endTime: Date;
  description: string;
  itemName: string;
  qty: number;
  inventoryCost?: number;
  status: TaskStatus;
  createdBy: string;
  createdFor: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
  isWhatsAppMsgSent: boolean;
  tasksHistory: TasksHistoryEntity[];
}

export class CreateTaskEntity {
  farmId: string;
  zoneId?: string;
  workFlowId?: string;
  severity?: number;
  taskName: string;
  category: string;
  dueDate: Date;
  startTime: Date;
  description: string;
  inventoryId?: string;
  organisationId?: string;
  itemName?: string;
  qty?: number;
  inventoryCost?: number;
  createdBy: string;
  createdFor: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
}

export class UpdateTaskEntity {
  farmId?: string;
  zoneId?: string;
  workFlowId?: string;
  severity?: number;
  taskName?: string;
  category?: string;
  dueDate?: Date;
  startTime?: Date;
  endTime?: Date;
  description?: string;
  itemName?: string;
  qty?: number;
  inventoryCost?: number;
  status?: string;
  comments?: string[];
  images?: string[];
  createdFor?: string;
  updatedBy: string;
  updatedDate: Date;
  isWhatsAppMsgSent?: boolean;
}

export class TasksHistoryEntity {
  tasksHistoryId: string;
  taskId: string;
  userId: string;
  comment: string;
  images?: string[];
  video?: string[];
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
}

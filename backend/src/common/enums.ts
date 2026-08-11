export enum UserRole {
  ADMIN = 'admin',
  MEMBER = 'member',
}

export enum TaskStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  BLOCKED = 'blocked',
}

export enum TaskPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum ActivityField {
  STATUS = 'status',
  PRIORITY = 'priority',
  ASSIGNED_TO = 'assigned_to',
  DUE_DATE = 'due_date',
}

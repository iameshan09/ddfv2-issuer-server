// Auto-generated constants
export const PERMISSIONS_DATA = [
  {
    id: 'SYSTEM_PERMISSION',
    label: 'System Permission',
    permissions: [
      {
        id: 'SYSTEM_PERMISSION',
        label: 'Read System Permission',
        isDefault: true,
        dependencies: [],
      },
    ],
  },
  {
    id: 'PERMISSION_GROUP',
    label: 'Permission Group',
    permissions: [
      {
        id: 'PERMISSION_GROUP_CREATE',
        label: 'Create Permission Group',
        isDefault: false,
        dependencies: [],
      },
      {
        id: 'PERMISSION_GROUP_READ',
        label: 'Permission Groups',
        isDefault: true,
        dependencies: [],
      },
      {
        id: 'PERMISSION_GROUP_UPDATE',
        label: 'Update Permission Group',
        isDefault: false,
        dependencies: [],
      },
      {
        id: 'PERMISSION_GROUP_DELETE',
        label: 'Delete Permission Group',
        isDefault: false,
        dependencies: [],
      },
    ],
  },
  {
    id: 'WORKFLOW',
    label: 'Workflow',
    permissions: [
      {
        id: 'WORKFLOW_READ',
        label: 'Read Workflows',
        isDefault: true,
        dependencies: [],
      },
      {
        id: 'WORKFLOW_CREATE',
        label: 'Create Workflows',
        isDefault: false,
        dependencies: [],
      },
    ],
  },
  {
    id: 'WORKFLOW_PROCESS',
    label: 'Workflow Process',
    permissions: [
      {
        id: 'WORKFLOW_PROCESS_READ',
        label: 'Read Workflow Process',
        isDefault: true,
        dependencies: [],
      },
      {
        id: 'WORKFLOW_PROCESS_EXECUTE',
        label: 'Execute Workflow Process',
        isDefault: false,
        dependencies: [],
      },
    ],
  },
  {
    id: 'INTERNAL_USER',
    label: 'Internal User Management',
    permissions: [
      {
        id: 'INTERNAL_USER_READ',
        label: 'Read Internal Users',
        isDefault: true,
        dependencies: [],
      },
      {
        id: 'INTERNAL_USER_CREATE',
        label: 'Create Internal Users',
        isDefault: false,
        dependencies: [],
      },
      {
        id: 'INTERNAL_USER_UPDATE',
        label: 'Update Internal Users',
        isDefault: false,
        dependencies: [],
      },
      {
        id: 'INTERNAL_USER_DELETE',
        label: 'Delete Internal Users',
        isDefault: false,
        dependencies: [],
      },
    ],
  },
  {
    id: 'EXTERNAL_USER',
    label: 'External User Management',
    permissions: [
      {
        id: 'EXTERNAL_USER_READ',
        label: 'Read External Users',
        isDefault: true,
        dependencies: [],
      },
      {
        id: 'EXTERNAL_USER_CREATE',
        label: 'Create External Users',
        isDefault: false,
        dependencies: [],
      },
      {
        id: 'EXTERNAL_USER_UPDATE',
        label: 'Update External Users',
        isDefault: false,
        dependencies: [],
      },
      {
        id: 'EXTERNAL_USER_DELETE',
        label: 'Delete External Users',
        isDefault: false,
        dependencies: [],
      },
    ],
  },
  {
    id: 'DOC',
    label: 'Document Management',
    permissions: [
      {
        id: 'DOC_READ',
        label: 'Read Documents',
        isDefault: true,
        dependencies: [],
      },
    ],
  },
] as const;

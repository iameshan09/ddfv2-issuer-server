// Auto-generated type definitions
export type Permission = {
  id: string;
  label: string;
  isDefault: boolean;
  dependencies?: string[];
};

export type FeatureGroup = {
  id: string;
  label: string;
  permissions: Permission[];
};

export type PermissionsData = FeatureGroup[];

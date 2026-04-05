import { z } from 'zod';

const { PermissionSchema } = require('./permissions.schema');
const { FeatureGroupSchema } = require('./permissions.schema');
const { PermissionsSchema } = require('./permissions.schema');

export type Permission = z.infer<typeof PermissionSchema>;
export type FeatureGroup = z.infer<typeof FeatureGroupSchema>;
export type PermissionsData = z.infer<typeof PermissionsSchema>;

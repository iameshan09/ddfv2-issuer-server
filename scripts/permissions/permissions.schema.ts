const { z } = require('zod');

// Create schemas using ES module syntax
const PermissionSchema = z.object({
    id: z.string().regex(/^[A-Z0-9_]+$/),
    label: z.string(),
    isDefault: z.boolean().default(false),
    dependencies: z.array(z.string()).optional().default([]),
});

const FeatureGroupSchema = z.object({
    id: z.string().regex(/^[A-Z_]+$/),
    label: z.string(),
    permissions: z.array(PermissionSchema),
});

const PermissionsSchema = z.array(FeatureGroupSchema);

// CommonJS compatibility
module.exports = {
    PermissionSchema,
    FeatureGroupSchema,
    PermissionsSchema,
    // Add default export if needed
    default: {
        PermissionSchema,
        FeatureGroupSchema,
        PermissionsSchema,
    },
};

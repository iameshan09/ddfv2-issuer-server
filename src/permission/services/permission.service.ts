import { PermissionsInvalidDataFoundException } from 'src/common/exceptions/http/permissions/permission-invalid.exception';
import { PERMISSIONS_DATA } from '../generated/permissions.constants';
import { PermissionType } from '../generated/permissions.enum';
import { FeatureGroup, Permission } from '../generated/permissions.types';

export abstract class PermissionService {
  validatePermissionGroup(permissions: PermissionType[]): PermissionType[] {
    const featureMap = new Map<
      FeatureGroup['id'],
      { default: Permission['id'] | null; permissions: Set<Permission['id']> }
    >();

    const dependencyMap = new Map<string, string[]>();
    for (const feature of PERMISSIONS_DATA) {
      const defaultPermission =
        feature.permissions.find((p) => p.isDefault)?.id || null;
      featureMap.set(feature.id, {
        default: defaultPermission,
        permissions: new Set(feature.permissions.map((c) => c.id)),
      });

      for (const permission of feature.permissions) {
        if (permission.dependencies?.length) {
          dependencyMap.set(permission.id, [...permission.dependencies]);
        }
      }
    }

    //Group assigned permissions by feature
    const featureAssignedMap = new Map<
      FeatureGroup['id'],
      Set<Permission['id']>
    >();
    const fullPermissionSet = new Set<PermissionType>();

    for (const permission of permissions) {
      const relatedPermissions = new Set<string>();
      relatedPermissions.add(permission);

      const dependencies = dependencyMap.get(permission) ?? [];
      for (const dep of dependencies) {
        relatedPermissions.add(dep);
      }

      for (const related of relatedPermissions) {
        fullPermissionSet.add(related as PermissionType);
        for (const [featureId, featureData] of featureMap.entries()) {
          if (featureData.permissions.has(related)) {
            if (!featureAssignedMap.has(featureId)) {
              featureAssignedMap.set(featureId, new Set());
            }
            featureAssignedMap.get(featureId)!.add(related);
          }
        }
      }
    }
    // Validate Permission Attachement
    for (const [featureId, assigned] of featureAssignedMap.entries()) {
      const featureData = featureMap.get(featureId);
      if (!featureData) continue;

      if (featureData.default && !assigned.has(featureData.default)) {
        throw new PermissionsInvalidDataFoundException(
          `Role configuration error: Feature "${featureId}" requires ` +
            `permission "${featureData.default}" to be included`,
        );
      }
      fullPermissionSet.add(featureData.default as PermissionType);
    }
    return Array.from(fullPermissionSet);
  }

  sanitizedPermissions(excludes: PermissionType[]) {
    const PERMISSION_TO_REMOVE = new Set(excludes);
    return PERMISSIONS_DATA.map((group) => ({
      ...group,
      permissions: group.permissions.filter(
        (permission) => !PERMISSION_TO_REMOVE.has(permission.id),
      ),
    })).filter((group) => group.permissions.length > 0);
  }

  fetchFeaturesList(permissions: PermissionType[]): string[] {
    const features: string[] = [];

    PERMISSIONS_DATA.forEach((pg) => {
      if (
        pg.permissions.some((p) => permissions.includes(p.id) && p.isDefault)
      ) {
        features.push(pg.id);
      }
    });
    return features;
  }
}

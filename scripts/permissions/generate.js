const { readFileSync, writeFileSync } = require('fs');
const { resolve, dirname } = require('path');
const { z } = require('zod');
const prettier = require('prettier');

// Import your schema from the actual file location
const { PermissionsSchema } = require('./permissions.schema.ts');

function generateFiles(inputPath, outputDir) {
    try {
        const rawData = readFileSync(inputPath, 'utf-8');
        const jsonData = JSON.parse(rawData);
        // Validate against schema
        const result = PermissionsSchema.safeParse(jsonData);
        if (!result.success) {
            throw new Error(`Invalid permissions JSON: ${result.error}`);
        }

        // Create output directory
        const outputPath = resolve(outputDir);
        require('fs').mkdirSync(outputPath, { recursive: true });

        // Generate TypeScript files
        generateTypes(outputPath);
        generateConstants(outputPath, result.data);
        generatePermissions(jsonData, outputPath);

        console.log('✅ Types and constants generated successfully!');
    } catch (error) {
        console.error('❌ Generation failed:', error.message);
        process.exit(1);
    }
}

function generateTypes(outputPath) {
    const typeContent = `// Auto-generated type definitions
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
`;

    writeFileSync(resolve(outputPath, 'permissions.types.ts'), typeContent);
}

function generateConstants(outputPath, data) {
    // Generate raw content with proper formatting
    const rawContent = `// Auto-generated constants
  export const PERMISSIONS_DATA = ${JSON.stringify(data, null, 2)} as const;
  `;

    // Format with Prettier according to project rules
    prettier.resolveConfig(process.cwd()).then(async (options) => {
        const formattedContent = await prettier.format(rawContent, {
            ...options,
            parser: 'typescript',
            singleQuote: true,
            trailingComma: 'all',
        });

        // Replace JSON-style quoted keys with JS object syntax
        const finalContent = formattedContent
            .replace(/"([a-zA-Z_]+)":/g, '$1:')
            .replace(/"/g, "'");

        writeFileSync(
            resolve(outputPath, 'permissions.constants.ts'),
            finalContent,
        );
    });
}

function generatePermissions(data, outputPath) {
    try {
        const permissionGroups = data;

        // Collect all permissions and group comments
        const output = [];
        const view = [];
        const allPermissions = [];
        const seenPermissions = new Set();

        // Add header comment
        output.push('  // Auto-generated file - DO NOT EDIT DIRECTLY');
        output.push('');
        view.push('  // Auto-generated file - DO NOT EDIT DIRECTLY');
        view.push('');

        // Process each permission group
        permissionGroups.forEach((group) => {
            // Add group comment
            output.push(`  // ${group.label}`);
            view.push(`  ${group.id} = '${group.id}',`);

            // Process each permission in the group
            group.permissions.forEach((permission) => {
                if (seenPermissions.has(permission.id)) {
                    console.warn(`Duplicate permission detected: ${permission.id}`);
                    return;
                }

                seenPermissions.add(permission.id);
                allPermissions.push(permission.id);
                output.push(`  ${permission.id} = '${permission.id}',`);
            });

            output.push(''); // Add empty line between groups
        });

        // Build final content
        const content = [
            'export enum Permission {',
            ...output.filter((line) => line !== ''), // Remove empty lines from group separators
            '}\n',
            'export type PermissionType = keyof typeof Permission;',
            '',
        ].join('\n');

        const viewContent = [
            'export enum View {',
            ...view.filter((line) => line !== ''),
            '}\n',
            '',
        ].join('\n');

        // Write output file
        writeFileSync(resolve(outputPath, 'permissions.enum.ts'), content);
        writeFileSync(resolve(outputPath, 'view.enum.ts'), viewContent);
        console.log(`✅ Successfully generated permissions enum at: ${outputPath}`);
    } catch (error) {
        console.error('Error generating permissions:', error.message);
        process.exit(1);
    }
}

// Run from command line
const [input, output] = process.argv.slice(2);
if (!input || !output) {
    console.log('Usage: node generate-permissions.js <input.json> <output-dir>');
    process.exit(1);
}

generateFiles(input, output);

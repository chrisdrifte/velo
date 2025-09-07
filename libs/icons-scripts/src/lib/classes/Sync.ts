import { transform } from '@svgr/core';
import type { Config as SvgoConfig } from 'svgo';
import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config/config.js';
import { findSvgFiles } from '../helpers/findSvgFiles.js';
import { formatCode } from '../helpers/formatCode.js';
import { sanitizeComponentName } from '../helpers/sanitizeComponentName.js';
import { writeFile } from '../helpers/writeFile.js';

interface IconInfo {
  fileName: string;
  filePath: string;
  componentName: string;
  isKeepColor: boolean;
  isRaw: boolean;
  isFilled: boolean;
}

export class Sync {
  /**
   * Main entry point - generate all icon components
   */
  public async run(): Promise<void> {
    console.log('🔍 Finding SVG files...');
    const svgFiles = await findSvgFiles(config.paths.svgsDir);
    
    if (svgFiles.length === 0) {
      console.log('⚠️  No SVG files found in', config.paths.svgsDir);
      console.log('Creating directories and empty index files...');
      await this.createEmptyOutput();
      return;
    }

    console.log(`📁 Found ${svgFiles.length} SVG files`);

    // Parse and validate icon information
    const icons = await this.parseIcons(svgFiles);
    
    // Check for naming collisions
    this.checkNameCollisions(icons);

    console.log('🔄 Generating icon components...');
    
    // Clean output directory
    await this.cleanOutputDirectory();
    
    // Generate individual icon components
    await this.generateIconComponents(icons);
    
    // Generate barrel index file
    await this.generateIndexFile(icons);
    
    // Generate names and types file
    await this.generateNamesFile(icons);
    
    console.log('✅ Icon generation complete!');
    console.log(`📝 Generated ${icons.length} icon components`);
  }

  /**
   * Parse SVG files into icon information
   */
  private async parseIcons(svgFiles: string[]): Promise<IconInfo[]> {
    const icons: IconInfo[] = [];
    
    for (const filePath of svgFiles) {
      const fileName = path.basename(filePath);
      
      try {
        const componentName = sanitizeComponentName(fileName);
        const isKeepColor = fileName.includes('.keepcolor.');
        const isRaw = fileName.includes('.raw.');
        
        // Determine if the icon should be filled by default
        // Icons with "fill" in the name are assumed to be filled
        const isFilled = /fill|filled|solid/i.test(fileName);
        
        icons.push({
          fileName,
          filePath,
          componentName,
          isKeepColor,
          isRaw,
          isFilled,
        });
      } catch (error) {
        console.error(`❌ Skipping ${fileName}: ${(error as Error).message}`);
      }
    }
    
    return icons;
  }

  /**
   * Check for component name collisions
   */
  private checkNameCollisions(icons: IconInfo[]): void {
    const nameMap = new Map<string, string[]>();
    
    for (const icon of icons) {
      const existing = nameMap.get(icon.componentName) || [];
      existing.push(icon.fileName);
      nameMap.set(icon.componentName, existing);
    }
    
    const collisions = Array.from(nameMap.entries()).filter(([, files]) => files.length > 1);
    
    if (collisions.length > 0) {
      console.error('❌ Component name collisions detected:');
      for (const [componentName, files] of collisions) {
        console.error(`  ${componentName}: ${files.join(', ')}`);
      }
      throw new Error('Please rename conflicting files to resolve component name collisions');
    }
  }

  /**
   * Clean the output directory
   */
  private async cleanOutputDirectory(): Promise<void> {
    try {
      await fs.rm(config.paths.generatedDir, { recursive: true, force: true });
    } catch {
      // Directory doesn't exist, ignore
    }
    
    await fs.mkdir(config.paths.iconsOutputDir, { recursive: true });
  }

  /**
   * Generate individual icon components
   */
  private async generateIconComponents(icons: IconInfo[]): Promise<void> {
    for (const icon of icons) {
      await this.generateIconComponent(icon);
    }
  }

  /**
   * Generate a single icon component
   */
  private async generateIconComponent(icon: IconInfo): Promise<void> {
    try {
      // Read SVG content
      const svgContent = await fs.readFile(icon.filePath, 'utf-8');
      
      // Determine SVGO config based on file type
      let svgoConfig;
      if (icon.isRaw) {
        svgoConfig = config.svgoRaw;
      } else if (icon.isKeepColor) {
        svgoConfig = config.svgoKeepColor;
      } else {
        svgoConfig = config.svgo;
      }
      
      // Transform SVG to React component using SVGR
      const componentCode = await transform(
        svgContent,
        {
          plugins: ['@svgr/plugin-svgo', '@svgr/plugin-jsx'],
          typescript: true,
          jsxRuntime: 'automatic',
          svgoConfig: svgoConfig as SvgoConfig,
          replaceAttrValues: {
            '#000': 'currentColor',
            'black': 'currentColor',
          },
        },
        {
          componentName: icon.componentName,
          filePath: icon.filePath,
        }
      );
      
      // Wrap the generated component with our createIcon wrapper
      const wrappedComponent = this.wrapWithCreateIcon(componentCode, icon);
      
      // Format the generated code
      const formattedCode = await formatCode(wrappedComponent);
      
      // Write component file
      const outputPath = path.join(config.paths.iconsOutputDir, `${icon.componentName}.tsx`);
      await writeFile(outputPath, formattedCode);
      
    } catch (error) {
      throw new Error(`Failed to generate component for ${icon.fileName}: ${(error as Error).message}`);
    }
  }

  /**
   * Wrap the generated SVGR component with our createIcon wrapper
   */
  private wrapWithCreateIcon(svgrCode: string, icon: IconInfo): string {
    // Extract the JSX from the generated component
    // Handle arrow function format: const Name = (props) => <jsx...>
    const jsxMatch = svgrCode.match(/=>\s*([^;]*);/) ||
                     svgrCode.match(/return\s+\(\s*([\s\S]*?)\s*\);/) || 
                     svgrCode.match(/return\s+([\s\S]*?);/);
    
    if (!jsxMatch) {
      console.error('Could not find JSX pattern in generated code');
      throw new Error('Could not extract JSX from generated component');
    }
    
    let jsx = jsxMatch[1].trim();
    
    // Remove {...props} from the JSX since createIcon will handle props
    jsx = jsx.replace(/\{\.\.\.props\}/g, '');
    
    // Extract viewBox from the SVG element
    const viewBoxMatch = jsx.match(/viewBox=["']([^"']+)["']/);
    const viewBox = viewBoxMatch ? viewBoxMatch[1] : '0 0 24 24';
    
    // Extract the inner content of the SVG (everything between <svg...> and </svg>)
    const svgContentMatch = jsx.match(/<svg[^>]*>([\s\S]*?)<\/svg>/);
    
    if (!svgContentMatch) {
      console.error('Could not find SVG content pattern in JSX');
      throw new Error('Could not extract inner SVG content');
    }
    
    const innerContent = svgContentMatch[1].trim();
    
    // Split content by lines to count elements
    const contentLines = innerContent.split('\n').filter(line => line.trim());
    const needsFragment = contentLines.length > 1;
    
    return `import { createIcon } from '../../createIcon';

const ${icon.componentName} = createIcon(
  ${needsFragment ? '(' : ''}${needsFragment ? '\n    <>' : ''}
    ${innerContent}${needsFragment ? '\n    </>' : ''}
  ${needsFragment ? ')' : ''},
  {
    viewBox: "${viewBox}",
    filled: ${icon.isFilled}
  }
);

${icon.componentName}.displayName = '${icon.componentName}';

export default ${icon.componentName};
`;
  }

  /**
   * Generate barrel index file with all exports
   */
  private async generateIndexFile(icons: IconInfo[]): Promise<void> {
    const exports = icons
      .map(icon => `export { default as ${icon.componentName} } from './icons/${icon.componentName}';`)
      .join('\n');

    const indexContent = `// ${config.generatedBanner}

${exports}

export type { IconProps } from '../createIcon';
export { iconNames, type IconName } from './names';
`;

    const formattedContent = await formatCode(indexContent);
    await writeFile(config.paths.indexFile, formattedContent);
  }

  /**
   * Generate names file with icon name types and array
   */
  private async generateNamesFile(icons: IconInfo[]): Promise<void> {
    const iconNames = icons.length > 0 
      ? icons.map(icon => `'${icon.componentName}'`).join(' | ')
      : 'never';
    const iconNamesArray = icons.map(icon => `  '${icon.componentName}',`).join('\n');

    const namesContent = `// ${config.generatedBanner}

export type IconName = ${iconNames};

export const iconNames: readonly IconName[] = [
${iconNamesArray}
] as const;
`;

    const formattedContent = await formatCode(namesContent);
    await writeFile(config.paths.namesFile, formattedContent);
  }

  /**
   * Create empty output when no SVG files are found
   */
  private async createEmptyOutput(): Promise<void> {
    await fs.mkdir(config.paths.iconsOutputDir, { recursive: true });
    
    // Create empty index file
    const emptyIndexContent = `// ${config.generatedBanner}

export type { IconProps } from './createIcon';
export { iconNames, type IconName } from './names';
`;
    await writeFile(config.paths.indexFile, await formatCode(emptyIndexContent));
    
    // Create empty names file
    const emptyNamesContent = `// ${config.generatedBanner}

export type IconName = never;

export const iconNames: readonly IconName[] = [] as const;
`;
    await writeFile(config.paths.namesFile, await formatCode(emptyNamesContent));
  }
}
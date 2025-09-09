export declare class Sync {
    /**
     * Main entry point - generate all icon components
     */
    run(): Promise<void>;
    /**
     * Parse SVG files into icon information
     */
    private parseIcons;
    /**
     * Check for component name collisions
     */
    private checkNameCollisions;
    /**
     * Clean the output directory
     */
    private cleanOutputDirectory;
    /**
     * Generate individual icon components
     */
    private generateIconComponents;
    /**
     * Generate a single icon component
     */
    private generateIconComponent;
    /**
     * Wrap the generated SVGR component with our createIcon wrapper
     */
    private wrapWithCreateIcon;
    /**
     * Generate barrel index file with all exports
     */
    private generateIndexFile;
    /**
     * Generate names file with icon name types and array
     */
    private generateNamesFile;
    /**
     * Create empty output when no SVG files are found
     */
    private createEmptyOutput;
}
//# sourceMappingURL=Sync.d.ts.map
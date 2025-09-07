import * as React from 'react';
export type IconProps = React.SVGProps<SVGSVGElement> & {
    size?: number | string;
    color?: string;
    title?: string;
    titleId?: string;
};
export declare function createIcon(paths: React.ReactNode, { viewBox, filled }?: {
    viewBox?: string;
    filled?: boolean;
}): React.ForwardRefExoticComponent<Omit<IconProps, "ref"> & React.RefAttributes<SVGSVGElement>>;
//# sourceMappingURL=createIcon.d.ts.map
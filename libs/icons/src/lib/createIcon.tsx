import * as React from 'react';

export type IconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
  color?: string;
  title?: string;
  titleId?: string;
};

export function createIcon(
  paths: React.ReactNode,
  { viewBox = '0 0 24 24', filled = false }: { viewBox?: string; filled?: boolean } = {}
) {
  const Icon = React.forwardRef<SVGSVGElement, IconProps>(
    ({ size = '1em', color = 'currentColor', title, titleId: idProp, ...rest }, ref) => {
      const autoId = React.useId();
      const titleId = title ? idProp || autoId : undefined;

      // Respect consumer-provided width/height before applying `size`
      const { width, height, ...restProps } = rest;
      const w = width ?? size;
      const h = height ?? size;

      // ARIA: img when labeled, else hidden
      const labelled = !!title || !!rest['aria-label'] || !!rest['aria-labelledby'];
      const ariaProps = labelled ? { role: 'img' } : { 'aria-hidden': true };

      return (
        <svg
          ref={ref}
          viewBox={viewBox}
          width={w}
          height={h}
          {...ariaProps}
          aria-labelledby={titleId}
          // Prefer attributes so Tailwind utilities apply
          fill={filled ? color : 'none'}
          stroke={filled ? 'none' : color}
          strokeWidth={filled ? undefined : 2}
          {...restProps}
        >
          {title ? <title id={titleId}>{title}</title> : null}
          {paths}
        </svg>
      );
    }
  );
  Icon.displayName = 'Icon';
  return Icon;
}
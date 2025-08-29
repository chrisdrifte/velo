import clsx from 'clsx';

export type ImageProps = {
  url: string;
  description: string;
  width?: number | string;
  height?: number | string;
  isRounded?: boolean;
};

export const Image = ({
  url,
  description,
  width,
  height,
  isRounded = false,
}: ImageProps) => {
  return (
    <div
      className={clsx('size-full flex', {
        'rounded-md overflow-hidden': isRounded,
      })}
      style={{ width, height }}
    >
      <img src={url} alt={description} className="object-fit size-full" />
    </div>
  );
};

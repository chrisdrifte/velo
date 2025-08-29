export type ImageProps = {
  url: string;
  description: string;
  width?: number | string;
  height?: number | string;
};

export const Image = ({ url, description, width, height }: ImageProps) => {
  return (
    <div className="size-full flex" style={{ width, height }}>
      <img src={url} alt={description} className="object-fit size-full" />
    </div>
  );
};

export type ImageProps = {
  url: string;
  description: string;
};

export const Image = ({ url, description }: ImageProps) => {
  return (
    <div>
      <img src={url} alt={description} />
    </div>
  );
};

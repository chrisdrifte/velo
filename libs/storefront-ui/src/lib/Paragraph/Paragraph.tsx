import clsx from 'clsx';

export type ParagraphProps = {
  align?: 'left' | 'center';
};

export const Paragraph = ({
  children,
  align = 'left',
}: React.PropsWithChildren<ParagraphProps>) => {
  return (
    <p
      className={clsx({
        'text-left': align === 'left',
        'text-center': align === 'center',
      })}
    >
      {children}
    </p>
  );
};

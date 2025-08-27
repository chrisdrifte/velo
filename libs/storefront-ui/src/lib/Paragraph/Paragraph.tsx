import clsx from 'clsx';

type ParagraphProps = React.PropsWithChildren<{
  align?: 'left' | 'center';
}>;

export const Paragraph = ({ children, align = 'left' }: ParagraphProps) => {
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

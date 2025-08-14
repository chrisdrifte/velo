import { Button, ButtonProps } from '@radix-ui/themes';

import { Pencil1Icon } from '@radix-ui/react-icons';

export type PageEditButtonProps = Omit<ButtonProps, 'color'>;

export function PageEditButton(props: PageEditButtonProps) {
  return (
    <Button color="blue" {...props}>
      <Pencil1Icon />
      Edit
    </Button>
  );
}

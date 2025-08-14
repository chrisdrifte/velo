import { Button, ButtonProps } from '@radix-ui/themes';

import { FilePlusIcon } from '@radix-ui/react-icons';

export type PageCreateButtonProps = Omit<ButtonProps, 'color' | 'size'>;

export function PageCreateButton(props: PageCreateButtonProps) {
  return (
    <Button color="green" size="2" {...props}>
      <FilePlusIcon />
      New
    </Button>
  );
}

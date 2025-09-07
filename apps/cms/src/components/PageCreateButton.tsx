import { Button, ButtonProps } from '@radix-ui/themes';

import { FilePlusIcon } from '@radix-ui/react-icons';

export type PageCreateButtonProps = Omit<
  ButtonProps,
  'color' | 'size' | 'aria-label' | 'title'
>;

export function PageCreateButton(props: PageCreateButtonProps) {
  const label = 'Create Page';

  return (
    <Button color="green" size="2" aria-label={label} title={label} {...props}>
      <FilePlusIcon />
    </Button>
  );
}

import { Button, ButtonProps } from '@radix-ui/themes';

export type SaveButtonProps = Omit<ButtonProps, 'color'>;

export function SaveButton(buttonProps: SaveButtonProps) {
  return (
    <Button color="green" {...buttonProps}>
      Save
    </Button>
  );
}

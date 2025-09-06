import { Button, ButtonProps } from '@radix-ui/themes';

export type DeleteButtonProps = Omit<ButtonProps, 'color'>;

export function DeleteButton(buttonProps: DeleteButtonProps) {
  return (
    <Button color="red" {...buttonProps}>
      Delete
    </Button>
  );
}

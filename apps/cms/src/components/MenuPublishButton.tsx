import { Button } from '@radix-ui/themes';

interface MenuPublishButtonProps {
  menuId: string;
}

export function MenuPublishButton({ menuId }: MenuPublishButtonProps) {
  return (
    <Button size="1" variant="outline">
      Publish
    </Button>
  );
}
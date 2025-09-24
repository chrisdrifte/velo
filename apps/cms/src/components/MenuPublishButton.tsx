import { Button } from '@radix-ui/themes';
import { useAdminToast } from '@velo/internal-ui';
import { usePublishMenuMutation } from '../api/handlers/publishMenu/usePublishMenuMutation';

interface MenuPublishButtonProps {
  menuId: string;
}

export function MenuPublishButton({ menuId }: MenuPublishButtonProps) {
  const { addToast } = useAdminToast();
  const publishMenu = usePublishMenuMutation(menuId);

  const handlePublish = async () => {
    try {
      await publishMenu.mutateAsync();
      addToast({ variant: 'success', title: 'Menu published successfully' });
    } catch (err) {
      console.error(err);
      addToast({ variant: 'error', title: 'Failed to publish menu' });
    }
  };

  return (
    <Button 
      size="1" 
      variant="outline" 
      onClick={handlePublish}
      loading={publishMenu.isPending}
    >
      Publish
    </Button>
  );
}
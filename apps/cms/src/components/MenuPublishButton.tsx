import { Button } from '@radix-ui/themes';
import { RocketIcon } from '@radix-ui/react-icons';
import { usePublishMenuMutation } from '../api/handlers/publishMenu/usePublishMenuMutation';

interface MenuPublishButtonProps {
  menuId: string;
}

export function MenuPublishButton({ menuId }: MenuPublishButtonProps) {
  const publishMenuMutation = usePublishMenuMutation(menuId);

  const handlePublish = async () => {
    try {
      await publishMenuMutation.mutateAsync();
    } catch (error) {
      console.error('Failed to publish menu:', error);
    }
  };

  return (
    <Button 
      variant="outline" 
      size="1" 
      onClick={handlePublish}
      disabled={publishMenuMutation.isPending}
    >
      <RocketIcon />
      {publishMenuMutation.isPending ? 'Publishing...' : 'Publish'}
    </Button>
  );
}
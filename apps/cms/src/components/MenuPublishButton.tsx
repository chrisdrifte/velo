import { Button } from '@radix-ui/themes';
import { RocketIcon } from '@radix-ui/react-icons';
import { publishMenu } from '../api/handlers/publishMenu/publishMenu';
import { useAdminToast } from '@velo/internal-ui';
import { useState } from 'react';

interface MenuPublishButtonProps {
  menuId: string;
}

export function MenuPublishButton({ menuId }: MenuPublishButtonProps) {
  const { addToast } = useAdminToast();
  const [isPublishing, setIsPublishing] = useState(false);

  const handlePublish = async () => {
    setIsPublishing(true);
    try {
      await publishMenu({ menuId });
      addToast({
        variant: 'success',
        title: 'Menu published successfully',
      });
    } catch (err) {
      console.error(err);
      addToast({
        variant: 'error',
        title: 'Failed to publish menu',
      });
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <Button
      variant="soft"
      size="1"
      onClick={handlePublish}
      disabled={isPublishing}
    >
      <RocketIcon />
      {isPublishing ? 'Publishing...' : 'Publish'}
    </Button>
  );
}
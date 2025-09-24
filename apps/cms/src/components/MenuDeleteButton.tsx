import { Button, Dialog, Flex, Text } from '@radix-ui/themes';
import { TrashIcon } from '@radix-ui/react-icons';
import { useState } from 'react';
import { useAdminToast, CancelButton } from '@velo/internal-ui';
import { useDeleteMenuMutation } from '../api/handlers/deleteMenu/useDeleteMenuMutation';

interface MenuDeleteButtonProps {
  menuId: string;
  menuName: string;
}

export function MenuDeleteButton({ menuId, menuName }: MenuDeleteButtonProps) {
  const { addToast } = useAdminToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const deleteMenu = useDeleteMenuMutation(menuId);

  const handleDelete = async () => {
    try {
      await deleteMenu.mutateAsync();
      addToast({ variant: 'success', title: 'Menu deleted successfully' });
      setIsDialogOpen(false);
    } catch (err) {
      console.error(err);
      addToast({ variant: 'error', title: 'Failed to delete menu' });
    }
  };

  return (
    <Dialog.Root open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <Dialog.Trigger>
        <Button size="1" variant="soft" color="red">
          <TrashIcon />
          Delete
        </Button>
      </Dialog.Trigger>

      <Dialog.Content className="max-w-96">
        <Dialog.Title>Delete Menu</Dialog.Title>
        
        <Text mb="4">
          Are you sure you want to delete "{menuName}"? This action cannot be undone.
        </Text>

        <Flex gap="3" justify="end">
          <CancelButton 
            onClick={() => setIsDialogOpen(false)}
          />
          <Button 
            color="red" 
            onClick={handleDelete}
            loading={deleteMenu.isPending}
          >
            Delete Menu
          </Button>
        </Flex>
      </Dialog.Content>
    </Dialog.Root>
  );
}
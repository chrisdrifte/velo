import { Button, Dialog, Flex, Text, TextField } from '@radix-ui/themes';
import { PlusIcon } from '@radix-ui/react-icons';
import { useState } from 'react';
import { useCreateMenuMutation } from '../api/handlers/createMenu/useCreateMenuMutation';

export function MenuCreateDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [language, setLanguage] = useState('en');
  const createMenuMutation = useCreateMenuMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !language.trim()) return;

    try {
      await createMenuMutation.mutateAsync({
        name: name.trim(),
        language: language.trim(),
        data: [],
      });
      setOpen(false);
      setName('');
      setLanguage('en');
    } catch (error) {
      console.error('Failed to create menu:', error);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger>
        <Button variant="outline" size="1">
          <PlusIcon />
          Add Menu
        </Button>
      </Dialog.Trigger>

      <Dialog.Content maxWidth="450px">
        <Dialog.Title>Create New Menu</Dialog.Title>
        <Dialog.Description size="2" mb="4">
          Create a new menu to organize navigation links.
        </Dialog.Description>

        <form onSubmit={handleSubmit}>
          <Flex direction="column" gap="3">
            <label>
              <Text as="div" size="2" mb="1" weight="bold">
                Name *
              </Text>
              <TextField.Root
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Main Navigation"
                required
              />
            </label>

            <label>
              <Text as="div" size="2" mb="1" weight="bold">
                Language *
              </Text>
              <TextField.Root
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                placeholder="e.g. en, es, fr"
                required
              />
            </label>
          </Flex>

          <Flex gap="3" mt="4" justify="end">
            <Dialog.Close>
              <Button variant="soft" color="gray">
                Cancel
              </Button>
            </Dialog.Close>
            <Button 
              type="submit" 
              disabled={!name.trim() || !language.trim() || createMenuMutation.isPending}
            >
              {createMenuMutation.isPending ? 'Creating...' : 'Create Menu'}
            </Button>
          </Flex>
        </form>
      </Dialog.Content>
    </Dialog.Root>
  );
}
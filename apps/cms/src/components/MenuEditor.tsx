import { Button, Card, Flex, Text, TextField, TextArea } from '@radix-ui/themes';
import { BackToDashboardButton } from './BackToDashboardButton';
import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useUpdateMenuMutation } from '../api/handlers/menus/useUpdateMenuMutation';
import { usePublishMenuMutation } from '../api/handlers/menus/usePublishMenuMutation';
import { getMenu } from '../api/handlers/menus/getMenu';
import { MenuItem } from '../api/handlers/menus/types';

interface MenuEditorProps {
  menuId: string;
}

export function MenuEditor({ menuId }: MenuEditorProps) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  const menuQuery = useQuery({
    queryKey: ['menu', menuId],
    queryFn: () => getMenu(menuId),
  });

  const updateMenuMutation = useUpdateMenuMutation(menuId);
  const publishMenuMutation = usePublishMenuMutation(menuId);

  useEffect(() => {
    if (menuQuery.data) {
      setName(menuQuery.data.name);
      setSlug(menuQuery.data.slug);
      setDescription(menuQuery.data.description || '');
      setMenuItems(menuQuery.data.data);
    }
  }, [menuQuery.data]);

  const handleSave = async () => {
    try {
      await updateMenuMutation.mutateAsync({
        id: menuId,
        name,
        slug,
        description: description || undefined,
        data: menuItems,
      });
    } catch (error) {
      console.error('Failed to save menu:', error);
    }
  };

  const handlePublish = async () => {
    try {
      await publishMenuMutation.mutateAsync();
    } catch (error) {
      console.error('Failed to publish menu:', error);
    }
  };

  const addMenuItem = () => {
    const newItem: MenuItem = {
      id: crypto.randomUUID(),
      label: '',
      url: '',
    };
    setMenuItems([...menuItems, newItem]);
  };

  const updateMenuItem = (index: number, field: keyof MenuItem, value: string) => {
    const updated = [...menuItems];
    updated[index] = { ...updated[index], [field]: value };
    setMenuItems(updated);
  };

  const removeMenuItem = (index: number) => {
    setMenuItems(menuItems.filter((_, i) => i !== index));
  };

  if (menuQuery.isLoading) {
    return <div>Loading...</div>;
  }

  if (menuQuery.error) {
    return <div>Error loading menu</div>;
  }

  return (
    <div className="p-4">
      <Flex justify="between" align="center" mb="4">
        <BackToDashboardButton />
        <Flex gap="2">
          <Button 
            variant="outline" 
            onClick={handleSave}
            disabled={updateMenuMutation.isPending}
          >
            {updateMenuMutation.isPending ? 'Saving...' : 'Save Draft'}
          </Button>
          <Button 
            onClick={handlePublish}
            disabled={publishMenuMutation.isPending}
          >
            {publishMenuMutation.isPending ? 'Publishing...' : 'Publish'}
          </Button>
        </Flex>
      </Flex>

      <Card className="p-4 mb-4">
        <Flex direction="column" gap="4">
          <div>
            <Text size="2" weight="bold" mb="1">Name</Text>
            <TextField.Root
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Menu name"
            />
          </div>

          <div>
            <Text size="2" weight="bold" mb="1">Slug</Text>
            <TextField.Root
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="menu-slug"
            />
          </div>

          <div>
            <Text size="2" weight="bold" mb="1">Description</Text>
            <TextArea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
            />
          </div>
        </Flex>
      </Card>

      <Card className="p-4">
        <Flex justify="between" align="center" mb="4">
          <Text size="4" weight="bold">Menu Items</Text>
          <Button variant="outline" onClick={addMenuItem}>
            Add Item
          </Button>
        </Flex>

        <Flex direction="column" gap="3">
          {menuItems.map((item, index) => (
            <Card key={item.id} className="p-3" variant="surface">
              <Flex direction="column" gap="2">
                <Flex gap="2" align="end">
                  <div className="flex-1">
                    <Text size="1" weight="bold">Label</Text>
                    <TextField.Root
                      value={item.label}
                      onChange={(e) => updateMenuItem(index, 'label', e.target.value)}
                      placeholder="Menu item label"
                    />
                  </div>
                  <div className="flex-1">
                    <Text size="1" weight="bold">URL</Text>
                    <TextField.Root
                      value={item.url}
                      onChange={(e) => updateMenuItem(index, 'url', e.target.value)}
                      placeholder="/path or https://example.com"
                    />
                  </div>
                  <Button 
                    variant="outline" 
                    color="red" 
                    size="1"
                    onClick={() => removeMenuItem(index)}
                  >
                    Remove
                  </Button>
                </Flex>
              </Flex>
            </Card>
          ))}
        </Flex>

        {menuItems.length === 0 && (
          <Text color="gray" size="2" className="text-center block py-8">
            No menu items yet. Click "Add Item" to get started.
          </Text>
        )}
      </Card>
    </div>
  );
}
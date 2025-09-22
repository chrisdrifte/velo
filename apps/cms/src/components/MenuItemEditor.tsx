import { 
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Box, Button, Flex, Heading } from '@radix-ui/themes';
import { PlusIcon } from '@radix-ui/react-icons';
import { useFieldArray, useFormContext } from 'react-hook-form';
import { SortableMenuItem } from './SortableMenuItem';
import { generateId } from '../helpers/generateId';

interface MenuItem {
  id: string;
  label: string;
  url: string;
  metadata?: Record<string, unknown>;
  children?: MenuItem[];
}

export function MenuItemEditor() {
  const { control } = useFormContext();
  const { fields, append, move, remove, update } = useFieldArray({
    control,
    name: 'data',
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      const oldIndex = fields.findIndex((field) => field.id === active.id);
      const newIndex = fields.findIndex((field) => field.id === over?.id);

      move(oldIndex, newIndex);
    }
  };

  const handleAddItem = () => {
    append({
      id: generateId(),
      label: '',
      url: '',
      children: [],
    });
  };

  const handleRemoveItem = (index: number) => {
    remove(index);
  };

  const handleUpdateItem = (index: number, item: MenuItem) => {
    update(index, item);
  };

  return (
    <Box>
      <Flex justify="between" align="center" mb="4">
        <Heading size="3">Menu Items</Heading>
        <Button type="button" variant="soft" onClick={handleAddItem}>
          <PlusIcon />
          Add Item
        </Button>
      </Flex>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={fields} strategy={verticalListSortingStrategy}>
          <Flex direction="column" gap="2">
            {fields.map((field, index) => (
              <SortableMenuItem
                key={field.id}
                id={field.id}
                index={index}
                item={field as MenuItem}
                onRemove={() => handleRemoveItem(index)}
                onUpdate={(item) => handleUpdateItem(index, item)}
              />
            ))}
          </Flex>
        </SortableContext>
      </DndContext>

      {fields.length === 0 && (
        <Box p="4" style={{ textAlign: 'center', color: 'var(--gray-11)' }}>
          No menu items yet. Click "Add Item" to get started.
        </Box>
      )}
    </Box>
  );
}
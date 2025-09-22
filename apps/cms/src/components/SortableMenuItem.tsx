import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Box, Button, Card, Flex, TextField } from '@radix-ui/themes';
import { DragHandleDots2Icon, TrashIcon, ChevronDownIcon, ChevronRightIcon } from '@radix-ui/react-icons';
import { useState } from 'react';

interface MenuItem {
  id: string;
  label: string;
  url?: string; // Make URL optional
  metadata?: Record<string, unknown>;
  children?: MenuItem[];
}

interface SortableMenuItemProps {
  id: string;
  index: number;
  item: MenuItem;
  onRemove: () => void;
  onUpdate: (item: MenuItem) => void;
  level?: number;
}

export function SortableMenuItem({ 
  id, 
  item, 
  onRemove, 
  onUpdate, 
  level = 0 
}: SortableMenuItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.8 : 1,
    zIndex: isDragging ? 1000 : 'auto',
    position: isDragging ? 'relative' : 'static',
  } as React.CSSProperties;

  const handleUpdate = (field: keyof MenuItem, value: string) => {
    onUpdate({
      ...item,
      [field]: value || undefined, // Convert empty string to undefined for optional fields
    });
  };

  const handleAddChild = () => {
    const newChild: MenuItem = {
      id: crypto.randomUUID(),
      label: '',
      url: '',
      children: [],
    };
    
    onUpdate({
      ...item,
      children: [...(item.children || []), newChild],
    });
    setIsExpanded(true);
  };

  const handleUpdateChild = (childIndex: number, child: MenuItem) => {
    const updatedChildren = [...(item.children || [])];
    updatedChildren[childIndex] = child;
    onUpdate({
      ...item,
      children: updatedChildren,
    });
  };

  const handleRemoveChild = (childIndex: number) => {
    const updatedChildren = [...(item.children || [])];
    updatedChildren.splice(childIndex, 1);
    onUpdate({
      ...item,
      children: updatedChildren,
    });
  };

  const hasChildren = item.children && item.children.length > 0;

  return (
    <Box ref={setNodeRef} style={style} ml={level > 0 ? '4' : '0'}>
      <Card style={{ padding: 'var(--space-3)', marginBottom: 'var(--space-2)' }}>
        <Flex align="center" gap="2">
          <Button
            type="button"
            variant="ghost"
            size="1"
            {...attributes}
            {...listeners}
            style={{ cursor: 'grab' }}
          >
            <DragHandleDots2Icon />
          </Button>

          {hasChildren && (
            <Button
              type="button"
              variant="ghost"
              size="1"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? <ChevronDownIcon /> : <ChevronRightIcon />}
            </Button>
          )}

          <Flex direction="column" gap="2" flexGrow="1">
            <Flex gap="2" align="center">
              <TextField.Root
                placeholder="Menu label"
                value={item.label}
                onChange={(e) => handleUpdate('label', e.target.value)}
                style={{ flexGrow: 1 }}
              />
              <TextField.Root
                placeholder="URL (optional)"
                value={item.url || ''}
                onChange={(e) => handleUpdate('url', e.target.value)}
                style={{ flexGrow: 1 }}
              />
            </Flex>
          </Flex>

          <Flex gap="1">
            <Button
              type="button"
              variant="soft"
              size="1"
              onClick={handleAddChild}
            >
              Add Child
            </Button>
            <Button
              type="button"
              variant="soft"
              color="red"
              size="1"
              onClick={onRemove}
            >
              <TrashIcon />
            </Button>
          </Flex>
        </Flex>
      </Card>

      {isExpanded && hasChildren && (
        <Box ml="4">
          {item.children?.map((child, childIndex) => (
            <SortableMenuItem
              key={child.id}
              id={child.id}
              index={childIndex}
              item={child}
              onRemove={() => handleRemoveChild(childIndex)}
              onUpdate={(updatedChild) => handleUpdateChild(childIndex, updatedChild)}
              level={level + 1}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}
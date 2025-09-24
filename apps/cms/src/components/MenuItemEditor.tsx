import { Box, Button, Card, Flex, Text, TextField } from '@radix-ui/themes';
import { Control, useFieldArray, Controller } from 'react-hook-form';
import { PlusIcon, TrashIcon, ChevronDownIcon, ChevronRightIcon } from '@radix-ui/react-icons';
import { useState } from 'react';

interface MenuItemEditorProps {
  name: string;
  control: Control<any>;
  error?: string;
  level?: number;
  maxLevel?: number;
}

export function MenuItemEditor({ 
  name, 
  control, 
  error, 
  level = 0, 
  maxLevel = 6 
}: MenuItemEditorProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name,
  });

  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const addMenuItem = () => {
    append({
      id: crypto.randomUUID(),
      label: '',
      url: '',
      children: [],
    });
  };

  const toggleExpanded = (fieldId: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(fieldId)) {
      newExpanded.delete(fieldId);
    } else {
      newExpanded.add(fieldId);
    }
    setExpandedItems(newExpanded);
  };

  const indent = level * 24;

  return (
    <Box style={{ marginLeft: `${indent}px` }}>
      {level === 0 && (
        <Text size="2" weight="medium" mb="2" as="div">
          Menu Items
        </Text>
      )}
      
      {fields.map((field, index) => {
        const isExpanded = expandedItems.has(field.id);
        const hasChildren = control._formValues?.[name]?.[index]?.children?.length > 0;
        const canAddChildren = level < maxLevel;
        
        return (
          <Card key={field.id} mb="3">
            <Box p="3">
              <Flex direction="column" gap="2">
                <Flex justify="between" align="center">
                  <Flex align="center" gap="2">
                    {(hasChildren || canAddChildren) && (
                      <Button
                        type="button"
                        size="1"
                        variant="ghost"
                        onClick={() => toggleExpanded(field.id)}
                      >
                        {isExpanded ? <ChevronDownIcon /> : <ChevronRightIcon />}
                      </Button>
                    )}
                    <Text size="1" color="gray">
                      Item {index + 1} {level > 0 && `(Level ${level + 1})`}
                    </Text>
                  </Flex>
                  <Button
                    type="button"
                    size="1"
                    variant="ghost"
                    color="red"
                    onClick={() => remove(index)}
                  >
                    <TrashIcon />
                  </Button>
                </Flex>
                
                <Controller
                  name={`${name}.${index}.label`}
                  control={control}
                  render={({ field }) => (
                    <TextField.Root
                      placeholder="Label"
                      {...field}
                    />
                  )}
                />
                
                <Controller
                  name={`${name}.${index}.url`}
                  control={control}
                  render={({ field }) => (
                    <TextField.Root
                      placeholder="URL (optional)"
                      {...field}
                    />
                  )}
                />

                {canAddChildren && (
                  <Button
                    type="button"
                    size="1"
                    variant="soft"
                    onClick={() => {
                      const currentChildren = control._formValues?.[name]?.[index]?.children || [];
                      control._formValues[name][index].children = [
                        ...currentChildren,
                        {
                          id: crypto.randomUUID(),
                          label: '',
                          url: '',
                          children: []
                        }
                      ];
                      setExpandedItems(prev => new Set([...prev, field.id]));
                    }}
                  >
                    <PlusIcon />
                    Add Sub-item
                  </Button>
                )}

                {isExpanded && hasChildren && (
                  <Box mt="2">
                    <MenuItemEditor
                      name={`${name}.${index}.children`}
                      control={control}
                      level={level + 1}
                      maxLevel={maxLevel}
                    />
                  </Box>
                )}
              </Flex>
            </Box>
          </Card>
        );
      })}

      <Button
        type="button"
        variant="soft"
        size="2"
        onClick={addMenuItem}
      >
        <PlusIcon />
        Add Menu Item
      </Button>

      {error && (
        <Text size="1" color="red" mt="1">
          {error}
        </Text>
      )}
    </Box>
  );
}
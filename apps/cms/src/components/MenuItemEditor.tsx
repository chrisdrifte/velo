import { Box, Button, Card, Flex, Text, TextField } from '@radix-ui/themes';
import { Control, useFieldArray, Controller } from 'react-hook-form';
import { PlusIcon, TrashIcon } from '@radix-ui/react-icons';

interface MenuItemEditorProps {
  name: string;
  control: Control<any>;
  error?: string;
}

export function MenuItemEditor({ name, control, error }: MenuItemEditorProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name,
  });

  const addMenuItem = () => {
    append({
      id: `item-${Date.now()}`,
      label: '',
      url: '',
      children: [],
    });
  };

  return (
    <Box>
      <Text size="2" weight="medium" mb="2" as="div">
        Menu Items
      </Text>
      
      {fields.map((field, index) => (
        <Card key={field.id} mb="3">
          <Box p="3">
            <Flex direction="column" gap="2">
              <Flex justify="between" align="center">
                <Text size="1" color="gray">Item {index + 1}</Text>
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
            </Flex>
          </Box>
        </Card>
      ))}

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
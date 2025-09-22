import {
  CancelButton,
  ControlledTextField,
  ControlledSelectLanguage,
  ErrorCallout,
  SaveButton,
  useAdminToast,
} from '@velo/internal-ui';
import { Dialog, Flex, Box, Separator } from '@radix-ui/themes';
import { FormProvider, useForm } from 'react-hook-form';
import { useState } from 'react';
import { EditButton } from './EditButton';
import { menuQueryOptions } from '../api/handlers/menus/menuQueryOptions';
import { useUpdateMenuMutation } from '../api/handlers/updateMenu/useUpdateMenuMutation';
import { useSuspenseQuery } from '@tanstack/react-query';
import { MenuItemEditor } from './MenuItemEditor';
import z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const menuItemSchema: z.ZodType<any> = z.lazy(() =>
  z.object({
    id: z.string(),
    label: z.string(),
    url: z.string().optional().default(''), // Allow empty URLs
    metadata: z.record(z.string(), z.unknown()).optional(),
    children: z.array(menuItemSchema).optional(),
  }),
);

const menuEditFormSchema = z.object({
  name: z.string().min(1, 'Required'),
  slug: z.string().min(1, 'Required'),
  language: z.string().min(1, 'Required'),
  data: z.array(menuItemSchema),
});

type MenuEditFormData = z.infer<typeof menuEditFormSchema>;

interface MenuEditDialogProps {
  menuId: string;
}

export function MenuEditDialog({ menuId }: MenuEditDialogProps) {
  const { addToast } = useAdminToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const menuQuery = useSuspenseQuery(menuQueryOptions(menuId));
  const menu = menuQuery.data;

  const form = useForm<MenuEditFormData>({
    resolver: zodResolver(menuEditFormSchema),
    defaultValues: {
      name: menu.name,
      slug: menu.slug,
      language: menu.language,
      data: menu.data,
    },
    mode: 'onSubmit',
  });

  const updateMenu = useUpdateMenuMutation(menuId);

  const submit = async (data: MenuEditFormData) => {
    try {
      await updateMenu.mutateAsync(data);
      addToast({
        variant: 'success',
        title: 'Menu updated successfully',
      });
      setIsDialogOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Dialog.Root open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <Dialog.Trigger>
        <EditButton />
      </Dialog.Trigger>

      <Dialog.Content maxWidth="800px" maxHeight="80vh">
        <Dialog.Title>Edit Menu</Dialog.Title>
        <Dialog.Description size="2" mb="4">
          Edit menu details and structure.
        </Dialog.Description>

        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(submit)}>
            <Flex direction="column" gap="4">
              <Flex direction="column" gap="3">
                <ControlledTextField
                  name="name"
                  label="Name"
                  control={form.control}
                />
                <ControlledTextField
                  name="slug"
                  label="Slug"
                  control={form.control}
                  disabled
                />
                <ControlledSelectLanguage
                  control={form.control}
                />
              </Flex>

              <Separator size="4" />

              <Box>
                <MenuItemEditor />
              </Box>

              {updateMenu.error && (
                <ErrorCallout title="Failed to update menu">
                  {updateMenu.error.message}
                </ErrorCallout>
              )}

              <Flex gap="3" mt="4" justify="end">
                <Dialog.Close>
                  <CancelButton />
                </Dialog.Close>
                <SaveButton
                  loading={updateMenu.isPending}
                  disabled={updateMenu.isPending}
                />
              </Flex>
            </Flex>
          </form>
        </FormProvider>
      </Dialog.Content>
    </Dialog.Root>
  );
}
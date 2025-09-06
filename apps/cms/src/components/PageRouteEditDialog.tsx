import { AdminToast, CancelButton, SaveButton } from '@velo/internal-ui';
import { Box, Callout, Dialog, Flex, Portal, Text } from '@radix-ui/themes';
import { FormProvider, useForm } from 'react-hook-form';
import { useRef, useState } from 'react';

import { ControlledSelectPage } from './ControlledSelectPage';
import { EditButton } from './EditButton';
import { ExclamationTriangleIcon } from '@radix-ui/react-icons';
import { useEditPageRouteMutation } from '../api/handlers/editPageRoute/useEditPageRouteMutation';
import z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const pageRouteEditFormSchema = z.object({
  id: z.uuidv4(),
  pageId: z.uuidv4(),
});

type PageRouteEditFormData = z.infer<typeof pageRouteEditFormSchema>;

type PageRouteEditFormProps = {
  pageRouteId: string;
  language: string;
  path: string;
  pageId: string;
};

export function PageRouteEditDialog({
  pageRouteId,
  language,
  path,
  pageId,
}: PageRouteEditFormProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<PageRouteEditFormData>({
    resolver: zodResolver(pageRouteEditFormSchema),
    defaultValues: { id: pageRouteId, pageId },
    mode: 'onSubmit',
  });

  const editPageRoute = useEditPageRouteMutation();

  const submit = async (data: PageRouteEditFormData) => {
    try {
      await editPageRoute.mutateAsync(data);
      form.reset();
      setIsDialogOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const contentRef = useRef<HTMLDivElement | null>(null);

  return (
    <>
      <Dialog.Root open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <Dialog.Trigger>
          <EditButton label="Edit Page Route" />
        </Dialog.Trigger>

        <Dialog.Content ref={contentRef} className="max-w-100">
          <Dialog.Title className="pb-4">Edit Page Route</Dialog.Title>

          <FormProvider {...form}>
            <form
              onSubmit={form.handleSubmit(submit)}
              className="flex flex-col gap-4"
            >
              <Box>
                <Text as="div" size="2" mb="1" weight="bold">
                  Language
                </Text>

                <Text>{language.toUpperCase()}</Text>
              </Box>

              <Box>
                <Text as="div" size="2" mb="1" weight="bold">
                  Path
                </Text>

                <Text>{path}</Text>
              </Box>

              <ControlledSelectPage
                control={form.control}
                error={form.formState.errors.pageId?.message}
              />

              {!!editPageRoute.error && (
                <Callout.Root color="red" className="my-4">
                  <Callout.Icon>
                    <ExclamationTriangleIcon />
                  </Callout.Icon>

                  <Callout.Text>
                    <Text className="font-bold block">
                      Could not edit page route
                    </Text>
                    <Text>{editPageRoute.error.message}</Text>
                  </Callout.Text>
                </Callout.Root>
              )}

              <Flex gap="3" mt="4" justify="end">
                <CancelButton
                  onClick={(e) => {
                    e.preventDefault();
                    form.reset();
                    editPageRoute.reset();
                    setIsDialogOpen(false);
                  }}
                />
                <SaveButton />
              </Flex>
            </form>
          </FormProvider>
        </Dialog.Content>
      </Dialog.Root>

      {editPageRoute.isSuccess && (
        <Portal container={document.body}>
          <AdminToast
            variant="success"
            title="Page route edited successfully"
            isOpen
            onIsOpenChange={(isOpen) => !isOpen && editPageRoute.reset()}
          />
        </Portal>
      )}
    </>
  );
}

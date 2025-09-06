import {
  AdminToast,
  CancelButton,
  ControlledTextField,
  DeleteButton,
  ErrorCallout,
} from '@velo/internal-ui';
import { Box, Dialog, Flex, Portal, Text } from '@radix-ui/themes';
import { FormProvider, useForm } from 'react-hook-form';
import { useRef, useState } from 'react';

import { UnlinkButton } from './UnlinkButton';
import { useUnlinkPageRouteMutation } from '../api/handlers/unlinkPageRoute/useUnlinkPageRouteMutation';
import z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const pageRouteUnlinkFormSchema = z.object({
  id: z.uuidv4(),
  url: z.string().min(1, 'Required'),
});

type PageRouteUnlinkFormData = z.infer<typeof pageRouteUnlinkFormSchema>;

type PageRouteUnlinkFormProps = {
  pageRouteId: string;
  language: string;
  path: string;
  pageName: string;
};

export function PageRouteUnlinkDialog({
  pageRouteId,
  language,
  path,
  pageName,
}: PageRouteUnlinkFormProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<PageRouteUnlinkFormData>({
    resolver: zodResolver(pageRouteUnlinkFormSchema),
    defaultValues: { id: pageRouteId, url: '' },
    mode: 'onSubmit',
  });

  const removePageRoute = useUnlinkPageRouteMutation();

  const submit = async (data: PageRouteUnlinkFormData) => {
    try {
      await removePageRoute.mutateAsync(data);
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
          <UnlinkButton label="Unlink Page Route" />
        </Dialog.Trigger>

        <Dialog.Content ref={contentRef} className="max-w-100">
          <Dialog.Title className="pb-4">Unlink Page Route</Dialog.Title>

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

              <Box>
                <Text as="div" size="2" mb="1" weight="bold">
                  Page
                </Text>

                <Text>{pageName}</Text>
              </Box>

              <ControlledTextField
                label="Redirect to"
                name="url"
                control={form.control}
                error={form.formState.errors.url?.message}
              />

              {!!removePageRoute.error && (
                <ErrorCallout title="Could not remove page route">
                  {removePageRoute.error.message}
                </ErrorCallout>
              )}

              <Flex gap="3" mt="4" justify="end">
                <CancelButton
                  onClick={(e) => {
                    e.preventDefault();
                    form.reset();
                    removePageRoute.reset();
                    setIsDialogOpen(false);
                  }}
                />
                <DeleteButton />
              </Flex>
            </form>
          </FormProvider>
        </Dialog.Content>
      </Dialog.Root>

      {removePageRoute.isSuccess && (
        <Portal container={document.body}>
          <AdminToast
            variant="success"
            title="Page route unlinked successfully"
            isOpen
            onIsOpenChange={(isOpen) => !isOpen && removePageRoute.reset()}
          />
        </Portal>
      )}
    </>
  );
}

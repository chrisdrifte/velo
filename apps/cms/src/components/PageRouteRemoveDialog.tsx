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
import { useRemovePageRouteMutation } from '../api/handlers/removePageRoute/useRemovePageRouteMutation';
import z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const pageRouteRemoveFormSchema = z.object({
  id: z.uuidv4(),
  url: z.string(),
});

type PageRouteRemoveFormData = z.infer<typeof pageRouteRemoveFormSchema>;

type PageRouteRemoveFormProps = {
  pageRouteId: string;
  language: string;
  path: string;
  pageName: string;
};

export function PageRouteRemoveDialog({
  pageRouteId,
  language,
  path,
  pageName,
}: PageRouteRemoveFormProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<PageRouteRemoveFormData>({
    resolver: zodResolver(pageRouteRemoveFormSchema),
    defaultValues: { id: pageRouteId, url: '' },
    mode: 'onSubmit',
  });

  const removePageRoute = useRemovePageRouteMutation();

  const submit = async (data: PageRouteRemoveFormData) => {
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
          <UnlinkButton label="Remove Page Route" />
        </Dialog.Trigger>

        <Dialog.Content ref={contentRef} className="max-w-100">
          <Dialog.Title className="pb-4">Remove Page Route</Dialog.Title>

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
                label="Will be redirected to"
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
            title="Page route removeed successfully"
            isOpen
            onIsOpenChange={(isOpen) => !isOpen && removePageRoute.reset()}
          />
        </Portal>
      )}
    </>
  );
}

import * as Toast from '@radix-ui/react-toast';

import {
  Button,
  Callout,
  Dialog,
  Flex,
  Text,
  TextField,
} from '@radix-ui/themes';
import { Controller, FormProvider, useForm } from 'react-hook-form';

import { ExclamationTriangleIcon } from '@radix-ui/react-icons';
import { PageCreateButton } from './PageCreateButton';
import { noop } from '@velo/helpers';
import { useState } from 'react';
import z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const PageCreateFormSchema = z.object({
  name: z.string().min(1, 'Required'),
});

type PageCreateFormSchema = z.infer<typeof PageCreateFormSchema>;

export type PageCreateFormProps = {
  onSubmit?: (params: { name: string }) => Promise<void> | void;
};

export function PageCreateForm({ onSubmit = noop }: PageCreateFormProps) {
  const methods = useForm<PageCreateFormSchema>({
    resolver: zodResolver(PageCreateFormSchema),
    defaultValues: { name: '' },
    mode: 'onSubmit',
  });

  const {
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = methods;

  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [isErrorToastOpen, setIsErrorToastOpen] = useState(false);

  const submitCallback = async (data: PageCreateFormSchema) => {
    try {
      throw new Error('test');
      await onSubmit({ name: data.name });
      methods.reset();
      setIsDialogOpen(false);
    } catch (err) {
      setIsErrorToastOpen(true);
      console.error(err);
    }
  };

  return (
    <>
      <Dialog.Root open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <Dialog.Trigger>
          <PageCreateButton />
        </Dialog.Trigger>

        <Dialog.Content className="max-w-100">
          <Dialog.Title className="pb-4">Create Page</Dialog.Title>

          <FormProvider {...methods}>
            <form onSubmit={handleSubmit(submitCallback)}>
              <Flex direction="column" gap="3">
                <label>
                  <Text as="div" size="2" mb="1" weight="bold">
                    Name
                  </Text>

                  <Controller
                    name="name"
                    control={control}
                    render={({ field }) => (
                      <TextField.Root
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        name={field.name}
                      />
                    )}
                  />

                  {errors.name && (
                    <Text color="red" size="1">
                      {errors.name.message}
                    </Text>
                  )}
                </label>
              </Flex>

              <Flex gap="3" mt="4" justify="end">
                <Dialog.Close>
                  <Button variant="soft" color="gray">
                    Cancel
                  </Button>
                </Dialog.Close>

                <Button loading={isSubmitting}>Save</Button>
              </Flex>
            </form>
          </FormProvider>
        </Dialog.Content>
      </Dialog.Root>

      <Toast.Provider>
        <Toast.Root
          open={isErrorToastOpen}
          onOpenChange={setIsErrorToastOpen}
          className="z-[100]"
        >
          <Callout.Root color="red">
            <Callout.Icon>
              <ExclamationTriangleIcon />
            </Callout.Icon>

            <Callout.Text>
              <Toast.Title>Could not create page</Toast.Title>
              <Toast.Description>Something went wrong</Toast.Description>
            </Callout.Text>
          </Callout.Root>

          <Toast.Close aria-label="Close" />
        </Toast.Root>

        <Toast.Viewport className="fixed bottom-4 right-4 w-[360px] max-w-[calc(100vw-2rem)] outline-none z-[100]" />
      </Toast.Provider>
    </>
  );
}

import { Callout, Text } from '@radix-ui/themes';

import { ExclamationTriangleIcon } from '@radix-ui/react-icons';

export type ErrorCalloutProps = {
  title?: string;
};

export function ErrorCallout({
  children,
  title,
}: React.PropsWithChildren<ErrorCalloutProps>) {
  return (
    <Callout.Root color="red" className="my-4">
      <Callout.Icon>
        <ExclamationTriangleIcon />
      </Callout.Icon>

      <Callout.Text>
        <Text className="font-bold block">{title}</Text>
        <Text>{children}</Text>
      </Callout.Text>
    </Callout.Root>
  );
}

import { AssetData, DamPicker } from '@velo/dam-picker';
import { Box, Container, Flex } from '@radix-ui/themes';

import { CameraIcon } from '@radix-ui/react-icons';
import { TableTitle } from './TableTitle';

export function DigitalAssetsManager() {
  return (
    <Container p="8">
      <Flex justify="between" align="center">
        <TableTitle>
          <CameraIcon className="size-8" />
          Digital Assets
        </TableTitle>
      </Flex>

      <Box py="4" px="2">
        <DamPicker
          onSubmit={function (asset: AssetData): void {
            console.log(asset);
          }}
        />
      </Box>
    </Container>
  );
}

import { useModal } from './useModal';

export function ModalCloseButton() {
  const { close } = useModal();

  return (
    <button type="button" aria-label="Close" onClick={close}>
      <div role="presentation">X</div>
      <div className="sr-only">Close</div>
    </button>
  );
}

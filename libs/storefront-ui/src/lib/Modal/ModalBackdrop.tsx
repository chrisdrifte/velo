import { useModals } from './useModals';

export function ModalBackdrop({ children }: React.PropsWithChildren) {
  const { closeAll } = useModals();

  return (
    <button
      type="button"
      className="fixed inset-0 bg-black/50 z-50"
      onClick={closeAll}
    >
      {children}
    </button>
  );
}

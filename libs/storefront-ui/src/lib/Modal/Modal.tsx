import { ModalContext } from './ModalContext';
import { useModals } from './useModals';

export type ModalProps = {
  id: string;
};

export function Modal({ children, id }: React.PropsWithChildren<ModalProps>) {
  const modals = useModals();

  const checkIsOpen = () => modals.checkIsOpen?.(id);
  const open = () => modals.open?.(id);
  const close = () => modals.close?.(id);
  const toggle = () => modals.toggle?.(id);

  return (
    <ModalContext.Provider value={{ checkIsOpen, open, close, toggle }}>
      <div className="absolute top-0 left-0 size-full z-51 flex justify-center items-center">
        <div className="min-w-100 bg-white border-1 border-black">
          {children}
        </div>
      </div>
    </ModalContext.Provider>
  );
}

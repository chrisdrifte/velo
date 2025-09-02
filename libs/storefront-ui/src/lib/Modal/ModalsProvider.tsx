import { ModalBackdrop } from './ModalBackdrop';
import { ModalsContext } from './ModalsContext';
import { useState } from 'react';

export function ModalsProvider({ children }: React.PropsWithChildren) {
  /**
   * Track mounted modals, to provide a hint if multiple modals with the same id
   * are mounted at the same time
   */
  const [registeredIds, setRegisteredIds] = useState<Set<string>>(
    () => new Set(),
  );

  const register = (id: string) => {
    if (registeredIds.has(id)) {
      console.warn(
        `A modal with the id ${id} has been registered multiple times`,
      );
    }

    setRegisteredIds((prevIds) => {
      const newIds = new Set([...prevIds]);
      newIds.add(id);
      return newIds;
    });
  };

  const cleanUp = (id: string) => {
    if (!registeredIds.has(id)) {
      console.warn(
        `Attempted to clean up a modal with the id ${id}, but it has not been registered`,
      );
    }

    setRegisteredIds((prevIds) => {
      const newIds = new Set([...prevIds]);
      newIds.delete(id);
      return newIds;
    });
  };

  /**
   * Track open state of all modals on the page
   */
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set());

  const checkAnyIsOpen = () => openIds.size > 0;

  const checkIsOpen = (id: string) => openIds.has(id);

  const open = (id: string) =>
    setOpenIds((prevIds) => {
      const newIds = new Set([...prevIds]);
      newIds.add(id);
      return newIds;
    });

  const close = (id: string) =>
    setOpenIds((prevIds) => {
      const newIds = new Set([...prevIds]);
      newIds.delete(id);
      return newIds;
    });

  const closeAll = () =>
    setOpenIds(() => {
      const newIds = new Set<string>();
      return newIds;
    });

  const toggle = (id: string) => (checkIsOpen(id) ? close(id) : open(id));

  return (
    <ModalsContext.Provider
      value={{
        register,
        cleanUp,
        checkAnyIsOpen,
        checkIsOpen,
        open,
        close,
        toggle,
        closeAll,
      }}
    >
      {checkAnyIsOpen() && <ModalBackdrop />}
      {children}
    </ModalsContext.Provider>
  );
}

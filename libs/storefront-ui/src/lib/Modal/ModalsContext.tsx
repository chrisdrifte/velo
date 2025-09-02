import React from 'react';

type ModalsContextProps = {
  register?: (id: string) => void;
  cleanUp?: (id: string) => void;
  checkAnyIsOpen?: () => boolean;
  checkIsOpen?: (id: string) => boolean;
  open?: (id: string) => void;
  close?: (id: string) => void;
  toggle?: (id: string) => void;
  closeAll?: () => void;
};

export const ModalsContext = React.createContext<ModalsContextProps | null>(
  null,
);

import React from 'react';

type ModalContextProps = {
  checkIsOpen?: () => void;
  open?: () => void;
  close?: () => void;
  toggle?: () => void;
};

export const ModalContext = React.createContext<ModalContextProps | null>(null);

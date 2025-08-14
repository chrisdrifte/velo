export const genEan13 = () => {
  const n =
    Date.now().toString() +
    Math.floor(Math.random() * 1e6)
      .toString()
      .padStart(6, '0');
  return n.slice(0, 13);
};

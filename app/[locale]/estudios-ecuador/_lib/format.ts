export const formatUsd = (n: number) => `USD ${n.toLocaleString('en-US').replace(/,/g, '.')}`;

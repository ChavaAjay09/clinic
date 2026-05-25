export const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const generateAppointmentToken = (count: number): string => {
  const tokenNumber = String(count + 1).padStart(3, '0');
  const date = new Date();
  const prefix = `T${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
  return `${prefix}-${tokenNumber}`;
};

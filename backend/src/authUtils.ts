import bcrypt from "bcrypt";

export const comparePassword = async (password: string, hashedPass: string) => {
  if (!password || !hashedPass) return false;

  return bcrypt.compare(password, hashedPass);
};

export const generateToken = () => {};

export const verifyToken = () => {};

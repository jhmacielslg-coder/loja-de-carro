import jwt from "jsonwebtoken";
import Client from "../../models/Client.js";
import { getJwtSecret } from "./create-user-token.js";

const getUserByToken = async (token) => {
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (decoded.role && decoded.role !== "client") {
      return null;
    }
    return await Client.findByPk(decoded.id);
  } catch {
    return null;
  }
};

export default getUserByToken;

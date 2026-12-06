import jwt from "jsonwebtoken";
import Store from "../../models/Store.js";
import { getJwtSecret } from "./create-user-token.js";

const getStoreByToken = async (token) => {
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (decoded.role && decoded.role !== "store") {
      return null;
    }
    return await Store.findByPk(decoded.id);
  } catch {
    return null;
  }
};

export default getStoreByToken;

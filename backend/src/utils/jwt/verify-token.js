import jwt from "jsonwebtoken";
import getToken from "./get-token.js";
import { getJwtSecret } from "./create-user-token.js";

const checkToken = (req, res, next) => {
  if (!req.headers.authorization) {
    return res.status(401).json({ message: "Acesso negado!" });
  }

  const token = getToken(req);
  if (!token) {
    return res.status(401).json({ message: "Acesso negado!" });
  }

  try {
    const verified = jwt.verify(token, getJwtSecret());
    req.user = verified;
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Token inválido ou expirado!" });
  }
};

export default checkToken;

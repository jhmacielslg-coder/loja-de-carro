import jwt from "jsonwebtoken";

export function getJwtSecret() {
  return process.env.JWT_SECRET || "usersecret";
}

const createUserToken = async (entity, req, res, role = "client") => {
  const token = jwt.sign(
    {
      name: entity.name,
      id: entity.id,
      role,
    },
    getJwtSecret(),
    { expiresIn: "7d" }
  );

  const safeEntity = entity.toJSON ? entity.toJSON() : { ...entity };
  delete safeEntity.password;

  const payload = {
    message: "Você está autenticado!",
    token,
    role,
    user: safeEntity,
  };

  if (role === "store") {
    payload.storeId = entity.id;
  } else {
    payload.clientId = entity.id;
  }

  return res.status(200).json(payload);
};

export default createUserToken;

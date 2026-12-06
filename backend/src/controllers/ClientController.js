import Client from "../models/Client.js";
import bcrypt from "bcrypt";
import createUserToken from "../utils/jwt/create-user-token.js";
import getToken from "../utils/jwt/get-token.js";
import getUserByToken from "../utils/jwt/get-user-by-token.js";

function sanitizeClient(client) {
  const data = client.toJSON ? client.toJSON() : { ...client };
  delete data.password;
  return data;
}

class ClientController {
  async register(req, res) {
    const { name, email, cpf, password, phone } = req.body;

    if (!name) return sendError(res, "O nome é obrigatório!");
    if (!phone) return sendError(res, "O número de telefone é obrigatório!");
    if (!cpf) return sendError(res, "O CPF é obrigatório!");
    if (!password) return sendError(res, "A senha é obrigatória!");
    if (!email) return sendError(res, "O e-mail é obrigatório!");

    try {
      const client = await Client.findByEmail(email);
      if (client) {
        return res.status(409).json({ message: "E-mail já cadastrado!", error: "E-mail já cadastrado!" });
      }

      const clientCpf = await Client.findOne({ where: { cpf } });
      if (clientCpf) {
        return res.status(409).json({ message: "CPF já cadastrado!", error: "CPF já cadastrado!" });
      }

      const passwordHash = await hashPassword(password);
      const newClient = await Client.create({
        name,
        email,
        cpf,
        password: passwordHash,
        phone,
      });

      return res.status(201).json(sanitizeClient(newClient));
    } catch (error) {
      console.error("Erro ao registrar cliente:", error);
      return res.status(500).json({ message: "Erro interno do servidor", error: "Erro interno do servidor" });
    }
  }

  async login(req, res) {
    const { email, password } = req.body;

    if (!email) return sendError(res, "O e-mail é obrigatório!");
    if (!password) return sendError(res, "A senha é obrigatória!");

    try {
      const client = await Client.findByEmail(email);
      if (!client) {
        return res.status(401).json({ message: "Credenciais inválidas", error: "Credenciais inválidas" });
      }

      const checkPassword = await comparePassword(password, client.password);
      if (!checkPassword) {
        return res.status(401).json({ message: "Credenciais inválidas", error: "Credenciais inválidas" });
      }

      return await createUserToken(client, req, res, "client");
    } catch (error) {
      console.error("Erro ao fazer login do cliente:", error);
      return res.status(500).json({ message: "Erro interno do servidor", error: "Erro interno do servidor" });
    }
  }

  async findAll(req, res) {
    try {
      const clients = await Client.findAll({ attributes: { exclude: ["password"] } });
      return res.status(200).json(clients);
    } catch (error) {
      console.error("Erro ao listar clientes:", error);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  }

  async findClient(req, res) {
    try {
      const token = getToken(req);
      const authClient = await getUserByToken(token);

      if (!authClient || authClient.id !== parseInt(req.params.id, 10)) {
        return res.status(403).json({ message: "Você não tem permissão para consultar este perfil." });
      }

      const client = await Client.findByPk(req.params.id, {
        attributes: { exclude: ["password"] },
      });

      if (!client) {
        return res.status(404).json({ message: "Usuário não cadastrado!" });
      }

      return res.status(200).json({ client });
    } catch (error) {
      console.error("Erro ao buscar cliente:", error);
      return res.status(500).json({ message: "Erro interno do servidor", error: "Erro interno do servidor" });
    }
  }

  async updateClient(req, res) {
    try {
      const token = getToken(req);
      const client = await getUserByToken(token);

      if (!client || client.id !== parseInt(req.params.id, 10)) {
        return res.status(403).json({ message: "Você não tem permissão para modificar este cliente." });
      }

      const { name, password, phone } = req.body;

      if (!name) return sendError(res, "O nome é obrigatório!");
      if (!phone) return sendError(res, "O número de telefone é obrigatório!");

      const updateFields = {
        name,
        phone,
      };

      if (password && String(password).trim() !== "") {
        updateFields.password = await hashPassword(password);
      }

      await Client.update(updateFields, {
        where: { id: client.id },
      });

      const updated = await Client.findByPk(client.id, { attributes: { exclude: ["password"] } });
      return res.status(200).json(updated);
    } catch (error) {
      console.error("Erro ao atualizar cliente:", error);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  }

  async deleteClient(req, res) {
    try {
      const token = getToken(req);
      const client = await getUserByToken(token);

      if (!client || client.id !== parseInt(req.params.id, 10)) {
        return res.status(403).json({ message: "Você não tem permissão para remover este cliente." });
      }

      await Client.destroy({
        where: { id: client.id },
      });

      return res.status(200).json({ message: "Conta removida com sucesso!" });
    } catch (error) {
      console.error("Erro ao remover cliente:", error);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  }
}

function sendError(res, message) {
  return res.status(422).json({ message });
}

async function hashPassword(password) {
  const salt = await bcrypt.genSalt(12);
  return await bcrypt.hash(password, salt);
}

async function comparePassword(password, hashedPassword) {
  return await bcrypt.compare(password, hashedPassword);
}

export default new ClientController();

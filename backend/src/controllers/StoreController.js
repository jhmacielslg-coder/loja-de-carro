import Store from "../models/Store.js";
import bcrypt from "bcrypt";
import createUserToken from "../utils/jwt/create-user-token.js";
import getToken from "../utils/jwt/get-token.js";
import getStoreByToken from "../utils/jwt/get-store-by-token.js";
import { deleteStoredImage, persistUploadedImage } from "../utils/storage.js";
import Vehicle from "../models/Vehicle.js";

function sanitizeStore(store) {
  const data = store.toJSON ? store.toJSON() : { ...store };
  delete data.password;
  return data;
}

class StoreController {
  async register(req, res) {
    const { name, email, cnpj, password, phone, street, number, neighborhood, city, state } = req.body;

    if (!name) return sendError(res, "O nome da loja é obrigatório!");
    if (!phone) return sendError(res, "O número de telefone é obrigatório!");
    if (!cnpj) return sendError(res, "O CNPJ é obrigatório!");
    if (!password) return sendError(res, "A senha é obrigatória!");
    if (!email) return sendError(res, "O e-mail é obrigatório!");
    if (!street) return sendError(res, "A rua é obrigatória!");
    if (!number) return sendError(res, "O número é obrigatório!");
    if (!neighborhood) return sendError(res, "O bairro é obrigatório!");
    if (!city) return sendError(res, "A cidade é obrigatória!");
    if (!state) return sendError(res, "O estado é obrigatório!");

    try {
      const store = await Store.findByEmail(email);
      if (store) {
        return res.status(409).json({ message: "E-mail já cadastrado!", error: "E-mail já cadastrado!" });
      }

      const storeCnpj = await Store.findOne({ where: { cnpj } });
      if (storeCnpj) {
        return res.status(409).json({ message: "CNPJ já cadastrado!", error: "CNPJ já cadastrado!" });
      }

      const passwordHash = await hashPassword(password);
      const newStore = await Store.create({
        name,
        email,
        cnpj,
        password: passwordHash,
        phone,
        street,
        number,
        neighborhood,
        city,
        state,
        image1: "store_default.png",
      });

      return res.status(201).json(sanitizeStore(newStore));
    } catch (error) {
      console.error("Erro ao registrar loja:", error);
      return res.status(500).json({ message: "Erro interno do servidor", error: "Erro interno do servidor" });
    }
  }

  async login(req, res) {
    const { email, password } = req.body;

    if (!email) return sendError(res, "O e-mail é obrigatório!");
    if (!password) return sendError(res, "A senha é obrigatória!");

    try {
      const store = await Store.findByEmail(email);
      if (!store) {
        return res.status(401).json({ message: "Credenciais inválidas", error: "Credenciais inválidas" });
      }

      const checkPassword = await comparePassword(password, store.password);
      if (!checkPassword) {
        return res.status(401).json({ message: "Credenciais inválidas", error: "Credenciais inválidas" });
      }

      return await createUserToken(store, req, res, "store");
    } catch (error) {
      console.error("Erro ao fazer login da loja:", error);
      return res.status(500).json({ message: "Erro interno do servidor", error: "Erro interno do servidor" });
    }
  }

  async findAll(req, res) {
    try {
      const stores = await Store.findAll({ attributes: { exclude: ["password"] } });
      return res.status(200).json(stores);
    } catch (error) {
      console.error("Erro ao listar lojas:", error);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  }

  async findStore(req, res) {
    try {
      const store = await Store.findOne({
        where: { id: req.params.id },
        attributes: { exclude: ["password"] },
      });
      if (!store) {
        return res.status(404).json({ message: "Loja não encontrada!" });
      }

      return res.status(200).json({ store });
    } catch (error) {
      console.error("Erro ao buscar loja:", error);
      return res.status(500).json({ message: "Erro interno do servidor", error: "Erro interno do servidor" });
    }
  }

  async updateStore(req, res) {
    try {
      const token = getToken(req);
      const store = await getStoreByToken(token);

      if (!store || store.id !== parseInt(req.params.id, 10)) {
        return res.status(403).json({ message: "Você não tem permissão para modificar esta loja." });
      }

      const {
        name,
        password,
        phone,
        street,
        number,
        neighborhood,
        city,
        state,
        accentColor,
        backgroundColor,
        financingRateMonthly,
        financingDownPaymentPercent,
        financingDefaultMonths,
        financingInstallmentOptions,
        financingFixedFee,
        financingNote,
      } = req.body;

      if (!name) return sendError(res, "O nome é obrigatório!");
      if (!phone) return sendError(res, "O número de telefone é obrigatório!");
      if (!street) return sendError(res, "A rua é obrigatória!");
      if (!number) return sendError(res, "O número é obrigatório!");
      if (!neighborhood) return sendError(res, "O bairro é obrigatório!");
      if (!city) return sendError(res, "A cidade é obrigatória!");
      if (!state) return sendError(res, "O estado é obrigatório!");

      const updateFields = {
        name,
        phone,
        street,
        number,
        neighborhood,
        city,
        state,
        image1: store.image1,
      };

      if (accentColor !== undefined) {
        const normalizedAccent = normalizeHexColor(accentColor);
        if (!normalizedAccent) return sendError(res, "Cor dos botões inválida (use formato #RRGGBB).");
        updateFields.accentColor = normalizedAccent;
      }

      if (backgroundColor !== undefined) {
        const normalizedBg = normalizeHexColor(backgroundColor);
        if (!normalizedBg) return sendError(res, "Cor de fundo inválida (use formato #RRGGBB).");
        updateFields.backgroundColor = normalizedBg;
      }

      if (financingRateMonthly !== undefined) {
        const rate = parseBoundedNumber(financingRateMonthly, 0, 20);
        if (rate === null) return sendError(res, "Taxa mensal inválida (informe um valor entre 0% e 20%).");
        updateFields.financingRateMonthly = rate;
      }

      if (financingDownPaymentPercent !== undefined) {
        const pct = parseBoundedNumber(financingDownPaymentPercent, 0, 95);
        if (pct === null) return sendError(res, "Entrada sugerida inválida (entre 0% e 95%).");
        updateFields.financingDownPaymentPercent = pct;
      }

      if (financingInstallmentOptions !== undefined) {
        const parsedOptions = normalizeInstallmentOptions(financingInstallmentOptions);
        if (!parsedOptions) return sendError(res, "Informe ao menos 1 prazo válido em meses (ex.: 12, 24, 36, 48, 60).");
        updateFields.financingInstallmentOptions = parsedOptions.join(",");
      }

      if (financingDefaultMonths !== undefined) {
        const monthsVal = parseBoundedNumber(financingDefaultMonths, 1, 120, true);
        if (monthsVal === null) return sendError(res, "Prazo padrão inválido (entre 1 e 120 meses).");
        updateFields.financingDefaultMonths = monthsVal;
      }

      if (financingFixedFee !== undefined) {
        const feeVal = parseBoundedNumber(financingFixedFee, 0, 50000);
        if (feeVal === null) return sendError(res, "Taxa adicional (R$) inválida.");
        updateFields.financingFixedFee = feeVal;
      }

      if (financingNote !== undefined) {
        const cleanNote = String(financingNote).trim().slice(0, 255);
        updateFields.financingNote = cleanNote || null;
      }

      if (password && String(password).trim() !== "") {
        updateFields.password = await hashPassword(password);
      }

      if (req.file) {
        updateFields.image1 = await persistUploadedImage(req.file, "stores");
      }

      await Store.update(updateFields, {
        where: { id: store.id },
      });

      if (req.file && store.image1 && store.image1 !== updateFields.image1) {
        await deleteStoredImage(store.image1);
      }

      const updated = await Store.findByPk(store.id, { attributes: { exclude: ["password"] } });
      return res.status(200).json(updated);
    } catch (error) {
      console.error("Erro ao atualizar loja:", error);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  }

  async deleteStore(req, res) {
    try {
      const token = getToken(req);
      const store = await getStoreByToken(token);

      if (!store || store.id !== parseInt(req.params.id, 10)) {
        return res.status(403).json({ message: "Você não tem permissão para excluir esta loja." });
      }

      await Vehicle.destroy({
        where: { storeId: store.id },
      });

      await Store.destroy({
        where: { id: store.id },
      });

      return res.status(200).json({ message: "Loja removida com sucesso!" });
    } catch (error) {
      console.error("Erro ao excluir loja:", error);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  }
}

function sendError(res, message) {
  return res.status(422).json({ message });
}

function normalizeHexColor(value) {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  if (!/^#[0-9a-fA-F]{6}$/.test(trimmed)) return null;
  return trimmed.toLowerCase();
}

function parseBoundedNumber(value, min, max, integer = false) {
  const num = Number(String(value).replace(",", "."));
  if (!Number.isFinite(num) || num < min || num > max) return null;
  return integer ? Math.round(num) : Math.round(num * 1000) / 1000;
}

function normalizeInstallmentOptions(raw) {
  const list = String(raw || "")
    .split(/[\s,;]+/)
    .map((item) => parseInt(item.replace(/\D/g, ""), 10))
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= 120);
  const unique = Array.from(new Set(list)).sort((a, b) => a - b);
  return unique.length > 0 ? unique.slice(0, 12) : null;
}

async function hashPassword(password) {
  const salt = await bcrypt.genSalt(12);
  return await bcrypt.hash(password, salt);
}

async function comparePassword(password, hashedPassword) {
  return await bcrypt.compare(password, hashedPassword);
}

export default new StoreController();

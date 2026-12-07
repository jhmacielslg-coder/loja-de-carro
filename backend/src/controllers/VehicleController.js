import Vehicle from "../models/Vehicle.js";
import Store from "../models/Store.js";
import getToken from "../utils/jwt/get-token.js";
import getStoreByToken from "../utils/jwt/get-store-by-token.js";
import { deleteStoredImage, persistUploadedImage } from "../utils/storage.js";
import { Op } from "sequelize";

const storeInclude = [
  {
    model: Store,
    attributes: [
      "id",
      "name",
      "phone",
      "city",
      "state",
      "image1",
      "accentColor",
      "backgroundColor",
      "financingRateMonthly",
      "financingDownPaymentPercent",
      "financingDefaultMonths",
      "financingInstallmentOptions",
      "financingFixedFee",
      "financingNote",
    ],
  },
];

function toOptionalInt(value) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return null;
  }
  const parsed = parseInt(value, 10);
  return Number.isNaN(parsed) ? null : parsed;
}

class VehicleController {
  async registerVehicle(req, res) {
    try {
      const token = getToken(req);
      const store = await getStoreByToken(token);

      if (!store || store.id !== parseInt(req.params.id, 10)) {
        return res.status(403).json({ message: "Você não tem permissão para criar veículos nesta loja." });
      }

      const {
        name,
        engine,
        plate,
        chassis,
        color,
        brand,
        year,
        km,
        brakes,
        price,
        transmission,
        description,
        numSeats,
        numDoors,
        startingSystem,
        cargoCapacity,
        numAxles,
        status,
      } = req.body;

      const images = req.files || [];
      if (images.length < 1 || images.length > 5) {
        return sendError(res, "Envie de 1 a 5 imagens para o veículo!");
      }

      if (!name) return sendError(res, "O nome é obrigatório!");
      if (!color) return sendError(res, "A cor é obrigatória!");
      if (!brand) return sendError(res, "A marca é obrigatória!");
      if (!year) return sendError(res, "O ano é obrigatório!");
      if (!km) return sendError(res, "A quilometragem (km) é obrigatória!");
      if (!price) return sendError(res, "O preço é obrigatório!");

      const type = req.params.type;
      if (!type) return sendError(res, "A categoria do veículo é obrigatória!");

      const cleanChassis = chassis && String(chassis).trim() !== "" ? String(chassis).trim() : null;
      const cleanPlate = plate && String(plate).trim() !== "" ? String(plate).trim() : null;

      if (cleanChassis) {
        const vehicleChassis = await Vehicle.findOne({ where: { chassis: cleanChassis } });
        if (vehicleChassis) {
          return res.status(409).json({ message: "Chassi já cadastrado!", error: "Chassi já cadastrado!" });
        }
      }

      const savedImages = await Promise.all(
        images.map((file) => persistUploadedImage(file, "vehicles"))
      );

      const newVehicle = await Vehicle.create({
        name,
        type,
        engine: engine || null,
        plate: cleanPlate,
        chassis: cleanChassis,
        color,
        brand,
        year,
        status: status || "available",
        km,
        brakes: brakes || null,
        price,
        transmission: transmission || null,
        description: description || null,
        numSeats: toOptionalInt(numSeats),
        numDoors: toOptionalInt(numDoors),
        startingSystem: startingSystem || null,
        cargoCapacity: toOptionalInt(cargoCapacity),
        numAxles: toOptionalInt(numAxles),
        image1: savedImages[0] || null,
        image2: savedImages[1] || null,
        image3: savedImages[2] || null,
        image4: savedImages[3] || null,
        image5: savedImages[4] || null,
        storeId: store.id,
      });

      return res.status(201).json(newVehicle);
    } catch (error) {
      console.error("Erro ao registrar veículo:", error);
      return res.status(500).json({ message: "Erro interno do servidor", error: "Erro interno do servidor" });
    }
  }

  async getAllVehiclesCategory(req, res) {
    try {
      const type = req.params.type;
      const vehicles = await Vehicle.findAll({
        where: { type: { [Op.iLike]: type } },
        include: storeInclude,
        order: [["id", "DESC"]],
      });
      return res.status(200).json({ vehicles });
    } catch (error) {
      console.error("Erro ao filtrar veículos por categoria:", error);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  }

  async getAll(req, res) {
    try {
      const vehicles = await Vehicle.findAll({
        include: storeInclude,
        order: [["id", "DESC"]],
      });
      return res.status(200).json({ vehicles });
    } catch (error) {
      console.error("Erro ao listar veículos:", error);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  }

  async getVehicleByName(req, res) {
    try {
      const name = req.params.name;
      const vehicles = await Vehicle.findAll({
        where: {
          [Op.or]: [
            { name: { [Op.iLike]: `%${name}%` } },
            { brand: { [Op.iLike]: `%${name}%` } },
          ],
        },
        include: storeInclude,
        order: [["id", "DESC"]],
      });
      return res.status(200).json({ vehicles });
    } catch (error) {
      console.error("Erro ao buscar veículo por nome:", error);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  }

  async getVehicleById(req, res) {
    try {
      const vehicle = await Vehicle.findByPk(req.params.id, { include: storeInclude });
      if (!vehicle) {
        return res.status(404).json({ message: "Veículo não encontrado!" });
      }
      return res.status(200).json({ vehicle });
    } catch (error) {
      console.error("Erro ao buscar veículo:", error);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  }

  async getAllStoreVehicles(req, res) {
    try {
      const vehicles = await Vehicle.findAll({
        where: { storeId: req.params.id },
        include: storeInclude,
        order: [["id", "DESC"]],
      });
      return res.status(200).json({ vehicles });
    } catch (error) {
      console.error("Erro ao listar veículos da loja:", error);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  }

  async updateVehicle(req, res) {
    try {
      const token = getToken(req);
      const store = await getStoreByToken(token);

      if (!store || store.id !== parseInt(req.params.store, 10)) {
        return res.status(403).json({ message: "Você não tem permissão para modificar este veículo." });
      }

      const vehicle = await Vehicle.findOne({
        where: { id: req.params.id, storeId: store.id },
      });

      if (!vehicle) {
        return res.status(404).json({ message: "Veículo não encontrado!" });
      }

      const {
        name,
        type,
        engine,
        plate,
        color,
        brand,
        year,
        km,
        brakes,
        price,
        status,
        transmission,
        description,
        numSeats,
        numDoors,
        startingSystem,
        cargoCapacity,
        numAxles,
      } = req.body;

      if (!name) return sendError(res, "O nome é obrigatório!");
      if (!color) return sendError(res, "A cor é obrigatória!");
      if (!brand) return sendError(res, "A marca é obrigatória!");
      if (!year) return sendError(res, "O ano é obrigatório!");
      if (!km) return sendError(res, "A quilometragem (km) é obrigatória!");
      if (!price) return sendError(res, "O preço é obrigatório!");

      const images = req.files || [];
      const previousImages = [
        vehicle.image1,
        vehicle.image2,
        vehicle.image3,
        vehicle.image4,
        vehicle.image5,
      ].filter(Boolean);
      let finalImages;

      if (req.body.keptImages !== undefined) {
        let parsedKept = [];
        try {
          parsedKept = JSON.parse(req.body.keptImages);
          if (!Array.isArray(parsedKept)) parsedKept = [];
        } catch {
          return sendError(res, "Lista de imagens mantidas inválida.");
        }

        const existingSet = new Set(previousImages);
        const kept = parsedKept.filter((name) => typeof name === "string" && existingSet.has(name));

        if (kept.length + images.length < 1 || kept.length + images.length > 5) {
          return sendError(res, "Mantenha ou envie de 1 a 5 imagens para o veículo!");
        }

        const uploadedImages = await Promise.all(
          images.map((file) => persistUploadedImage(file, "vehicles"))
        );
        finalImages = [...kept, ...uploadedImages];
      } else {
        if (images.length > 5) {
          return sendError(res, "Envie no máximo 5 imagens para o veículo!");
        }
        if (images.length > 0) {
          finalImages = await Promise.all(
            images.map((file) => persistUploadedImage(file, "vehicles"))
          );
        } else {
          finalImages = [vehicle.image1, vehicle.image2, vehicle.image3, vehicle.image4, vehicle.image5];
        }
      }

      await Vehicle.update(
        {
          name,
          type: type || vehicle.type,
          engine: engine ?? vehicle.engine,
          plate: plate !== undefined ? (String(plate).trim() || null) : vehicle.plate,
          brand,
          color,
          year,
          km,
          brakes: brakes ?? vehicle.brakes,
          price,
          status: status || vehicle.status,
          transmission: transmission ?? vehicle.transmission,
          description: description !== undefined ? (String(description).trim() || null) : vehicle.description,
          numSeats: numSeats !== undefined ? toOptionalInt(numSeats) : vehicle.numSeats,
          numDoors: numDoors !== undefined ? toOptionalInt(numDoors) : vehicle.numDoors,
          startingSystem: startingSystem ?? vehicle.startingSystem,
          cargoCapacity: cargoCapacity !== undefined ? toOptionalInt(cargoCapacity) : vehicle.cargoCapacity,
          numAxles: numAxles !== undefined ? toOptionalInt(numAxles) : vehicle.numAxles,
          image1: finalImages[0] || null,
          image2: finalImages[1] || null,
          image3: finalImages[2] || null,
          image4: finalImages[3] || null,
          image5: finalImages[4] || null,
        },
        {
          where: { id: vehicle.id, storeId: store.id },
        }
      );

      const removedImages = previousImages.filter((img) => !finalImages.includes(img));
      await cleanupUnusedImages(removedImages);

      const updated = await Vehicle.findByPk(vehicle.id, { include: storeInclude });
      return res.status(200).json(updated);
    } catch (error) {
      console.error("Erro ao atualizar veículo:", error);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  }

  async deleteVehicle(req, res) {
    try {
      const token = getToken(req);
      const store = await getStoreByToken(token);

      if (!store || store.id !== parseInt(req.params.store, 10)) {
        return res.status(403).json({ message: "Você não tem permissão para deletar este veículo." });
      }

      const vehicle = await Vehicle.findOne({
        where: { id: req.params.id, storeId: store.id },
      });

      if (!vehicle) {
        return res.status(404).json({ message: "Veículo não encontrado!" });
      }

      const vehicleImages = [
        vehicle.image1,
        vehicle.image2,
        vehicle.image3,
        vehicle.image4,
        vehicle.image5,
      ].filter(Boolean);

      await Vehicle.destroy({
        where: { id: vehicle.id, storeId: store.id },
      });

      await cleanupUnusedImages(vehicleImages);

      return res.status(200).json({ message: "Veículo excluído!" });
    } catch (error) {
      console.error("Erro ao deletar veículo:", error);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  }
}

async function cleanupUnusedImages(imageValues) {
  for (const img of imageValues) {
    if (!img) continue;
    const stillUsed = await Vehicle.findOne({
      where: {
        [Op.or]: [
          { image1: img },
          { image2: img },
          { image3: img },
          { image4: img },
          { image5: img },
        ],
      },
      attributes: ["id"],
    });
    if (!stillUsed) {
      await deleteStoredImage(img);
    }
  }
}

function sendError(res, message) {
  return res.status(422).json({ message });
}

export default new VehicleController();

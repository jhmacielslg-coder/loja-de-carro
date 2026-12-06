import express from "express";
import VehicleController from "../controllers/VehicleController.js";
import imageUpload from "../utils/image-upload.js";
import checkToken from "../utils/jwt/verify-token.js";

const vehicleRoutes = express.Router();

vehicleRoutes.post("/:type/store/:id", checkToken, imageUpload.array("images", 5), VehicleController.registerVehicle);
vehicleRoutes.get("/", VehicleController.getAll);
vehicleRoutes.get("/category/:type", VehicleController.getAllVehiclesCategory);
vehicleRoutes.get("/search/:name", VehicleController.getVehicleByName);
vehicleRoutes.get("/store/:id", VehicleController.getAllStoreVehicles);
vehicleRoutes.get("/:id", VehicleController.getVehicleById);
vehicleRoutes.put("/:id/store/:store", checkToken, imageUpload.array("images", 5), VehicleController.updateVehicle);
vehicleRoutes.delete("/:id/store/:store", checkToken, VehicleController.deleteVehicle);

export default vehicleRoutes;

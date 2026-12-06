import { Sequelize } from "sequelize";
import db from "../db.js";

const Vehicle = db.define("vehicle", {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false,
  },
  name: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  type: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  engine: {
    type: Sequelize.STRING,
  },
  plate: {
    type: Sequelize.STRING,
    allowNull: true,
  },
  chassis: {
    type: Sequelize.STRING,
    allowNull: true,
    unique: true,
  },
  color: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  brand: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  year: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  status: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  km: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  brakes: {
    type: Sequelize.STRING,
  },
  price: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  transmission: {
    type: Sequelize.STRING,
  },
  description: {
    type: Sequelize.TEXT,
    allowNull: true,
  },
  numSeats: {
    type: Sequelize.INTEGER,
  },
  numDoors: {
    type: Sequelize.INTEGER,
  },
  startingSystem: {
    type: Sequelize.STRING,
  },
  cargoCapacity: {
    type: Sequelize.INTEGER,
  },
  numAxles: {
    type: Sequelize.INTEGER,
  },
  image1: {
    type: Sequelize.STRING,
  },
  image2: {
    type: Sequelize.STRING,
  },
  image3: {
    type: Sequelize.STRING,
  },
  image4: {
    type: Sequelize.STRING,
  },
  image5: {
    type: Sequelize.STRING,
  },
  storeId: {
    type: Sequelize.INTEGER,
    allowNull: false,
  },
});

export default Vehicle;

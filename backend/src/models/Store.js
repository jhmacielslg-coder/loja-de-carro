import { Sequelize } from "sequelize";
import db from "../db.js";
import Vehicle from "./Vehicle.js";

const Store = db.define("store", {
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
  cnpj: {
    type: Sequelize.STRING,
    allowNull: false,
    unique: true,
  },
  email: {
    type: Sequelize.STRING,
    allowNull: false,
    unique: true,
  },
  password: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  phone: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  street: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  number: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  neighborhood: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  city: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  state: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  image1: {
    type: Sequelize.STRING,
  },
  accentColor: {
    type: Sequelize.STRING(32),
    allowNull: true,
    defaultValue: "#e50914",
  },
  backgroundColor: {
    type: Sequelize.STRING(32),
    allowNull: true,
    defaultValue: "#0b0b0f",
  },
  financingRateMonthly: {
    type: Sequelize.FLOAT,
    allowNull: true,
    defaultValue: 1.49,
  },
  financingDownPaymentPercent: {
    type: Sequelize.FLOAT,
    allowNull: true,
    defaultValue: 20,
  },
  financingDefaultMonths: {
    type: Sequelize.INTEGER,
    allowNull: true,
    defaultValue: 48,
  },
  financingInstallmentOptions: {
    type: Sequelize.STRING(120),
    allowNull: true,
    defaultValue: "12,24,36,48,60",
  },
  financingFixedFee: {
    type: Sequelize.FLOAT,
    allowNull: true,
    defaultValue: 0,
  },
  financingNote: {
    type: Sequelize.STRING(255),
    allowNull: true,
  },
});

Store.hasMany(Vehicle, { foreignKey: "storeId" });
Vehicle.belongsTo(Store, { foreignKey: "storeId" });

Store.findByEmail = async function (email) {
  return await this.findOne({ where: { email } });
};

export default Store;

import bcrypt from "bcrypt";
import dotenv from "dotenv";
import db, { dbSchema } from "./db.js";
import Store from "./models/Store.js";
import Vehicle from "./models/Vehicle.js";

dotenv.config();

async function seed() {
  await db.authenticate();
  if (dbSchema !== "public") {
    await db.createSchema(dbSchema).catch(() => {});
  }
  await db.sync();

  // Garante colunas atualizadas caso a tabela já exista
  await db.query(`ALTER TABLE "${dbSchema}"."vehicles" ALTER COLUMN "plate" DROP NOT NULL;`).catch(() => {});
  await db.query(`ALTER TABLE "${dbSchema}"."vehicles" ALTER COLUMN "chassis" DROP NOT NULL;`).catch(() => {});
  await db.query(`ALTER TABLE "${dbSchema}"."vehicles" ADD COLUMN IF NOT EXISTS "description" TEXT;`);
  await db.query(`ALTER TABLE "${dbSchema}"."vehicles" ADD COLUMN IF NOT EXISTS "image4" VARCHAR(255);`);
  await db.query(`ALTER TABLE "${dbSchema}"."vehicles" ADD COLUMN IF NOT EXISTS "image5" VARCHAR(255);`);

  const passwordHash = await bcrypt.hash("123456", 12);

  const [store] = await Store.findOrCreate({
    where: { email: "loja@autovitrine.com.br" },
    defaults: {
      name: "Auto Vitrine Motors",
      cnpj: "12.345.678/0001-90",
      email: "loja@autovitrine.com.br",
      password: passwordHash,
      phone: "(62) 99999-9999",
      street: "Av. Independência",
      number: "1500",
      neighborhood: "Setor Central",
      city: "Goiânia",
      state: "GO",
      image1: "store_default.png",
    },
  });

  const demoVehicles = [
    {
      name: "Civic Touring 1.5 Turbo",
      type: "carro",
      brand: "Honda",
      year: "2021",
      color: "Prata",
      km: "42.000",
      price: "118900",
      plate: "RPV1A21",
      chassis: "93HFC1680MZ100001",
      engine: "1.5 Turbo 173cv",
      transmission: "Automático CVT",
      description:
        "Versão topo de linha com teto solar elétrico, bancos em couro, central multimídia com Apple CarPlay/Android Auto, faróis full LED e revisões feitas em concessionária. Manual e chave reserva.",
      status: "available",
      image1: "demo-civic-1.jpg",
    },
    {
      name: "Polo Highline 200 TSI",
      type: "carro",
      brand: "Volkswagen",
      year: "2022",
      color: "Vermelho",
      km: "28.500",
      price: "79900",
      plate: "RPV2B22",
      chassis: "9BWAG5BZ3NP100002",
      engine: "1.0 TSI 128cv",
      transmission: "Automático 6M",
      description:
        "Painel digital Active Info Display, chave presencial com partida por botão, ar-condicionado digital, sensores dianteiro/traseiro e câmera de ré. Único dono, laudo cautelar 100% aprovado.",
      status: "available",
      image1: "demo-hatch-1.jpg",
    },
    {
      name: "Compass Limited 2.0 Diesel",
      type: "suv",
      brand: "Jeep",
      year: "2021",
      color: "Cinza",
      km: "56.000",
      price: "114900",
      plate: "RPV3C21",
      chassis: "98867518RMK100003",
      engine: "2.0 Turbo Diesel 4x4",
      transmission: "Automático 9M",
      description:
        "Tração 4x4 com seletor de terreno, alerta de ponto cego, som Beats, bancos elétricos em couro e pneus seminovos. Documentação pronta para transferência.",
      status: "available",
      image1: "demo-compass-1.jpg",
    },
    {
      name: "Hilux SRX 2.8 4x4 CD",
      type: "pickup",
      brand: "Toyota",
      year: "2022",
      color: "Branco",
      km: "64.000",
      price: "219000",
      plate: "RPV4D22",
      chassis: "8AJHA3CD8N2100004",
      engine: "2.8 Turbo Diesel 204cv",
      transmission: "Automático 6M",
      description:
        "Versão SRX completa com som JBL, controle de estabilidade, câmera 360°, protetor de caçamba e capota marítima. Sem detalhes, revisada recentemente.",
      status: "available",
      image1: "demo-hilux-1.jpg",
    },
    {
      name: "Toro Volcano 2.0 4x4",
      type: "pickup",
      brand: "Fiat",
      year: "2020",
      color: "Branco",
      km: "78.000",
      price: "98900",
      plate: "RPV5E20",
      chassis: "98822611MLK100005",
      engine: "2.0 Turbo Diesel",
      transmission: "Automático 9M",
      description:
        "Câmbio automático de 9 marchas, tração 4x4, ar digital dual zone, partida remota na chave e caçamba com abertura dupla. Veículo reservado mediante sinal.",
      status: "reserved",
      image1: "demo-hilux-1.jpg",
    },
    {
      name: "CB 600F Hornet ABS",
      type: "moto",
      brand: "Honda",
      year: "2014",
      color: "Preto/Vermelho",
      km: "39.000",
      price: "34900",
      plate: "RPV6F14",
      chassis: "9C2PC4110ER100006",
      engine: "599cc 4 Cilindros",
      transmission: "Manual 6M",
      description:
        "Freios ABS originais, relação e pneus em ótimo estado, escapamento original incluso e documentação em dia sem débitos ou restrições.",
      status: "available",
      image1: "demo-hornet-1.jpg",
    },
    {
      name: "Master Furgão L2H2",
      type: "utilitario",
      brand: "Renault",
      year: "2020",
      color: "Branco",
      km: "91.000",
      price: "139000",
      plate: "RPV7G20",
      chassis: "93YMAFEXHLJ100007",
      engine: "2.3 dCi Diesel",
      transmission: "Manual 6M",
      description:
        "Teto alto L2H2 com 11m³ de capacidade de carga, direção eletro-hidráulica, ar-condicionado, vidros elétricos e faturamento rápido para CNPJ ou CPF.",
      status: "available",
      image1: "demo-van-1.jpg",
    },
  ];

  for (const item of demoVehicles) {
    const [vehicle, created] = await Vehicle.findOrCreate({
      where: { chassis: item.chassis },
      defaults: {
        ...item,
        storeId: store.id,
      },
    });
    if (!created && !vehicle.description) {
      await vehicle.update({ description: item.description });
    }
  }

  console.log(`Seed concluído! Loja demo ID=${store.id} e ${demoVehicles.length} veículos atualizados.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Erro no seed:", err);
  process.exit(1);
});

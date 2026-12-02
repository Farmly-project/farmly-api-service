import swaggerAutogen from "swagger-autogen";

const doc = {
  info: {
    title: "FARMLY API Service",
    description: "Hệ thống TMĐT & Chuỗi cung ứng Nông sản sạch",
    version: "1.0.0",
  },
  host: process.env.APP_URL?.replace(/^https?:\/\//, "") || "localhost:5000",
  basePath: "/api/v1",
  schemes: ["http", "https"],
};

const outputFile = "./src/swagger-output.json";
const routes = ["./src/routes/index.ts"];

swaggerAutogen()(outputFile, routes, doc);

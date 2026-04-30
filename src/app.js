const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const routes = require("./routes");
const { ENV } = require("./config/env");

const app = express();

app.use(
  cors({
    origin: ENV.FRONTEND_URL,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/", (req, res) => {
  res.status(200).json({
    code: 200,
    status: "success",
    message: `${ENV.APP_NAME} is running`,
  });
});

app.use("/api", routes);

app.use((req, res) => {
  res.status(404).json({
    code: 404,
    status: "error",
    message: `Cannot ${req.method} ${req.originalUrl}`,
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    code: 500,
    status: "error",
    message: ENV.NODE_ENV === "production" ? "Internal Server Error" : err.message,
  });
});

module.exports = app;

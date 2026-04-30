const app = require("./app");
const { ENV } = require("./config/env");
app.listen(ENV.PORT, () => {
  console.log(`${ENV.APP_NAME} running on ${ENV.BACKEND_URL}`);
});

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/dbConfig");
const errorHandler = require("./middleware/errorHandler");

const app = express();
connectDB();

const port = process.env.PORT || 5001;

app.use(
  cors({
    origin: [
      process.env.CLIENT_URL,
      "http://localhost:5173",
      "https://jobtrackerfrontend-azure.vercel.app/",
    ],
    credentials: true,
  }),
);
app.use(express.json());
app.use("/api/jobs", require("./routes/JobRoutes"));
app.use("/api/users", require("./routes/userRoutes"));

app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server is running on ${port}`);
});

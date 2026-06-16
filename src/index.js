import { app } from "./app.js";
import connectDB from "./db/index.db.js";

connectDB()
  .then(() => {
    app.listen(process.env.PORT, () => {
      console.log(`Server is running at http://localhost:${process.env.PORT}`);
    });
  })
  .catch((err) => {
    console.log(`MongoDB connection error ${err}`);
  });

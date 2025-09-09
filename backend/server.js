import express from "express"
import cors from "cors"
import mongoose from "mongoose";  
import { connectDB } from "./config/db.js"
import foodRouter from "./routes/foodRoute.js"
import userRouter from "./routes/userRoute.js"
import userModel from "./models/userModel.js";
import 'dotenv/config'
import cartRouter from "./routes/cartRoute.js";
import orderRouter from "./routes/orderRoute.js";



// app config
const app = express()
const port = 4000

// middleware
app.use(express.json())
//  app.use(cors())
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5174"],   // your frontend
  credentials: true
}));

// db connection
connectDB();

mongoose.connection.once("open", async () => {
  try {
    console.log("Connected to MongoDB");

    // Get existing indexes
    const indexes = await userModel.collection.getIndexes();
    console.log("Indexes found:", indexes);

    // Drop the stale "contact" index if it exists
    if (indexes["contact_1"]) {
      await userModel.collection.dropIndex("contact_1");
      console.log("Dropped contact_1 index");
    } else {
      console.log("No contact_1 index found");
    }
  } catch (error) {
    console.error("Error while cleaning indexes:", error.message);
  }
});

//api endpoints
app.use("/api/food",foodRouter)
app.use("/images",express.static('uploads'))
app.use("/api/user",userRouter)
app.use("/api/cart",cartRouter)
app.use("/api/order",orderRouter)

app.get("/",(req,res)=>{
    res.send("API Working")
})

app.listen(port,()=>{
    console.log(`Server Started on http://localhost:${port}`)
    
})

// mongodb+srv://dipanjalimitra04:33858627@cluster0.swvjpci.mongodb.net/?
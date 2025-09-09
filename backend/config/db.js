import mongoose from "mongoose";

export const connectDB = async () => {
    await mongoose.connect('mongodb+srv://dipanjalimitra04:33858627@cluster0.swvjpci.mongodb.net/fooddel').then(()=>console.log("DB Connected"));
}
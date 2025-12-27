import mongoose from "mongoose";

export const connectDB = async () => {
    try{
        await mongoose.connect(process.env.MONGODB_URL)
        if(mongoose.connection.readyState === 1){
            console.log("Connected to MongoDB successfully");
        }
        else{
            console.log("Failed to connect to MongoDB");
        }
    }
    catch(err){
        console.log("Error connecting to MongoDB:", err);
        throw err;
    }
}
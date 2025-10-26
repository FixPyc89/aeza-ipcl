import mongoose from "mongoose";

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected: "+ conn.connection.port);
    } catch (error) {
        console.error("MongoDB error: " + error.message);
        process.exit(1);
    }
};

export default connectDB;
//mongodb://localhost:27017/ipcl_db
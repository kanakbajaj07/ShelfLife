import "dotenv/config";
import app from "./app";
import { connectDB } from "./database/connection";

const PORT = process.env.PORT || 5000;

async function startServer() {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`🚀 Server is running on port ${PORT}`);
    });
}

startServer();

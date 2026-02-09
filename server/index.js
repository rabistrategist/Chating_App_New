import cors from "cors"
import "dotenv/config"
import express from "express"

const app = express()

app.use(
  cors({
    origin: "http://localhost:3000",
    allowedHeaders: ["Content-Type", "Authorization"],
  })
)

app.use(express.json())

// Routes
import chatRoutes from "./routes/chatRoutes.js"
import userRoutes from "./routes/userRoutes.js"

app.use("/api", chatRoutes)
app.use("/api/auth", userRoutes)

app.get("/ping", (req, res) => {
  res.json({ status: "Backend alive" })
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
})

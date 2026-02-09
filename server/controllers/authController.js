import { OAuth2Client } from "google-auth-library"
import jwt from "jsonwebtoken"
import prisma from "../prisma/client.js"

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)

export const googleLogin = async (req, res) => {
  try {
    const { token } = req.body

    if (!token) {
      return res.status(400).json({ message: "No token provided" })
    }

    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    })

    const { email, name, sub } = ticket.getPayload()

    let user = await prisma.user.findUnique({
      where: { email },
    })

    // 👤 Create user if not exists
    if (!user) {
      user = await prisma.user.create({
        data: {
          name,
          email,
          googleId: sub,
          provider: "google",
        },
      })
    }

    const accessToken = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    )

    const refreshToken = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    )

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken },
    })

    res.status(200).json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        provider: user.provider,
      },
    })
  } catch (err) {
    console.error("GOOGLE LOGIN ERROR:", err)
    res.status(401).json({ message: "Google authentication failed" })
  }
}

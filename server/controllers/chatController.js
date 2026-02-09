import { GoogleGenerativeAI } from "@google/generative-ai"
import prisma from "../prisma/client.js"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

/* ================= SEND MESSAGE ================= */
export const sendMessage = async (req, res) => {
  try {
    const { conversationId, content } = req.body // ✅ Changed from messages/chatId
    const userId = req.userId

    if (!content || typeof content !== 'string' || content.trim() === '') {
      return res.status(400).json({ error: "Message content is required" })
    }

    if (!conversationId) {
      return res.status(400).json({ error: "Conversation ID is required" })
    }

    // 1️⃣ Verify conversation exists and belongs to user
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: conversationId,
        userId,
      },
      include: {
        messages: {
          orderBy: {
            createdAt: 'asc'
          }
        }
      }
    })

    if (!conversation) {
      return res.status(404).json({ error: "Conversation not found" })
    }

    // 2️⃣ Save user message
    const userMessage = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        userId,
        role: "USER", // ✅ Uppercase to match Prisma enum
        content: content.trim(),
      },
    })

    // 3️⃣ Update conversation title on first message
    if (conversation.title === "New Chat" && conversation.messages.length === 0) {
      await prisma.conversation.update({
        where: { id: conversation.id },
        data: {
          title: content.length > 30 
            ? content.slice(0, 30) + "..." 
            : content,
        },
      })
    }

    // 4️⃣ Prepare message history for AI
    const messageHistory = [
      ...conversation.messages.map(m => ({
        role: m.role.toLowerCase(),
        content: m.content
      })),
      {
        role: "user",
        content: content
      }
    ]

    // 5️⃣ Get AI response
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash", // ✅ Fixed model name (was "gemini-3-flash-preview")
    })

    const result = await model.generateContent(
      messageHistory.map(m => `${m.role}: ${m.content}`).join("\n")
    )

    const reply = result.response.text()

    // 6️⃣ Save assistant message
    const assistantMessage = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        userId,
        role: "ASSISTANT", // ✅ Uppercase to match Prisma enum
        content: reply,
      },
    })

    // 7️⃣ Update conversation timestamp
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { updatedAt: new Date() }
    })

    // ✅ Return both messages in the format frontend expects
    res.json({ 
      userMessage, 
      assistantMessage 
    })

  } catch (error) {
    console.error("CHAT CONTROLLER ERROR:", error)
    res.status(500).json({ error: "AI response failed", details: error.message })
  }
}

/* ================= GET CHAT HISTORY ================= */
export const getChatHistory = async (req, res) => {
  try {
    const { chatId } = req.params

    const messages = await prisma.message.findMany({
      where: { chatId },
      orderBy: { createdAt: "asc" },
    })

    res.json({ chatId, messages })
  } catch (error) {
    console.error("FETCH CHAT HISTORY ERROR:", error)
    res.status(500).json({ error: "Failed to fetch history" })
  }
}

/* ================= DELETE MESSAGE ================= */
export const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params

    await prisma.message.delete({
      where: { id: messageId },
    })

    res.json({ message: "Message deleted" })
  } catch (error) {
    console.error("DELETE MESSAGE ERROR:", error)
    res.status(500).json({ error: "Failed to delete message" })
  }
}

/* ================= GET CHATS ================= */
export const getChats = async (req, res) => {
  try {
    const chats = await prisma.chat.findMany({
      where: { userId: req.userId },
      orderBy: { updatedAt: "desc" },
    })

    res.json(chats)
  } catch (error) {
    console.error("GET CHATS ERROR:", error)
    res.status(500).json({ error: "Failed to fetch chats" })
  }
}

/* ================= CREATE CHAT ================= */
export const createChat = async (req, res) => {
  try {
    const chat = await prisma.chat.create({
      data: {
        userId: req.userId,
        title: "New Chat",
      },
    })

    res.status(201).json(chat)
  } catch (error) {
    console.error("CREATE CHAT ERROR:", error)
    res.status(500).json({ error: "Failed to create chat" })
  }
}

/* ================= DELETE CHAT ================= */
export const deleteChat = async (req, res) => {
  try {
    const { chatId } = req.params
    const userId = req.userId

    // 1️⃣ Ensure chat belongs to user
    const chat = await prisma.chat.findFirst({
      where: { id: chatId, userId },
    })

    if (!chat) {
      return res.status(404).json({ message: "Chat not found" })
    }

    // 2️⃣ Delete messages first (important for SQL)
    await prisma.message.deleteMany({
      where: { chatId },
    })

    // 3️⃣ Delete chat
    await prisma.chat.delete({
      where: { id: chatId },
    })

    res.json({ message: "Chat deleted successfully" })
  } catch (error) {
    console.error("DELETE CHAT ERROR:", error)
    res.status(500).json({ error: "Failed to delete chat" })
  }
}

import { useEffect, useState } from "react"
import Message from "./Message"

export default function ChatBox({ chatId }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)

  // 🔁 Reset messages when chat changes
  useEffect(() => {
    setMessages([])
  }, [chatId])

  // 📥 Fetch chat history
  useEffect(() => {
    if (!chatId) return

    const fetchHistory = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/chat/${chatId}`, // ✅ Changed endpoint
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
            },
          }
        )

        if (!res.ok) return

        const data = await res.json()
        setMessages(data.messages || []) // This should work if backend returns conversation with messages
      } catch (err) {
        console.error("Failed to load chat history", err)
      }
    }

    fetchHistory()
  }, [chatId])

  // 📤 Send message
  const sendMessage = async () => {
  if (!input.trim() || !chatId) return

  const userMessage = { role: "USER", content: input }
  const updatedMessages = [...messages, userMessage]

  setMessages(updatedMessages)
  setInput("")
  setLoading(true)

  try {
    const res = await fetch("http://localhost:5000/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
      body: JSON.stringify({
        conversationId: chatId,
        content: input,
      }),
    })

    const data = await res.json()
    console.log('Backend response:', data) // 👈 Check what you're actually getting

    // ✅ FLEXIBLE RESPONSE HANDLING
    let assistantContent = ""
    
    // Handle different possible response structures
    if (data.assistantMessage?.content) {
      // Structure: { assistantMessage: { content: "..." } }
      assistantContent = data.assistantMessage.content
    } else if (data.reply) {
      // Structure: { reply: "..." }
      assistantContent = data.reply
    } else if (data.content) {
      // Structure: { content: "..." }
      assistantContent = data.content
    } else if (data.message) {
      // Structure: { message: "..." }
      assistantContent = data.message
    } else {
      // Fallback
      assistantContent = "⚠️ Unexpected response format"
      console.error('Unexpected response structure:', data)
    }

    setMessages(prev => [
      ...prev,
      { 
        role: "ASSISTANT", 
        content: assistantContent,
        id: data.assistantMessage?.id || data.id || Date.now()
      },
    ])
  } catch (err) {
    console.error("Send message error:", err)
    setMessages(prev => [
      ...prev,
      { role: "ASSISTANT", content: "⚠️ Something went wrong" },
    ])
  } finally {
    setLoading(false)
  }
}

  // 🗑️ Delete message
  const deleteMessage = async (messageId) => {
    try {
      await fetch(`http://localhost:5000/api/message/${messageId}`, { // ✅ Changed endpoint
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      })

      setMessages(prev =>
        prev.filter(msg => msg.id !== messageId) // ✅ Changed from _id to id
      )
    } catch (err) {
      console.error("Failed to delete message", err)
    }
  }

  return (
    <main className="flex-1 flex flex-col">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-40">
        {messages.map((msg, index) => (
          <Message
            key={msg.id || index} // ✅ Changed from _id to id
            id={msg.id} // ✅ Changed from _id to id
            role={msg.role}
            content={msg.content}
            onDelete={deleteMessage}
          />
        ))}

        {loading && (
          <p className="text-gray-400 text-sm">AI is typing...</p>
        )}
      </div>

      {/* Input */}
      <div className="border-t p-3 flex gap-2 mb-6">
        <input
          className="flex-1 p-3 border rounded-xl outline-none bg-gray-200"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && sendMessage()}
          placeholder={chatId ? "Type a message..." : "Select or create a chat to start"} // ✅ Better UX
          disabled={!chatId} // ✅ Disable if no chat selected
        />

        <button
          onClick={sendMessage}
          disabled={loading || !chatId} // ✅ Also disable if no chat
          className="bg-indigo-600 text-white px-5 rounded-xl disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </main>
  )
}
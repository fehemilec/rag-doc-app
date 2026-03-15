import { useState, useRef, useEffect } from "react";
import FileUpload from "./components/FileUpload.js";
import ChatMessage from "./components/ChatMessage.js";
import { uploadFile, askQuestion } from "./api.js";

export default function App() {
  const [file, setFile] = useState(null);
  const [question, setQuestion] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  const scrollToBottom = () => chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  useEffect(scrollToBottom, [chat]);

  const handleUpload = async () => {
    if (!file) return;
    await uploadFile(file);
    alert("Document uploaded!");
  };

  const handleAsk = async () => {
    if (!question) return;

    // Add user message
    setChat((prev) => [
      ...prev,
      { type: "user", message: question, timestamp: new Date().toLocaleTimeString() },
    ]);

    setLoading(true);

    // Add temporary bot typing
    setChat((prev) => [
      ...prev,
      { type: "bot", message: "", timestamp: new Date().toLocaleTimeString(), isTyping: true },
    ]);

    const res = await askQuestion(question);

    // Replace typing message with actual answer
    setChat((prev) =>
      prev.map((m, i) =>
        i === prev.length - 1 ? { ...m, message: res.data.answer, isTyping: false } : m
      )
    );

    setQuestion("");
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 p-6">
      <div className="w-full max-w-3xl p-8 bg-white/5 backdrop-blur-lg rounded-3xl shadow-2xl flex flex-col items-center">
        {/* Header */}
        <h1 className="text-5xl font-bold mb-8 text-cyan-400 drop-shadow-lg">
          🤖 RAG AI Chat
        </h1>

        {/* File Upload */}
        <div className="w-full flex justify-center mb-6">
          <FileUpload onFileChange={setFile} onUpload={handleUpload} />
        </div>

        {/* Question Input */}
        <div className="w-full flex justify-center mb-6">
          <input
            type="text"
            placeholder="Ask a question..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="flex-1 max-w-xl p-4 rounded-xl bg-white/20 text-white placeholder-white/50 border border-white/30 focus:outline-none focus:ring-2 focus:ring-cyan-400"
          />
          <button
            onClick={handleAsk}
            className="ml-4 px-6 py-3 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-xl text-white font-semibold shadow-lg hover:scale-105 transition-transform duration-300"
          >
            Ask
          </button>
        </div>

        {/* Chat Window */}
        <div className="w-full h-96 bg-white/5 backdrop-blur-md rounded-2xl p-6 overflow-y-auto flex flex-col">
          {chat.map((c, idx) => (
            <ChatMessage
              key={idx}
              message={c.message}
              type={c.type}
              timestamp={c.timestamp}
              isTyping={c.isTyping}
            />
          ))}
          {loading && <p className="text-white/70 italic text-center mt-2">Thinking...</p>}
          <div ref={chatEndRef} />
        </div>
      </div>
    </div>
  );
}
import { useState } from "react";
import FileUpload from "./components/FileUpload";
import ChatMessage from "./components/ChatMessage";
import { uploadFile, askQuestion } from "./api";

export default function App() {
  const [file, setFile] = useState(null);
  const [question, setQuestion] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!file) return;
    await uploadFile(file);
    alert("Document uploaded and indexed!");
  };

  const handleAsk = async () => {
    if (!question) return;

    setChat([...chat, { type: "user", message: question }]);
    setLoading(true);

    const res = await askQuestion(question);
    setChat((prev) => [...prev, { type: "bot", message: res.data.answer }]);
    setQuestion("");
    setLoading(false);
  };

  return (
    <div className="container">
      <h1>📄 RAG Document Chat</h1>

      <h2>Upload PDF</h2>
      <FileUpload onFileChange={setFile} onUpload={handleUpload} />

      <h2>Ask a Question</h2>
      <div className="question-container">
        <input
          type="text"
          placeholder="Type your question..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button onClick={handleAsk}>Ask</button>
      </div>

      <div className="chat-window">
        {chat.map((c, idx) => (
          <ChatMessage key={idx} message={c.message} type={c.type} />
        ))}
        {loading && <p>Thinking...</p>}
      </div>
    </div>
  );
}
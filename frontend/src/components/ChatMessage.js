export default function ChatMessage({ message, type, timestamp, isTyping }) {
  const alignment = type === "user" ? "flex-row-reverse" : "flex-row";
  return (
    <div className={`flex ${alignment} items-end my-2`}>
      <div className="avatar">{type === "user" ? "🧑" : "🤖"}</div>
      <div className={`message ${type}`}>
        {isTyping ? <span className="typing">•••</span> : message}
        <div className="timestamp">{timestamp}</div>
      </div>
    </div>
  );
}
export default function ChatMessage({ message, type }) {
    return (
      <div className={`message ${type}`}>
        {message}
      </div>
    );
  }
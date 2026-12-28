function EchoBubble({ message }) {
  const isMine = message.sender === 'me' || message.autor === 'yo';
  const text = message.text ?? message.texto ?? '';

  return (
    <div className={`message ${isMine ? 'sent' : 'received'}`}>
      {text}
    </div>
  );
}

export default EchoBubble;

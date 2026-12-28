import { useEffect,useRef,useState } from 'react';
import toast from 'react-hot-toast';
import EchoBubble from './EchoBubble.jsx';

function TalkSpace({ chat,onSendMessage,userId,isAI,apiKey,onApiKeyChange,sendingAI }) {
  const [text,setText] = useState('');
  const [wallpaper,setWallpaper] = useState('');

  const bottomRef = useRef(null);
  const fileInputRef = useRef(null);

  const wallpaperKey = `chatnexus-wallpaper-${userId}`;
  const oldWallpaperKey = `minichat-fondo-${userId}`;

  const name = chat?.name ?? chat?.nombre ?? '';
  const status = chat?.status ?? chat?.estado ?? '';
  const messages = chat?.messages ?? chat?.mensajes ?? [];

  useEffect(() => {
    try {
      setWallpaper(
        localStorage.getItem(wallpaperKey) ||
        localStorage.getItem(oldWallpaperKey) || ''
      );
    } catch {
      setWallpaper('');
    }
  },[wallpaperKey,oldWallpaperKey]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  },[chat?.id,chat?.messages,chat?.mensajes]);

  // Send message
  async function handleSubmit(event) {
    event.preventDefault();

    if (!text.trim()) return;
    if (isAI && sendingAI) return;

    if (isAI && !apiKey.trim()) {
      return toast.error('Enter your OpenAI API key.');
    }

    const message = text;
    setText('');
    await onSendMessage(message);
  }

  function changeWallpaper(event) {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      return toast.error('Please select an image.');
    }

    const image = new Image();
    const url = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(url);

      const scale = Math.min(
        1,1200 / Math.max(image.width,image.height)
      );

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1,Math.round(image.width * scale));
      canvas.height = Math.max(1,Math.round(image.height * scale));

      const context = canvas.getContext('2d');

      if (!context) {
        toast.error('Unable to process this image.');
        return;
      }

      context.drawImage(image,0,0,canvas.width,canvas.height);

      const savedImage = canvas.toDataURL('image/jpeg',0.75);

      try {
        localStorage.setItem(wallpaperKey,savedImage);
        setWallpaper(savedImage);
        toast.success('Wallpaper saved.');
      } catch {
        toast.error('Image is too large to save.');
      }
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      toast.error('Unable to open this image.');
    };

    image.src = url;
  }

  function resetWallpaper() {
    try {
      localStorage.removeItem(wallpaperKey);
      localStorage.removeItem(oldWallpaperKey);
      setWallpaper('');
      toast.success('Default wallpaper restored.');
    } catch {
      toast.error('Unable to reset wallpaper.');
    }
  }

  if (!chat) {
    return (
      <main className="no-chat">
        <h2>Welcome to ChatNexus</h2>
        <p>Select or create a chat to get started.</p>
      </main>
    );
  }

  return (
    <main className="chat-window">
      <header className="chat-header">
        <span className="avatar">{name[0]?.toUpperCase() || '?'}</span>

        <div className="chat-contact-info">
          <strong>{name}</strong>
          <small>{status}</small>
        </div>

        <button type="button" className="wallpaper-button"
          onClick={() => fileInputRef.current?.click()}>
          Change wallpaper
        </button>

        {wallpaper && (
          <button type="button" className="wallpaper-button"
            onClick={resetWallpaper}>
            Reset
          </button>
        )}

        <input ref={fileInputRef} type="file" accept="image/*"
          onChange={changeWallpaper} hidden
        />
      </header>

      {isAI && (
        <div className="ai-settings">
          <strong>OPENAI Assistant</strong>

          <input type="password" autoComplete="off" value={apiKey}
            onChange={e => onApiKeyChange(e.target.value)}
            placeholder="Enter your OpenAI API key"
          />

          <small>
            Your API key is not saved. It is sent to n8n when you ask a question.
          </small>
        </div>
      )}

      <div className="messages"
        style={wallpaper ? { backgroundImage: `url("${wallpaper}")` } : undefined}
      >
        {messages.map(message => (
          <EchoBubble key={message.id} message={message} />
        ))}

        {messages.length === 0 && (
          <p className="notice">
            {isAI ? 'Ask OPENAI anything!' : 'No messages yet. Say hello!'}
          </p>
        )}

        <div ref={bottomRef} />
      </div>

      <form className="message-form" onSubmit={handleSubmit}>
        <input type="text" value={text} maxLength={500}
          onChange={e => setText(e.target.value)}
          placeholder={isAI ? 'Ask OPENAI anything...' : 'Type a message...'}
          disabled={isAI && sendingAI}
        />

        <button type="submit"
          disabled={isAI && (sendingAI || !apiKey.trim())}>
          {isAI && sendingAI ? 'Thinking...' : 'Send'}
        </button>
      </form>
    </main>
  );
}

export default TalkSpace;


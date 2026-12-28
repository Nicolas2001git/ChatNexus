function ChatHarbor({ chats,activeChatId,onSelectChat,onCreateChat,search,onSearchChange }) {
  const filteredChats = chats.filter(chat =>
    (chat.name ?? chat.nombre ?? '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>Conversations</h2>
        <button onClick={onCreateChat}>+ New chat</button>
      </div>

      <input className="search-input" type="text"
        placeholder="Search chats..." value={search}
        onChange={e => onSearchChange(e.target.value)}
      />

      <div className="chat-list">
        {filteredChats.map(chat => {
          const name = chat.name ?? chat.nombre ?? 'Unknown';
          const status = chat.status ?? chat.estado ?? 'Online';

          return (
            <button key={chat.id}
              className={`chat-item ${chat.id === activeChatId ? 'active' : ''}`}
              onClick={() => onSelectChat(chat.id)}
            >
              <span className="avatar">{name[0].toUpperCase()}</span>
              <span className="contact">
                <strong>{name}</strong>
                <small>{status}</small>
              </span>
            </button>
          );
        })}

        {filteredChats.length === 0 && (
          <p className="notice">No chats to display.</p>
        )}
      </div>
    </aside>
  );
}

export default ChatHarbor;


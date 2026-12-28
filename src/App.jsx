import { useEffect,useState } from 'react';
import { GoogleAuthProvider,onAuthStateChanged,signInWithPopup,signOut } from 'firebase/auth';
import { addDoc,arrayUnion,collection,doc,onSnapshot,updateDoc } from 'firebase/firestore';
import toast, { Toaster } from 'react-hot-toast';

import { auth,db } from './firebase/config.js';
import ChatHarbor from './components/ChatHarbor.jsx';
import TalkSpace from './components/TalkSpace.jsx';

const WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL;

const automaticReplies = [
  'Hello! How are you?',
  'That sounds interesting!',
  'Tell me more about it.',
  'Sounds great!',
  'Talk to you soon!'
];

function isOpenAIChat(chat) {
  return chat?.type === 'openai' || chat?.tipo === 'openai' ||
    (chat?.name ?? chat?.nombre ?? '').toUpperCase() === 'OPENAI';
}

function App() {
  const [user,setUser] = useState(null);
  const [loading,setLoading] = useState(true);
  const [chats,setChats] = useState([]);
  const [activeChatId,setActiveChatId] = useState(null);
  const [search,setSearch] = useState('');
  const [apiKey,setApiKey] = useState('');
  const [sendingAI,setSendingAI] = useState(false);

  // Google authentication
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, currentUser => {
      setUser(currentUser);
      setLoading(false);
      setChats([]);
      setActiveChatId(null);
      setApiKey('');
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    const chatsRef = collection(db,'usuarios',user.uid,'chats');

    const unsubscribe = onSnapshot(chatsRef, snapshot => {
      const chatList = snapshot.docs.map(item => ({
        id: item.id, ...item.data()
      }));

      chatList.sort((a,b) =>
        (a.createdAt ?? a.creado ?? 0) -
        (b.createdAt ?? b.creado ?? 0)
      );

      setChats(chatList);
    }, error => {
      console.error(error);
      toast.error('Unable to load chats.');
    });

    return () => unsubscribe();
  }, [user]);

  async function signIn() {
    try {
      await signInWithPopup(auth,new GoogleAuthProvider());
      toast.success('Welcome to ChatNexus!');
    } catch (error) {
      console.error(error);

      if (error.code !== 'auth/popup-closed-by-user') {
        toast.error('Google sign-in failed.');
      }
    }
  }

  async function signOutUser() {
    try {
      await signOut(auth);
      toast.success('Signed out successfully.');
    } catch (error) {
      console.error(error);
      toast.error('Unable to sign out.');
    }
  }

  async function createChat() {
    if (!user) return;

    const name = prompt('Enter the contact name:')?.trim();

    if (name === undefined) return;
    if (!name) return toast.error('Please enter a name.');
    if (name.length > 40) return toast.error('Name is too long.');

    const openAIContact = name.toUpperCase() === 'OPENAI';

    if (openAIContact) {
      const existing = chats.find(isOpenAIChat);

      if (existing) {
        setActiveChatId(existing.id);
        return;
      }
    }

    try {
      const created = await addDoc(
        collection(db,'usuarios',user.uid,'chats'),
        {
          name: openAIContact ? 'OPENAI' : name,
          type: openAIContact ? 'openai' : 'normal',
          status: openAIContact ? 'AI Assistant' : 'Online',
          createdAt: Date.now(),
          messages: []
        }
      );

      setActiveChatId(created.id);
      toast.success('Chat created successfully.');
    } catch (error) {
      console.error(error);
      toast.error('Unable to create chat.');
    }
  }

  async function sendMessage(text) {
    const messageText = text?.trim();

    if (!messageText) return toast.error('Please type a message.');
    if (!user || !activeChatId) return toast.error('Select a chat.');
    if (messageText.length > 500) return toast.error('Maximum 500 characters.');

    const selectedChat = chats.find(chat => chat.id === activeChatId);
    if (!selectedChat) return toast.error('Chat not found.');

    const chatRef = doc(db,'usuarios',user.uid,'chats',activeChatId);
    const messageField = Array.isArray(selectedChat.mensajes) ? 'mensajes' : 'messages';

    function createMessage(sender,content) {
      if (messageField === 'mensajes') {
        return {
          id: crypto.randomUUID(),
          autor: sender === 'me' ? 'yo' : 'contacto',
          texto: content
        };
      }

      return { id: crypto.randomUUID(),sender,text: content };
    }

    if (isOpenAIChat(selectedChat)) {
      if (sendingAI) return;
      if (!apiKey.trim()) return toast.error('Enter your OpenAI API key.');

      setSendingAI(true);

      try {
        const response = await fetch(WEBHOOK_URL,{
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: messageText,
            apiKey: apiKey.trim()
          })
        });

        if (!response.ok) throw new Error(`n8n error: ${response.status}`);

        const result = await response.json();

        if (typeof result.answer !== 'string' || !result.answer.trim()) {
          throw new Error('Invalid response from n8n.');
        }

        if (auth.currentUser?.uid !== user.uid) return;

        await updateDoc(chatRef,{
          [messageField]: arrayUnion(
            createMessage('me',messageText),
            createMessage('contact',result.answer)
          )
        });

      } catch (error) {
        console.error(error);
        toast.error('OpenAI request failed. Check n8n and your API key.');
      } finally {
        setSendingAI(false);
      }

      return;
    }

    try {
      await updateDoc(chatRef,{
        [messageField]: arrayUnion(createMessage('me',messageText))
      });

      const userId = user.uid;

      setTimeout(async () => {
        if (auth.currentUser?.uid !== userId) return;

        const reply = automaticReplies[
          Math.floor(Math.random() * automaticReplies.length)
        ];

        try {
          await updateDoc(chatRef,{
            [messageField]: arrayUnion(createMessage('contact',reply))
          });
        } catch (error) {
          console.error(error);
          toast.error('Unable to save automatic reply.');
        }
      },1200);

    } catch (error) {
      console.error(error);
      toast.error('Unable to send message.');
    }
  }

  const selectedChat = chats.find(chat => chat.id === activeChatId);

  return (
    <>
      <Toaster position="top-right" />

      {loading ? (
        <p className="centered">Loading ChatNexus...</p>
      ) : !user ? (
        <div className="login">
          <h1>ChatNexus</h1>
          <p>The future of messaging starts here.</p>
          <button onClick={signIn}>Sign in with Google</button>
        </div>
      ) : (
        <div className="app">
          <header className="top-bar">
            <h1>ChatNexus</h1>
            <div>
              <span>{user.displayName || user.email}</span>
              <button onClick={signOutUser}>Sign out</button>
            </div>
          </header>

          <div className="panels">
            <ChatHarbor chats={chats} activeChatId={activeChatId}
              onSelectChat={setActiveChatId} onCreateChat={createChat}
              search={search} onSearchChange={setSearch}
            />

            <TalkSpace chat={selectedChat} onSendMessage={sendMessage}
              userId={user.uid} isAI={isOpenAIChat(selectedChat)}
              apiKey={apiKey} onApiKeyChange={setApiKey} sendingAI={sendingAI}
            />
          </div>
        </div>
      )}
    </>
  );
}

export default App;

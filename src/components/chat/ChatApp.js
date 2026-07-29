"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import styles from "@/app/page.module.css";

const starterMessage = {
  role: "assistant",
  content: "Hello! I’m your AI assistant. What would you like to talk about?",
};

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m4 4 16 8-16 8 3-8-3-8Zm3.85 6.75h6.35L6.7 7l1.15 3.75Zm0 2.5L6.7 17l7.5-3.75H7.85Z" />
    </svg>
  );
}

export default function ChatApp({ user }) {
  const router = useRouter();
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([starterMessage]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const messagesRef = useRef(null);
  const textareaRef = useRef(null);
  const shouldAutoScrollRef = useRef(true);

  useEffect(() => {
    if (!user) return;

    let cancelled = false;
    async function loadInitialChats() {
      const response = await fetch("/api/chats");
      if (!response.ok) return;
      const data = await response.json();
      if (cancelled) return;
      setChats(data.chats);

      if (data.chats.length > 0) {
        const chatResponse = await fetch(`/api/chats/${data.chats[0].id}`);
        const chatData = await chatResponse.json();
        if (!cancelled && chatResponse.ok) {
          setActiveChat(chatData.chat);
          setMessages([starterMessage, ...chatData.chat.messages]);
        }
      }
    }

    loadInitialChats();
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    const container = messagesRef.current;
    if (!container || !shouldAutoScrollRef.current) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: "auto",
    });
    setShowScrollButton(false);
  }, [messages, isLoading]);

  async function openChat(id) {
    if (isLoading) return;
    shouldAutoScrollRef.current = true;
    const response = await fetch(`/api/chats/${id}`);
    const data = await response.json();
    if (!response.ok) {
      setError(data.error);
      return;
    }
    setActiveChat(data.chat);
    setMessages([starterMessage, ...data.chat.messages]);
    setError("");
  }

  async function startNewChat() {
    if (isLoading) return;
    shouldAutoScrollRef.current = true;
    const response = await fetch("/api/chats", { method: "POST" });
    const data = await response.json();
    if (!response.ok) return setError(data.error);
    setChats((current) => [data.chat, ...current]);
    setActiveChat(data.chat);
    setMessages([starterMessage]);
    setError("");
  }

  async function deleteChat(event, id) {
    event.stopPropagation();
    if (isLoading) return;
    await fetch(`/api/chats/${id}`, { method: "DELETE" });
    const remaining = chats.filter((chat) => chat.id !== id);
    setChats(remaining);
    if (activeChat?.id === id) {
      setActiveChat(null);
      setMessages([starterMessage]);
      if (remaining[0]) await openChat(remaining[0].id);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const content = input.trim();
    if (!content || isLoading) return;

    let chat = activeChat;
    if (!chat) {
      const response = await fetch("/api/chats", { method: "POST" });
      const data = await response.json();
      if (!response.ok) return setError(data.error);
      chat = data.chat;
      setActiveChat(chat);
      setChats((current) => [chat, ...current]);
    }

    const userMessage = { role: "user", content };
    shouldAutoScrollRef.current = true;
    setMessages((current) => [
      ...current,
      userMessage,
      { role: "assistant", content: "" },
    ]);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.overflowY = "hidden";
    }
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId: chat.id, message: content }),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((current) => {
          const next = [...current];
          const index = next.length - 1;
          next[index] = { ...next[index], content: next[index].content + chunk };
          return next;
        });
      }

      const title =
        chat.title === "New conversation" ? content.slice(0, 42) : chat.title;
      setActiveChat((current) => ({ ...current, title }));
      setChats((current) =>
        current.map((item) => item.id === chat.id ? { ...item, title } : item),
      );
    } catch (requestError) {
      setError(requestError.message || "The message could not be sent.");
      setMessages((current) => {
        const last = current.at(-1);
        return last?.role === "assistant" && !last.content
          ? current.slice(0, -1)
          : current;
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <main className={styles.page}>
      <section className={styles.appShell} aria-label="">
        <aside className={styles.sidebar}>
          <div className={styles.sidebarBrand}>
            {/* <div className={styles.brandMark}>AI</div> */}
            <div><strong></strong>{user.name}</div>
          </div>
          <button className={styles.newChatButton} onClick={startNewChat} disabled={isLoading}>
            <span>+</span> New chat
          </button>
          <nav className={styles.history} aria-label="Chat history">
            <p className={styles.historyLabel}>History</p>
            {chats.map((chat) => (
              <button
                className={`${styles.historyItem} ${
                  chat.id === activeChat?.id ? styles.activeHistoryItem : ""
                }`}
                type="button"
                key={chat.id}
                onClick={() => openChat(chat.id)}
                disabled={isLoading && chat.id !== activeChat?.id}
              >
                <span className={styles.historyTitle}>{chat.title}</span>
                <span
                  className={styles.deleteButton}
                  role="button"
                  tabIndex={0}
                  aria-label={`Delete ${chat.title}`}
                  onClick={(event) => deleteChat(event, chat.id)}
                >×</span>
              </button>
            ))}
          </nav>
          <div className={styles.accountArea}>
            {accountMenuOpen && (
              <div className={styles.accountMenu}>
                <div className={styles.accountMenuHeader}>
                  <span className={styles.profileAvatar}>
                    {user.name.slice(0, 2).toUpperCase()}
                  </span>
                  <span>
                    <strong>{user.name}</strong>
                    <small>{user.role === "admin" ? "Admin account" : "Personal account"}</small>
                  </span>
                </div>
                <div className={styles.menuDivider} />
                <Link href="/settings#personalization">✦ <span>Personalization</span></Link>
                <Link href="/settings#profile">◎ <span>Profile</span></Link>
                <Link href="/settings">⚙ <span>Settings</span></Link>
                <div className={styles.menuDivider} />
                <Link href="/settings#help">? <span>Help</span></Link>
                {user.role === "admin" && (
                  <Link href="/admin">▦ <span>Admin dashboard</span></Link>
                )}
                <button type="button" onClick={logout}>↪ <span>Log out</span></button>
              </div>
            )}
            <button
              className={styles.accountButton}
              type="button"
              aria-expanded={accountMenuOpen}
              onClick={() => setAccountMenuOpen((open) => !open)}
            >
              <span className={styles.profileAvatar}>
                {user.name.slice(0, 2).toUpperCase()}
              </span>
              <span className={styles.accountText}>
                <strong>{user.name}</strong>
                <small>{user.role === "admin" ? "Admin account" : "Personal account"}</small>
              </span>
              <span className={styles.accountChevron}>⌃</span>
            </button>
          </div>
        </aside>

        <div className={styles.chatPanel}>
          <header className={styles.header}>
            <div>
              <h1>{activeChat?.title ?? "New conversation"}</h1>
              <p><span className={styles.statusDot} />Online</p>
            </div>
            <button className={styles.mobileNewChat} onClick={startNewChat} disabled={isLoading}>
              + New
            </button>
          </header>

          <div
            className={styles.messages}
            aria-live="polite"
            ref={messagesRef}
            onScroll={(event) => {
              const container = event.currentTarget;
              const distanceFromBottom =
                container.scrollHeight -
                container.scrollTop -
                container.clientHeight;
              const isNearBottom = distanceFromBottom < 90;
              shouldAutoScrollRef.current = isNearBottom;
              setShowScrollButton(!isNearBottom);
            }}
          >
            {messages.map((message, index) => (
              <div
                className={`${styles.messageRow} ${
                  message.role === "user" ? styles.userRow : ""
                }`}
                key={`${message.role}-${index}`}
              >
                <div className={`${styles.avatar} ${
                  message.role === "user" ? styles.userAvatar : ""
                }`}>{message.role === "user" ? "You" : "AI"}</div>
                <div className={`${styles.bubble} ${
                  message.role === "user" ? styles.userBubble : ""
                }`}>
                  {message.content ? (
                    message.role === "assistant" ? (
                      <ReactMarkdown>{message.content}</ReactMarkdown>
                    ) : (
                      message.content
                    )
                  ) : (
                    <span className={styles.typing}>
                      <i /><i /><i />
                      <span className={styles.srOnly}>AI is thinking</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {showScrollButton && (
            <button
              className={styles.scrollToBottom}
              type="button"
              aria-label="Jump to latest message"
              onClick={() => {
                shouldAutoScrollRef.current = true;
                setShowScrollButton(false);
                messagesRef.current?.scrollTo({
                  top: messagesRef.current.scrollHeight,
                  behavior: "smooth",
                });
              }}
            >
              ↓
            </button>
          )}

          <div className={styles.composerArea}>
            {error && <p className={styles.error}>{error}</p>}
            <form className={styles.composer} onSubmit={handleSubmit}>
              <label className={styles.srOnly} htmlFor="chat-message">Your message</label>
              <textarea
                id="chat-message"
                ref={textareaRef}
                value={input}
                onChange={(event) => {
                  setInput(event.target.value);
                  event.currentTarget.style.height = "auto";
                  const nextHeight = Math.min(event.currentTarget.scrollHeight, 200);
                  event.currentTarget.style.height = `${nextHeight}px`;
                  event.currentTarget.style.overflowY =
                    event.currentTarget.scrollHeight > 200 ? "auto" : "hidden";
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    event.currentTarget.form.requestSubmit();
                  }
                }}
                placeholder="Ask Anything"
                rows={1}
                maxLength={4000}
                disabled={isLoading}
              />
              <button className={styles.sendButton} type="submit" aria-label="Send message"
                disabled={!input.trim() || isLoading}>
                <SendIcon />
              </button>
            </form>
            <p className={styles.disclaimer}>Enter to send · Shift + Enter for a new line</p>
          </div>
        </div>
      </section>
    </main>
  );
}

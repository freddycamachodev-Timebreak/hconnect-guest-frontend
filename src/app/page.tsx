"use client";

import { useEffect, useRef, useState } from "react";
import { Cormorant_Garamond } from "next/font/google";
import { socket } from "@/lib/socket";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"]
});

type Message = {
  id?: string;
  messageId?: string;
  roomId: string;
  sender: "guest" | "staff";
  text?: string;
  originalText?: string;
  translatedText?: string;
  timestamp: string;
};

export default function GuestChat() {
  const currentUser = "guest";

  const [roomInput, setRoomInput] = useState("101");
  const [roomId, setRoomId] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const joinRoom = () => {
    if (!roomInput.trim()) return;

    const formattedRoomId = `room-${roomInput.trim()}`;
    setRoomId(formattedRoomId);
    setMessages([]);

    socket.emit("joinRoom", {
      roomId: formattedRoomId,
      userType: currentUser
    });
  };

  useEffect(() => {
    if (!socket.connected) {
      socket.connect();
    }

    socket.on("chatHistory", (history: Message[]) => {
      setMessages(history);

      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({
          behavior: "auto",
          block: "end"
        });
      }, 100);
    });

    socket.on("receiveMessage", (data: Message) => {
      setMessages((prev) => [...prev, data]);
    });

    socket.on("userTyping", (data) => {
      if (data.sender === "staff") {
        setIsTyping(true);
      }
    });

    socket.on("userStopTyping", () => {
      setIsTyping(false);
    });

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      socket.off("chatHistory");
      socket.off("receiveMessage");
      socket.off("userTyping");
      socket.off("userStopTyping");
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end"
    });
  }, [messages]);

  const sendMessage = () => {
    if (!message.trim() || !roomId) return;

    socket.emit("sendMessage", {
      roomId,
      sender: currentUser,
      text: message
    });

    setMessage("");
  };

  const formatHour = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString("es-MX", {
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const luxuryBackground = darkMode
    ? "radial-gradient(circle at top left, rgba(200,169,106,0.18), transparent 28%), linear-gradient(135deg, #161311 0%, #1E1A17 48%, #2A241F 100%)"
    : "radial-gradient(circle at top left, rgba(200,169,106,0.28), transparent 28%), linear-gradient(135deg, #FFFDF8 0%, #F7F2E8 45%, #E8DCC8 100%)";

  if (!roomId) {
    return (
      <main
        style={{
          minHeight: "100vh",
          background: luxuryBackground,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: 24,
          transition: "all 0.35s ease"
        }}
      >
        <section
          style={{
            width: "100%",
            maxWidth: 460,
            background: darkMode ? "rgba(36,31,27,0.88)" : "#FFFDF8",
            backdropFilter: "blur(18px)",
            borderRadius: 34,
            padding: 34,
            border: darkMode
              ? "1px solid rgba(216,199,168,0.16)"
              : "1px solid rgba(200,169,106,0.25)",
            boxShadow: darkMode
              ? "0 30px 90px rgba(0,0,0,0.42), 0 0 80px rgba(200,169,106,0.08)"
              : "0 30px 80px rgba(90,70,40,0.18)",
            transition: "all 0.35s ease"
          }}
        >
          <h1
            className={cormorant.className}
            style={{
              fontSize: 58,
              fontWeight: 500,
              color: darkMode ? "#F5EAD7" : "#2B241C",
              letterSpacing: 1,
              marginBottom: 8
            }}
          >
            HConnect
          </h1>

          <p
            style={{
              color: darkMode ? "#B8A88F" : "#7A6A58",
              marginBottom: 24,
              lineHeight: 1.7,
              fontSize: 16
            }}
          >
            Bienvenido al concierge digital del hotel.
          </p>

          <button
            onClick={() => setDarkMode(!darkMode)}
            style={{
              width: "100%",
              marginBottom: 22,
              padding: "15px 18px",
              borderRadius: 18,
              border: darkMode
                ? "1px solid rgba(216,199,168,0.22)"
                : "1px solid rgba(200,169,106,0.25)",
              background: darkMode
                ? "linear-gradient(135deg, #2A241F 0%, #1E1A17 100%)"
                : "#FFFDF8",
              color: darkMode ? "#F5EAD7" : "#2B241C",
              cursor: "pointer",
              fontWeight: 700,
              transition: "all 0.35s ease",
              boxShadow: darkMode
                ? "0 10px 28px rgba(0,0,0,0.32)"
                : "0 10px 24px rgba(90,70,40,0.08)"
            }}
          >
            {darkMode ? "☀ Light Mode" : "🌙 Dark Mode"}
          </button>

          <input
            value={roomInput}
            onChange={(e) => setRoomInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && joinRoom()}
            placeholder="Número de habitación"
            style={{
              width: "100%",
              padding: 20,
              borderRadius: 20,
              border: darkMode
                ? "1px solid rgba(216,199,168,0.12)"
                : "1px solid rgba(200,169,106,0.2)",
              background: darkMode ? "#181411" : "#FFFDF8",
              color: darkMode ? "#F5EAD7" : "#2B241C",
              marginBottom: 16,
              outline: "none",
              fontSize: 17,
              transition: "all 0.35s ease"
            }}
          />

          <button
            onClick={joinRoom}
            style={{
              width: "100%",
              padding: 20,
              borderRadius: 20,
              border: "none",
              background: darkMode
                ? "linear-gradient(135deg, #C8A96A 0%, #E5D3A1 100%)"
                : "linear-gradient(135deg, #D8C7A8 0%, #F3E8D3 100%)",
              color: "#2B241C",
              cursor: "pointer",
              fontWeight: 800,
              fontSize: 17,
              boxShadow: "0 10px 30px rgba(200,169,106,0.24)",
              transition: "all 0.35s ease"
            }}
          >
            Entrar al chat
          </button>
        </section>
      </main>
    );
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: luxuryBackground,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
        transition: "all 0.35s ease"
      }}
    >
      <section
        style={{
          width: "100%",
          maxWidth: 820,
          background: darkMode ? "rgba(36,31,27,0.86)" : "#FFFDF8",
          backdropFilter: "blur(18px)",
          borderRadius: 34,
          padding: 30,
          border: darkMode
            ? "1px solid rgba(216,199,168,0.16)"
            : "1px solid rgba(200,169,106,0.25)",
          boxShadow: darkMode
            ? "0 30px 90px rgba(0,0,0,0.42), 0 0 80px rgba(200,169,106,0.08)"
            : "0 30px 80px rgba(90,70,40,0.18)",
          transition: "all 0.35s ease"
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 16,
            alignItems: "flex-start",
            marginBottom: 24
          }}
        >
          <div>
            <h1
              className={cormorant.className}
              style={{
                fontSize: 58,
                fontWeight: 500,
                color: darkMode ? "#F5EAD7" : "#2B241C",
                letterSpacing: 1
              }}
            >
              Chat Huésped
            </h1>

            <p
              style={{
                color: darkMode ? "#B8A88F" : "#7A6A58",
                marginTop: 6,
                fontSize: 18
              }}
            >
              Suite {roomId.replace("room-", "")}
            </p>
          </div>

          <button
            onClick={() => setDarkMode(!darkMode)}
            style={{
              padding: "14px 18px",
              borderRadius: 18,
              border: darkMode
                ? "1px solid rgba(216,199,168,0.22)"
                : "1px solid rgba(200,169,106,0.25)",
              background: darkMode
                ? "linear-gradient(135deg, #2A241F 0%, #1E1A17 100%)"
                : "#FFFDF8",
              color: darkMode ? "#F5EAD7" : "#2B241C",
              cursor: "pointer",
              fontWeight: 700,
              whiteSpace: "nowrap",
              boxShadow: darkMode
                ? "0 10px 28px rgba(0,0,0,0.32)"
                : "0 10px 24px rgba(90,70,40,0.08)",
              transition: "all 0.35s ease"
            }}
          >
            {darkMode ? "☀ Light" : "🌙 Dark"}
          </button>
        </div>

        <div
          style={{
            height: 560,
            overflowY: "auto",
            scrollBehavior: "smooth",
            borderRadius: 28,
            padding: 24,
            background: darkMode
              ? "radial-gradient(circle at top left, rgba(200,169,106,0.08), transparent 25%), linear-gradient(180deg, #181411 0%, #12100E 100%)"
              : "radial-gradient(circle at top left, rgba(216,199,168,0.25), transparent 25%), linear-gradient(180deg, #FFFDF8 0%, #F7F2E8 100%)",
            border: darkMode
              ? "1px solid rgba(216,199,168,0.12)"
              : "1px solid rgba(200,169,106,0.16)",
            boxShadow: darkMode
              ? "inset 0 0 40px rgba(0,0,0,0.22)"
              : "none",
            transition: "all 0.35s ease"
          }}
        >
          {messages.map((msg, index) => {
            const isMine = msg.sender === currentUser;

            return (
              <div
                key={
                  msg.id ||
                  msg.messageId ||
                  `${msg.roomId}-${msg.timestamp}` ||
                  index
                }
                style={{
                  display: "flex",
                  justifyContent: isMine ? "flex-end" : "flex-start",
                  marginBottom: 18
                }}
              >
                <div
                  style={{
                    maxWidth: "72%",
                    padding: "18px 20px",
                    borderRadius: 24,
                    background: isMine
                      ? darkMode
                        ? "linear-gradient(135deg, #C8A96A 0%, #E5D3A1 100%)"
                        : "linear-gradient(135deg, #D8C7A8 0%, #F3E8D3 100%)"
                      : darkMode
                      ? "linear-gradient(135deg, #2A241F 0%, #1E1A17 100%)"
                      : "linear-gradient(135deg, #FFFFFF 0%, #F7F2E8 100%)",
                    color: isMine
                      ? "#2B241C"
                      : darkMode
                      ? "#F5EAD7"
                      : "#2B241C",
                    border: darkMode
                      ? "1px solid rgba(216,199,168,0.10)"
                      : "1px solid rgba(200,169,106,0.12)",
                    boxShadow: darkMode
                      ? "0 12px 34px rgba(0,0,0,0.28)"
                      : "0 10px 30px rgba(90,70,40,0.06)",
                    transition: "all 0.35s ease"
                  }}
                >
                  <div
                    style={{
                      fontSize: 12,
                      color: isMine
                        ? "#2B241C"
                        : darkMode
                        ? "#CDBFAD"
                        : "#7A6A58",
                      marginBottom: 8,
                      fontWeight: 700
                    }}
                  >
                    {isMine ? "Tú" : "Staff"}
                  </div>

                  <div
                    style={{
                      lineHeight: 1.7,
                      fontSize: 18
                    }}
                  >
                    {msg.sender === currentUser
                      ? msg.originalText || msg.text
                      : msg.translatedText || msg.text}
                  </div>

                  <div
                    style={{
                      fontSize: 12,
                      color: isMine
                        ? "#2B241C"
                        : darkMode
                        ? "#9B8A75"
                        : "#9C8A74",
                      textAlign: "right",
                      marginTop: 10,
                      opacity: 0.75
                    }}
                  >
                    {formatHour(msg.timestamp)}
                  </div>
                </div>
              </div>
            );
          })}
          {isTyping && (
            <div
              style={{
                display: "flex",
                justifyContent: "flex-start",
                marginBottom: 18
              }}
            >
              <div
                style={{
                  padding: "14px 18px",
                  borderRadius: 24,
                  background: darkMode
                    ? "linear-gradient(135deg, #2A241F 0%, #1E1A17 100%)"
                    : "linear-gradient(135deg, #FFFFFF 0%, #F7F2E8 100%)",
                  border: darkMode
                    ? "1px solid rgba(216,199,168,0.10)"
                    : "1px solid rgba(200,169,106,0.12)",
                  color: darkMode ? "#CDBFAD" : "#7A6A58",
                  fontSize: 14,
                  fontStyle: "italic",
                  boxShadow: darkMode
                    ? "0 12px 34px rgba(0,0,0,0.28)"
                    : "0 10px 30px rgba(90,70,40,0.06)"
                }}
              >
                Concierge is typing...
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div
          style={{
            display: "flex",
            gap: 18,
            marginTop: 24
          }}
        >
          
          <input
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);

              if (!roomId) return;

              socket.emit("typing", {
                roomId,
                sender: currentUser
              });

              if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
              }

              typingTimeoutRef.current = setTimeout(() => {
                socket.emit("stopTyping", {
                  roomId
                });
              }, 1200);
            }}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Escribe tu mensaje..."
            style={{
              flex: 1,
              padding: 20,
              borderRadius: 20,
              border: darkMode
                ? "1px solid rgba(216,199,168,0.12)"
                : "1px solid rgba(200,169,106,0.2)",
              background: darkMode ? "#181411" : "#FFFDF8",
              color: darkMode ? "#F5EAD7" : "#2B241C",
              fontSize: 17,
              outline: "none",
              transition: "all 0.35s ease"
            }}
          />

          <button
            onClick={sendMessage}
            style={{
              padding: "0 30px",
              borderRadius: 20,
              border: "none",
              background: darkMode
                ? "linear-gradient(135deg, #C8A96A 0%, #E5D3A1 100%)"
                : "linear-gradient(135deg, #D8C7A8 0%, #F3E8D3 100%)",
              color: "#2B241C",
              cursor: "pointer",
              fontWeight: 800,
              fontSize: 17,
              boxShadow: "0 10px 30px rgba(200,169,106,0.24)",
              transition: "all 0.35s ease"
            }}
          >
            Enviar
          </button>
        </div>
      </section>
    </main>
  );
}

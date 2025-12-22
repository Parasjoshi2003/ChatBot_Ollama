import { useState, useRef, useEffect } from "react";

function App() {
  const [chatStarted, setChatStarted] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const chatEndRef = useRef(null);
  const [del , setDe] = useState("Clear History");

  // Auto-scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Handle "Enter" to start
  const handleGlobalKeyDown = async (e) => {
    if (!chatStarted && e.key === "Enter") {
      let mssg = await fetch("http://127.0.0.1:8000/api/get_chats/");
      const msg_datas = await mssg.json();
      setMessages(
        msg_datas.map((m) => ({
          text: m.text,
          sender: m.sender,
          created_at: m.created_at,
        }))
      );
      setChatStarted(true);
    }
  };

  useEffect(() => {
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [chatStarted]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    // 1. Add User Message to UI
    setMessages((prev) => [
      ...prev,
      { text: input, sender: "user", created_at: new Date() },
    ]);
    const currentInput = input; // Store input for the fetch call
    setInput("");
    setIsThinking(true);
    try {
      // 2. Call Django Backend
      const response = await fetch("http://127.0.0.1:8000/api/chat/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: currentInput }),
      });

      const data = await response.json();

      // 3. Add Bot Response to UI
      setMessages((prev) => [
        ...prev,
        { text: data.reply, sender: "bot", created_at: data.created_at },
      ]);
    } catch (error) {
      console.error("Error:", error);
      setMessages((prev) => [
        ...prev,
        { text: "Error: Could not reach Django server.", sender: "bot" },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleDelete = async()=>{

    if(messages.length ==0){
      setDe("Nothing to clear")
      setTimeout(()=>{
        setDe("Clear History")
      },2000)
      return;
    }
    setDe("Deleting")
    const del = await fetch("http://127.0.0.1:8000/api/del_chats/", {
      method: "DELETE",
    });

    setMessages([]);
    setDe("Clear History")
  }

  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-full max-w-3xl h-screen bg-white rounded-xl shadow-xl flex flex-col overflow-hidden">
        {!chatStarted ? (
          // Welcome Screen
          <div className="h-full flex flex-col justify-center items-center text-center space-y-4">
            <h1 className="text-4xl font-bold text-gray-800">Ollama Chat</h1>
            <p className="text-lg text-gray-900">
              Press{" "}
              <span className="font-bold border border-gray-400 px-2 py-1 rounded">
                Enter
              </span>{" "}
              to start a new conversation.
            </p>
            <p className="text-sm text-gray-600 mt-4">
              Refreshing the page will clear history.
            </p>
          </div>
        ) : (
          // Chat Screen
          <>
            <div className="flex flex-row">
              <h1 className=" flex-1 border-2 flex items-center justify-center text-3xl rounded-lg mt-1 p-1">
              Welocome to Ollama Powered AI chatbot
            </h1>
            <button className="border-2 w-fit p-1 rounded-lg mt-1 flex items-center justify-center ml-1" onClick={handleDelete}>{del}</button>
            </div>
            {/* Messages Area */}
            <div className="flex-1 p-6 overflow-y-auto flex flex-col gap-4 bg-white">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`max-w-[75%] px-4 py-2 rounded-2xl ${
                    msg.sender === "user"
                      ? "self-end bg-blue-600 text-white rounded-br-none"
                      : "self-start bg-gray-200 text-gray-800 rounded-bl-none"
                  }`}
                >
                  {msg.text}{" "}
                  <div className="text-[10px] opacity-70">
                    Time-{" "}
                    {new Date(msg.created_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      // second: "2-digit",
                    })}
                  </div>
                </div>
              ))}

              {isThinking && (
                <div className="self-start max-w-[75%] px-4 py-3 rounded-2xl rounded-bl-none bg-gray-100 text-gray-500 italic flex items-center gap-2">
                  {/* A small spinning circle icon */}
                  <svg
                    className="animate-spin h-4 w-4 text-gray-500"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Thinking...
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input Area */}
            <form
              className="p-4 border-t border-gray-100 bg-white"
              onSubmit={handleSendMessage}
            >
              <div className="relative">
                <input
                  type="text"
                  placeholder="Type a message..."
                  className="w-full p-4 pr-12 rounded-full bg-gray-100 border-none focus:ring-2 focus:ring-blue-500 outline-none text-gray-700 placeholder-gray-400"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  autoFocus
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition"
                >
                  {/* Simple Arrow Icon */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-5 h-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4.5 12.75l6 6 9-13.5"
                    />
                  </svg>
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default App;

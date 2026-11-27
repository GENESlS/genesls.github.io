import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Chatbot as ChatbotService } from "./chatbotService";
import robotImage from "../assets/robot.png";
import userImage from "../assets/user.png";
import loadingImage from "../assets/loading.gif";
import { MockApiError, mockApi } from "../services/mockApi";
import "./Chatbot.css";


const ORDER_ID_PATTERN =
  /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i;
const ORDER_HELP_PROMPT = "Can I get information about my order?";
const REPORT_PROBLEM_PROMPT = "Report a problem";


type ChatMessageData = {
  id: string;
  message?: string;
  sender: "user" | "robot";
  isLoading?: boolean;
  orderHref?: string;
  contactHref?: string;
};

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessageData[]>([]);
  const [awaitingOrderId, setAwaitingOrderId] = useState(false);
  const messagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = messagesRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [chatMessages]);

  async function submitMessage(message: string) {
    const messageText = message.trim();
    if (!messageText) return;

    const orderId = messageText.match(ORDER_ID_PATTERN)?.[0];
    const isOrderInquiry =
      /\border\b/i.test(messageText) &&
      /\b(my|information|info|status|details|tracking|track|find|lookup|look up|where|about)\b/i.test(
        messageText
      );
    const isReportProblemRequest = /\breport (a )?problem\b/i.test(messageText);
    const loadingId = crypto.randomUUID();
    setChatMessages((messages) => [
      ...messages,
      { id: crypto.randomUUID(), message: messageText, sender: "user" },
      { id: loadingId, sender: "robot", isLoading: true },
    ]);
    setInputText("");

    let response: string;
    let orderHref: string | undefined;
    let contactHref: string | undefined;

    try {
      if (awaitingOrderId && !orderId) {
        response = "Please enter the full order ID shown on your Orders page.";
      } else if (orderId) {
        setAwaitingOrderId(false);
        const order = await mockApi.getOrder(orderId);
        response = `I found your order: ${order.id}.`;
        orderHref = `/orders#order-${encodeURIComponent(order.id)}`;
      } else if (isOrderInquiry) {
        setAwaitingOrderId(true);
        response = "Sure! Please send your full order ID, and I’ll look it up.";
      } else if (isReportProblemRequest) {
        response = "You can report a problem on our Contact page:";
        contactHref = "/contact";
      } else {
        response = await ChatbotService.getResponseAsync(messageText);
      }

      setChatMessages((messages) =>
        messages.map((message) =>
          message.id === loadingId
            ? {
                id: loadingId,
                message: response,
                sender: "robot",
                orderHref,
                contactHref,
              }
            : message
        )
      );
    } catch (error) {
      if (orderId) {
        setAwaitingOrderId(true);
      }
      const notFound = error instanceof MockApiError && error.status === 404;
      setChatMessages((messages) =>
        messages.map((message) =>
          message.id === loadingId
            ? {
                id: loadingId,
                message: notFound
                  ? `I couldn’t find an order with ID ${orderId}. Please check it and try again.`
                  : "Sorry, I could not answer that. Please try again.",
                sender: "robot",
              }
            : message
        )
      );
    }
  }

  async function sendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await submitMessage(inputText);
  }

  return (
    <div className="floating-widget">
      {open && (
        <section className="floating-panel" aria-label="Quick message">
          <header className="floating-header">
            <strong>Chat with us</strong>
            <button
              className="icon-button"
              onClick={() => setOpen(false)}
              aria-label="Minimize popup"
              type="button"
            >
              −
            </button>
          </header>

          <div className="chat-messages-container" ref={messagesRef}>
            {chatMessages.length === 0 && (
              <>
                <p className="chat-welcome">
                  Welcome! Send a message below and I can help.
                </p>
                <button
                  className="chat-quick-link"
                  onClick={() => submitMessage(ORDER_HELP_PROMPT)}
                  type="button"
                >
                  Can I get information about my order?
                </button>
                <button
                  className="chat-quick-link"
                  onClick={() => submitMessage(REPORT_PROBLEM_PROMPT)}
                  type="button"
                >
                  Report a problem
                </button>
              </>
            )}

            {chatMessages.map((chatMessage) => (
              <div
                className={
                  chatMessage.sender === "user"
                    ? "chat-message-user"
                    : "chat-message-robot"
                }
                key={chatMessage.id}
              >
                {chatMessage.sender === "robot" && (
                  <img
                    src={robotImage}
                    className="chat-message-profile"
                    alt="Robot"
                  />
                )}

                <div className="chat-message-text">
                  {chatMessage.isLoading ? (
                    <img
                      src={loadingImage}
                      alt="Loading..."
                      className="chat-loading"
                    />
                  ) : (
                    <>
                      {chatMessage.message}
                      {chatMessage.orderHref && (
                        <>
                          {" "}
                          <Link to={chatMessage.orderHref}>View this order</Link>
                        </>
                      )}
                      {chatMessage.contactHref && (
                        <>
                          {" "}
                          <Link to={chatMessage.contactHref}>Contact page</Link>
                        </>
                      )}
                    </>
                  )}
                </div>

                {chatMessage.sender === "user" && (
                  <img
                    src={userImage}
                    className="chat-message-profile"
                    alt="You"
                  />
                )}
              </div>
            ))}
          </div>

          <form className="chat-input-container" onSubmit={sendMessage}>
            <input
              type="text"
              placeholder="Send a message..."
              value={inputText}
              onChange={(event) => setInputText(event.target.value)}
              className="chat-input"
              aria-label="Chat message"
            />
            <button type="submit" className="send-button">
              Send
            </button>
          </form>
        </section>
      )}

      <button
        className="floating-trigger"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? "Close quick message" : "Open quick message"}
      >
        {open ? "×" : "Chat"}
      </button>
    </div>
  );
}

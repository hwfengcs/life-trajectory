import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Conversation, Message } from "@/types/chat";

interface ConversationState {
  conversations: Conversation[];
  activeConversationId: string | null;
  isStreaming: boolean;

  createConversation: () => string;
  setActiveConversation: (id: string) => void;
  addMessage: (conversationId: string, message: Message) => void;
  updateMessage: (
    conversationId: string,
    messageId: string,
    content: string
  ) => void;
  setMessageStreaming: (
    conversationId: string,
    messageId: string,
    isStreaming: boolean
  ) => void;
  setStreaming: (isStreaming: boolean) => void;
  getActiveConversation: () => Conversation | undefined;
}

export const useConversationStore = create<ConversationState>()(
  persist(
    (set, get) => ({
  conversations: [],
  activeConversationId: null,
  isStreaming: false,

  createConversation: () => {
    const id = crypto.randomUUID();
    const newConversation: Conversation = {
      id,
      title: "新对话",
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      phase: "greeting",
    };
    set((state) => ({
      conversations: [...state.conversations, newConversation],
      activeConversationId: id,
    }));
    return id;
  },

  setActiveConversation: (id) => {
    set({ activeConversationId: id });
  },

  addMessage: (conversationId, message) => {
    set((state) => ({
      conversations: state.conversations.map((conv) =>
        conv.id === conversationId
          ? {
              ...conv,
              messages: [...conv.messages, message],
              updatedAt: Date.now(),
              phase: conv.phase === "greeting" ? "collecting" : conv.phase,
            }
          : conv
      ),
    }));
  },

  updateMessage: (conversationId, messageId, content) => {
    set((state) => ({
      conversations: state.conversations.map((conv) =>
        conv.id === conversationId
          ? {
              ...conv,
              messages: conv.messages.map((msg) =>
                msg.id === messageId ? { ...msg, content } : msg
              ),
              updatedAt: Date.now(),
            }
          : conv
      ),
    }));
  },

  setMessageStreaming: (conversationId, messageId, isStreaming) => {
    set((state) => ({
      conversations: state.conversations.map((conv) =>
        conv.id === conversationId
          ? {
              ...conv,
              messages: conv.messages.map((msg) =>
                msg.id === messageId ? { ...msg, isStreaming } : msg
              ),
            }
          : conv
      ),
    }));
  },

  setStreaming: (isStreaming) => {
    set({ isStreaming });
  },

  getActiveConversation: () => {
    const { conversations, activeConversationId } = get();
    return conversations.find((c) => c.id === activeConversationId);
  },
}),
    {
      name: "conversations",
    }
  )
);

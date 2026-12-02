import { useEffect, useState } from 'react';
import {
  INITIAL_APPLICATIONS,
  INITIAL_PROFILE,
} from '@/data/mockData';
import {
  AiAssistantSettings,
  ApplicationRecord,
  ApplicationStatus,
  AssistantMemory,
  ChatMessage,
  ChatSession,
  MemoryCategory,
  StudentProfile,
} from '@/types/placement';

const STORAGE_KEYS = {
  profile: 'smart_placement_profile_v1',
  applications: 'smart_placement_apps_v1',
  completedTopics: 'smart_placement_topics_v1',
  bookmarkedQuestions: 'smart_placement_bookmarks_v1',
  chatSessions: 'smart_placement_ai_chats_v1',
  activeChatId: 'smart_placement_ai_active_chat_v1',
  memories: 'smart_placement_ai_memories_v1',
  aiSettings: 'smart_placement_ai_settings_v1',
  chatDraft: 'smart_placement_ai_draft_v1',
};

const DEFAULT_AI_SETTINGS: AiAssistantSettings = {
  provider: 'built-in',
  apiKey: '',
  model: 'gemini-2.5-flash',
  autoSaveMemories: true,
};

function createEmptySession(): ChatSession {
  const now = new Date().toISOString();
  return {
    id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: 'New Chat',
    createdAt: now,
    updatedAt: now,
    pinned: false,
    messages: [],
  };
}

function buildAutoTitle(text: string): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'New Chat';
  return cleaned.length > 42 ? `${cleaned.slice(0, 42).trim()}…` : cleaned;
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function usePlacementStore() {
  const [profile, setProfile] = useState<StudentProfile>(() =>
    loadJson<StudentProfile>(STORAGE_KEYS.profile, INITIAL_PROFILE)
  );
  const [applications, setApplications] = useState<ApplicationRecord[]>(() =>
    loadJson<ApplicationRecord[]>(STORAGE_KEYS.applications, INITIAL_APPLICATIONS)
  );
  const [completedTopics, setCompletedTopics] = useState<string[]>(() =>
    loadJson<string[]>(STORAGE_KEYS.completedTopics, [
      'dsa-arrays-hashing',
      'hr-star',
    ])
  );
  const [bookmarkedQuestions, setBookmarkedQuestions] = useState<string[]>(() =>
    loadJson<string[]>(STORAGE_KEYS.bookmarkedQuestions, ['q-1', 'q-2'])
  );

  const [chatSessions, setChatSessions] = useState<ChatSession[]>(() => {
    const saved = loadJson<ChatSession[]>(STORAGE_KEYS.chatSessions, []);
    return saved.length > 0 ? saved : [createEmptySession()];
  });

  const [activeChatId, setActiveChatId] = useState<string>(() => {
    const savedId = loadJson<string>(STORAGE_KEYS.activeChatId, '');
    return savedId;
  });

  const [memories, setMemories] = useState<AssistantMemory[]>(() =>
    loadJson<AssistantMemory[]>(STORAGE_KEYS.memories, [])
  );

  const [aiSettings, setAiSettings] = useState<AiAssistantSettings>(() =>
    loadJson<AiAssistantSettings>(STORAGE_KEYS.aiSettings, DEFAULT_AI_SETTINGS)
  );

  const [chatDraft, setChatDraft] = useState<string>(() =>
    loadJson<string>(STORAGE_KEYS.chatDraft, '')
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.applications, JSON.stringify(applications));
  }, [applications]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.completedTopics,
      JSON.stringify(completedTopics)
    );
  }, [completedTopics]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.bookmarkedQuestions,
      JSON.stringify(bookmarkedQuestions)
    );
  }, [bookmarkedQuestions]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.chatSessions,
      JSON.stringify(chatSessions)
    );
  }, [chatSessions]);

  useEffect(() => {
    const resolvedId = chatSessions.some((s) => s.id === activeChatId)
      ? activeChatId
      : chatSessions[0]?.id ?? '';
    if (resolvedId !== activeChatId) {
      setActiveChatId(resolvedId);
    }
    localStorage.setItem(STORAGE_KEYS.activeChatId, JSON.stringify(resolvedId));
  }, [activeChatId, chatSessions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.memories, JSON.stringify(memories));
  }, [memories]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.aiSettings, JSON.stringify(aiSettings));
  }, [aiSettings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.chatDraft, JSON.stringify(chatDraft));
  }, [chatDraft]);

  const upsertApplication = (
    companyId: string,
    status: ApplicationStatus,
    extra?: Partial<Omit<ApplicationRecord, 'id' | 'companyId' | 'status'>>
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    setApplications((prev) => {
      const existing = prev.find((a) => a.companyId === companyId);
      if (existing) {
        return prev.map((a) =>
          a.companyId === companyId
            ? {
                ...a,
                status,
                updatedAt: today,
                appliedDate:
                  status !== 'Saved' && !a.appliedDate ? today : a.appliedDate,
                ...extra,
              }
            : a
        );
      }
      const created: ApplicationRecord = {
        id: `app-${Date.now()}`,
        companyId,
        status,
        updatedAt: today,
        appliedDate: status !== 'Saved' ? today : undefined,
        notes: extra?.notes ?? '',
        nextRound: extra?.nextRound,
        interviewDate: extra?.interviewDate,
      };
      return [created, ...prev];
    });
  };

  const removeApplication = (companyId: string) => {
    setApplications((prev) => prev.filter((a) => a.companyId !== companyId));
  };

  const toggleTopicCompleted = (topicId: string) => {
    setCompletedTopics((prev) =>
      prev.includes(topicId)
        ? prev.filter((id) => id !== topicId)
        : [...prev, topicId]
    );
  };

  const toggleQuestionBookmark = (questionId: string) => {
    setBookmarkedQuestions((prev) =>
      prev.includes(questionId)
        ? prev.filter((id) => id !== questionId)
        : [...prev, questionId]
    );
  };

  const createNewChat = (): string => {
    const existingEmpty = chatSessions.find((s) => s.messages.length === 0);
    if (existingEmpty) {
      setActiveChatId(existingEmpty.id);
      return existingEmpty.id;
    }
    const session = createEmptySession();
    setChatSessions((prev) => [session, ...prev]);
    setActiveChatId(session.id);
    return session.id;
  };

  const renameChat = (chatId: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setChatSessions((prev) =>
      prev.map((s) =>
        s.id === chatId
          ? { ...s, title: trimmed, updatedAt: new Date().toISOString() }
          : s
      )
    );
  };

  const togglePinChat = (chatId: string) => {
    setChatSessions((prev) =>
      prev.map((s) => (s.id === chatId ? { ...s, pinned: !s.pinned } : s))
    );
  };

  const deleteChat = (chatId: string) => {
    setChatSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== chatId);
      if (remaining.length === 0) {
        const fresh = createEmptySession();
        setActiveChatId(fresh.id);
        return [fresh];
      }
      if (activeChatId === chatId) {
        setActiveChatId(remaining[0].id);
      }
      return remaining;
    });
  };

  const clearAllChats = () => {
    const fresh = createEmptySession();
    setChatSessions([fresh]);
    setActiveChatId(fresh.id);
  };

  const addChatMessage = (
    chatId: string,
    role: ChatMessage['role'],
    content: string
  ): ChatMessage => {
    const now = new Date().toISOString();
    const message: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      role,
      content,
      createdAt: now,
    };

    setChatSessions((prev) =>
      prev.map((s) => {
        if (s.id !== chatId) return s;
        const shouldAutoTitle =
          role === 'user' &&
          s.messages.length === 0 &&
          (s.title === 'New Chat' || !s.title.trim());
        return {
          ...s,
          title: shouldAutoTitle ? buildAutoTitle(content) : s.title,
          updatedAt: now,
          messages: [...s.messages, message],
        };
      })
    );

    return message;
  };

  const updateChatMessage = (
    chatId: string,
    messageId: string,
    content: string
  ) => {
    const now = new Date().toISOString();
    setChatSessions((prev) =>
      prev.map((s) => {
        if (s.id !== chatId) return s;
        return {
          ...s,
          updatedAt: now,
          messages: s.messages.map((m) =>
            m.id === messageId ? { ...m, content, editedAt: now } : m
          ),
        };
      })
    );
  };

  const removeMessagesAfter = (
    chatId: string,
    messageId: string,
    inclusive = false
  ) => {
    const now = new Date().toISOString();
    setChatSessions((prev) =>
      prev.map((s) => {
        if (s.id !== chatId) return s;
        const idx = s.messages.findIndex((m) => m.id === messageId);
        if (idx === -1) return s;
        const cutoff = inclusive ? idx : idx + 1;
        return {
          ...s,
          updatedAt: now,
          messages: s.messages.slice(0, cutoff),
        };
      })
    );
  };

  const addMemory = (
    content: string,
    category: MemoryCategory = 'Note',
    sourceChatId?: string
  ): AssistantMemory | null => {
    const trimmed = content.trim();
    if (!trimmed) return null;
    const duplicate = memories.find(
      (m) => m.content.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) return duplicate;

    const item: AssistantMemory = {
      id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      content: trimmed,
      category,
      createdAt: new Date().toISOString(),
      sourceChatId,
    };
    setMemories((prev) => [item, ...prev]);
    return item;
  };

  const updateMemory = (
    id: string,
    content: string,
    category?: MemoryCategory
  ) => {
    const trimmed = content.trim();
    if (!trimmed) return;
    setMemories((prev) =>
      prev.map((m) =>
        m.id === id
          ? { ...m, content: trimmed, category: category ?? m.category }
          : m
      )
    );
  };

  const deleteMemory = (id: string) => {
    setMemories((prev) => prev.filter((m) => m.id !== id));
  };

  const clearMemories = () => {
    setMemories([]);
  };

  const resetDemoData = () => {
    setProfile(INITIAL_PROFILE);
    setApplications(INITIAL_APPLICATIONS);
    setCompletedTopics(['dsa-arrays-hashing', 'hr-star']);
    setBookmarkedQuestions(['q-1', 'q-2']);
  };

  return {
    profile,
    setProfile,
    applications,
    upsertApplication,
    removeApplication,
    completedTopics,
    toggleTopicCompleted,
    bookmarkedQuestions,
    toggleQuestionBookmark,
    chatSessions,
    activeChatId,
    setActiveChatId,
    createNewChat,
    renameChat,
    togglePinChat,
    deleteChat,
    clearAllChats,
    addChatMessage,
    updateChatMessage,
    removeMessagesAfter,
    memories,
    addMemory,
    updateMemory,
    deleteMemory,
    clearMemories,
    aiSettings,
    setAiSettings,
    chatDraft,
    setChatDraft,
    resetDemoData,
  };
}

import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Bot,
  Brain,
  Check,
  Copy,
  Download,
  Edit3,
  History,
  Menu,
  MessageSquarePlus,
  PanelLeftClose,
  Pin,
  PinOff,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings2,
  Sparkles,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import {
  AiAssistantSettings,
  AiProviderMode,
  ApplicationRecord,
  AssistantMemory,
  ChatMessage,
  ChatSession,
  CompanyDrive,
  EligibilityResult,
  MemoryCategory,
  StudentProfile,
} from '@/types/placement';
import { generateAssistantReply } from '@/utils/aiAssistant';

interface AiAssistantProps {
  profile: StudentProfile;
  drivesWithEligibility: {
    drive: CompanyDrive;
    eligibility: EligibilityResult;
  }[];
  applications: ApplicationRecord[];
  completedTopics: string[];
  bookmarkedQuestions: string[];
  chatSessions: ChatSession[];
  activeChatId: string;
  onSelectChat: (chatId: string) => void;
  onCreateNewChat: () => string;
  onRenameChat: (chatId: string, title: string) => void;
  onTogglePinChat: (chatId: string) => void;
  onDeleteChat: (chatId: string) => void;
  onClearAllChats: () => void;
  onAddMessage: (
    chatId: string,
    role: ChatMessage['role'],
    content: string
  ) => ChatMessage;
  onUpdateMessage: (chatId: string, messageId: string, content: string) => void;
  onRemoveMessagesAfter: (
    chatId: string,
    messageId: string,
    inclusive?: boolean
  ) => void;
  memories: AssistantMemory[];
  onAddMemory: (
    content: string,
    category?: MemoryCategory,
    sourceChatId?: string
  ) => AssistantMemory | null;
  onDeleteMemory: (id: string) => void;
  onClearMemories: () => void;
  aiSettings: AiAssistantSettings;
  onChangeSettings: (settings: AiAssistantSettings) => void;
  chatDraft: string;
  onChangeDraft: (draft: string) => void;
}

const STARTER_PROMPTS = [
  {
    title: 'Check My Eligibility',
    prompt: 'Which companies am I eligible for right now?',
  },
  {
    title: 'Company Breakdown',
    prompt: 'Break down Atlassian rounds and my missing skills',
  },
  {
    title: 'Save to Memory',
    prompt: 'Remember that I prefer backend roles in Bengaluru',
  },
  {
    title: 'Mock Interview',
    prompt: 'Give me a mock interview question to practice',
  },
];

const MEMORY_CATEGORIES: MemoryCategory[] = [
  'Preference',
  'Goal',
  'Weakness',
  'Achievement',
  'Note',
];

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-bold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-primary-700"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      return (
        <em key={idx} className="italic text-slate-700">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <Fragment key={idx}>{token}</Fragment>;
  });
}

function FormattedMessage({ content }: { content: string }) {
  const lines = content.split('\n');
  return (
    <div className="space-y-1.5 text-sm leading-relaxed text-slate-800">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={i} className="h-1" />;
        }
        if (trimmed.startsWith('### ')) {
          return (
            <h4
              key={i}
              className="pt-1 text-sm font-extrabold tracking-tight text-slate-900"
            >
              {renderInlineMarkdown(trimmed.slice(4))}
            </h4>
          );
        }
        if (trimmed.startsWith('> ')) {
          return (
            <blockquote
              key={i}
              className="border-l-2 border-primary-400 bg-primary-50/50 px-3 py-1.5 text-slate-700 rounded-r-lg"
            >
              {renderInlineMarkdown(trimmed.slice(2))}
            </blockquote>
          );
        }
        if (/^[-*]\s+/.test(trimmed)) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-500" />
              <span>{renderInlineMarkdown(trimmed.replace(/^[-*]\s+/, ''))}</span>
            </div>
          );
        }
        if (/^\d+\.\s+/.test(trimmed)) {
          const match = trimmed.match(/^(\d+\.)\s+(.*)$/);
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="shrink-0 font-bold text-primary-600">
                {match?.[1]}
              </span>
              <span>{renderInlineMarkdown(match?.[2] ?? trimmed)}</span>
            </div>
          );
        }
        return <p key={i}>{renderInlineMarkdown(line)}</p>;
      })}
    </div>
  );
}

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

export function AiAssistant({
  profile,
  drivesWithEligibility,
  applications,
  completedTopics,
  bookmarkedQuestions,
  chatSessions,
  activeChatId,
  onSelectChat,
  onCreateNewChat,
  onRenameChat,
  onTogglePinChat,
  onDeleteChat,
  onClearAllChats,
  onAddMessage,
  onUpdateMessage,
  onRemoveMessagesAfter,
  memories,
  onAddMemory,
  onDeleteMemory,
  onClearMemories,
  aiSettings,
  onChangeSettings,
  chatDraft,
  onChangeDraft,
}: AiAssistantProps) {
  const [sidebarTab, setSidebarTab] = useState<'chats' | 'memory'>('chats');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editingMsgContent, setEditingMsgContent] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const [newMemoryText, setNewMemoryText] = useState('');
  const [newMemoryCategory, setNewMemoryCategory] =
    useState<MemoryCategory>('Note');

  const [isGenerating, setIsGenerating] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const streamCancelRef = useRef(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draftSettings, setDraftSettings] =
    useState<AiAssistantSettings>(aiSettings);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const activeChat = useMemo(
    () => chatSessions.find((s) => s.id === activeChatId) ?? chatSessions[0],
    [chatSessions, activeChatId]
  );

  const filteredChats = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const sorted = [...chatSessions].sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
    if (!q) return sorted;
    return sorted.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [chatSessions, searchQuery]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages.length, streamingContent]);

  useEffect(() => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = 'auto';
    textareaRef.current.style.height = `${Math.min(
      textareaRef.current.scrollHeight,
      160
    )}px`;
  }, [chatDraft]);

  const showToast = (msg: string) => {
    setSavedToast(msg);
    window.setTimeout(() => {
      setSavedToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const streamReplyIntoChat = async (
    chatId: string,
    prompt: string,
    historyBeforePrompt: ChatMessage[]
  ) => {
    setIsGenerating(true);
    setStreamingContent('');
    streamCancelRef.current = false;

    const result = await generateAssistantReply(
      prompt,
      {
        profile,
        drivesWithEligibility,
        applications,
        completedTopics,
        bookmarkedQuestions,
        memories,
        chatSessions,
        currentChatMessages: historyBeforePrompt,
      },
      aiSettings
    );

    if (result.detectedMemory) {
      const created = onAddMemory(
        result.detectedMemory.content,
        result.detectedMemory.category,
        chatId
      );
      if (created) {
        showToast(`Memory updated: "${created.content}"`);
      }
    }

    const words = result.reply.split(/(\s+)/);
    let acc = '';
    const chunkSize = 4;

    for (let i = 0; i < words.length; i += chunkSize) {
      if (streamCancelRef.current) break;
      acc += words.slice(i, i + chunkSize).join('');
      setStreamingContent(acc);
      await new Promise((resolve) => setTimeout(resolve, 16));
    }

    const finalReply = acc.trim() || result.reply;
    onAddMessage(chatId, 'assistant', finalReply);
    setStreamingContent('');
    setIsGenerating(false);
  };

  const handleSend = async (overridePrompt?: string) => {
    const text = (overridePrompt ?? chatDraft).trim();
    if (!text || isGenerating) return;

    const targetChatId = activeChat?.id ?? onCreateNewChat();
    const historyBefore = activeChat?.messages ?? [];

    if (!overridePrompt) {
      onChangeDraft('');
    }
    onAddMessage(targetChatId, 'user', text);
    await streamReplyIntoChat(targetChatId, text, historyBefore);
  };

  const handleStopGenerating = () => {
    streamCancelRef.current = true;
  };

  const handleRegenerate = async (assistantMsgId: string) => {
    if (!activeChat || isGenerating) return;
    const idx = activeChat.messages.findIndex((m) => m.id === assistantMsgId);
    if (idx <= 0) return;

    const precedingUser = [...activeChat.messages.slice(0, idx)]
      .reverse()
      .find((m) => m.role === 'user');
    if (!precedingUser) return;

    const historyBefore = activeChat.messages.slice(0, idx - 1);
    onRemoveMessagesAfter(activeChat.id, assistantMsgId, true);
    await streamReplyIntoChat(
      activeChat.id,
      precedingUser.content,
      historyBefore
    );
  };

  const handleSaveEditedMessage = async (msgId: string) => {
    if (!activeChat || isGenerating) return;
    const trimmed = editingMsgContent.trim();
    if (!trimmed) return;
    const idx = activeChat.messages.findIndex((m) => m.id === msgId);
    const historyBefore = idx > 0 ? activeChat.messages.slice(0, idx) : [];
    onUpdateMessage(activeChat.id, msgId, trimmed);
    onRemoveMessagesAfter(activeChat.id, msgId, false);
    setEditingMsgId(null);
    setEditingMsgContent('');
    await streamReplyIntoChat(activeChat.id, trimmed, historyBefore);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handleExportCurrentChat = () => {
    if (!activeChat) return;
    const md = [
      `# ${activeChat.title}`,
      `Exported from Smart Placement AI Assistant (${new Date().toLocaleString()})`,
      '',
      ...activeChat.messages.map(
        (m) =>
          `### ${m.role === 'user' ? profile.name : 'Smart Placement AI'} (${new Date(
            m.createdAt
          ).toLocaleString()})\n${m.content}\n`
      ),
    ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeChat.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'chat'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportAllJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      memories,
      chatSessions,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'smart-placement-ai-history.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddManualMemory = (e: React.FormEvent) => {
    e.preventDefault();
    const created = onAddMemory(
      newMemoryText,
      newMemoryCategory,
      activeChat?.id
    );
    if (created) {
      setNewMemoryText('');
      showToast(`Saved to Memory: "${created.content}"`);
    }
  };

  const totalStoredMessages = useMemo(
    () => chatSessions.reduce((sum, s) => sum + s.messages.length, 0),
    [chatSessions]
  );

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-100">
      {/* Sidebar header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 p-3">
        <button
          type="button"
          onClick={() => {
            onCreateNewChat();
            setSidebarTab('chats');
            setMobileSidebarOpen(false);
          }}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary-600 px-3 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-primary-500"
        >
          <MessageSquarePlus className="h-4 w-4" />
          <span>New Chat</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(false)}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <PanelLeftClose className="h-4 w-4" />
        </button>
      </div>

      {/* Chats / Memory Switcher */}
      <div className="grid grid-cols-2 gap-1 border-b border-slate-800 p-2">
        <button
          type="button"
          onClick={() => setSidebarTab('chats')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
            sidebarTab === 'chats'
              ? 'bg-slate-800 text-white'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <History className="h-3.5 w-3.5" />
          <span>Chats ({chatSessions.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSidebarTab('memory')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
            sidebarTab === 'memory'
              ? 'bg-slate-800 text-white'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Brain className="h-3.5 w-3.5" />
          <span>Memory ({memories.length})</span>
        </button>
      </div>

      {sidebarTab === 'chats' ? (
        <>
          <div className="p-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search stored chats..."
                className="w-full rounded-lg border border-slate-700 bg-slate-800/80 py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder-slate-400 focus:border-primary-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="custom-scrollbar flex-1 space-y-1 overflow-y-auto px-2 pb-3">
            {filteredChats.length === 0 ? (
              <p className="px-3 py-6 text-center text-xs text-slate-400">
                No matching stored chats found.
              </p>
            ) : (
              filteredChats.map((session) => {
                const isActive = session.id === activeChat?.id;
                const isEditing = editingChatId === session.id;
                return (
                  <div
                    key={session.id}
                    className={`group flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition ${
                      isActive
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    {isEditing ? (
                      <form
                        className="flex flex-1 items-center gap-1"
                        onSubmit={(e) => {
                          e.preventDefault();
                          onRenameChat(session.id, editingTitle);
                          setEditingChatId(null);
                        }}
                      >
                        <input
                          type="text"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          autoFocus
                          className="w-full rounded bg-slate-700 px-2 py-1 text-xs text-white focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="rounded p-1 text-emerald-400 hover:bg-slate-700"
                          aria-label="Save title"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectChat(session.id);
                          setMobileSidebarOpen(false);
                        }}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="flex items-center gap-1.5">
                          {session.pinned && (
                            <Pin className="h-3 w-3 shrink-0 text-amber-400" />
                          )}
                          <span className="truncate text-xs font-semibold">
                            {session.title}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-[10px] text-slate-400">
                          <span>{session.messages.length} msgs</span>
                          <span>•</span>
                          <span>{formatRelativeTime(session.updatedAt)}</span>
                        </div>
                      </button>
                    )}

                    {!isEditing && (
                      <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={() => onTogglePinChat(session.id)}
                          className="rounded p-1 text-slate-400 hover:bg-slate-700 hover:text-amber-300"
                          title={session.pinned ? 'Unpin chat' : 'Pin chat'}
                        >
                          {session.pinned ? (
                            <PinOff className="h-3 w-3" />
                          ) : (
                            <Pin className="h-3 w-3" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingChatId(session.id);
                            setEditingTitle(session.title);
                          }}
                          className="rounded p-1 text-slate-400 hover:bg-slate-700 hover:text-white"
                          title="Rename chat"
                        >
                          <Edit3 className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteChat(session.id)}
                          className="rounded p-1 text-slate-400 hover:bg-slate-700 hover:text-rose-400"
                          title="Delete chat"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </>
      ) : (
        <div className="flex flex-1 flex-col overflow-hidden p-2.5">
          <p className="mb-2 text-[11px] leading-relaxed text-slate-400">
            Saved facts &amp; preferences stay stored like ChatGPT Memory and
            personalize every future reply.
          </p>

          <form onSubmit={handleAddManualMemory} className="mb-3 space-y-1.5">
            <input
              type="text"
              value={newMemoryText}
              onChange={(e) => setNewMemoryText(e.target.value)}
              placeholder="Add memory (e.g. Target 20+ LPA)"
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-white placeholder-slate-400 focus:border-primary-500 focus:outline-none"
            />
            <div className="flex items-center gap-1.5">
              <select
                value={newMemoryCategory}
                onChange={(e) =>
                  setNewMemoryCategory(e.target.value as MemoryCategory)
                }
                className="flex-1 rounded-lg border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-200 focus:outline-none"
              >
                {MEMORY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-primary-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-primary-500"
              >
                <Plus className="h-3.5 w-3.5" />
                Save
              </button>
            </div>
          </form>

          <div className="custom-scrollbar flex-1 space-y-2 overflow-y-auto pr-1">
            {memories.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-700 p-4 text-center text-xs text-slate-400">
                No memories stored yet. Say{' '}
                <span className="text-slate-200">
                  &ldquo;Remember that I want backend roles&rdquo;
                </span>{' '}
                in chat or add one above.
              </div>
            ) : (
              memories.map((mem) => (
                <div
                  key={mem.id}
                  className="group rounded-xl border border-slate-800 bg-slate-800/60 p-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded bg-primary-500/20 px-1.5 py-0.5 text-[10px] font-bold text-primary-300">
                      {mem.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteMemory(mem.id)}
                      className="rounded p-0.5 text-slate-500 hover:text-rose-400"
                      title="Remove memory"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                    {mem.content}
                  </p>
                </div>
              ))
            )}
          </div>

          {memories.length > 0 && (
            <button
              type="button"
              onClick={onClearMemories}
              className="mt-2 w-full rounded-lg border border-slate-700 py-1.5 text-[11px] font-semibold text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
            >
              Clear All Memories
            </button>
          )}
        </div>
      )}

      {/* Sidebar footer */}
      <div className="border-t border-slate-800 p-3 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>{totalStoredMessages} stored msgs</span>
          <span className="text-emerald-400">Auto-saved locally</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleExportAllJson}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => {
              setDraftSettings(aiSettings);
              setSettingsOpen(true);
            }}
            className="flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
            title="AI Engine Settings"
          >
            <Settings2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="animate-fade-up">
      <div className="relative flex h-[calc(100vh-11.5rem)] min-h-[560px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
        {/* Desktop Sidebar */}
        <aside className="hidden w-72 shrink-0 border-r border-slate-200 lg:block">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer Sidebar */}
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <div className="relative z-10 h-full w-72 max-w-[85vw] shadow-xl">
              {sidebarContent}
            </div>
          </div>
        )}

        {/* Main Chat Workspace */}
        <section className="flex min-w-0 flex-1 flex-col bg-white">
          {/* Chat Header */}
          <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                aria-label="Open chat history"
              >
                <Menu className="h-4 w-4" />
              </button>

              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-secondary-500 text-white">
                <Bot className="h-4 w-4" />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-sm font-extrabold text-slate-900">
                    {activeChat?.title ?? 'New Chat'}
                  </h2>
                  <span className="hidden rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-bold text-primary-700 sm:inline-flex">
                    {aiSettings.provider === 'built-in'
                      ? 'Built-in Placement AI'
                      : `${aiSettings.provider.toUpperCase()} (${aiSettings.model})`}
                  </span>
                </div>
                <p className="truncate text-[11px] text-slate-500">
                  Chats &amp; memories persist automatically across reloads
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {activeChat && activeChat.messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportCurrentChat}
                  className="hidden items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 sm:inline-flex"
                  title="Download chat as Markdown"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export
                </button>
              )}
              {chatSessions.length > 1 && (
                <button
                  type="button"
                  onClick={onClearAllChats}
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                  title="Clear all chat threads"
                >
                  Clear Chats
                </button>
              )}
            </div>
          </div>

          {/* Saved Memory Toast */}
          {savedToast && (
            <div className="mx-4 mt-3 flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 animate-fade-in">
              <div className="flex items-center gap-2">
                <Brain className="h-4 w-4 text-emerald-600" />
                <span>{savedToast}</span>
              </div>
              <button
                type="button"
                onClick={() => setSavedToast(null)}
                className="text-emerald-600 hover:text-emerald-900"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Messages Scroll Area */}
          <div className="custom-scrollbar flex-1 overflow-y-auto px-4 py-5 sm:px-6">
            {!activeChat || activeChat.messages.length === 0 ? (
              <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center py-6 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-600 to-secondary-500 text-white shadow-lift">
                  <Sparkles className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-extrabold tracking-tight text-slate-900">
                  Smart Placement AI Assistant
                </h3>
                <p className="mt-2 max-w-lg text-sm text-slate-600">
                  Ask anything about eligible drives, interview prep, or your
                  profile. Just like ChatGPT,{' '}
                  <span className="font-semibold text-slate-800">
                    everything you type is automatically stored
                  </span>{' '}
                  in your chat history &amp; Memory.
                </p>

                <div className="mt-6 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {STARTER_PROMPTS.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => handleSend(item.prompt)}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-left transition hover:border-primary-300 hover:bg-primary-50/50"
                    >
                      <div className="text-xs font-bold text-primary-700">
                        {item.title}
                      </div>
                      <div className="mt-1 text-xs text-slate-600">
                        &ldquo;{item.prompt}&rdquo;
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mx-auto max-w-3xl space-y-5">
                {activeChat.messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  const isEditingThis = editingMsgId === msg.id;

                  return (
                    <div
                      key={msg.id}
                      className={`group flex gap-3 ${
                        isUser ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {!isUser && (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-secondary-500 text-white shadow-sm">
                          <Bot className="h-4 w-4" />
                        </div>
                      )}

                      <div
                        className={`max-w-[85%] space-y-1.5 ${
                          isUser ? 'items-end text-right' : 'flex-1'
                        }`}
                      >
                        <div
                          className={`rounded-2xl px-4 py-3 text-left ${
                            isUser
                              ? 'bg-primary-600 text-white shadow-sm'
                              : 'border border-slate-200/80 bg-slate-50/70 text-slate-800'
                          }`}
                        >
                          {isEditingThis ? (
                            <div className="space-y-2">
                              <textarea
                                value={editingMsgContent}
                                onChange={(e) =>
                                  setEditingMsgContent(e.target.value)
                                }
                                rows={3}
                                className="w-full rounded-lg bg-white/95 p-2 text-sm text-slate-900 focus:outline-none"
                              />
                              <div className="flex justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setEditingMsgId(null)}
                                  className="rounded-lg bg-white/20 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/30"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSaveEditedMessage(msg.id)}
                                  className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-primary-700 hover:bg-slate-100"
                                >
                                  Save &amp; Resend
                                </button>
                              </div>
                            </div>
                          ) : isUser ? (
                            <p className="whitespace-pre-wrap text-sm leading-relaxed">
                              {msg.content}
                            </p>
                          ) : (
                            <FormattedMessage content={msg.content} />
                          )}
                        </div>

                        {/* Message Footer & Actions */}
                        <div
                          className={`flex items-center gap-2 px-1 text-[11px] text-slate-400 ${
                            isUser ? 'justify-end' : 'justify-start'
                          }`}
                        >
                          <span>
                            {new Date(msg.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                            {msg.editedAt ? ' (edited)' : ''}
                          </span>

                          <button
                            type="button"
                            onClick={() => handleCopy(msg.id, msg.content)}
                            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                            title="Copy message"
                          >
                            {copiedId === msg.id ? (
                              <Check className="h-3 w-3 text-emerald-600" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </button>

                          {isUser && !isEditingThis && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMsgId(msg.id);
                                setEditingMsgContent(msg.content);
                              }}
                              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                              title="Edit & resend"
                            >
                              <Edit3 className="h-3 w-3" />
                            </button>
                          )}

                          {!isUser && (
                            <button
                              type="button"
                              onClick={() => handleRegenerate(msg.id)}
                              disabled={isGenerating}
                              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
                              title="Regenerate response"
                            >
                              <RefreshCw className="h-3 w-3" />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              const created = onAddMemory(
                                msg.content.slice(0, 220),
                                'Note',
                                activeChat.id
                              );
                              if (created) {
                                showToast('Saved snippet to Memory');
                              }
                            }}
                            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-primary-600"
                            title="Pin to Memory"
                          >
                            <BookmarkPlus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {isGenerating && (
                  <div className="flex gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-secondary-500 text-white shadow-sm">
                      <Bot className="h-4 w-4 animate-pulse" />
                    </div>
                    <div className="flex-1 rounded-2xl border border-slate-200/80 bg-slate-50/70 px-4 py-3">
                      {streamingContent ? (
                        <FormattedMessage content={streamingContent} />
                      ) : (
                        <div className="flex items-center gap-1.5 py-1 text-xs text-slate-500">
                          <span className="h-2 w-2 animate-bounce rounded-full bg-primary-500" />
                          <span
                            className="h-2 w-2 animate-bounce rounded-full bg-primary-500"
                            style={{ animationDelay: '0.15s' }}
                          />
                          <span
                            className="h-2 w-2 animate-bounce rounded-full bg-primary-500"
                            style={{ animationDelay: '0.3s' }}
                          />
                          <span className="ml-1">Thinking...</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Composer */}
          <div className="border-t border-slate-200/80 bg-white px-4 py-3 sm:px-6">
            <div className="mx-auto max-w-3xl">
              <div className="flex items-end gap-2 rounded-2xl border border-slate-300 bg-slate-50/70 p-2 shadow-xs focus-within:border-primary-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-primary-100">
                <textarea
                  ref={textareaRef}
                  value={chatDraft}
                  onChange={(e) => onChangeDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Message Smart Placement AI... (everything you type is stored)"
                  rows={1}
                  className="max-h-40 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
                />

                {isGenerating ? (
                  <button
                    type="button"
                    onClick={handleStopGenerating}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-white transition hover:bg-slate-700"
                    title="Stop generating"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSend()}
                    disabled={!chatDraft.trim()}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-600 text-white shadow-sm transition hover:bg-primary-500 disabled:cursor-not-allowed disabled:bg-slate-300"
                    title="Send message"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="mt-1.5 flex items-center justify-between px-1 text-[11px] text-slate-400">
                <span>
                  Draft &amp; chat history auto-saved in browser storage
                </span>
                <span>Enter to send • Shift+Enter for new line</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* AI Settings Modal */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-lift animate-scale-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Settings2 className="h-4 w-4 text-primary-600" />
                <h3 className="text-base font-extrabold text-slate-900">
                  AI Assistant Settings
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Assistant Engine
                </label>
                <select
                  value={draftSettings.provider}
                  onChange={(e) => {
                    const provider = e.target.value as AiProviderMode;
                    setDraftSettings((prev) => ({
                      ...prev,
                      provider,
                      model:
                        provider === 'openai'
                          ? 'gpt-4o-mini'
                          : provider === 'gemini'
                            ? 'gemini-2.5-flash'
                            : prev.model,
                    }));
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-primary-500 focus:outline-none"
                >
                  <option value="built-in">
                    Built-in Smart Placement AI (No API Key Needed)
                  </option>
                  <option value="gemini">Google Gemini API (Live LLM)</option>
                  <option value="openai">OpenAI API (Live LLM)</option>
                </select>
              </div>

              {draftSettings.provider !== 'built-in' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700">
                      API Key (stored only in your browser)
                    </label>
                    <input
                      type="password"
                      value={draftSettings.apiKey}
                      onChange={(e) =>
                        setDraftSettings((prev) => ({
                          ...prev,
                          apiKey: e.target.value,
                        }))
                      }
                      placeholder={
                        draftSettings.provider === 'gemini'
                          ? 'AIza...'
                          : 'sk-...'
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-primary-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700">
                      Model Name
                    </label>
                    <input
                      type="text"
                      value={draftSettings.model}
                      onChange={(e) =>
                        setDraftSettings((prev) => ({
                          ...prev,
                          model: e.target.value,
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-primary-500 focus:outline-none"
                    />
                  </div>
                </>
              )}

              <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <input
                  type="checkbox"
                  checked={draftSettings.autoSaveMemories}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({
                      ...prev,
                      autoSaveMemories: e.target.checked,
                    }))
                  }
                  className="mt-0.5 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-xs text-slate-700">
                  <strong className="block text-slate-900">
                    Auto-save ChatGPT-style Memories
                  </strong>
                  Automatically detect and store preferences, goals, or notes
                  you mention in chat.
                </span>
              </label>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeSettings(draftSettings);
                  setSettingsOpen(false);
                }}
                className="rounded-xl bg-primary-600 px-4 py-2 text-xs font-bold text-white hover:bg-primary-500"
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

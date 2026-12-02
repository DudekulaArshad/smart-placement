import { useMemo, useState } from 'react';
import { COMPANY_DRIVES } from '@/data/mockData';
import { usePlacementStore } from '@/hooks/usePlacementStore';
import { CompanyDrive } from '@/types/placement';
import { evaluateEligibility } from '@/utils/eligibility';
import { AiAssistant } from './components/AiAssistant';
import { ApplicationTracker } from './components/ApplicationTracker';
import { DriveDetailModal } from './components/DriveDetailModal';
import { DrivesExplorer } from './components/DrivesExplorer';
import { InterviewPrepHub } from './components/InterviewPrepHub';
import { Navbar, NavTab } from './components/Navbar';
import { OverviewDashboard } from './components/OverviewDashboard';
import { ProfileEditor } from './components/ProfileEditor';

export function App() {
  const {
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
    deleteMemory,
    clearMemories,
    aiSettings,
    setAiSettings,
    chatDraft,
    setChatDraft,
    resetDemoData,
  } = usePlacementStore();

  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [selectedDrive, setSelectedDrive] = useState<CompanyDrive | null>(null);

  const drivesWithEligibility = useMemo(
    () =>
      COMPANY_DRIVES.map((drive) => ({
        drive,
        eligibility: evaluateEligibility(profile, drive),
      })),
    [profile]
  );

  const eligibleCount = useMemo(
    () => drivesWithEligibility.filter((d) => d.eligibility.isEligible).length,
    [drivesWithEligibility]
  );

  const activeAppCount = useMemo(
    () =>
      applications.filter(
        (a) => a.status !== 'Saved' && a.status !== 'Rejected'
      ).length,
    [applications]
  );

  const storedChatsCount = useMemo(
    () => chatSessions.filter((s) => s.messages.length > 0).length,
    [chatSessions]
  );

  const selectedDriveEntry = useMemo(() => {
    if (!selectedDrive) return null;
    return (
      drivesWithEligibility.find((d) => d.drive.id === selectedDrive.id) ?? null
    );
  }, [selectedDrive, drivesWithEligibility]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        profile={profile}
        eligibleCount={eligibleCount}
        totalDrivesCount={COMPANY_DRIVES.length}
        activeAppCount={activeAppCount}
        storedChatsCount={storedChatsCount}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {activeTab === 'overview' && (
          <OverviewDashboard
            profile={profile}
            drivesWithEligibility={drivesWithEligibility}
            applications={applications}
            completedTopics={completedTopics}
            onNavigate={setActiveTab}
            onSelectDrive={setSelectedDrive}
          />
        )}

        {activeTab === 'drives' && (
          <DrivesExplorer
            drivesWithEligibility={drivesWithEligibility}
            applications={applications}
            onSelectDrive={setSelectedDrive}
            onUpdateStatus={(companyId, status) =>
              upsertApplication(companyId, status)
            }
          />
        )}

        {activeTab === 'tracker' && (
          <ApplicationTracker
            applications={applications}
            drives={COMPANY_DRIVES}
            onUpdateApplication={upsertApplication}
            onRemoveApplication={removeApplication}
            onSelectDrive={setSelectedDrive}
          />
        )}

        {activeTab === 'prep' && (
          <InterviewPrepHub
            completedTopics={completedTopics}
            bookmarkedQuestions={bookmarkedQuestions}
            onToggleTopic={toggleTopicCompleted}
            onToggleBookmark={toggleQuestionBookmark}
          />
        )}

        {activeTab === 'assistant' && (
          <AiAssistant
            profile={profile}
            drivesWithEligibility={drivesWithEligibility}
            applications={applications}
            completedTopics={completedTopics}
            bookmarkedQuestions={bookmarkedQuestions}
            chatSessions={chatSessions}
            activeChatId={activeChatId}
            onSelectChat={setActiveChatId}
            onCreateNewChat={createNewChat}
            onRenameChat={renameChat}
            onTogglePinChat={togglePinChat}
            onDeleteChat={deleteChat}
            onClearAllChats={clearAllChats}
            onAddMessage={addChatMessage}
            onUpdateMessage={updateChatMessage}
            onRemoveMessagesAfter={removeMessagesAfter}
            memories={memories}
            onAddMemory={addMemory}
            onDeleteMemory={deleteMemory}
            onClearMemories={clearMemories}
            aiSettings={aiSettings}
            onChangeSettings={setAiSettings}
            chatDraft={chatDraft}
            onChangeDraft={setChatDraft}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileEditor
            profile={profile}
            onChangeProfile={setProfile}
            drivesWithEligibility={drivesWithEligibility}
            onResetDemo={resetDemoData}
          />
        )}
      </main>

      {selectedDriveEntry && (
        <DriveDetailModal
          drive={selectedDriveEntry.drive}
          eligibility={selectedDriveEntry.eligibility}
          application={applications.find(
            (a) => a.companyId === selectedDriveEntry.drive.id
          )}
          onClose={() => setSelectedDrive(null)}
          onUpdateStatus={(companyId, status) =>
            upsertApplication(companyId, status)
          }
        />
      )}
    </div>
  );
}

export default App;

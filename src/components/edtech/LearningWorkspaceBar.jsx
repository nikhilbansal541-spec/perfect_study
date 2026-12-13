import {
  Bot,
  Calendar,
  Flame,
  LayoutDashboard,
  MessageSquare,
  Sparkles,
  Target,
} from 'lucide-react';
import { useLearning } from '../../context/LearningContext.jsx';
import { NotificationsDrawer } from './NotificationsDrawer.jsx';

const WORKSPACE_TABS = [
  { page: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { page: 'planner', label: 'Planner & Notes', icon: Calendar },
  { page: 'practice', label: 'Practice & Quizzes', icon: Target },
  { page: 'community', label: 'Community', icon: MessageSquare },
  { page: 'ai-tutor', label: 'AI Study Assistant', icon: Bot },
];

export function LearningWorkspaceBar({ currentPage, onNavigate }) {
  const { state, currentRank } = useLearning();

  return (
    <div className="edtech-subbar" role="region" aria-label="Learning Workspace">
      <div className="edtech-subbar-inner">
        <div className="edtech-subnav-links">
          {WORKSPACE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = currentPage === tab.page;
            return (
              <button
                key={tab.page}
                type="button"
                className={`edtech-subnav-btn ${active ? 'active' : ''}`}
                onClick={() => onNavigate(tab.page)}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="edtech-subbar-stats">
          <span className="edtech-stat-chip" title="Current Learning Streak">
            <span className="edtech-streak-flame text-amber-600">
              <Flame size={14} />
            </span>
            {state.streakDays}d
          </span>
          <span className="edtech-stat-chip" title={`Rank: ${currentRank.name}`}>
            <Sparkles size={14} style={{ color: 'var(--accent)' }} />
            {state.xp} XP
          </span>
          <NotificationsDrawer />
        </div>
      </div>
    </div>
  );
}

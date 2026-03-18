import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Search, Plus, Trash2, GraduationCap, X, LogOut, User, Lock,
  Download, AlertCircle, TrendingUp, Award, Users,
  Mic, CreditCard, Sliders, BarChart3, Mail,
  Phone, MapPin, Camera, Printer, Keyboard,
  Moon, Sun, Filter, ArrowUpDown, ChevronRight,
  CheckSquare, Square, RotateCcw, Activity, GitCompare,
  Eye, Calendar, Clock, Shield, BookOpen, Target, XCircle,
  ArrowUp, ArrowDown, PieChart, List, Grid,
  Flame, Star, Zap, Trophy, Heart, ThumbsUp,
  CheckCircle, XOctagon, AlertTriangle, MessageSquare,
  Bell, Send, UserCheck, Bookmark, TrendingDown,
  Coffee, Sunrise, Brain, Lightbulb, Megaphone, Check
} from 'lucide-react';
import './App.css';
import { checkOllamaStatus, generateStudentInsights, generateTeacherInsights } from './ollamaService';

// =============================================
// GAMIFICATION CONFIG
// =============================================
const LEVELS = Array.from({ length: 20 }, (_, i) => ({
  level: i + 1,
  title: [
    'Newcomer', 'Learner', 'Explorer', 'Achiever', 'Scholar',
    'Apprentice', 'Specialist', 'Expert', 'Master', 'Sage',
    'Prodigy', 'Virtuoso', 'Luminary', 'Champion', 'Legend',
    'Titan', 'Mythic', 'Transcendent', 'Immortal', 'Valedictorian'
  ][i],
  xpRequired: (i + 1) * 500,
  color: `hsl(${(i * 18)}, 70%, 50%)`
}));

const BADGES = [
  { id: 'perfect_attendance', name: 'Perfect Attendance', icon: '🎯', desc: '100% attendance for a month', xp: 200 },
  { id: 'honor_roll', name: 'Honor Roll', icon: '📜', desc: 'GPA above 3.5', xp: 300 },
  { id: 'streak_7', name: 'Week Warrior', icon: '🔥', desc: '7-day attendance streak', xp: 100 },
  { id: 'streak_30', name: 'Monthly Master', icon: '⚡', desc: '30-day attendance streak', xp: 500 },
  { id: 'first_a', name: 'First A+', icon: '⭐', desc: 'Score 95%+ on any assignment', xp: 150 },
  { id: 'helper', name: 'Peer Helper', icon: '🤝', desc: 'Help 3 students as tutor', xp: 250 },
  { id: 'early_bird', name: 'Early Bird', icon: '🌅', desc: 'Submit 5 assignments early', xp: 100 },
  { id: 'comeback', name: 'Comeback Kid', icon: '💪', desc: 'Improve GPA by 0.5+', xp: 400 },
  { id: 'bookworm', name: 'Bookworm', icon: '📚', desc: 'Complete all readings', xp: 150 },
  { id: 'team_player', name: 'Team Player', icon: '👥', desc: 'Join 3 study groups', xp: 100 },
  { id: 'goal_setter', name: 'Goal Setter', icon: '🎯', desc: 'Set and achieve 3 goals', xp: 200 },
  { id: 'perfect_score', name: 'Perfect Score', icon: '💯', desc: 'Score 100% on an exam', xp: 350 }
];

const WEEKLY_CHALLENGES = [
  { id: 'attend_all', title: 'Perfect Week', desc: 'Attend all classes this week', xpReward: 150, icon: '📅' },
  { id: 'help_peer', title: 'Pay It Forward', desc: 'Help a classmate with a topic', xpReward: 100, icon: '🤝' },
  { id: 'study_group', title: 'Study Squad', desc: 'Form or join a study group', xpReward: 75, icon: '👥' },
  { id: 'extra_reading', title: 'Deep Dive', desc: 'Complete extra reading material', xpReward: 100, icon: '📖' },
  { id: 'office_hours', title: 'Seeker', desc: 'Attend office hours', xpReward: 80, icon: '🏫' },
  { id: 'early_submit', title: 'Ahead of Time', desc: 'Submit an assignment early', xpReward: 60, icon: '⏰' }
];

// =============================================
// SUGGESTION ENGINE
// =============================================
const generateStudentSuggestions = (student) => {
  const suggestions = [];

  if (student.gpa < 2.5) {
    suggestions.push({
      type: 'critical', icon: '🚨', title: 'Academic Alert',
      text: 'Your GPA is below 2.5. Schedule an advisor meeting immediately.',
      action: 'Book advisor appointment'
    });
  }

  if (student.attendance < 75) {
    suggestions.push({
      type: 'critical', icon: '⚠️', title: 'Attendance Warning',
      text: `Your attendance is ${student.attendance}%. Consistent attendance correlates with 23% better grades.`,
      action: 'Set attendance reminders'
    });
  }

  if (student.grades) {
    const weakSubjects = Object.entries(student.grades).filter(([, g]) => g < 70);
    if (weakSubjects.length > 0) {
      suggestions.push({
        type: 'warning', icon: '📚', title: 'Focus Areas',
        text: `You need improvement in: ${weakSubjects.map(([s]) => s).join(', ')}. Consider tutoring or study groups.`,
        action: 'Find a tutor'
      });
    }

    const strongSubjects = Object.entries(student.grades).filter(([, g]) => g >= 90);
    if (strongSubjects.length > 0) {
      suggestions.push({
        type: 'success', icon: '🌟', title: 'Your Strengths',
        text: `Excellent in: ${strongSubjects.map(([s]) => s).join(', ')}. Consider becoming a peer tutor!`,
        action: 'Apply as tutor'
      });
    }
  }

  if (student.gpa >= 3.0 && student.gpa < 3.5) {
    suggestions.push({
      type: 'info', icon: '📈', title: 'Close to Honor Roll',
      text: `You're ${(3.5 - student.gpa).toFixed(2)} points away from Honor Roll. Small improvements can get you there!`,
      action: 'View improvement plan'
    });
  }

  if (student.streak >= 7) {
    suggestions.push({
      type: 'success', icon: '🔥', title: 'Streak Going Strong!',
      text: `${student.streak}-day streak! Keep it up to earn bonus XP and the Monthly Master badge.`,
      action: null
    });
  }

  if (student.credits < 30) {
    suggestions.push({
      type: 'info', icon: '📋', title: 'Course Planning',
      text: 'Consider meeting with your advisor to plan your course load for next semester.',
      action: 'Schedule meeting'
    });
  }

  const creditProgress = (student.credits / 120) * 100;
  if (creditProgress > 50 && creditProgress < 75) {
    suggestions.push({
      type: 'info', icon: '🎓', title: 'Graduation Path',
      text: `You're ${Math.round(creditProgress)}% through your degree. Stay on track with consistent enrollment.`,
      action: 'View degree audit'
    });
  }

  if (suggestions.length === 0) {
    suggestions.push({
      type: 'success', icon: '✨', title: 'Great Job!',
      text: "You're performing well across all areas. Keep up the excellent work!",
      action: null
    });
  }

  return suggestions;
};

const generateTeacherSuggestions = (students) => {
  const suggestions = [];

  const atRisk = students.filter(s => s.gpa < 2.5 || s.attendance < 70);
  if (atRisk.length > 0) {
    suggestions.push({
      type: 'critical', icon: '🚨', title: `${atRisk.length} At-Risk Student${atRisk.length > 1 ? 's' : ''}`,
      text: `${atRisk.map(s => s.name).join(', ')} need${atRisk.length === 1 ? 's' : ''} immediate intervention.`,
      action: 'View at-risk students', students: atRisk
    });
  }

  const declining = students.filter(s => s.gpaTrend === 'declining');
  if (declining.length > 0) {
    suggestions.push({
      type: 'warning', icon: '📉', title: 'Declining Performance Detected',
      text: `${declining.length} student${declining.length > 1 ? 's show' : ' shows'} declining GPA trends. Consider 1-on-1 check-ins.`,
      action: 'Schedule check-ins', students: declining
    });
  }

  const avgAttendance = students.length > 0
    ? Math.round(students.reduce((a, c) => a + c.attendance, 0) / students.length) : 0;
  if (avgAttendance < 85) {
    suggestions.push({
      type: 'warning', icon: '📅', title: 'Class Attendance Below Target',
      text: `Average attendance is ${avgAttendance}%. Consider engaging activities or schedule adjustments.`,
      action: 'View attendance report'
    });
  }

  const topStudents = students.filter(s => s.gpa >= 3.8);
  if (topStudents.length > 0) {
    suggestions.push({
      type: 'success', icon: '🌟', title: 'Potential Peer Tutors',
      text: `${topStudents.map(s => s.name).join(', ')} could mentor struggling students.`,
      action: 'Set up peer tutoring', students: topStudents
    });
  }

  if (students.length > 0) {
    const gradeSpread = Math.max(...students.map(s => s.gpa)) - Math.min(...students.map(s => s.gpa));
    if (gradeSpread > 1.5) {
      suggestions.push({
        type: 'info', icon: '📊', title: 'Wide Performance Gap',
        text: `GPA spread of ${gradeSpread.toFixed(1)} points detected. Consider differentiated instruction.`,
        action: 'View analytics'
      });
    }
  }

  const lowEngagement = students.filter(s => s.attendance < 80 && s.gpa > 3.0);
  if (lowEngagement.length > 0) {
    suggestions.push({
      type: 'info', icon: '💡', title: 'Capable But Disengaged',
      text: `${lowEngagement.map(s => s.name).join(', ')} have good grades but low attendance. They might be bored—consider advanced materials.`,
      action: 'Plan enrichment'
    });
  }

  return suggestions;
};

const findPeerMatches = (student, allStudents) => {
  if (!student.grades) return [];
  const weakSubjects = Object.entries(student.grades).filter(([, g]) => g < 75).map(([s]) => s);
  const matches = [];
  allStudents.forEach(other => {
    if (other.id === student.id || !other.grades) return;
    const canHelp = weakSubjects.filter(sub => other.grades[sub] && other.grades[sub] >= 85);
    if (canHelp.length > 0) {
      matches.push({ student: other, subjects: canHelp });
    }
  });
  return matches.slice(0, 3);
};

// =============================================
// INITIAL DATA
// =============================================
const INITIAL_STUDENTS = [
  {
    id: 1, name: "Sarah Jenkins", major: "Computer Science", gpa: 3.8,
    email: "sarah.jenkins@university.edu", phone: "+1 (555) 123-4567",
    status: "Active", attendance: 94, currentGrade: 88, credits: 45,
    address: "123 Campus Drive, Boston MA", enrollmentDate: "2022-09-01",
    studentId: "CS2022001", year: "Junior",
    grades: { "Data Structures": 92, "Algorithms": 85, "Calculus II": 88, "Physics": 90 },
    xp: 2800, streak: 12, badges: ['honor_roll', 'streak_7'], goals: ['Maintain 3.8+ GPA'],
    attendanceHistory: {}, gpaTrend: 'stable'
  },
  {
    id: 2, name: "Michael Chen", major: "Data Science", gpa: 3.6,
    email: "m.chen@university.edu", phone: "+1 (555) 234-5678",
    status: "Active", attendance: 91, currentGrade: 85, credits: 48,
    address: "456 University Ave, Boston MA", enrollmentDate: "2022-09-01",
    studentId: "DS2022002", year: "Junior",
    grades: { "Statistics": 88, "Machine Learning": 82, "Linear Algebra": 86, "Python": 90 },
    xp: 2200, streak: 5, badges: ['honor_roll'], goals: [],
    attendanceHistory: {}, gpaTrend: 'improving'
  },
  {
    id: 3, name: "Jessica Wu", major: "AI/Machine Learning", gpa: 3.95,
    email: "jess.wu@university.edu", phone: "+1 (555) 345-6789",
    status: "Active", attendance: 98, currentGrade: 96, credits: 72,
    address: "789 Scholar Lane, Boston MA", enrollmentDate: "2021-09-01",
    studentId: "AI2021003", year: "Senior",
    grades: { "Deep Learning": 98, "NLP": 95, "Computer Vision": 94, "Research Methods": 97 },
    xp: 5200, streak: 28, badges: ['honor_roll', 'streak_7', 'streak_30', 'first_a', 'perfect_attendance', 'bookworm'],
    goals: ['Graduate with honors', 'Publish research paper'],
    attendanceHistory: {}, gpaTrend: 'stable'
  },
  {
    id: 4, name: "Alex Rodriguez", major: "Cyber Security", gpa: 2.4,
    email: "alex.r@university.edu", phone: "+1 (555) 456-7890",
    status: "At Risk", attendance: 68, currentGrade: 62, credits: 28,
    address: "321 College Rd, Boston MA", enrollmentDate: "2023-01-15",
    studentId: "CS2023004", year: "Sophomore",
    grades: { "Network Security": 65, "Cryptography": 58, "Operating Systems": 60, "Ethics": 72 },
    xp: 600, streak: 0, badges: [], goals: [],
    attendanceHistory: {}, gpaTrend: 'declining'
  },
  {
    id: 5, name: "Emma Thompson", major: "UX Design", gpa: 3.7,
    email: "emma.t@university.edu", phone: "+1 (555) 567-8901",
    status: "Active", attendance: 92, currentGrade: 87, credits: 52,
    address: "654 Innovation St, Boston MA", enrollmentDate: "2022-01-10",
    studentId: "UX2022005", year: "Junior",
    grades: { "UI Design": 90, "User Research": 88, "Prototyping": 85, "Typography": 86 },
    xp: 2500, streak: 8, badges: ['honor_roll', 'streak_7', 'early_bird'], goals: ['Build portfolio'],
    attendanceHistory: {}, gpaTrend: 'improving'
  },
  {
    id: 6, name: "David Park", major: "Software Engineering", gpa: 3.85,
    email: "david.park@university.edu", phone: "+1 (555) 678-9012",
    status: "Active", attendance: 96, currentGrade: 93, credits: 68,
    address: "987 Tech Blvd, Boston MA", enrollmentDate: "2021-09-01",
    studentId: "SE2021006", year: "Senior",
    grades: { "Software Architecture": 95, "DevOps": 92, "Databases": 90, "Agile Methods": 94 },
    xp: 4100, streak: 15, badges: ['honor_roll', 'streak_7', 'first_a', 'helper'], goals: ['Get internship'],
    attendanceHistory: {}, gpaTrend: 'stable'
  },
  {
    id: 7, name: "Olivia Martinez", major: "Computer Science", gpa: 3.3,
    email: "olivia.m@university.edu", phone: "+1 (555) 789-0123",
    status: "Active", attendance: 88, currentGrade: 80, credits: 32,
    address: "147 Academy Pl, Boston MA", enrollmentDate: "2023-09-01",
    studentId: "CS2023007", year: "Sophomore",
    grades: { "Intro to CS": 82, "Discrete Math": 78, "Web Dev": 84, "Data Structures": 76 },
    xp: 1400, streak: 3, badges: ['early_bird'], goals: ['Improve math grades'],
    attendanceHistory: {}, gpaTrend: 'stable'
  },
  {
    id: 8, name: "James Wilson", major: "Data Science", gpa: 3.9,
    email: "j.wilson@university.edu", phone: "+1 (555) 890-1234",
    status: "Graduated", attendance: 95, currentGrade: 94, credits: 120,
    address: "258 Graduate Way, Boston MA", enrollmentDate: "2020-09-01",
    studentId: "DS2020008", year: "Alumni",
    grades: { "Capstone": 96, "Big Data": 93, "Analytics": 94, "Thesis": 95 },
    xp: 8500, streak: 0, badges: ['honor_roll', 'streak_30', 'perfect_attendance', 'first_a', 'helper', 'perfect_score', 'goal_setter'],
    goals: [], attendanceHistory: {}, gpaTrend: 'stable'
  }
];

const MAJORS = ["Computer Science", "Data Science", "AI/Machine Learning", "Cyber Security", "UX Design", "Software Engineering"];
const YEARS = ["Freshman", "Sophomore", "Junior", "Senior", "Alumni"];
const STATUSES = ["Active", "At Risk", "Graduated"];
const ATTENDANCE_TYPES = ['present', 'absent', 'late', 'excused'];

const App = () => {
  // === STATE ===
  const [userRole, setUserRole] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [students, setStudents] = useState(() => {
    const saved = localStorage.getItem('edumanage_v2_students');
    return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isIdCardOpen, setIsIdCardOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [notification, setNotification] = useState(null);
  const [gpaSimScore, setGpaSimScore] = useState(85);
  const [newStudent, setNewStudent] = useState({
    name: '', major: '', gpa: '', email: '', phone: '', address: '', year: 'Freshman'
  });

  // Dark mode
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('edumanage_dark');
    if (saved !== null) return JSON.parse(saved);
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Filters & Sort
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ major: '', status: '', year: '', gpaMin: 0, gpaMax: 4 });
  const [sortBy, setSortBy] = useState({ field: 'name', direction: 'asc' });
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [detailStudent, setDetailStudent] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [showCharts, setShowCharts] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [compareStudents, setCompareStudents] = useState([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  // Activity Log
  const [activityLog, setActivityLog] = useState([]);
  const [showActivityLog, setShowActivityLog] = useState(false);

  // GAMIFICATION
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showBadges, setShowBadges] = useState(false);
  const [showChallenges, setShowChallenges] = useState(false);
  const [achievementPopup, setAchievementPopup] = useState(null);

  // TEACHER
  const [teacherTab, setTeacherTab] = useState('overview');
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceMarks, setAttendanceMarks] = useState({});
  const [announcements, setAnnouncements] = useState([
    { id: 1, text: 'Midterm exams start next Monday. Check your schedules!', date: '2024-12-01', author: 'Prof. Smith' },
    { id: 2, text: 'Study group signups are now open in the student portal.', date: '2024-11-28', author: 'Prof. Smith' }
  ]);
  const [newAnnouncement, setNewAnnouncement] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(true);

  // STUDENT GOALS
  const [newGoal, setNewGoal] = useState('');
  const [showGoalInput, setShowGoalInput] = useState(false);

  // AI INSIGHTS (OLLAMA)
  const [ollamaAvailable, setOllamaAvailable] = useState(false);
  const [aiTeacherInsights, setAiTeacherInsights] = useState(null);
  const [aiStudentInsights, setAiStudentInsights] = useState({});
  const [aiInsightsLoading, setAiInsightsLoading] = useState(false);
  const [aiDetailInsights, setAiDetailInsights] = useState(null);
  const [aiDetailLoading, setAiDetailLoading] = useState(false);

  const searchInputRef = useRef(null);

  // === PERSISTENCE ===
  useEffect(() => {
    localStorage.setItem('edumanage_v2_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('edumanage_dark', JSON.stringify(darkMode));
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  // === CHECK OLLAMA STATUS ===
  useEffect(() => {
    checkOllamaStatus().then(setOllamaAvailable);
  }, []);

  // === HELPERS ===
  const logActivity = useCallback((action, detail) => {
    setActivityLog(prev => [{ id: Date.now(), action, detail, timestamp: new Date().toLocaleString() }, ...prev].slice(0, 50));
  }, []);

  const showNotif = useCallback((message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3500);
  }, []);

  // === AI INSIGHT GENERATORS ===
  const handleGenerateStudentAI = async (student) => {
    const key = student.id;
    setAiInsightsLoading(true);
    try {
      const insights = await generateStudentInsights(student);
      setAiStudentInsights(prev => ({ ...prev, [key]: insights }));
      showNotif('AI insights generated!', 'success');
    } catch (err) {
      console.error('Ollama student insights error:', err);
      showNotif('AI unavailable — showing rule-based insights', 'warning');
    } finally {
      setAiInsightsLoading(false);
    }
  };

  const handleGenerateTeacherAI = async (activeStudents) => {
    setAiInsightsLoading(true);
    try {
      const insights = await generateTeacherInsights(activeStudents);
      setAiTeacherInsights(insights);
      showNotif('AI class insights generated!', 'success');
    } catch (err) {
      console.error('Ollama teacher insights error:', err);
      showNotif('AI unavailable — showing rule-based insights', 'warning');
    } finally {
      setAiInsightsLoading(false);
    }
  };

  const handleGenerateDetailAI = async (student) => {
    setAiDetailLoading(true);
    try {
      const insights = await generateStudentInsights(student);
      setAiDetailInsights(insights);
    } catch {
      showNotif('AI unavailable for this student', 'warning');
    } finally {
      setAiDetailLoading(false);
    }
  };

  const getLevel = (xp) => {
    let lvl = LEVELS[0];
    for (const l of LEVELS) {
      if (xp >= l.xpRequired) lvl = l;
      else break;
    }
    return lvl;
  };

  const getNextLevel = (xp) => {
    for (const l of LEVELS) {
      if (xp < l.xpRequired) return l;
    }
    return LEVELS[LEVELS.length - 1];
  };

  const awardXP = useCallback((studentId, amount, reason) => {
    setStudents(prev => prev.map(s => {
      if (s.id !== studentId) return s;
      const newXP = (s.xp || 0) + amount;
      const oldLevel = getLevel(s.xp || 0);
      const newLevel = getLevel(newXP);
      if (newLevel.level > oldLevel.level) {
        setAchievementPopup({ type: 'level', title: `Level ${newLevel.level}!`, subtitle: newLevel.title, icon: '🎉' });
        setTimeout(() => setAchievementPopup(null), 4000);
      }
      return { ...s, xp: newXP };
    }));
    logActivity('XP Awarded', `+${amount} XP to student: ${reason}`);
  }, [logActivity]);

  const awardBadge = useCallback((studentId, badgeId) => {
    const badge = BADGES.find(b => b.id === badgeId);
    if (!badge) return;
    setStudents(prev => prev.map(s => {
      if (s.id !== studentId) return s;
      if ((s.badges || []).includes(badgeId)) return s;
      setAchievementPopup({ type: 'badge', title: 'Badge Earned!', subtitle: badge.name, icon: badge.icon });
      setTimeout(() => setAchievementPopup(null), 4000);
      return { ...s, badges: [...(s.badges || []), badgeId], xp: (s.xp || 0) + badge.xp };
    }));
    logActivity('Badge Awarded', `${badge.name} badge`);
  }, [logActivity]);

  // === LOGIN ===
  const handleLogin = (role, id = null) => {
    setUserRole(role);
    if (id) setCurrentUserId(id);
    showNotif(`Welcome, ${role === 'admin' ? 'Administrator' : role === 'teacher' ? 'Professor' : 'Student'}!`);
    logActivity('Login', `${role} logged in`);
    if (role === 'student' && id) {
      awardXP(id, 10, 'Daily login');
    }
  };

  const handleLogout = () => {
    setUserRole(null); setCurrentUserId(null); setSearchTerm("");
    setSelectedIds(new Set()); setDetailStudent(null);
    setCompareMode(false); setCompareStudents([]);
    setTeacherTab('overview');
    showNotif("You've been logged out", 'info');
  };

  // === VOICE SEARCH ===
  const handleVoiceSearch = () => {
    setIsVoiceActive(true);
    showNotif("Listening for voice input...", 'info');
    setTimeout(() => {
      const terms = ['Sarah', 'Computer Science', 'Active', 'At Risk', 'Data Science'];
      const term = terms[Math.floor(Math.random() * terms.length)];
      setSearchTerm(term);
      setIsVoiceActive(false);
      showNotif(`Found results for: "${term}"`);
    }, 2000);
  };

  // === CSV EXPORT ===
  const handleExportCSV = (subset = null) => {
    const data = subset || students;
    const headers = ['Student ID', 'Name', 'Major', 'GPA', 'Status', 'Attendance', 'Email', 'Year', 'XP', 'Level'];
    const rows = data.map(s => [
      s.studentId, s.name, s.major, s.gpa, s.status,
      `${s.attendance}%`, s.email, s.year, s.xp || 0, getLevel(s.xp || 0).title
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `students_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    showNotif(`Exported ${data.length} records!`);
    logActivity('Export', `${data.length} records exported`);
  };

  // === STUDENT CRUD ===
  const handleAddStudent = (e) => {
    e.preventDefault();
    const student = {
      ...newStudent, id: Date.now(), gpa: parseFloat(newStudent.gpa),
      status: "Active", attendance: 100, currentGrade: 85, credits: 0,
      enrollmentDate: new Date().toISOString().split('T')[0],
      studentId: `NEW${Date.now().toString().slice(-6)}`,
      grades: {}, xp: 0, streak: 0, badges: [], goals: [],
      attendanceHistory: {}, gpaTrend: 'stable'
    };
    setStudents(prev => [...prev, student]);
    setIsModalOpen(false);
    setNewStudent({ name: '', major: '', gpa: '', email: '', phone: '', address: '', year: 'Freshman' });
    showNotif("Student created successfully!");
    logActivity('Create', `Added: ${student.name}`);
  };

  const handleDelete = useCallback((id) => {
    const student = students.find(s => s.id === id);
    if (!student || !window.confirm(`Remove ${student.name}?`)) return;
    setStudents(prev => prev.filter(s => s.id !== id));
    showNotif(`${student.name} removed`, 'warning');
    logActivity('Delete', `Removed: ${student.name}`);
  }, [students, showNotif, logActivity]);

  // === ATTENDANCE (TEACHER) ===
  const handleMarkAttendance = (studentId, type) => {
    setAttendanceMarks(prev => ({ ...prev, [studentId]: type }));
  };

  const handleSaveAttendance = () => {
    const marks = { ...attendanceMarks };
    const date = attendanceDate;
    setStudents(prev => prev.map(s => {
      if (!marks[s.id]) return s;
      const history = { ...(s.attendanceHistory || {}), [date]: marks[s.id] };
      const totalDays = Object.keys(history).length;
      const presentDays = Object.values(history).filter(v => v === 'present' || v === 'late').length;
      const newAttendance = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : s.attendance;

      let newStreak = s.streak || 0;
      if (marks[s.id] === 'present') {
        newStreak += 1;
      } else if (marks[s.id] === 'absent') {
        newStreak = 0;
      }

      let newStatus = s.status;
      if (newAttendance < 70 || s.gpa < 2.5) newStatus = 'At Risk';
      else if (s.status === 'At Risk' && newAttendance >= 70 && s.gpa >= 2.5) newStatus = 'Active';

      return {
        ...s, attendanceHistory: history, attendance: newAttendance,
        streak: newStreak, status: newStatus
      };
    }));

    // Award XP for present students
    Object.entries(marks).forEach(([id, type]) => {
      if (type === 'present') awardXP(parseInt(id), 15, 'Attendance');
    });

    // Check for streak badges
    students.forEach(s => {
      if (marks[s.id] === 'present') {
        const newStreak = (s.streak || 0) + 1;
        if (newStreak >= 7 && !(s.badges || []).includes('streak_7')) {
          awardBadge(s.id, 'streak_7');
        }
        if (newStreak >= 30 && !(s.badges || []).includes('streak_30')) {
          awardBadge(s.id, 'streak_30');
        }
      }
    });

    setAttendanceMarks({});
    showNotif(`Attendance saved for ${Object.keys(marks).length} students!`);
    logActivity('Attendance', `Marked attendance for ${date}`);
  };

  // === ANNOUNCEMENTS ===
  const handlePostAnnouncement = () => {
    if (!newAnnouncement.trim()) return;
    setAnnouncements(prev => [{
      id: Date.now(), text: newAnnouncement,
      date: new Date().toISOString().split('T')[0], author: 'Professor'
    }, ...prev]);
    setNewAnnouncement('');
    showNotif('Announcement posted!');
    logActivity('Announcement', 'New announcement posted');
  };

  // === STUDENT GOALS ===
  const handleAddGoal = (studentId) => {
    if (!newGoal.trim()) return;
    setStudents(prev => prev.map(s =>
      s.id === studentId ? { ...s, goals: [...(s.goals || []), newGoal] } : s
    ));
    setNewGoal('');
    setShowGoalInput(false);
    awardXP(studentId, 25, 'Set a new goal');
    showNotif('Goal added! +25 XP');
  };

  const handleCompleteGoal = (studentId, goalIndex) => {
    setStudents(prev => prev.map(s => {
      if (s.id !== studentId) return s;
      const goals = [...(s.goals || [])];
      goals.splice(goalIndex, 1);
      return { ...s, goals };
    }));
    awardXP(studentId, 100, 'Completed a goal');
    showNotif('Goal completed! +100 XP 🎉');
    const s = students.find(st => st.id === studentId);
    const completedGoals = 3 - ((s?.goals?.length || 0) - 1);
    if (completedGoals >= 3 && !(s?.badges || []).includes('goal_setter')) {
      awardBadge(studentId, 'goal_setter');
    }
  };

  // === COMPARE ===
  const toggleCompare = (student) => {
    setCompareStudents(prev => {
      const exists = prev.find(s => s.id === student.id);
      if (exists) return prev.filter(s => s.id !== student.id);
      if (prev.length >= 2) return [prev[1], student];
      return [...prev, student];
    });
  };

  useEffect(() => {
    if (compareStudents.length === 2) setShowCompareModal(true);
  }, [compareStudents]);

  // === BULK ===
  const toggleSelect = (id) => {
    setSelectedIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  };

  const handleBulkDelete = () => {
    if (!window.confirm(`Delete ${selectedIds.size} students?`)) return;
    setStudents(prev => prev.filter(s => !selectedIds.has(s.id)));
    showNotif(`Removed ${selectedIds.size} students`, 'warning');
    logActivity('Bulk Delete', `Removed ${selectedIds.size} students`);
    setSelectedIds(new Set());
  };

  // === GPA SIM ===
  const calculateSimulatedGPA = (gpa, score) => (gpa * 0.8 + (score / 25) * 0.2).toFixed(2);

  // === KEYBOARD ===
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); searchInputRef.current?.focus(); }
      if ((e.metaKey || e.ctrlKey) && e.key === 'n' && (userRole === 'admin' || userRole === 'teacher')) { e.preventDefault(); setIsModalOpen(true); }
      if ((e.metaKey || e.ctrlKey) && e.key === 'd') { e.preventDefault(); setDarkMode(d => !d); }
      if (e.key === 'Escape') { setDetailStudent(null); setIsModalOpen(false); setIsIdCardOpen(false); setShowCompareModal(false); setShowActivityLog(false); setShowCharts(false); setShowLeaderboard(false); setShowBadges(false); setShowChallenges(false); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [userRole]);

  // === FILTERING & SORTING ===
  const filteredStudents = useMemo(() => {
    let result = students.filter(s => {
      const search = s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.major.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.studentId.toLowerCase().includes(searchTerm.toLowerCase());
      return search &&
        (!filters.major || s.major === filters.major) &&
        (!filters.status || s.status === filters.status) &&
        (!filters.year || s.year === filters.year) &&
        s.gpa >= filters.gpaMin && s.gpa <= filters.gpaMax;
    });
    result.sort((a, b) => {
      let aV = a[sortBy.field], bV = b[sortBy.field];
      if (typeof aV === 'string') { aV = aV.toLowerCase(); bV = bV.toLowerCase(); }
      if (aV < bV) return sortBy.direction === 'asc' ? -1 : 1;
      if (aV > bV) return sortBy.direction === 'asc' ? 1 : -1;
      return 0;
    });
    return result;
  }, [students, searchTerm, filters, sortBy]);

  const activeFilterCount = useMemo(() => {
    let c = 0;
    if (filters.major) c++; if (filters.status) c++; if (filters.year) c++;
    if (filters.gpaMin > 0 || filters.gpaMax < 4) c++;
    return c;
  }, [filters]);

  // === ANALYTICS ===
  const analytics = useMemo(() => {
    const total = students.length;
    if (total === 0) return { avgGPA: "0.00", atRiskCount: 0, activeCount: 0, avgAttendance: 0, majorBreakdown: {}, gpaDistribution: [], topPerformers: [], yearBreakdown: {} };
    const avgGPA = (students.reduce((a, c) => a + parseFloat(c.gpa), 0) / total).toFixed(2);
    const atRiskCount = students.filter(s => s.gpa < 2.5 || s.attendance < 70).length;
    const activeCount = students.filter(s => s.status === 'Active').length;
    const avgAttendance = Math.round(students.reduce((a, c) => a + c.attendance, 0) / total);
    const majorBreakdown = {}; students.forEach(s => { majorBreakdown[s.major] = (majorBreakdown[s.major] || 0) + 1; });
    const yearBreakdown = {}; students.forEach(s => { yearBreakdown[s.year] = (yearBreakdown[s.year] || 0) + 1; });
    const gpaRanges = [
      { label: '3.5-4.0', min: 3.5, max: 4.0, color: 'var(--color-success)' },
      { label: '3.0-3.49', min: 3.0, max: 3.49, color: 'var(--color-primary)' },
      { label: '2.5-2.99', min: 2.5, max: 2.99, color: 'var(--color-warning)' },
      { label: '< 2.5', min: 0, max: 2.49, color: 'var(--color-danger)' }
    ];
    const gpaDistribution = gpaRanges.map(r => ({ ...r, count: students.filter(s => s.gpa >= r.min && s.gpa <= r.max).length }));
    const topPerformers = [...students].sort((a, b) => b.gpa - a.gpa).slice(0, 5);
    return { avgGPA, atRiskCount, activeCount, avgAttendance, majorBreakdown, gpaDistribution, topPerformers, yearBreakdown };
  }, [students]);

  const leaderboard = useMemo(() => [...students].sort((a, b) => (b.xp || 0) - (a.xp || 0)), [students]);

  // ============================================================
  // LOGIN SCREEN
  // ============================================================
  if (!userRole) {
    return (
      <div className="login-wrapper" data-theme={darkMode ? 'dark' : 'light'}>
        <div className="login-container">
          <div className="login-card">
            <button className="theme-toggle-login" onClick={() => setDarkMode(d => !d)}>
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="login-header">
              <div className="logo"><GraduationCap size={40} strokeWidth={2} /></div>
              <h1>EduManage Pro</h1>
              <p className="subtitle">Smart Student Information & Gamification System</p>
            </div>
            <div className="login-divider"></div>
            <div className="login-options">
              <button className="login-btn primary" onClick={() => handleLogin('admin')}>
                <Shield size={20} />
                <div><strong>Administrator</strong><span>Full system access & analytics</span></div>
              </button>
              <button className="login-btn teacher-btn" onClick={() => handleLogin('teacher')}>
                <BookOpen size={20} />
                <div><strong>Teacher / Professor</strong><span>Attendance, grades & student insights</span></div>
              </button>
              <button className="login-btn secondary" onClick={() => handleLogin('student', 1)}>
                <User size={20} />
                <div><strong>Student Portal</strong><span>Dashboard, gamification & goals</span></div>
              </button>
            </div>
            <div className="login-footer">
              <Keyboard size={14} />
              <span>⌘K search · ⌘N add · ⌘D dark mode</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================
  // STUDENT DASHBOARD
  // ============================================================
  if (userRole === 'student') {
    const me = students.find(s => s.id === currentUserId);
    if (!me) return <div className="app-container" data-theme={darkMode ? 'dark' : 'light'}><p>Profile not found.</p></div>;
    const simulatedGPA = calculateSimulatedGPA(me.gpa, gpaSimScore);
    const myLevel = getLevel(me.xp || 0);
    const nextLevel = getNextLevel(me.xp || 0);
    const xpProgress = nextLevel ? ((me.xp || 0) - myLevel.xpRequired) / (nextLevel.xpRequired - myLevel.xpRequired) * 100 : 100;
    const fallbackSuggestions = generateStudentSuggestions(me);
    const suggestions = aiStudentInsights[me.id] || fallbackSuggestions;
    const peerMatches = findPeerMatches(me, students);
    const myBadges = BADGES.filter(b => (me.badges || []).includes(b.id));
    const availableChallenges = WEEKLY_CHALLENGES.slice(0, 3);

    return (
      <div className="app-container" data-theme={darkMode ? 'dark' : 'light'}>
        {notification && (
          <div className={`notification ${notification.type}`}>
            <div className="notification-content">
              {notification.type === 'success' && '✓'}{notification.type === 'warning' && '⚠'}{notification.type === 'info' && 'ⓘ'}
              <span>{notification.message}</span>
            </div>
          </div>
        )}

        {achievementPopup && (
          <div className="achievement-popup">
            <div className="achievement-icon">{achievementPopup.icon}</div>
            <div className="achievement-text">
              <strong>{achievementPopup.title}</strong>
              <span>{achievementPopup.subtitle}</span>
            </div>
          </div>
        )}

        <header className="header">
          <div className="header-content">
            <div className="header-left">
              <GraduationCap size={28} strokeWidth={2} />
              <div><h1>Student Portal</h1><p>Level {myLevel.level} · {myLevel.title}</p></div>
            </div>
            <div className="header-right">
              <div className="xp-header-badge">
                <Zap size={14} /> <span>{me.xp || 0} XP</span>
              </div>
              {me.streak > 0 && <div className="streak-badge"><Flame size={14} /> {me.streak}d</div>}
              <button className="btn-icon" onClick={() => setDarkMode(d => !d)}>{darkMode ? <Sun size={18} /> : <Moon size={18} />}</button>
              <button className="btn-secondary" onClick={() => { setSelectedStudent(me); setIsIdCardOpen(true); }}><CreditCard size={16} /> ID Card</button>
              <button className="btn-icon" onClick={handleLogout}><LogOut size={18} /></button>
            </div>
          </div>
        </header>

        <main className="main-content">
          {/* Level Progress */}
          <div className="level-banner">
            <div className="level-info">
              <div className="level-circle" style={{ background: myLevel.color }}>{myLevel.level}</div>
              <div>
                <h3>{myLevel.title}</h3>
                <p>{(me.xp || 0)} / {nextLevel.xpRequired} XP to Level {nextLevel.level}</p>
              </div>
            </div>
            <div className="level-bar-wrapper">
              <div className="level-bar" style={{ width: `${Math.min(xpProgress, 100)}%`, background: myLevel.color }}></div>
            </div>
          </div>

          {/* Announcements */}
          {announcements.length > 0 && (
            <div className="announcements-banner">
              <Megaphone size={18} />
              <div className="announcement-scroll">
                {announcements.slice(0, 2).map(a => (
                  <div key={a.id} className="announcement-item">
                    <strong>{a.author}:</strong> {a.text}
                    <span className="announcement-date">{a.date}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="profile-container">
            {/* Left Column */}
            <div className="student-left-col">
              {/* Profile Card */}
              <div className="profile-card">
                <div className="profile-header">
                  <div className="profile-avatar">{me.name.split(' ').map(n => n[0]).join('')}</div>
                  <div className="profile-info">
                    <h2>{me.name}</h2>
                    <p className="profile-major">{me.major}</p>
                    <p className="profile-id">ID: {me.studentId}</p>
                    <div className="profile-badges-row">
                      <span className="badge">{me.year}</span>
                      <span className="badge success">{me.status}</span>
                    </div>
                  </div>
                </div>

                <div className="stats-grid">
                  <div className="stat-card"><div className="stat-label">GPA</div><div className="stat-value primary">{me.gpa.toFixed(2)}</div></div>
                  <div className="stat-card">
                    <div className="stat-label">Attendance</div>
                    <div className="stat-value">{me.attendance}%</div>
                    <div className="progress-bar-container"><div className="progress-bar" style={{ width: `${me.attendance}%`, background: me.attendance >= 90 ? 'var(--color-success)' : 'var(--color-warning)' }}></div></div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label">Credits</div>
                    <div className="stat-value">{me.credits}</div>
                    <div className="progress-bar-container"><div className="progress-bar" style={{ width: `${(me.credits / 120) * 100}%` }}></div></div>
                    <div className="stat-trend">of 120</div>
                  </div>
                </div>

                {/* Course Grades */}
                {me.grades && Object.keys(me.grades).length > 0 && (
                  <div className="grades-section">
                    <h3><BookOpen size={16} /> Course Grades</h3>
                    <div className="grades-list">
                      {Object.entries(me.grades).map(([course, grade]) => (
                        <div key={course} className="grade-item">
                          <span className="grade-course">{course}</span>
                          <div className="grade-bar-wrapper">
                            <div className="grade-bar animated" style={{
                              width: `${grade}%`,
                              background: grade >= 90 ? 'var(--color-success)' : grade >= 75 ? 'var(--color-primary)' : grade >= 60 ? 'var(--color-warning)' : 'var(--color-danger)'
                            }}></div>
                          </div>
                          <span className={`grade-score ${grade >= 90 ? 'success' : grade < 65 ? 'danger' : ''}`}>{grade}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="contact-section">
                  <h3>Contact Information</h3>
                  <div className="contact-grid">
                    <div className="contact-item"><Mail size={16} /><span>{me.email}</span></div>
                    <div className="contact-item"><Phone size={16} /><span>{me.phone}</span></div>
                    <div className="contact-item"><MapPin size={16} /><span>{me.address}</span></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="student-right-col">
              {/* Badges & Gamification */}
              <div className="gamification-card">
                <div className="card-header">
                  <div className="card-header-left"><Trophy size={20} /><h3>Achievements</h3></div>
                  <span className="badge success">{myBadges.length}/{BADGES.length}</span>
                </div>
                <div className="badges-grid">
                  {BADGES.map(b => {
                    const earned = myBadges.find(mb => mb.id === b.id);
                    return (
                      <div key={b.id} className={`badge-item ${earned ? 'earned' : 'locked'}`} title={b.desc}>
                        <span className="badge-icon">{b.icon}</span>
                        <span className="badge-name">{b.name}</span>
                        {earned && <CheckCircle size={12} className="badge-check" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Weekly Challenges */}
              <div className="challenges-card">
                <div className="card-header">
                  <div className="card-header-left"><Flame size={20} /><h3>Weekly Challenges</h3></div>
                </div>
                <div className="challenges-list">
                  {availableChallenges.map(c => (
                    <div key={c.id} className="challenge-item">
                      <span className="challenge-icon">{c.icon}</span>
                      <div className="challenge-info">
                        <strong>{c.title}</strong>
                        <span>{c.desc}</span>
                      </div>
                      <span className="challenge-reward">+{c.xpReward} XP</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Goals */}
              <div className="goals-card">
                <div className="card-header">
                  <div className="card-header-left"><Target size={20} /><h3>My Goals</h3></div>
                  <button className="btn-text" onClick={() => setShowGoalInput(true)}><Plus size={14} /> Add</button>
                </div>
                {showGoalInput && (
                  <div className="goal-input-row">
                    <input type="text" placeholder="Enter a new goal..." value={newGoal} onChange={e => setNewGoal(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleAddGoal(me.id)} />
                    <button className="btn-primary btn-sm" onClick={() => handleAddGoal(me.id)}><Plus size={14} /></button>
                    <button className="btn-icon btn-sm" onClick={() => { setShowGoalInput(false); setNewGoal(''); }}><X size={14} /></button>
                  </div>
                )}
                <div className="goals-list">
                  {(me.goals || []).length === 0 && <p className="empty-text">No goals yet. Set one to earn XP!</p>}
                  {(me.goals || []).map((goal, i) => (
                    <div key={i} className="goal-item">
                      <span>{goal}</span>
                      <button className="btn-text success" onClick={() => handleCompleteGoal(me.id, i)} title="Complete">
                        <CheckCircle size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Smart Suggestions */}
              <div className="suggestions-card">
                <div className="card-header">
                  <div className="card-header-left"><Lightbulb size={20} /><h3>Smart Suggestions</h3></div>
                  <div className="card-header-right">
                    <span className={`ollama-status ${ollamaAvailable ? 'online' : 'offline'}`} title={ollamaAvailable ? 'Ollama connected' : 'Ollama offline'}></span>
                    <button className="btn-ai-generate" onClick={() => handleGenerateStudentAI(me)} disabled={aiInsightsLoading || !ollamaAvailable}>
                      {aiInsightsLoading ? <><span className="ai-spinner"></span> Generating...</> : <><Brain size={14} /> AI Insights</>}
                    </button>
                  </div>
                </div>
                {aiInsightsLoading && (
                  <div className="ai-loading-bar"><div className="ai-loading-bar-inner"></div></div>
                )}
                <div className="suggestions-list">
                  {suggestions.map((s, i) => (
                    <div key={i} className={`suggestion-item ${s.type}`}>
                      <span className="suggestion-icon">{s.icon}</span>
                      <div className="suggestion-content">
                        <strong>{s.title}{s.isAI && <span className="ai-badge">AI</span>}</strong>
                        <p>{s.text}</p>
                        {s.action && <button className="btn-text suggestion-action">{s.action} →</button>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Peer Tutor Matches */}
              {peerMatches.length > 0 && (
                <div className="peer-card">
                  <div className="card-header">
                    <div className="card-header-left"><Users size={20} /><h3>Recommended Tutors</h3></div>
                  </div>
                  <div className="peer-list">
                    {peerMatches.map((m, i) => (
                      <div key={i} className="peer-item">
                        <div className="peer-avatar">{m.student.name.split(' ').map(n => n[0]).join('')}</div>
                        <div className="peer-info">
                          <strong>{m.student.name}</strong>
                          <span>Can help with: {m.subjects.join(', ')}</span>
                        </div>
                        <button className="btn-text"><MessageSquare size={14} /> Connect</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* GPA Simulator */}
              <div className="simulator-card">
                <div className="card-header">
                  <div className="card-header-left"><Sliders size={20} /><h3>GPA Predictor</h3></div>
                </div>
                <div className="simulator-control">
                  <label>Hypothetical Exam Score <strong>{gpaSimScore}%</strong></label>
                  <input type="range" min="0" max="100" value={gpaSimScore} onChange={e => setGpaSimScore(parseInt(e.target.value))} className="slider" />
                  <div className="slider-labels"><span>0%</span><span>50%</span><span>100%</span></div>
                </div>
                <div className="prediction-display">
                  <div className="prediction-box current"><span className="prediction-label">Current</span><span className="prediction-value">{me.gpa.toFixed(2)}</span></div>
                  <div className="prediction-arrow">→</div>
                  <div className="prediction-box predicted"><span className="prediction-label">Predicted</span><span className="prediction-value">{simulatedGPA}</span></div>
                </div>
                <div className="prediction-impact">
                  {parseFloat(simulatedGPA) > me.gpa ? <div className="impact success"><TrendingUp size={16} /><span>+{(simulatedGPA - me.gpa).toFixed(2)}</span></div> :
                    parseFloat(simulatedGPA) < me.gpa ? <div className="impact warning"><AlertCircle size={16} /><span>{(simulatedGPA - me.gpa).toFixed(2)}</span></div> :
                      <div className="impact neutral"><span>No change</span></div>}
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* ID Card Modal */}
        {isIdCardOpen && selectedStudent && (
          <div className="modal-overlay" onClick={() => setIsIdCardOpen(false)}>
            <div className="modal id-card-modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header"><h2>Student ID Card</h2>
                <div className="modal-actions">
                  <button className="btn-secondary" onClick={() => window.print()}><Printer size={16} /> Print</button>
                  <button className="btn-icon" onClick={() => setIsIdCardOpen(false)}><X size={20} /></button>
                </div>
              </div>
              <div className="id-card">
                <div className="id-card-header"><div className="id-card-logo"><GraduationCap size={36} /></div><div className="id-card-institution"><h3>UNIVERSITY</h3><p>Official Student Identification</p></div></div>
                <div className="id-card-body">
                  <div className="id-card-photo"><Camera size={40} /><span>PHOTO</span></div>
                  <div className="id-card-details">
                    {[['Name', selectedStudent.name], ['Student ID', selectedStudent.studentId], ['Major', selectedStudent.major], ['Year', selectedStudent.year]].map(([l, v]) => (
                      <div key={l} className="id-field"><span className="id-label">{l}</span><span className="id-value">{v}</span></div>
                    ))}
                  </div>
                </div>
                <div className="id-card-footer">
                  <div className="barcode">{Array.from({ length: 40 }).map((_, i) => <div key={i} className="bar" style={{ height: Math.random() > 0.3 ? '100%' : '70%' }} />)}</div>
                  <p className="barcode-number">{selectedStudent.studentId}</p>
                  <p className="id-card-validity">VALID THROUGH 2027</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ============================================================
  // TEACHER DASHBOARD
  // ============================================================
  if (userRole === 'teacher') {
    const activeStudents = students.filter(s => s.status !== 'Graduated');
    const fallbackTeacherSuggestions = generateTeacherSuggestions(activeStudents);
    const teacherSuggestions = aiTeacherInsights || fallbackTeacherSuggestions;

    return (
      <div className="app-container" data-theme={darkMode ? 'dark' : 'light'}>
        {notification && (
          <div className={`notification ${notification.type}`}>
            <div className="notification-content">
              {notification.type === 'success' && '✓'}{notification.type === 'warning' && '⚠'}{notification.type === 'info' && 'ⓘ'}
              <span>{notification.message}</span>
            </div>
          </div>
        )}

        {achievementPopup && (
          <div className="achievement-popup">
            <div className="achievement-icon">{achievementPopup.icon}</div>
            <div className="achievement-text"><strong>{achievementPopup.title}</strong><span>{achievementPopup.subtitle}</span></div>
          </div>
        )}

        <header className="header">
          <div className="header-content">
            <div className="header-left">
              <BookOpen size={28} strokeWidth={2} />
              <div><h1>Teacher Dashboard</h1><p>Class Management & Insights</p></div>
            </div>
            <div className="header-right">
              <button className="btn-icon" onClick={() => setShowActivityLog(true)} title="Activity Log"><Activity size={18} /></button>
              <button className="btn-icon" onClick={() => setDarkMode(d => !d)}>{darkMode ? <Sun size={18} /> : <Moon size={18} />}</button>
              <button className="btn-secondary" onClick={() => handleExportCSV()}><Download size={16} /> Export</button>
              <button className="btn-icon" onClick={handleLogout}><LogOut size={18} /></button>
            </div>
          </div>
        </header>

        {/* Teacher Tabs */}
        <div className="teacher-tabs">
          {[
            { id: 'overview', label: 'Overview', icon: <BarChart3 size={16} /> },
            { id: 'attendance', label: 'Attendance', icon: <UserCheck size={16} /> },
            { id: 'students', label: 'Students', icon: <Users size={16} /> },
            { id: 'suggestions', label: 'AI Insights', icon: <Brain size={16} /> },
            { id: 'announcements', label: 'Announcements', icon: <Megaphone size={16} /> }
          ].map(tab => (
            <button key={tab.id} className={`teacher-tab ${teacherTab === tab.id ? 'active' : ''}`}
              onClick={() => setTeacherTab(tab.id)}>
              {tab.icon}{tab.label}
              {tab.id === 'suggestions' && teacherSuggestions.filter(s => s.type === 'critical').length > 0 && (
                <span className="tab-alert">{teacherSuggestions.filter(s => s.type === 'critical').length}</span>
              )}
            </button>
          ))}
        </div>

        <main className="main-content">
          {/* OVERVIEW TAB */}
          {teacherTab === 'overview' && (
            <>
              <div className="analytics-section">
                <div className="metric-card"><div className="metric-header"><Users size={20} /><span className="metric-label">Active Students</span></div><div className="metric-value">{analytics.activeCount}</div><div className="metric-footer">of {students.length} total</div></div>
                <div className="metric-card"><div className="metric-header"><BarChart3 size={20} /><span className="metric-label">Average GPA</span></div><div className="metric-value">{analytics.avgGPA}</div></div>
                <div className="metric-card"><div className="metric-header"><AlertCircle size={20} /><span className="metric-label">At Risk</span></div><div className="metric-value alert">{analytics.atRiskCount}</div><div className="metric-footer">Need intervention</div></div>
                <div className="metric-card clickable" onClick={() => setShowCharts(true)}><div className="metric-header"><TrendingUp size={20} /><span className="metric-label">Avg Attendance</span></div><div className="metric-value">{analytics.avgAttendance}%</div><div className="metric-footer click-hint">View analytics →</div></div>
              </div>

              {/* Quick Alerts */}
              {teacherSuggestions.filter(s => s.type === 'critical').length > 0 && (
                <div className="alerts-section">
                  <h3><AlertTriangle size={18} /> Requires Attention</h3>
                  {teacherSuggestions.filter(s => s.type === 'critical').map((s, i) => (
                    <div key={i} className="alert-card critical">
                      <span className="alert-icon">{s.icon}</span>
                      <div><strong>{s.title}</strong><p>{s.text}</p></div>
                    </div>
                  ))}
                </div>
              )}

              {/* Leaderboard Preview */}
              <div className="leaderboard-preview">
                <div className="card-header"><div className="card-header-left"><Trophy size={20} /><h3>Student Leaderboard</h3></div></div>
                <div className="leaderboard-list">
                  {leaderboard.slice(0, 5).map((s, i) => {
                    const lvl = getLevel(s.xp || 0);
                    return (
                      <div key={s.id} className="leaderboard-item" onClick={() => setDetailStudent(s)}>
                        <span className={`leaderboard-rank ${i < 3 ? 'top' : ''}`}>
                          {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                        </span>
                        <div className="leaderboard-avatar" style={{ background: lvl.color }}>{s.name.split(' ').map(n => n[0]).join('')}</div>
                        <div className="leaderboard-info">
                          <strong>{s.name}</strong>
                          <span>Lvl {lvl.level} · {lvl.title}</span>
                        </div>
                        <div className="leaderboard-xp"><Zap size={14} />{s.xp || 0}</div>
                        {s.streak > 0 && <div className="leaderboard-streak"><Flame size={14} />{s.streak}d</div>}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* ATTENDANCE TAB */}
          {teacherTab === 'attendance' && (
            <div className="attendance-section">
              <div className="attendance-header">
                <h2><UserCheck size={24} /> Mark Attendance</h2>
                <div className="attendance-date-picker">
                  <Calendar size={16} />
                  <input type="date" value={attendanceDate} onChange={e => setAttendanceDate(e.target.value)} />
                </div>
              </div>

              <div className="attendance-legend">
                {ATTENDANCE_TYPES.map(t => (
                  <div key={t} className={`legend-item ${t}`}>
                    <div className={`legend-dot ${t}`}></div>
                    <span>{t.charAt(0).toUpperCase() + t.slice(1)}</span>
                  </div>
                ))}
              </div>

              <div className="attendance-grid">
                {activeStudents.map(s => (
                  <div key={s.id} className={`attendance-row ${attendanceMarks[s.id] || ''}`}>
                    <div className="attendance-student">
                      <div className="student-avatar small">{s.name.split(' ').map(n => n[0]).join('')}</div>
                      <div>
                        <strong>{s.name}</strong>
                        <span>{s.major} · {s.attendance}% overall</span>
                        {s.streak > 0 && <span className="mini-streak"><Flame size={10} /> {s.streak}d streak</span>}
                      </div>
                    </div>
                    <div className="attendance-buttons">
                      {ATTENDANCE_TYPES.map(type => (
                        <button key={type}
                          className={`att-btn ${type} ${attendanceMarks[s.id] === type ? 'selected' : ''}`}
                          onClick={() => handleMarkAttendance(s.id, type)}>
                          {type === 'present' && <Check size={14} />}
                          {type === 'absent' && <X size={14} />}
                          {type === 'late' && <Clock size={14} />}
                          {type === 'excused' && <Shield size={14} />}
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="attendance-footer">
                <span>{Object.keys(attendanceMarks).length} of {activeStudents.length} marked</span>
                <button className="btn-primary" onClick={handleSaveAttendance}
                  disabled={Object.keys(attendanceMarks).length === 0}>
                  <Check size={16} /> Save Attendance
                </button>
              </div>
            </div>
          )}

          {/* STUDENTS TAB */}
          {teacherTab === 'students' && (
            <>
              <div className="search-section">
                <div className="search-bar">
                  <Search size={18} />
                  <input ref={searchInputRef} type="text" placeholder="Search students..."
                    value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                  {searchTerm && <button className="btn-clear" onClick={() => setSearchTerm('')}><XCircle size={16} /></button>}
                </div>
                <div className="search-info">Showing {filteredStudents.length} students</div>
              </div>

              <div className="students-grid">
                {filteredStudents.map(student => {
                  const lvl = getLevel(student.xp || 0);
                  return (
                    <div key={student.id} className="student-card" onClick={() => setDetailStudent(student)}>
                      <div className="student-card-header">
                        <div className="student-avatar">{student.name.split(' ').map(n => n[0]).join('')}</div>
                        <div className="student-info">
                          <h4>{student.name}</h4>
                          <p>{student.major}</p>
                          <div className="student-level-badge" style={{ background: lvl.color }}>Lvl {lvl.level}</div>
                        </div>
                        {student.gpa >= 3.8 && <div className="top-performer-badge"><Award size={14} /></div>}
                        {student.gpaTrend === 'declining' && <div className="trend-badge declining"><TrendingDown size={14} /></div>}
                      </div>
                      <div className="student-stats">
                        <div className="student-stat"><span className="stat-label-small">GPA</span><span className={`stat-value-small ${student.gpa >= 3.5 ? 'success' : student.gpa >= 2.5 ? 'warning' : 'danger'}`}>{student.gpa.toFixed(2)}</span></div>
                        <div className="student-stat"><span className="stat-label-small">Attend.</span><span className="stat-value-small">{student.attendance}%</span></div>
                        <div className="student-stat"><span className="stat-label-small">Status</span><span className={`badge ${student.status === 'Active' ? 'success' : student.status === 'At Risk' ? 'danger' : 'neutral'}`}>{student.status}</span></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* AI INSIGHTS TAB */}
          {teacherTab === 'suggestions' && (
            <div className="insights-section">
              <div className="insights-header">
                <div className="insights-header-top">
                  <h2><Brain size={24} /> AI-Powered Insights</h2>
                  <div className="insights-actions">
                    <span className={`ollama-status ${ollamaAvailable ? 'online' : 'offline'}`} title={ollamaAvailable ? 'Ollama connected' : 'Ollama offline'}>
                      {ollamaAvailable ? 'Ollama Online' : 'Ollama Offline'}
                    </span>
                    <button className="btn-ai-generate" onClick={() => handleGenerateTeacherAI(activeStudents)} disabled={aiInsightsLoading || !ollamaAvailable}>
                      {aiInsightsLoading ? <><span className="ai-spinner"></span> Generating...</> : <><Brain size={14} /> Generate AI Insights</>}
                    </button>
                  </div>
                </div>
                <p>{aiTeacherInsights ? 'Real AI-generated recommendations from Ollama' : 'Data-driven recommendations based on student performance patterns'}</p>
              </div>

              {aiInsightsLoading && (
                <div className="ai-loading-bar"><div className="ai-loading-bar-inner"></div></div>
              )}

              <div className="insights-grid">
                {teacherSuggestions.map((s, i) => (
                  <div key={i} className={`insight-card ${s.type}`}>
                    <div className="insight-header">
                      <span className="insight-icon">{s.icon}</span>
                      <div className="insight-type-row">
                        <span className={`insight-type ${s.type}`}>{s.type}</span>
                        {s.isAI && <span className="ai-badge">AI</span>}
                      </div>
                    </div>
                    <h4>{s.title}</h4>
                    <p>{s.text}</p>
                    {s.students && (
                      <div className="insight-students">
                        {s.students.map(st => (
                          <span key={st.id} className="insight-student-tag" onClick={() => setDetailStudent(st)}>
                            {st.name}
                          </span>
                        ))}
                      </div>
                    )}
                    {s.action && <button className="btn-text">{s.action} →</button>}
                  </div>
                ))}
              </div>

              {/* Peer Tutoring Suggestions */}
              <div className="tutor-section">
                <h3><Users size={20} /> Suggested Peer Tutoring Pairs</h3>
                <div className="tutor-pairs">
                  {students.filter(s => s.gpa < 2.8 && s.status === 'Active').map(weak => {
                    const matches = findPeerMatches(weak, students);
                    if (matches.length === 0) return null;
                    return (
                      <div key={weak.id} className="tutor-pair">
                        <div className="tutor-student needs-help">
                          <div className="tutor-avatar">{weak.name.split(' ').map(n => n[0]).join('')}</div>
                          <div><strong>{weak.name}</strong><span>Needs help in: {matches[0].subjects.join(', ')}</span></div>
                        </div>
                        <div className="tutor-arrow">→</div>
                        <div className="tutor-student can-help">
                          <div className="tutor-avatar">{matches[0].student.name.split(' ').map(n => n[0]).join('')}</div>
                          <div><strong>{matches[0].student.name}</strong><span>Strong in: {matches[0].subjects.join(', ')}</span></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ANNOUNCEMENTS TAB */}
          {teacherTab === 'announcements' && (
            <div className="announcements-section">
              <h2><Megaphone size={24} /> Announcements</h2>
              <div className="announcement-compose">
                <textarea placeholder="Write an announcement for your students..."
                  value={newAnnouncement} onChange={e => setNewAnnouncement(e.target.value)} rows={3} />
                <button className="btn-primary" onClick={handlePostAnnouncement} disabled={!newAnnouncement.trim()}>
                  <Send size={16} /> Post Announcement
                </button>
              </div>
              <div className="announcements-list">
                {announcements.map(a => (
                  <div key={a.id} className="announcement-card">
                    <div className="announcement-meta"><strong>{a.author}</strong><span>{a.date}</span></div>
                    <p>{a.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>

        {/* Detail Panel */}
        {detailStudent && (
          <div className="detail-overlay" onClick={() => setDetailStudent(null)}>
            <div className="detail-panel" onClick={e => e.stopPropagation()}>
              <div className="detail-header">
                <button className="btn-icon" onClick={() => setDetailStudent(null)}><ChevronRight size={20} /></button>
                <h2>Student Profile</h2>
                <button className="btn-icon" onClick={() => setDetailStudent(null)}><X size={20} /></button>
              </div>
              <div className="detail-body">
                <div className="detail-profile-top">
                  <div className="detail-avatar">{detailStudent.name.split(' ').map(n => n[0]).join('')}</div>
                  <div>
                    <h3>{detailStudent.name}</h3>
                    <p>{detailStudent.major} · {detailStudent.year}</p>
                    <span className={`badge ${detailStudent.status === 'Active' ? 'success' : detailStudent.status === 'At Risk' ? 'danger' : 'neutral'}`}>{detailStudent.status}</span>
                  </div>
                </div>
                <div className="detail-stats">
                  <div className="detail-stat"><span className="detail-stat-label">GPA</span><span className={`detail-stat-value ${detailStudent.gpa >= 3.5 ? 'success' : detailStudent.gpa < 2.5 ? 'danger' : ''}`}>{detailStudent.gpa.toFixed(2)}</span></div>
                  <div className="detail-stat"><span className="detail-stat-label">Attendance</span><span className="detail-stat-value">{detailStudent.attendance}%</span></div>
                  <div className="detail-stat"><span className="detail-stat-label">XP</span><span className="detail-stat-value">{detailStudent.xp || 0}</span></div>
                  <div className="detail-stat"><span className="detail-stat-label">Streak</span><span className="detail-stat-value">{detailStudent.streak || 0}d</span></div>
                </div>
                {detailStudent.grades && Object.keys(detailStudent.grades).length > 0 && (
                  <div className="detail-grades">
                    <h4><BookOpen size={16} /> Grades</h4>
                    {Object.entries(detailStudent.grades).map(([course, grade]) => (
                      <div key={course} className="grade-item">
                        <span className="grade-course">{course}</span>
                        <div className="grade-bar-wrapper"><div className="grade-bar animated" style={{ width: `${grade}%`, background: grade >= 90 ? 'var(--color-success)' : grade >= 75 ? 'var(--color-primary)' : grade >= 60 ? 'var(--color-warning)' : 'var(--color-danger)' }}></div></div>
                        <span className={`grade-score ${grade >= 90 ? 'success' : grade < 65 ? 'danger' : ''}`}>{grade}%</span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="detail-suggestions">
                  <div className="detail-suggestions-header">
                    <h4><Lightbulb size={16} /> Suggestions for this student</h4>
                    <button className="btn-ai-generate btn-sm" onClick={() => handleGenerateDetailAI(detailStudent)} disabled={aiDetailLoading || !ollamaAvailable}>
                      {aiDetailLoading ? <><span className="ai-spinner"></span></> : <><Brain size={12} /> AI</>}
                    </button>
                  </div>
                  {(aiDetailInsights || generateStudentSuggestions(detailStudent)).map((s, i) => (
                    <div key={i} className={`suggestion-item ${s.type} compact`}>
                      <span>{s.icon}</span>
                      <div><strong>{s.title}{s.isAI && <span className="ai-badge">AI</span>}</strong><p>{s.text}</p></div>
                    </div>
                  ))}
                </div>
                <div className="detail-contact">
                  <h4>Contact</h4>
                  <div className="contact-item"><Mail size={14} /><span>{detailStudent.email}</span></div>
                  <div className="contact-item"><Phone size={14} /><span>{detailStudent.phone}</span></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Charts Modal */}
        {showCharts && (
          <div className="modal-overlay" onClick={() => setShowCharts(false)}>
            <div className="modal charts-modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header"><h2><PieChart size={20} /> Analytics</h2><button className="btn-icon" onClick={() => setShowCharts(false)}><X size={20} /></button></div>
              <div className="charts-body">
                <div className="chart-section"><h3>GPA Distribution</h3><div className="bar-chart">{analytics.gpaDistribution.map(d => (<div key={d.label} className="bar-chart-item"><span className="bar-chart-label">{d.label}</span><div className="bar-chart-bar-wrapper"><div className="bar-chart-bar" style={{ width: `${students.length > 0 ? (d.count / students.length) * 100 : 0}%`, background: d.color }}><span className="bar-chart-value">{d.count}</span></div></div></div>))}</div></div>
                <div className="chart-section"><h3>By Major</h3><div className="major-breakdown">{Object.entries(analytics.majorBreakdown).sort((a, b) => b[1] - a[1]).map(([major, count]) => (<div key={major} className="major-item"><div className="major-info"><span className="major-name">{major}</span><span className="major-count">{count}</span></div><div className="major-bar-wrapper"><div className="major-bar" style={{ width: `${(count / students.length) * 100}%` }}></div></div><span className="major-pct">{Math.round((count / students.length) * 100)}%</span></div>))}</div></div>
              </div>
            </div>
          </div>
        )}

        {/* Activity Log */}
        {showActivityLog && (
          <div className="modal-overlay" onClick={() => setShowActivityLog(false)}>
            <div className="modal activity-modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header"><h2><Activity size={20} /> Activity Log</h2><button className="btn-icon" onClick={() => setShowActivityLog(false)}><X size={20} /></button></div>
              <div className="activity-body">
                {activityLog.length === 0 ? <div className="empty-state small"><Clock size={32} /><p>No activity yet</p></div> :
                  <div className="activity-list">{activityLog.map(log => (<div key={log.id} className="activity-item"><div className="activity-dot"></div><div className="activity-content"><strong>{log.action}</strong><span>{log.detail}</span><time>{log.timestamp}</time></div></div>))}</div>}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ============================================================
  // ADMIN DASHBOARD
  // ============================================================
  return (
    <div className="app-container" data-theme={darkMode ? 'dark' : 'light'}>
      {notification && (<div className={`notification ${notification.type}`}><div className="notification-content">{notification.type === 'success' && '✓'}{notification.type === 'warning' && '⚠'}{notification.type === 'info' && 'ⓘ'}<span>{notification.message}</span></div></div>)}

      <header className="header">
        <div className="header-content">
          <div className="header-left"><GraduationCap size={28} strokeWidth={2} /><div><h1>EduManage Pro</h1><p>Admin Dashboard</p></div></div>
          <div className="header-right">
            <button className="btn-icon" onClick={() => setDarkMode(d => !d)}>{darkMode ? <Sun size={18} /> : <Moon size={18} />}</button>
            <button className="btn-icon" onClick={() => setShowLeaderboard(true)} title="Leaderboard"><Trophy size={18} /></button>
            <button className="btn-icon" onClick={() => setShowActivityLog(true)}><Activity size={18} /></button>
            <button className={`btn-secondary ${compareMode ? 'active-mode' : ''}`} onClick={() => { setCompareMode(m => !m); setCompareStudents([]); }}><GitCompare size={16} />{compareMode ? 'Exit Compare' : 'Compare'}</button>
            <button className="btn-secondary" onClick={() => handleExportCSV()}><Download size={16} /> Export</button>
            <button className="btn-primary" onClick={() => setIsModalOpen(true)}><Plus size={16} /> Add Student</button>
            <button className="btn-icon" onClick={handleLogout}><LogOut size={18} /></button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="analytics-section">
          <div className="metric-card"><div className="metric-header"><Users size={20} /><span className="metric-label">Students</span></div><div className="metric-value">{students.length}</div><div className="metric-footer">{analytics.activeCount} active</div></div>
          <div className="metric-card"><div className="metric-header"><BarChart3 size={20} /><span className="metric-label">Avg GPA</span></div><div className="metric-value">{analytics.avgGPA}</div></div>
          <div className="metric-card"><div className="metric-header"><AlertCircle size={20} /><span className="metric-label">At Risk</span></div><div className="metric-value alert">{analytics.atRiskCount}</div></div>
          <div className="metric-card clickable" onClick={() => setShowCharts(true)}><div className="metric-header"><TrendingUp size={20} /><span className="metric-label">Attendance</span></div><div className="metric-value">{analytics.avgAttendance}%</div><div className="metric-footer click-hint">View analytics →</div></div>
        </div>

        <div className="search-section">
          <div className="search-row">
            <div className="search-bar">
              <Search size={18} />
              <input ref={searchInputRef} type="text" placeholder="Search students... (⌘K)" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
              {searchTerm && <button className="btn-clear" onClick={() => setSearchTerm('')}><XCircle size={16} /></button>}
              <button className={`voice-button ${isVoiceActive ? 'active' : ''}`} onClick={handleVoiceSearch} disabled={isVoiceActive}><Mic size={16} /></button>
            </div>
            <div className="search-actions">
              <button className={`btn-filter ${showFilters ? 'active' : ''}`} onClick={() => setShowFilters(f => !f)}>
                <Filter size={16} /> Filters {activeFilterCount > 0 && <span className="filter-badge">{activeFilterCount}</span>}
              </button>
              <div className="sort-dropdown">
                <button className="btn-sort"><ArrowUpDown size={16} /> Sort</button>
                <div className="sort-menu">
                  {[{ field: 'name', label: 'Name' }, { field: 'gpa', label: 'GPA' }, { field: 'attendance', label: 'Attendance' }, { field: 'xp', label: 'XP' }].map(opt => (
                    <button key={opt.field} className={sortBy.field === opt.field ? 'active' : ''} onClick={() => setSortBy(prev => ({ field: opt.field, direction: prev.field === opt.field && prev.direction === 'asc' ? 'desc' : 'asc' }))}>
                      {opt.label}{sortBy.field === opt.field && (sortBy.direction === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="view-toggle">
                <button className={viewMode === 'grid' ? 'active' : ''} onClick={() => setViewMode('grid')}><Grid size={16} /></button>
                <button className={viewMode === 'list' ? 'active' : ''} onClick={() => setViewMode('list')}><List size={16} /></button>
              </div>
            </div>
          </div>

          {showFilters && (
            <div className="filter-panel">
              <div className="filter-group"><label>Major</label><select value={filters.major} onChange={e => setFilters(f => ({ ...f, major: e.target.value }))}><option value="">All</option>{MAJORS.map(m => <option key={m} value={m}>{m}</option>)}</select></div>
              <div className="filter-group"><label>Status</label><select value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}><option value="">All</option>{STATUSES.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
              <div className="filter-group"><label>Year</label><select value={filters.year} onChange={e => setFilters(f => ({ ...f, year: e.target.value }))}><option value="">All</option>{YEARS.map(y => <option key={y} value={y}>{y}</option>)}</select></div>
              <button className="btn-text" onClick={() => setFilters({ major: '', status: '', year: '', gpaMin: 0, gpaMax: 4 })}><RotateCcw size={14} /> Reset</button>
            </div>
          )}
          <div className="search-info">Showing {filteredStudents.length} of {students.length} students {compareMode && <span className="compare-hint">· Select 2 to compare ({compareStudents.length}/2)</span>}</div>
        </div>

        {selectedIds.size > 0 && (
          <div className="bulk-bar"><span>{selectedIds.size} selected</span><div className="bulk-actions"><button className="btn-secondary" onClick={() => handleExportCSV(students.filter(s => selectedIds.has(s.id)))}><Download size={14} /> Export</button><button className="btn-danger" onClick={handleBulkDelete}><Trash2 size={14} /> Delete</button><button className="btn-text" onClick={() => setSelectedIds(new Set())}><X size={14} /> Clear</button></div></div>
        )}

        <div className={viewMode === 'grid' ? 'students-grid' : 'students-list'}>
          {filteredStudents.map(student => {
            const lvl = getLevel(student.xp || 0);
            return (
              <div key={student.id} className={`student-card ${selectedIds.has(student.id) ? 'selected' : ''} ${compareStudents.find(c => c.id === student.id) ? 'compare-selected' : ''}`}>
                <div className="student-card-header">
                  <div className="select-checkbox" onClick={e => { e.stopPropagation(); toggleSelect(student.id); }}>
                    {selectedIds.has(student.id) ? <CheckSquare size={18} /> : <Square size={18} />}
                  </div>
                  <div className="student-avatar">{student.name.split(' ').map(n => n[0]).join('')}</div>
                  <div className="student-info" onClick={() => setDetailStudent(student)} style={{ cursor: 'pointer' }}>
                    <h4>{student.name}</h4>
                    <p>{student.major}</p>
                    <div className="student-meta-row">
                      <span className="student-level-badge" style={{ background: lvl.color }}>Lvl {lvl.level}</span>
                      {student.streak > 0 && <span className="mini-streak"><Flame size={10} />{student.streak}d</span>}
                    </div>
                  </div>
                  {student.gpa >= 3.8 && <div className="top-performer-badge"><Award size={14} /></div>}
                </div>
                <div className="student-stats">
                  <div className="student-stat"><span className="stat-label-small">GPA</span><span className={`stat-value-small ${student.gpa >= 3.5 ? 'success' : student.gpa >= 2.5 ? 'warning' : 'danger'}`}>{student.gpa.toFixed(2)}</span></div>
                  <div className="student-stat"><span className="stat-label-small">XP</span><span className="stat-value-small">{student.xp || 0}</span></div>
                  <div className="student-stat"><span className="stat-label-small">Status</span><span className={`badge ${student.status === 'Active' ? 'success' : student.status === 'At Risk' ? 'danger' : 'neutral'}`}>{student.status}</span></div>
                </div>
                <div className="student-card-footer">
                  {compareMode ? (
                    <button className={`btn-text ${compareStudents.find(c => c.id === student.id) ? 'active-compare' : ''}`} onClick={() => toggleCompare(student)}><GitCompare size={14} /> Compare</button>
                  ) : (
                    <>
                      <button className="btn-text" onClick={() => setDetailStudent(student)}><Eye size={14} /> Details</button>
                      <button className="btn-text" onClick={() => { setSelectedStudent(student); setIsIdCardOpen(true); }}><CreditCard size={14} /> ID</button>
                    </>
                  )}
                  <button className="btn-text danger" onClick={() => handleDelete(student.id)}><Trash2 size={14} /></button>
                </div>
              </div>
            );
          })}
        </div>

        {filteredStudents.length === 0 && (
          <div className="empty-state"><Search size={48} /><h3>No students found</h3><p>Try adjusting filters</p></div>
        )}
      </main>

      {/* All Admin Modals */}
      {detailStudent && (
        <div className="detail-overlay" onClick={() => setDetailStudent(null)}>
          <div className="detail-panel" onClick={e => e.stopPropagation()}>
            <div className="detail-header"><button className="btn-icon" onClick={() => setDetailStudent(null)}><ChevronRight size={20} /></button><h2>Student Profile</h2><button className="btn-icon" onClick={() => setDetailStudent(null)}><X size={20} /></button></div>
            <div className="detail-body">
              <div className="detail-profile-top"><div className="detail-avatar">{detailStudent.name.split(' ').map(n => n[0]).join('')}</div><div><h3>{detailStudent.name}</h3><p>{detailStudent.major}</p><span className={`badge ${detailStudent.status === 'Active' ? 'success' : detailStudent.status === 'At Risk' ? 'danger' : 'neutral'}`}>{detailStudent.status}</span></div></div>
              <div className="detail-stats">
                <div className="detail-stat"><span className="detail-stat-label">GPA</span><span className="detail-stat-value">{detailStudent.gpa.toFixed(2)}</span></div>
                <div className="detail-stat"><span className="detail-stat-label">Attend.</span><span className="detail-stat-value">{detailStudent.attendance}%</span></div>
                <div className="detail-stat"><span className="detail-stat-label">XP</span><span className="detail-stat-value">{detailStudent.xp || 0}</span></div>
                <div className="detail-stat"><span className="detail-stat-label">Streak</span><span className="detail-stat-value">{detailStudent.streak || 0}d</span></div>
              </div>
              {detailStudent.badges && detailStudent.badges.length > 0 && (
                <div className="detail-badges"><h4><Trophy size={16} /> Badges</h4><div className="detail-badges-list">{detailStudent.badges.map(bid => { const b = BADGES.find(x => x.id === bid); return b ? <span key={bid} className="detail-badge-tag">{b.icon} {b.name}</span> : null; })}</div></div>
              )}
              {detailStudent.grades && Object.keys(detailStudent.grades).length > 0 && (
                <div className="detail-grades"><h4><BookOpen size={16} /> Grades</h4>{Object.entries(detailStudent.grades).map(([c, g]) => (
                  <div key={c} className="grade-item"><span className="grade-course">{c}</span><div className="grade-bar-wrapper"><div className="grade-bar animated" style={{ width: `${g}%`, background: g >= 90 ? 'var(--color-success)' : g >= 75 ? 'var(--color-primary)' : g >= 60 ? 'var(--color-warning)' : 'var(--color-danger)' }}></div></div><span className="grade-score">{g}%</span></div>
                ))}</div>
              )}
              <div className="detail-suggestions"><div className="detail-suggestions-header"><h4><Lightbulb size={16} /> Recommendations</h4><button className="btn-ai-generate btn-sm" onClick={() => handleGenerateDetailAI(detailStudent)} disabled={aiDetailLoading || !ollamaAvailable}>{aiDetailLoading ? <><span className="ai-spinner"></span></> : <><Brain size={12} /> AI</>}</button></div>{(aiDetailInsights || generateStudentSuggestions(detailStudent)).map((s, i) => (<div key={i} className={`suggestion-item ${s.type} compact`}><span>{s.icon}</span><div><strong>{s.title}{s.isAI && <span className="ai-badge">AI</span>}</strong><p>{s.text}</p></div></div>))}</div>
            </div>
          </div>
        </div>
      )}

      {showLeaderboard && (
        <div className="modal-overlay" onClick={() => setShowLeaderboard(false)}>
          <div className="modal leaderboard-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2><Trophy size={20} /> Leaderboard</h2><button className="btn-icon" onClick={() => setShowLeaderboard(false)}><X size={20} /></button></div>
            <div className="leaderboard-full">
              {leaderboard.map((s, i) => {
                const lvl = getLevel(s.xp || 0); return (
                  <div key={s.id} className={`leaderboard-item ${i < 3 ? 'podium' : ''}`}>
                    <span className="leaderboard-rank">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}</span>
                    <div className="leaderboard-avatar" style={{ background: lvl.color }}>{s.name.split(' ').map(n => n[0]).join('')}</div>
                    <div className="leaderboard-info"><strong>{s.name}</strong><span>Lvl {lvl.level} · {lvl.title}</span></div>
                    <div className="leaderboard-badges">{(s.badges || []).slice(0, 3).map(bid => { const b = BADGES.find(x => x.id === bid); return b ? <span key={bid} title={b.name}>{b.icon}</span> : null; })}</div>
                    <div className="leaderboard-xp"><Zap size={14} />{s.xp || 0}</div>
                    {s.streak > 0 && <div className="leaderboard-streak"><Flame size={14} />{s.streak}d</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {showCompareModal && compareStudents.length === 2 && (
        <div className="modal-overlay" onClick={() => { setShowCompareModal(false); setCompareStudents([]); }}>
          <div className="modal compare-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2><GitCompare size={20} /> Compare</h2><button className="btn-icon" onClick={() => { setShowCompareModal(false); setCompareStudents([]); }}><X size={20} /></button></div>
            <div className="compare-body">
              <table className="compare-table"><thead><tr><th>Attribute</th><th>{compareStudents[0].name}</th><th>{compareStudents[1].name}</th></tr></thead><tbody>
                {[{ label: 'GPA', key: 'gpa', format: v => v.toFixed(2), hl: true }, { label: 'Attendance', key: 'attendance', format: v => v + '%', hl: true }, { label: 'XP', key: 'xp', hl: true }, { label: 'Streak', key: 'streak', format: v => v + 'd', hl: true }, { label: 'Credits', key: 'credits', hl: true }, { label: 'Status', key: 'status' }, { label: 'Major', key: 'major' }].map(row => {
                  const v1 = compareStudents[0][row.key] || 0, v2 = compareStudents[1][row.key] || 0;
                  const f = row.format || (v => v);
                  return (<tr key={row.key}><td className="compare-label">{row.label}</td><td className={row.hl && typeof v1 === 'number' && v1 > v2 ? 'compare-winner' : ''}>{f(v1)}</td><td className={row.hl && typeof v2 === 'number' && v2 > v1 ? 'compare-winner' : ''}>{f(v2)}</td></tr>);
                })}
              </tbody></table>
            </div>
          </div>
        </div>
      )}

      {showCharts && (
        <div className="modal-overlay" onClick={() => setShowCharts(false)}>
          <div className="modal charts-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2><PieChart size={20} /> Analytics</h2><button className="btn-icon" onClick={() => setShowCharts(false)}><X size={20} /></button></div>
            <div className="charts-body">
              <div className="chart-section"><h3>GPA Distribution</h3><div className="bar-chart">{analytics.gpaDistribution.map(d => (<div key={d.label} className="bar-chart-item"><span className="bar-chart-label">{d.label}</span><div className="bar-chart-bar-wrapper"><div className="bar-chart-bar" style={{ width: `${students.length > 0 ? (d.count / students.length) * 100 : 0}%`, background: d.color }}><span className="bar-chart-value">{d.count}</span></div></div></div>))}</div></div>
              <div className="chart-section"><h3>By Major</h3><div className="major-breakdown">{Object.entries(analytics.majorBreakdown).sort((a, b) => b[1] - a[1]).map(([major, count]) => (<div key={major} className="major-item"><div className="major-info"><span className="major-name">{major}</span></div><div className="major-bar-wrapper"><div className="major-bar" style={{ width: `${(count / students.length) * 100}%` }}></div></div><span className="major-pct">{count}</span></div>))}</div></div>
            </div>
          </div>
        </div>
      )}

      {showActivityLog && (
        <div className="modal-overlay" onClick={() => setShowActivityLog(false)}>
          <div className="modal activity-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2><Activity size={20} /> Activity Log</h2><button className="btn-icon" onClick={() => setShowActivityLog(false)}><X size={20} /></button></div>
            <div className="activity-body">{activityLog.length === 0 ? <div className="empty-state small"><Clock size={32} /><p>No activity yet</p></div> : <div className="activity-list">{activityLog.map(log => (<div key={log.id} className="activity-item"><div className="activity-dot"></div><div className="activity-content"><strong>{log.action}</strong><span>{log.detail}</span><time>{log.timestamp}</time></div></div>))}</div>}</div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2>Add New Student</h2><button className="btn-icon" onClick={() => setIsModalOpen(false)}><X size={20} /></button></div>
            <form onSubmit={handleAddStudent} className="modal-form">
              <div className="form-group"><label>Full Name *</label><input type="text" placeholder="John Smith" required value={newStudent.name} onChange={e => setNewStudent({ ...newStudent, name: e.target.value })} /></div>
              <div className="form-row">
                <div className="form-group"><label>Major *</label><select required value={newStudent.major} onChange={e => setNewStudent({ ...newStudent, major: e.target.value })}><option value="">Select</option>{MAJORS.map(m => <option key={m} value={m}>{m}</option>)}</select></div>
                <div className="form-group"><label>Year *</label><select value={newStudent.year} onChange={e => setNewStudent({ ...newStudent, year: e.target.value })}>{YEARS.filter(y => y !== 'Alumni').map(y => <option key={y} value={y}>{y}</option>)}</select></div>
              </div>
              <div className="form-group"><label>GPA *</label><input type="number" step="0.01" min="0" max="4.0" placeholder="3.75" required value={newStudent.gpa} onChange={e => setNewStudent({ ...newStudent, gpa: e.target.value })} /></div>
              <div className="form-group"><label>Email *</label><input type="email" placeholder="student@university.edu" required value={newStudent.email} onChange={e => setNewStudent({ ...newStudent, email: e.target.value })} /></div>
              <div className="form-group"><label>Phone</label><input type="tel" placeholder="+1 (555) 000-0000" value={newStudent.phone} onChange={e => setNewStudent({ ...newStudent, phone: e.target.value })} /></div>
              <div className="form-group"><label>Address</label><input type="text" placeholder="123 Main St" value={newStudent.address} onChange={e => setNewStudent({ ...newStudent, address: e.target.value })} /></div>
              <div className="modal-footer"><button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button><button type="submit" className="btn-primary"><Plus size={16} /> Create</button></div>
            </form>
          </div>
        </div>
      )}

      {isIdCardOpen && selectedStudent && (
        <div className="modal-overlay" onClick={() => setIsIdCardOpen(false)}>
          <div className="modal id-card-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2>Student ID Card</h2><div className="modal-actions"><button className="btn-secondary" onClick={() => window.print()}><Printer size={16} /> Print</button><button className="btn-icon" onClick={() => setIsIdCardOpen(false)}><X size={20} /></button></div></div>
            <div className="id-card">
              <div className="id-card-header"><div className="id-card-logo"><GraduationCap size={36} /></div><div className="id-card-institution"><h3>UNIVERSITY</h3><p>Official Student Identification</p></div></div>
              <div className="id-card-body"><div className="id-card-photo"><Camera size={40} /><span>PHOTO</span></div><div className="id-card-details">{[['Name', selectedStudent.name], ['ID', selectedStudent.studentId], ['Major', selectedStudent.major], ['Year', selectedStudent.year]].map(([l, v]) => <div key={l} className="id-field"><span className="id-label">{l}</span><span className="id-value">{v}</span></div>)}</div></div>
              <div className="id-card-footer"><div className="barcode">{Array.from({ length: 40 }).map((_, i) => <div key={i} className="bar" style={{ height: Math.random() > 0.3 ? '100%' : '70%' }} />)}</div><p className="barcode-number">{selectedStudent.studentId}</p><p className="id-card-validity">VALID THROUGH 2027</p></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
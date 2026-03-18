// =============================================
// OLLAMA AI SERVICE
// Connects to local Ollama instance for real AI insights
// =============================================

const OLLAMA_BASE_URL = '/api/ollama';
const MODEL = 'llama3';

/**
 * Check if Ollama is running and reachable
 */
export const checkOllamaStatus = async () => {
    try {
        const res = await fetch(`${OLLAMA_BASE_URL}/api/tags`, { method: 'GET' });
        return res.ok;
    } catch {
        return false;
    }
};

/**
 * Send a prompt to Ollama and get the full response text
 */
const callOllama = async (prompt) => {
    const res = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            model: MODEL,
            prompt,
            stream: false,
            options: {
                temperature: 0.7,
                num_predict: 1024,
            }
        })
    });

    if (!res.ok) {
        throw new Error(`Ollama returned ${res.status}`);
    }

    const data = await res.json();
    return data.response;
};

/**
 * Try to parse a JSON array from the LLM response.
 * The model might wrap it in markdown code fences, so we strip those.
 */
const parseInsightsJSON = (text) => {
    // Strip markdown code fences if present
    let cleaned = text.trim();
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
    cleaned = cleaned.trim();

    try {
        const parsed = JSON.parse(cleaned);
        return Array.isArray(parsed) ? parsed : [parsed];
    } catch {
        // If the model didn't return valid JSON, try to find a JSON array in the text
        const match = cleaned.match(/\[[\s\S]*\]/);
        if (match) {
            try {
                return JSON.parse(match[0]);
            } catch {
                // Give up
            }
        }
        return null;
    }
};

// Emoji map for insight types since LLM might not use the right ones
const ICON_MAP = {
    critical: '🚨',
    warning: '⚠️',
    success: '🌟',
    info: '💡'
};

/**
 * Generate AI-powered insights for a single student
 */
export const generateStudentInsights = async (student) => {
    const gradesSummary = student.grades
        ? Object.entries(student.grades).map(([subject, grade]) => `${subject}: ${grade}%`).join(', ')
        : 'No grades available';

    const prompt = `You are an academic advisor AI for a university student management system. Analyze this student's data and provide personalized, actionable insights.

STUDENT DATA:
- Name: ${student.name}
- Major: ${student.major}
- GPA: ${student.gpa.toFixed(2)} / 4.0
- Attendance: ${student.attendance}%
- Credits completed: ${student.credits} / 120
- Current grades: ${gradesSummary}
- Streak: ${student.streak || 0} days
- Status: ${student.status}
- GPA Trend: ${student.gpaTrend || 'stable'}
- Year: ${student.year}

Return a JSON array of 2-4 insight objects. Each object must have exactly these fields:
- "type": one of "critical", "warning", "success", or "info"
- "title": a short title (max 6 words)
- "text": a 1-2 sentence actionable recommendation
- "action": a short call-to-action button label (or null if not applicable)

Focus on the most impactful observations. Be specific and reference actual numbers from the data.
Return ONLY the JSON array, no other text.`;

    const response = await callOllama(prompt);
    const insights = parseInsightsJSON(response);

    if (!insights) {
        throw new Error('Failed to parse AI response');
    }

    // Normalize and validate each insight
    return insights.map(insight => ({
        type: ['critical', 'warning', 'success', 'info'].includes(insight.type) ? insight.type : 'info',
        icon: ICON_MAP[insight.type] || '💡',
        title: String(insight.title || 'AI Insight'),
        text: String(insight.text || ''),
        action: insight.action ? String(insight.action) : null,
        isAI: true
    }));
};

/**
 * Generate AI-powered insights for the teacher dashboard (class-level)
 */
export const generateTeacherInsights = async (students) => {
    const activeStudents = students.filter(s => s.status !== 'Graduated');
    const avgGPA = activeStudents.length > 0
        ? (activeStudents.reduce((a, c) => a + c.gpa, 0) / activeStudents.length).toFixed(2)
        : 0;
    const avgAttendance = activeStudents.length > 0
        ? Math.round(activeStudents.reduce((a, c) => a + c.attendance, 0) / activeStudents.length)
        : 0;
    const atRisk = activeStudents.filter(s => s.gpa < 2.5 || s.attendance < 70);
    const declining = activeStudents.filter(s => s.gpaTrend === 'declining');
    const topPerformers = activeStudents.filter(s => s.gpa >= 3.8);
    const lowAttendance = activeStudents.filter(s => s.attendance < 80);

    // Build a summary of individual students for the model
    const studentSummaries = activeStudents.map(s =>
        `  - ${s.name} (${s.major}): GPA ${s.gpa.toFixed(2)}, Attendance ${s.attendance}%, Trend: ${s.gpaTrend || 'stable'}, Credits: ${s.credits}`
    ).join('\n');

    const prompt = `You are an AI teaching assistant analyzing a class of university students. Provide actionable insights for the teacher.

CLASS OVERVIEW:
- Total active students: ${activeStudents.length}
- Average GPA: ${avgGPA}
- Average Attendance: ${avgAttendance}%
- At-risk students (GPA < 2.5 or attendance < 70%): ${atRisk.length} — ${atRisk.map(s => s.name).join(', ') || 'None'}
- Declining GPA trend: ${declining.length} — ${declining.map(s => s.name).join(', ') || 'None'}
- Top performers (GPA >= 3.8): ${topPerformers.length} — ${topPerformers.map(s => s.name).join(', ') || 'None'}
- Low attendance (< 80%): ${lowAttendance.length} — ${lowAttendance.map(s => s.name).join(', ') || 'None'}

INDIVIDUAL STUDENTS:
${studentSummaries}

Return a JSON array of 3-5 insight objects. Each object must have exactly these fields:
- "type": one of "critical", "warning", "success", or "info"
- "title": a short title (max 6 words)
- "text": a 1-2 sentence actionable recommendation for the teacher
- "action": a short call-to-action button label (or null)
- "studentNames": array of student names this insight references (or empty array if class-wide)

Prioritize critical issues first, then warnings, then positive observations.
Return ONLY the JSON array, no other text.`;

    const response = await callOllama(prompt);
    const insights = parseInsightsJSON(response);

    if (!insights) {
        throw new Error('Failed to parse AI response');
    }

    // Normalize insights and resolve student names to actual student objects
    return insights.map(insight => {
        const referencedStudents = (insight.studentNames || [])
            .map(name => activeStudents.find(s => s.name.toLowerCase().includes(String(name).toLowerCase())))
            .filter(Boolean);

        return {
            type: ['critical', 'warning', 'success', 'info'].includes(insight.type) ? insight.type : 'info',
            icon: ICON_MAP[insight.type] || '💡',
            title: String(insight.title || 'AI Insight'),
            text: String(insight.text || ''),
            action: insight.action ? String(insight.action) : null,
            students: referencedStudents.length > 0 ? referencedStudents : undefined,
            isAI: true
        };
    });
};

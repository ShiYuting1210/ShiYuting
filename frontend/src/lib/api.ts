import { API_BASE_URL } from '@/config/constants';
import type {
  ApiResponse, Conversation, Message, EmotionLog, TreeHoleLetter, CareSetting
} from '@/types';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

// ============ Conversations ============
export const getConversations = async (): Promise<ApiResponse<Conversation[]>> => {
  const res = await fetch(`${API_BASE_URL}/api/chat/conversations`, { headers: getAuthHeaders() });
  return res.json() as Promise<ApiResponse<Conversation[]>>;
};

export const createConversation = async (title?: string): Promise<ApiResponse<Conversation>> => {
  const res = await fetch(`${API_BASE_URL}/api/chat/conversations`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ title }),
  });
  return res.json() as Promise<ApiResponse<Conversation>>;
};

export const deleteConversation = async (id: string): Promise<ApiResponse<null>> => {
  const res = await fetch(`${API_BASE_URL}/api/chat/conversations/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  return res.json() as Promise<ApiResponse<null>>;
};

export const clearAllConversations = async (): Promise<ApiResponse<null>> => {
  const res = await fetch(`${API_BASE_URL}/api/chat/conversations`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  return res.json() as Promise<ApiResponse<null>>;
};

export const getMessages = async (conversationId: string): Promise<ApiResponse<Message[]>> => {
  const res = await fetch(`${API_BASE_URL}/api/chat/conversations/${conversationId}/messages`, {
    headers: getAuthHeaders(),
  });
  return res.json() as Promise<ApiResponse<Message[]>>;
};

// Streaming send message - returns EventSource-like fetch stream
export const sendMessage = async (
  conversationId: string,
  content: string,
  onChunk: (chunk: string) => void,
  onDone: (data: { emotionLabel: string; emotionScore: number }) => void,
  onError: (err: Error) => void
) => {
  const token = localStorage.getItem('token');
  try {
    const response = await fetch(`${API_BASE_URL}/api/chat/conversations/${conversationId}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ content }),
    });

    if (!response.ok) {
      throw new Error('Failed to send message');
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No response body');

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6));
            if (data.done) {
              onDone({ emotionLabel: data.emotionLabel, emotionScore: data.emotionScore });
            } else if (data.content) {
              onChunk(data.content);
            }
          } catch {
            // ignore parse errors
          }
        }
      }
    }
  } catch (err) {
    onError(err instanceof Error ? err : new Error(String(err)));
  }
};

// ============ Emotions ============
export const getEmotionLogs = async (limit = 30): Promise<ApiResponse<EmotionLog[]>> => {
  const res = await fetch(`${API_BASE_URL}/api/emotions?limit=${limit}`, { headers: getAuthHeaders() });
  return res.json() as Promise<ApiResponse<EmotionLog[]>>;
};

export const getWeeklyEmotions = async (): Promise<ApiResponse<EmotionLog[]>> => {
  const res = await fetch(`${API_BASE_URL}/api/emotions/weekly`, { headers: getAuthHeaders() });
  return res.json() as Promise<ApiResponse<EmotionLog[]>>;
};

export const logEmotion = async (data: {
  emotionLabel: string;
  emotionScore: number;
  note?: string;
}): Promise<ApiResponse<EmotionLog>> => {
  const res = await fetch(`${API_BASE_URL}/api/emotions`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return res.json() as Promise<ApiResponse<EmotionLog>>;
};

// ============ Tree Hole ============
export const getTreeHoleLetters = async (): Promise<ApiResponse<TreeHoleLetter[]>> => {
  const res = await fetch(`${API_BASE_URL}/api/tree-hole`, { headers: getAuthHeaders() });
  return res.json() as Promise<ApiResponse<TreeHoleLetter[]>>;
};

export const submitTreeHoleLetter = async (content: string): Promise<ApiResponse<TreeHoleLetter>> => {
  const res = await fetch(`${API_BASE_URL}/api/tree-hole`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ content }),
  });
  return res.json() as Promise<ApiResponse<TreeHoleLetter>>;
};

export const markLetterAsRead = async (id: string): Promise<ApiResponse<null>> => {
  const res = await fetch(`${API_BASE_URL}/api/tree-hole/${id}/read`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
  });
  return res.json() as Promise<ApiResponse<null>>;
};

export const deleteTreeHoleLetter = async (id: string): Promise<ApiResponse<null>> => {
  const res = await fetch(`${API_BASE_URL}/api/tree-hole/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  return res.json() as Promise<ApiResponse<null>>;
};

// ============ Care Settings ============
export const getCareSettings = async (): Promise<ApiResponse<CareSetting>> => {
  const res = await fetch(`${API_BASE_URL}/api/care-settings`, { headers: getAuthHeaders() });
  return res.json() as Promise<ApiResponse<CareSetting>>;
};

export const updateCareSettings = async (data: Partial<CareSetting>): Promise<ApiResponse<CareSetting>> => {
  const res = await fetch(`${API_BASE_URL}/api/care-settings`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return res.json() as Promise<ApiResponse<CareSetting>>;
};

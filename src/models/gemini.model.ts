export interface TextAnalysisResponse {
  risk_level: 'Low' | 'Medium' | 'High';
  confidence_score: number;
  flags: string[];
  recommendation: string;
}

export interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
  isLoading?: boolean;
}

export interface User {
  name: string;
  email: string;
}

export interface UserCredentials {
  email: string;
  password?: string;
}

export interface AuthCredentials extends UserCredentials {
  name?: string;
}

export interface JwtPayload extends User {
  id: string;
  iat: number;
  exp: number;
}

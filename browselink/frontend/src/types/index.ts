export interface User {
  id: string;
  username: string;
}

export interface Bookmark {
  id: string;
  user_id: string;
  title: string;
  url: string;
  description: string;
  thumbnail_url: string;
  order_index: number;
  created_at: string;
}

export interface UserSettings {
  user_id: string;
  background_type: string;
  background_value: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

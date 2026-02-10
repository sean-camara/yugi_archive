export type Role = 'customer' | 'admin' | 'super_admin';

export interface User {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string; // Mock hash
  role: Role;
  avatarBase64?: string;
  banned: boolean;
  removed: boolean;
  createdAt: string;
}

export interface Skin {
  id: string;
  title: string;
  description: string;
  price: number;
  categories: string[];
  thumbnailBase64: string;
  imagesBase64: string[];
  status: 'draft' | 'published';
  createdAt: string;
  stats: {
    likesCount: number;
    purchasesCount: number;
  };
  rating: number; // calculated average
}

export interface Review {
  id: string;
  skinId: string;
  userId: string;
  userFullName: string;
  rating: number;
  comment: string;
  createdAt: string;
  hidden: boolean;
  updatedAt?: string;
}

export interface FeedComment {
  id: string;
  skinId: string;
  userId: string;
  userFullName: string;
  comment: string;
  createdAt: string;
  hidden: boolean;
}

export interface Like {
  skinId: string;
  userId: string;
}

export interface CartItem {
  skinId: string;
}

export interface Order {
  id: string;
  userId: string;
  items: { skinId: string; price: number; title: string; thumbnail: string }[];
  total: number;
  createdAt: string;
  status: 'completed' | 'refunded';
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}
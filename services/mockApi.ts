import { User, Skin, Order, Review, FeedComment, Like, CartItem } from '../types';

const STORAGE_KEYS = {
  USERS: 'ya_users',
  SKINS: 'ya_skins',
  ORDERS: 'ya_orders',
  REVIEWS: 'ya_reviews',
  COMMENTS: 'ya_comments',
  LIKES: 'ya_likes',
  CART: 'ya_cart',
  INIT: 'ya_initialized',
};

// --- Seed Data ---

const SEED_USERS: User[] = [
  {
    id: 'u-admin',
    fullName: 'Sean Camara',
    email: 'camara.sean13@gmail.com',
    passwordHash: 'Admin123', // In real app, bcrypt
    role: 'super_admin',
    banned: false,
    removed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'u-customer1',
    fullName: 'Steve Miner',
    email: 'steve@minecraft.com',
    passwordHash: 'password',
    role: 'customer',
    banned: false,
    removed: false,
    createdAt: new Date().toISOString(),
  },
];

const SEED_SKINS: Skin[] = Array.from({ length: 12 }).map((_, i) => ({
  id: `skin-${i + 1}`,
  title: `Skin ${i + 1}: ${['Neon Warrior', 'Creeper King', 'Void Walker', 'Ender Knight', 'Cyber Punk', 'Forest Elf', 'Lava Golem', 'Aqua Marine', 'Redstone Engineer', 'Diamond Guard', 'Phantom Thief', 'Golden Paladin'][i]}`,
  description: 'A high-quality 64x64 Minecraft skin with intricate details and shading. Perfect for PvP or roleplay servers.',
  price: Math.floor(Math.random() * 10) + 1.99,
  categories: [['PvP', 'Neon'], ['Mob', 'Green'], ['Dark', 'Fantasy'], ['Ender', 'Purple'], ['Sci-Fi', 'Cyber'], ['Fantasy', 'Nature'], ['Fantasy', 'Fire'], ['Water', 'Blue'], ['Technical', 'Red'], ['Armor', 'Blue'], ['Dark', 'Stealth'], ['Armor', 'Gold']][i],
  thumbnailBase64: `https://picsum.photos/seed/${i + 100}/300/300`, // Placeholder
  imagesBase64: [`https://picsum.photos/seed/${i + 100}/300/300`, `https://picsum.photos/seed/${i + 200}/300/300`],
  status: 'published',
  createdAt: new Date(Date.now() - Math.random() * 10000000000).toISOString(),
  stats: {
    likesCount: Math.floor(Math.random() * 100),
    purchasesCount: Math.floor(Math.random() * 50),
  },
  rating: (Math.floor(Math.random() * 20) + 30) / 10, // 3.0 to 5.0
}));

// --- Helper Functions ---

const getStorage = <T>(key: string, defaultVal: T): T => {
  const item = localStorage.getItem(key);
  return item ? JSON.parse(item) : defaultVal;
};

const setStorage = <T>(key: string, val: T) => {
  localStorage.setItem(key, JSON.stringify(val));
};

// --- API Methods ---

export const MockApi = {
  initialize: () => {
    if (!localStorage.getItem(STORAGE_KEYS.INIT)) {
      setStorage(STORAGE_KEYS.USERS, SEED_USERS);
      setStorage(STORAGE_KEYS.SKINS, SEED_SKINS);
      setStorage(STORAGE_KEYS.ORDERS, []);
      setStorage(STORAGE_KEYS.REVIEWS, []);
      setStorage(STORAGE_KEYS.COMMENTS, []);
      setStorage(STORAGE_KEYS.LIKES, []);
      setStorage(STORAGE_KEYS.CART, {}); // { userId: [itemId] }
      localStorage.setItem(STORAGE_KEYS.INIT, 'true');
      console.log('Mock Data Initialized');
    }
  },

  // Auth
  login: async (email: string, password: string): Promise<User> => {
    const users = getStorage<User[]>(STORAGE_KEYS.USERS, []);
    const user = users.find(u => u.email === email && u.passwordHash === password && !u.removed);
    if (!user) throw new Error('Invalid credentials');
    if (user.banned) throw new Error('Account is banned');
    return user;
  },

  register: async (fullName: string, email: string, password: string): Promise<User> => {
    const users = getStorage<User[]>(STORAGE_KEYS.USERS, []);
    if (users.find(u => u.email === email)) throw new Error('Email already exists');
    
    const newUser: User = {
      id: `u-${Date.now()}`,
      fullName,
      email,
      passwordHash: password,
      role: 'customer',
      banned: false,
      removed: false,
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    setStorage(STORAGE_KEYS.USERS, users);
    return newUser;
  },

  updateProfile: async (userId: string, updates: Partial<User>): Promise<User> => {
    const users = getStorage<User[]>(STORAGE_KEYS.USERS, []);
    const idx = users.findIndex(u => u.id === userId);
    if (idx === -1) throw new Error('User not found');
    
    const updatedUser = { ...users[idx], ...updates };
    users[idx] = updatedUser;
    setStorage(STORAGE_KEYS.USERS, users);
    return updatedUser;
  },

  // Skins
  getSkins: async (): Promise<Skin[]> => {
    return getStorage<Skin[]>(STORAGE_KEYS.SKINS, []);
  },

  getSkinById: async (id: string): Promise<Skin | undefined> => {
    const skins = getStorage<Skin[]>(STORAGE_KEYS.SKINS, []);
    return skins.find(s => s.id === id);
  },

  // Admin Skins
  saveSkin: async (skin: Skin): Promise<Skin> => {
    const skins = getStorage<Skin[]>(STORAGE_KEYS.SKINS, []);
    const idx = skins.findIndex(s => s.id === skin.id);
    if (idx >= 0) {
      skins[idx] = skin;
    } else {
      skins.push(skin);
    }
    setStorage(STORAGE_KEYS.SKINS, skins);
    return skin;
  },

  deleteSkin: async (id: string) => {
    const skins = getStorage<Skin[]>(STORAGE_KEYS.SKINS, []);
    const newSkins = skins.filter(s => s.id !== id);
    setStorage(STORAGE_KEYS.SKINS, newSkins);
  },

  // Interactions
  toggleLike: async (skinId: string, userId: string): Promise<boolean> => {
    const likes = getStorage<Like[]>(STORAGE_KEYS.LIKES, []);
    const existingIdx = likes.findIndex(l => l.skinId === skinId && l.userId === userId);
    let isLiked = false;
    
    if (existingIdx >= 0) {
      likes.splice(existingIdx, 1);
      isLiked = false;
    } else {
      likes.push({ skinId, userId });
      isLiked = true;
    }
    setStorage(STORAGE_KEYS.LIKES, likes);
    
    // Update skin stats
    const skins = getStorage<Skin[]>(STORAGE_KEYS.SKINS, []);
    const skinIdx = skins.findIndex(s => s.id === skinId);
    if (skinIdx >= 0) {
      skins[skinIdx].stats.likesCount += (isLiked ? 1 : -1);
      setStorage(STORAGE_KEYS.SKINS, skins);
    }

    return isLiked;
  },

  getLikes: async (): Promise<Like[]> => {
    return getStorage<Like[]>(STORAGE_KEYS.LIKES, []);
  },

  // Comments & Reviews
  addReview: async (review: Review) => {
    const reviews = getStorage<Review[]>(STORAGE_KEYS.REVIEWS, []);
    const existing = reviews.findIndex(r => r.userId === review.userId && r.skinId === review.skinId);
    if (existing >= 0) {
       reviews[existing] = { ...review, updatedAt: new Date().toISOString() };
    } else {
       reviews.push(review);
    }
    setStorage(STORAGE_KEYS.REVIEWS, reviews);

    // Recalc rating
    const skinReviews = reviews.filter(r => r.skinId === review.skinId && !r.hidden);
    const avg = skinReviews.reduce((acc, curr) => acc + curr.rating, 0) / skinReviews.length;
    
    const skins = getStorage<Skin[]>(STORAGE_KEYS.SKINS, []);
    const sIdx = skins.findIndex(s => s.id === review.skinId);
    if (sIdx >= 0) {
      skins[sIdx].rating = parseFloat(avg.toFixed(1));
      setStorage(STORAGE_KEYS.SKINS, skins);
    }
  },

  getReviews: async (skinId: string): Promise<Review[]> => {
    const reviews = getStorage<Review[]>(STORAGE_KEYS.REVIEWS, []);
    return reviews.filter(r => r.skinId === skinId && !r.hidden).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  addFeedComment: async (comment: FeedComment) => {
    const comments = getStorage<FeedComment[]>(STORAGE_KEYS.COMMENTS, []);
    comments.push(comment);
    setStorage(STORAGE_KEYS.COMMENTS, comments);
  },

  getFeedComments: async (skinId: string): Promise<FeedComment[]> => {
    const comments = getStorage<FeedComment[]>(STORAGE_KEYS.COMMENTS, []);
    return comments.filter(c => c.skinId === skinId && !c.hidden);
  },

  // Cart & Orders
  addToCart: async (userId: string, skinId: string) => {
    const cart = getStorage<Record<string, string[]>>(STORAGE_KEYS.CART, {});
    const userCart = cart[userId] || [];
    if (!userCart.includes(skinId)) {
      userCart.push(skinId);
      cart[userId] = userCart;
      setStorage(STORAGE_KEYS.CART, cart);
    }
  },

  removeFromCart: async (userId: string, skinId: string) => {
    const cart = getStorage<Record<string, string[]>>(STORAGE_KEYS.CART, {});
    if (cart[userId]) {
      cart[userId] = cart[userId].filter(id => id !== skinId);
      setStorage(STORAGE_KEYS.CART, cart);
    }
  },

  getCart: async (userId: string): Promise<Skin[]> => {
    const cart = getStorage<Record<string, string[]>>(STORAGE_KEYS.CART, {});
    const skinIds = cart[userId] || [];
    const skins = await MockApi.getSkins();
    return skins.filter(s => skinIds.includes(s.id));
  },

  createOrder: async (userId: string, items: {skinId: string, price: number, title: string, thumbnail: string}[]) => {
    const orders = getStorage<Order[]>(STORAGE_KEYS.ORDERS, []);
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      userId,
      items,
      total: items.reduce((sum, i) => sum + i.price, 0),
      createdAt: new Date().toISOString(),
      status: 'completed'
    };
    orders.push(newOrder);
    setStorage(STORAGE_KEYS.ORDERS, orders);

    // Clear cart
    const cart = getStorage<Record<string, string[]>>(STORAGE_KEYS.CART, {});
    cart[userId] = [];
    setStorage(STORAGE_KEYS.CART, cart);

    // Update purchase counts
    const skins = getStorage<Skin[]>(STORAGE_KEYS.SKINS, []);
    items.forEach(item => {
      const s = skins.find(sk => sk.id === item.skinId);
      if (s) s.stats.purchasesCount++;
    });
    setStorage(STORAGE_KEYS.SKINS, skins);

    return newOrder;
  },

  getOrders: async (userId?: string): Promise<Order[]> => {
    const orders = getStorage<Order[]>(STORAGE_KEYS.ORDERS, []);
    if (userId) return orders.filter(o => o.userId === userId);
    return orders;
  },

  hasPurchased: async (userId: string, skinId: string): Promise<boolean> => {
    const orders = getStorage<Order[]>(STORAGE_KEYS.ORDERS, []);
    return orders.some(o => o.userId === userId && o.items.some(i => i.skinId === skinId));
  },

  // Admin
  getAllUsers: async (): Promise<User[]> => {
    return getStorage<User[]>(STORAGE_KEYS.USERS, []);
  },

  updateUserStatus: async (userId: string, updates: { banned?: boolean, removed?: boolean }) => {
    const users = getStorage<User[]>(STORAGE_KEYS.USERS, []);
    const idx = users.findIndex(u => u.id === userId);
    if (idx >= 0) {
      users[idx] = { ...users[idx], ...updates };
      setStorage(STORAGE_KEYS.USERS, users);
    }
  },
  
  adminCreateUser: async (user: User) => {
    const users = getStorage<User[]>(STORAGE_KEYS.USERS, []);
    users.push(user);
    setStorage(STORAGE_KEYS.USERS, users);
  }
};

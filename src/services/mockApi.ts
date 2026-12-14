import type {
  LoginCredentials,
  RegisterData,
  User,
  UserRecord,
  UserRole,
} from "../types/user";
import type { Order, OrderStatus } from "../types/order";
import {
  addOrder,
  loadOrders,
  saveOrders,
  updateOrderDetails as saveOrderDetails,
  updateOrderStatus as saveOrderStatus,
  updateOrderReturnStatus,
} from "../utils/orderStorage";

const USERS_STORAGE_KEY = "blackglasses-users";
const CURRENT_USER_STORAGE_KEY = "blackglasses-current-user";

const MOCK_API_BASE_URL =
  "https://api.mockfly.dev/mocks/f12fd106-edd2-422b-993d-7a4859484434";

const USERS_API_URL = `${MOCK_API_BASE_URL}/users`;
const ORDERS_API_URL = `${MOCK_API_BASE_URL}/orders`;
interface MockLoginRecord {
  id?: string | number;
  email: string;
  password: string;
  fullName?: string;
  phone?: string;
  address?: string;
  role?: string;
  createdAt?: string;
}

function isMockLoginRecord(value: unknown): value is MockLoginRecord {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;

  return (
    typeof record.email === "string" &&
    typeof record.password === "string"
  );
}

function createDemoUsers(): UserRecord[] {
  return [
    {
      id: "admin-001",
      fullName: "Quản trị viên",
      email: "admin@blackglasses.vn",
      password: "admin123",
      phone: "0900000000",
      address: "",
      role: "Admin",
      authProvider: "password",
      createdAt: new Date().toISOString(),
    },
    {
      id: "user-001",
      fullName: "Nguyễn Văn User",
      email: "user@blackglasses.vn",
      password: "user123",
      phone: "0912345678",
      address: "Hà Nội",
      role: "User",
      authProvider: "password",
      createdAt: new Date().toISOString(),
    },
  ];
}

function normalizeRole(role: unknown): UserRole {
  return role === "Admin" || role === "admin" ? "Admin" : "User";
}

function normalizeUser(user: UserRecord): UserRecord {
  return {
    ...user,
    role: normalizeRole(user.role),
    addresses:
      user.addresses?.length ? user.addresses : user.address ? [user.address] : [],
    authProvider: user.authProvider ?? "password",
  };
}

function loadUsers(): UserRecord[] {
  const rawUsers = localStorage.getItem(USERS_STORAGE_KEY);
  const demoUsers = createDemoUsers();

  if (!rawUsers) {
    localStorage.setItem(
      USERS_STORAGE_KEY,
      JSON.stringify(demoUsers)
    );

    return demoUsers;
  }

  try {
    const users = JSON.parse(rawUsers) as UserRecord[];

    if (!Array.isArray(users)) {
      throw new Error("Dữ liệu người dùng không hợp lệ");
    }

    const normalizedUsers = users.map(normalizeUser);

    for (const demoUser of demoUsers) {
      const exists = normalizedUsers.some(
        (user) =>
          user.email.toLowerCase() === demoUser.email.toLowerCase()
      );

      if (!exists) {
        normalizedUsers.push(demoUser);
      }
    }

    localStorage.setItem(
      USERS_STORAGE_KEY,
      JSON.stringify(normalizedUsers)
    );

    return normalizedUsers;
  } catch {
    throw new Error("Dữ liệu người dùng không hợp lệ");
  }
}

function saveUsers(users: UserRecord[]) {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function removePassword(user: UserRecord): User {
  const { password: _password, ...safeUser } = user;
  return safeUser;
}

// Login
export async function login(
  credentials: LoginCredentials
): Promise<User> {
  const email = credentials.email.trim().toLowerCase();
  const password = credentials.password;

  if (!email || !password) {
    throw new Error("Vui lòng nhập email và mật khẩu");
  }

  const localUsers = loadUsers();
  const localUser = localUsers.find(
    (user) => user.email.trim().toLowerCase() === email
  );
  if (localUser) {
    if (localUser.password !== password) {
      throw new Error("Email hoặc mật khẩu không chính xác");
    }
    const safeUser = removePassword(localUser);
    localStorage.setItem(
      CURRENT_USER_STORAGE_KEY,
      JSON.stringify(safeUser)
    );
    return safeUser;
  }

  const response = await fetch(
    "https://api.mockfly.dev/mocks/f12fd106-edd2-422b-993d-7a4859484434/login",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    }
  );

  if (!response.ok) {
    throw new Error("Không thể kết nối đến API đăng nhập");
  }

  const payload: unknown = await response.json();
  const records = Array.isArray(payload) ? payload : [payload];

  const remoteUser = records.find(
    (record): record is MockLoginRecord =>
      isMockLoginRecord(record) &&
      record.email.trim().toLowerCase() === email
  );

  let user: User;

  if (remoteUser) {
    if (remoteUser.password !== password) {
      throw new Error("Email hoặc mật khẩu không chính xác");
    }

    user = {
      id: String(remoteUser.id ?? `mock-${email}`),
      fullName:
        remoteUser.fullName ?? email.split("@")[0],
      email: remoteUser.email,
      phone: remoteUser.phone ?? "",
      address: remoteUser.address ?? "",
      addresses: remoteUser.address ? [remoteUser.address] : [],
      authProvider: "password",
      role: normalizeRole(remoteUser.role),
      createdAt: remoteUser.createdAt ?? new Date().toISOString(),
    };
  } else {
    throw new Error("Email hoặc mật khẩu không chính xác");
  }

  const remoteRecord: UserRecord = {
    ...user,
    password,
    authProvider: "password",
  };
  saveUsers([...localUsers, remoteRecord]);
  localStorage.setItem(
    CURRENT_USER_STORAGE_KEY,
    JSON.stringify(user)
  );

  return user;
}

// Đăng ký
export async function register(data: RegisterData): Promise<User> {
  const fullName = data.fullName.trim();
  const email = data.email.trim().toLowerCase();
  const password = data.password;
  const phone = data.phone?.trim() ?? "";
  const address = data.address?.trim() ?? "";

  if (!fullName || !email || !password) {
    throw new Error("Vui lòng nhập đầy đủ thông tin bắt buộc");
  }

  if (password.length < 6) {
    throw new Error("Mật khẩu phải có ít nhất 6 ký tự");
  }

  const users = loadUsers();
  const emailExists = users.some(
    (user) => user.email.trim().toLowerCase() === email
  );

  if (emailExists) {
    throw new Error("Email này đã được đăng ký");
  }

  const newUser: UserRecord = {
    id: `user-${Date.now()}`,
    fullName,
    email,
    password,
    phone,
    address,
    addresses: address ? [address] : [],
    authProvider: "password",
    role: "User",
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  saveUsers(users);

  const safeUser = removePassword(newUser);

  localStorage.setItem(
    CURRENT_USER_STORAGE_KEY,
    JSON.stringify(safeUser)
  );

  return safeUser;
}

export function getCurrentUser(): User | null {
  const rawUser = localStorage.getItem(CURRENT_USER_STORAGE_KEY);

  if (!rawUser) {
    return null;
  }

  try {
    const user = JSON.parse(rawUser) as User;
    const normalizedUser: User = {
      ...user,
      role: normalizeRole(user.role),
      addresses:
        user.addresses?.length ? user.addresses : user.address ? [user.address] : [],
      authProvider: user.authProvider ?? "password",
    };

    localStorage.setItem(
      CURRENT_USER_STORAGE_KEY,
      JSON.stringify(normalizedUser)
    );

    return normalizedUser;
  } catch {
    localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
    return null;
  }
}

export function logout() {
  localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
}
function mapApiUser(value: unknown): User {
  if (typeof value !== "object" || value === null) {
    throw new Error("Dữ liệu user từ API không hợp lệ");
  }

  const record = value as Record<string, unknown>;

  if (
    (typeof record.id !== "string" &&
      typeof record.id !== "number") ||
    typeof record.email !== "string"
  ) {
    throw new Error("Dữ liệu user từ API thiếu id hoặc email");
  }

  return {
    id: String(record.id),
    fullName:
      typeof record.fullName === "string"
        ? record.fullName
        : typeof record.name === "string"
          ? record.name
          : record.email.split("@")[0],
    email: record.email,
    phone: typeof record.phone === "string" ? record.phone : "",
    address: typeof record.address === "string" ? record.address : "",
    role: normalizeRole(record.role),
    createdAt:
      typeof record.createdAt === "string"
        ? record.createdAt
        : new Date().toISOString(),
  };
}

export async function getUsers(): Promise<User[]> {
  const response = await fetch(USERS_API_URL);

  if (!response.ok) {
    throw new Error("Không thể tải danh sách người dùng");
  }

  const payload: unknown = await response.json();

  if (!Array.isArray(payload)) {
    throw new Error("API users phải trả về một mảng");
  }

  return payload.map(mapApiUser);
}

export async function updateUser(
  userId: string,
  changes: Pick<User, "fullName" | "phone" | "address"> &
    Partial<Pick<User, "addresses">>
): Promise<User> {
  const users = loadUsers();
  const targetIndex = users.findIndex((user) => user.id === userId);
  if (targetIndex === -1) {
    throw new Error("Không tìm thấy người dùng");
  }
  const targetUser = users[targetIndex];
  const updatedUser: UserRecord = {
    ...targetUser,
    fullName: changes.fullName.trim(),
    phone: changes.phone.trim(),
    address: changes.address.trim(),
    addresses:
      changes.addresses?.map((address) => address.trim()).filter(Boolean) ??
      targetUser.addresses,
  };
  users[targetIndex] = updatedUser;
  saveUsers(users);

  const safeUser = removePassword(updatedUser);
  if (getCurrentUser()?.id === userId) {
    localStorage.setItem(
      CURRENT_USER_STORAGE_KEY,
      JSON.stringify(safeUser)
    );
  }

  return safeUser;
}

export async function updateUserRole(
  userId: string,
  role: UserRole
): Promise<User> {
  const users = await getUsers();
  const targetUser = users.find((user) => user.id === userId);

  if (!targetUser) {
    throw new Error("Không tìm thấy người dùng");
  }

  if (getCurrentUser()?.id === userId) {
    throw new Error("Không thể thay đổi quyền của tài khoản đang đăng nhập");
  }

  if (targetUser.role === "Admin" && role === "User") {
    const adminCount = users.filter(
      (user) => user.role === "Admin"
    ).length;

    if (adminCount <= 1) {
      throw new Error("Không thể hạ quyền Admin cuối cùng");
    }
  }

  const response = await fetch(
    `${USERS_API_URL}/${encodeURIComponent(userId)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    }
  );

  if (!response.ok) {
    throw new Error("Không thể cập nhật quyền người dùng");
  }

  return { ...targetUser, role };
}

export async function deleteUser(userId: string): Promise<void> {
  const users = await getUsers();
  const targetUser = users.find((user) => user.id === userId);

  if (!targetUser) {
    throw new Error("Không tìm thấy người dùng");
  }

  if (getCurrentUser()?.id === userId) {
    throw new Error("Không thể xóa tài khoản đang đăng nhập");
  }

  if (targetUser.role === "Admin") {
    const adminCount = users.filter(
      (user) => user.role === "Admin"
    ).length;

    if (adminCount <= 1) {
      throw new Error("Không thể xóa Admin cuối cùng");
    }
  }

  const response = await fetch(
    `${USERS_API_URL}/${encodeURIComponent(userId)}`,
    { method: "DELETE" }
  );

  if (!response.ok) {
    throw new Error("Không thể xóa người dùng");
  }
}

function normalizeOrder(order: Order): Order {
  return {
    ...order,
    paymentStatus: order.paymentStatus ?? "pending",
    returnStatus: order.returnStatus ?? "none",
  };
}

export async function getOrders(): Promise<Order[]> {
  const storedOrders = loadOrders();

  try {
    const response = await fetch(ORDERS_API_URL);

    if (!response.ok) {
      throw new Error("Không thể tải danh sách đơn hàng");
    }

    const payload: unknown = await response.json();

    if (!Array.isArray(payload)) {
      throw new Error("API orders phải trả về một mảng");
    }

    const apiOrders = (payload as Order[]).map(normalizeOrder);

    if (storedOrders.length === 0) {
      saveOrders(apiOrders);
      return apiOrders;
    }

    // Giữ lại các đơn mới tạo ở local và trạng thái đã cập nhật ở local
    const storedMap = new Map(storedOrders.map((o) => [o.id, o]));
    const mergedApiOrders = apiOrders.map((o) => storedMap.get(o.id) ?? o);
    const apiIds = new Set(apiOrders.map((o) => o.id));
    const localOnlyOrders = storedOrders.filter((o) => !apiIds.has(o.id));
    const merged = [...localOnlyOrders, ...mergedApiOrders];

    saveOrders(merged);
    return merged;
  } catch {
    return storedOrders;
  }
}

export async function createOrder(newOrder: Order): Promise<Order> {
  try {
    await fetch(ORDERS_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newOrder),
    });
  } catch {
    // Mockfly chỉ hỗ trợ GET /orders, vẫn lưu đơn qua orderStorage để đồng bộ Admin & Customer
  }

  addOrder(newOrder);
  return newOrder;
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<Order> {
  try {
    await fetch(
      `${ORDERS_API_URL}/${encodeURIComponent(orderId)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }
    );
  } catch {
    // Mockfly có thể không hỗ trợ PATCH, vẫn cập nhật trạng thái trong orderStorage
  }

  return saveOrderStatus(orderId, status);
}

export async function updateOrderDetails(
  orderId: string,
  changes: {
    paymentStatus?: Order["paymentStatus"];
    returnStatus?: Order["returnStatus"];
  }
): Promise<Order> {
  return saveOrderDetails(orderId, changes);
}

export async function cancelCustomerOrder(
  orderId: string,
  userId: string
): Promise<Order> {
  const order = loadOrders().find((item) => item.id === orderId);
  if (!order) {
    throw new Error("Không tìm thấy đơn hàng");
  }
  if (order.userId !== userId) {
    throw new Error("Bạn không có quyền cập nhật đơn hàng này");
  }
  if (order.status !== "pending") {
    throw new Error("Chỉ có thể hủy đơn hàng đang chờ xác nhận");
  }
  return saveOrderStatus(orderId, "cancelled");
}

export async function requestOrderReturn(
  orderId: string,
  userId: string
): Promise<Order> {
  const order = loadOrders().find((item) => item.id === orderId);
  if (!order) {
    throw new Error("Không tìm thấy đơn hàng");
  }
  if (order.userId !== userId) {
    throw new Error("Bạn không có quyền cập nhật đơn hàng này");
  }
  if (order.status !== "completed") {
    throw new Error("Chỉ có thể yêu cầu trả hàng khi đơn đã hoàn thành");
  }
  if (order.returnStatus === "requested" || order.returnStatus === "approved") {
    throw new Error("Yêu cầu trả hàng đã được gửi");
  }
  return updateOrderReturnStatus(orderId, "requested");
}

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  if (newPassword.length < 6) {
    throw new Error("Mật khẩu mới phải có ít nhất 6 ký tự");
  }
  const users = loadUsers();
  const targetIndex = users.findIndex((user) => user.id === userId);
  if (targetIndex === -1) {
    throw new Error("Không tìm thấy người dùng");
  }
  if (users[targetIndex].password && users[targetIndex].password !== currentPassword) {
    throw new Error("Mật khẩu hiện tại không chính xác");
  }
  users[targetIndex] = {
    ...users[targetIndex],
    password: newPassword,
    authProvider: "password",
  };
  saveUsers(users);
}

export async function resetPassword(
  email: string,
  newPassword: string
): Promise<void> {
  if (newPassword.length < 6) {
    throw new Error("Mật khẩu mới phải có ít nhất 6 ký tự");
  }
  const users = loadUsers();
  const targetIndex = users.findIndex(
    (user) => user.email.toLowerCase() === email.trim().toLowerCase()
  );
  if (targetIndex === -1) {
    throw new Error("Không tìm thấy tài khoản với email này");
  }
  users[targetIndex] = { ...users[targetIndex], password: newPassword };
  saveUsers(users);
}

export async function loginWithGoogle(profile: {
  id: string;
  email: string;
  fullName: string;
}): Promise<User> {
  const users = loadUsers();
  let user = users.find(
    (item) => item.email.toLowerCase() === profile.email.toLowerCase()
  );

  if (user?.role === "Admin") {
    throw new Error("Không hỗ trợ đăng nhập Google cho tài khoản quản trị");
  }
  if (!user) {
    user = {
      id: `google-${profile.id}`,
      fullName: profile.fullName,
      email: profile.email.toLowerCase(),
      phone: "",
      address: "",
      addresses: [],
      authProvider: "google",
      role: "User",
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    saveUsers(users);
  }

  const safeUser = removePassword(user);
  localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(safeUser));
  return safeUser;
}
/**
 * RS Holidays Frontend API Client
 * Centralized service layer for interacting with RS Holidays Backend APIs.
 */

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  mobile: string;
  role: "USER" | "AGENT" | "ADMIN" | string;
  isEmailVerified: boolean;
  accountStatus: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SignupPayload {
  name: string;
  email: string;
  mobile: string;
  password: string;
  role?: "USER" | "AGENT" | string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface BackendPackage {
  id: number;
  packageName: string;
  state?: string;
  country?: string;
  fromPlace: string;
  toPlace: string;
  totalDays: number;
  totalNights: number;
  activities: string;
  ratings: number;
  prices: number;
  price: number;
  overview?: string;
  itenaries?: string;
  itenary: string;
  inclusions: string;
  exclusions: string;
  otherInfo?: string | null;
  importantDetails: string;
  ImportantDetails?: string;
  isLuxury: boolean;
  isluxury?: boolean;
  isDomestic?: boolean;
  isDevine?: boolean;
  isRomantic?: boolean;
  isHeritage?: boolean;
  video?: string | null;
  images?: string | null;
  packageVideo: string;
  departureTime?: string;
  arrivalTime?: string;
  totalDuration?: string;
  includedInPackage?: string;
  packageDescription: string;
  packageHighlights: string;
  totalSeats: number;
  availableSeats: number;
  occupiedSeats: number;
  category?: string;
  isLastMinute?: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  bookings?: BackendBooking[];
}

export interface BackendBooking {
  id: number;
  packageId: number;
  package?: BackendPackage;
  departureTime: string;
  departurePlace: string;
  arrivalTime: string;
  arrivalPlace: string;
  captianName: string;
  vehicleNumber: string;
  vehicleName: string;
  totalSeats: number;
  bookedSeats: number;
  availableSeats?: number;
  isWeekendTrip: boolean;
  isLastMinute: boolean;
  status: "OPEN" | "FAST_FILLING" | "FULL" | "COMPLETED" | "CANCELLED" | string;
  tripPrice?: number | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface BookingQueryParams {
  packageId?: number;
  isWeekendTrip?: boolean;
  isLastMinute?: boolean;
  status?: string;
  search?: string;
  fromDate?: string;
  toDate?: string;
  page?: number;
  limit?: number;
}

export interface PackageQueryParams {
  search?: string;
  state?: string;
  country?: string;
  fromPlace?: string;
  toPlace?: string;
  category?: string;
  isLastMinute?: boolean;
  isLuxury?: boolean;
  isDomestic?: boolean;
  isDevine?: boolean;
  isRomantic?: boolean;
  isHeritage?: boolean;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export interface BackendBlog {
  id: number;
  title: string;
  slug: string;
  description: string;
  image?: string | null;
  images?: string | null;   // JSON-encoded string array of extra gallery images
  category: string;
  destination?: string | null;
  author: string;
  tags?: string | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED" | string;
  featured: boolean;
  views: number;
  metaTitle?: string | null;
  metaDesc?: string | null;
  publishedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface BlogQueryParams {
  search?: string;
  category?: string;
  destination?: string;
  status?: string;
  featured?: boolean;
  page?: number;
  limit?: number;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  pagination?: PaginationMeta;
  token?: string;
  user?: AuthUser;
  errors?: Array<{ path: (string | number)[]; message: string }>;
}

export class ApiError extends Error {
  statusCode: number;
  errors?: Array<{ path?: (string | number)[]; message?: string }>;

  constructor(
    message: string,
    statusCode = 500,
    errors?: Array<{ path?: (string | number)[]; message?: string }>
  ) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

const TOKEN_KEY = "rs_holidays_token";
const USER_KEY = "rs_holidays_user";

export const getApiBaseUrl = (): string => {
  if (typeof window !== "undefined") {
    // In browser, check for custom env or default to standard backend port
    return process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
  }
  return process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
};

export const getStoredToken = (): string | null => {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setStoredToken = (token: string): void => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(TOKEN_KEY, token);
    document.cookie = `token=${token}; path=/; max-age=86400; SameSite=Lax`;
  } catch {
    // Ignore storage errors
  }
};

export const getStoredUser = (): AuthUser | null => {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setStoredUser = (user: AuthUser): void => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage errors
  }
};

export const clearStoredAuth = (): void => {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
  } catch {
    // Ignore storage errors
  }
};

/**
 * Core HTTP Request Wrapper
 */
async function request<T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const baseUrl = getApiBaseUrl().replace(/\/+$/, "");
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${baseUrl}${cleanEndpoint}`;

  const token = getStoredToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token && !headers["Authorization"]) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(url, {
      ...options,
      headers,
      credentials: "include",
    });

    const contentType = res.headers.get("content-type");
    let data: { message?: string; errors?: Array<{ message?: string }> } & Record<string, unknown>;

    if (contentType && contentType.includes("application/json")) {
      data = (await res.json()) as typeof data;
    } else {
      const text = await res.text();
      data = { message: text };
    }

    if (!res.ok) {
      if (res.status === 401 && !cleanEndpoint.includes("/login")) {
        clearStoredAuth();
      }
      let errorMessage = data?.message || `Request failed with status ${res.status}`;
      if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
        const validationMsg = data.errors.map((e) => e.message).filter(Boolean).join(", ");
        errorMessage = `${errorMessage}: ${validationMsg}`;
      }
      throw new ApiError(errorMessage, res.status, data?.errors);
    }

    return data as unknown as ApiResponse<T>;
  } catch (error: unknown) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(
      error instanceof Error
        ? error.message
        : "Unable to connect to the backend server. Please verify the backend is running.",
      0
    );
  }
}

/**
 * Authentication API Service
 */
export const authApi = {
  /**
   * Register a new user or agent
   */
  async signup(payload: SignupPayload): Promise<ApiResponse<AuthUser>> {
    return request<AuthUser>("/auth/signup", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  /**
   * Login with email and password
   */
  async login(payload: LoginPayload): Promise<ApiResponse<AuthUser>> {
    const res = await request<AuthUser>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (res.token) {
      setStoredToken(res.token);
    }
    if (res.user) {
      setStoredUser(res.user);
    }

    return res;
  },

  /**
   * Verify email with verification token
   */
  async verifyEmail(token: string): Promise<ApiResponse<null>> {
    return request<null>("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ token }),
    });
  },

  /**
   * Request password reset link via email
   */
  async forgotPassword(email: string): Promise<ApiResponse<null>> {
    return request<null>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  /**
   * Verify password reset token
   */
  async verifyResetToken(token: string): Promise<ApiResponse<{ valid: boolean; email: string; name: string }>> {
    const encoded = encodeURIComponent(token);
    return request<{ valid: boolean; email: string; name: string }>(`/auth/verify-reset-token?token=${encoded}`, {
      method: "GET",
    });
  },

  /**
   * Reset password with token
   */
  async resetPassword(payload: { token: string; newPassword: string; confirmPassword: string }): Promise<ApiResponse<null>> {
    return request<null>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  /**
   * Fetch authenticated user's live profile from backend
   */
  async getMe(): Promise<ApiResponse<AuthUser>> {
    const res = await request<AuthUser>("/auth/me", { method: "GET" });
    if (res.user) {
      setStoredUser(res.user);
    }
    return res;
  },

  /**
   * Update authenticated user's profile (name, mobile)
   */
  async updateMe(payload: { name?: string; mobile?: string }): Promise<ApiResponse<AuthUser>> {
    const res = await request<AuthUser>("/auth/me", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    if (res.user) {
      setStoredUser(res.user);
    }
    return res;
  },

  /**
   * Notify backend that user is currently active/logged in
   */
  async heartbeat(): Promise<void> {
    try {
      await request<null>("/auth/heartbeat", { method: "POST" });
    } catch {
      // Non-critical live presence ping
    }
  },

  /**
   * Logout current user and clear tokens
   */
  logout(): void {
    const currentUser = getStoredUser();
    if (currentUser?.id) {
      request<null>("/auth/logout", {
        method: "POST",
        body: JSON.stringify({ userId: currentUser.id }),
      }).catch(() => { });
    }
    clearStoredAuth();
  },

  /**
   * Get currently authenticated user from local storage
   */
  getCurrentUser(): AuthUser | null {
    return getStoredUser();
  },

  /**
   * Check if user is currently authenticated
   */
  isAuthenticated(): boolean {
    return !!getStoredToken() && !!getStoredUser();
  },
};

/**
 * Packages API Service
 */
export const packagesApi = {
  /**
   * Get all packages with optional search and pagination
   */
  async getAll(params?: PackageQueryParams): Promise<ApiResponse<BackendPackage[]>> {
    const searchParams = new URLSearchParams();

    if (params?.search) searchParams.append("search", params.search);
    if (params?.category) searchParams.append("category", params.category);
    if (params?.state) searchParams.append("state", params.state);
    if (params?.country) searchParams.append("country", params.country);
    if (params?.fromPlace) searchParams.append("fromPlace", params.fromPlace);
    if (params?.toPlace) searchParams.append("toPlace", params.toPlace);
    if (params?.isLuxury !== undefined) searchParams.append("isLuxury", String(params.isLuxury));
    if (params?.isLastMinute !== undefined) searchParams.append("isLastMinute", String(params.isLastMinute));
    if (params?.isDomestic !== undefined) searchParams.append("isDomestic", String(params.isDomestic));
    if (params?.isDevine !== undefined) searchParams.append("isDevine", String(params.isDevine));
    if (params?.isRomantic !== undefined) searchParams.append("isRomantic", String(params.isRomantic));
    if (params?.isHeritage !== undefined) searchParams.append("isHeritage", String(params.isHeritage));
    if (params?.isActive !== undefined) searchParams.append("isActive", String(params.isActive));
    if (params?.page) searchParams.append("page", String(params.page));
    if (params?.limit) searchParams.append("limit", String(params.limit));

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/packages?${queryString}` : "/packages";

    return request<BackendPackage[]>(endpoint, {
      method: "GET",
    });
  },

  /**
   * Get all luxury packages
   */
  async getLuxury(params?: PackageQueryParams): Promise<ApiResponse<BackendPackage[]>> {
    const searchParams = new URLSearchParams();

    if (params?.search) searchParams.append("search", params.search);
    if (params?.page) searchParams.append("page", String(params.page));
    if (params?.limit) searchParams.append("limit", String(params.limit));

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/packages/luxury?${queryString}` : "/packages/luxury";

    return request<BackendPackage[]>(endpoint, {
      method: "GET",
    });
  },

  /**
   * Get all last-minute deal packages
   */
  async getLastMinute(params?: PackageQueryParams): Promise<ApiResponse<BackendPackage[]>> {
    const searchParams = new URLSearchParams();

    if (params?.search) searchParams.append("search", params.search);
    if (params?.page) searchParams.append("page", String(params.page));
    if (params?.limit) searchParams.append("limit", String(params.limit));

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/packages/last-minute?${queryString}` : "/packages/last-minute";

    return request<BackendPackage[]>(endpoint, {
      method: "GET",
    });
  },

  /**
   * Get a single package by its ID
   */
  async getById(id: number | string): Promise<ApiResponse<BackendPackage>> {
    return request<BackendPackage>(`/packages/${id}`, {
      method: "GET",
    });
  },

  /**
   * Create a new package
   */
  async create(data: Partial<BackendPackage>): Promise<ApiResponse<BackendPackage>> {
    return request<BackendPackage>("/packages", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  /**
   * Update an existing package by ID
   */
  async update(id: number | string, data: Partial<BackendPackage>): Promise<ApiResponse<BackendPackage>> {
    return request<BackendPackage>(`/packages/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete a package by ID
   */
  async delete(id: number | string): Promise<ApiResponse<null>> {
    return request<null>(`/packages/${id}`, {
      method: "DELETE",
    });
  },
};

/**
 * Blogs API Service
 */
export const blogsApi = {
  /**
   * Get all blogs with optional filtering and pagination
   */
  async getAll(params?: BlogQueryParams): Promise<ApiResponse<BackendBlog[]>> {
    const searchParams = new URLSearchParams();

    if (params?.search) searchParams.append("search", params.search);
    if (params?.category) searchParams.append("category", params.category);
    if (params?.destination) searchParams.append("destination", params.destination);
    if (params?.status) searchParams.append("status", params.status);
    if (params?.featured !== undefined) searchParams.append("featured", String(params.featured));
    if (params?.page) searchParams.append("page", String(params.page));
    if (params?.limit) searchParams.append("limit", String(params.limit));

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/blogs?${queryString}` : "/blogs";

    return request<BackendBlog[]>(endpoint, {
      method: "GET",
    });
  },

  /**
   * Get a single blog post by its ID or Slug
   */
  async getByIdOrSlug(idOrSlug: number | string): Promise<ApiResponse<BackendBlog>> {
    return request<BackendBlog>(`/blogs/${idOrSlug}`, {
      method: "GET",
    });
  },

  /**
   * Create a new blog post
   */
  async create(data: Partial<BackendBlog>): Promise<ApiResponse<BackendBlog>> {
    return request<BackendBlog>("/blogs", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  /**
   * Update an existing blog post by ID
   */
  async update(id: number | string, data: Partial<BackendBlog>): Promise<ApiResponse<BackendBlog>> {
    return request<BackendBlog>(`/blogs/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete a blog post by ID
   */
  async delete(id: number | string): Promise<ApiResponse<null>> {
    return request<null>(`/blogs/${id}`, {
      method: "DELETE",
    });
  },
};

/**
 * Bookings API Service
 * Handles scheduled trips / package departures
 */
export const bookingsApi = {
  /**
   * Get all bookings with optional filtering
   */
  async getAll(params?: BookingQueryParams): Promise<ApiResponse<BackendBooking[]>> {
    const searchParams = new URLSearchParams();

    if (params?.packageId) searchParams.append("packageId", String(params.packageId));
    if (params?.isWeekendTrip !== undefined) searchParams.append("isWeekendTrip", String(params.isWeekendTrip));
    if (params?.isLastMinute !== undefined) searchParams.append("isLastMinute", String(params.isLastMinute));
    if (params?.status) searchParams.append("status", params.status);
    if (params?.search) searchParams.append("search", params.search);
    if (params?.fromDate) searchParams.append("fromDate", params.fromDate);
    if (params?.toDate) searchParams.append("toDate", params.toDate);
    if (params?.page) searchParams.append("page", String(params.page));
    if (params?.limit) searchParams.append("limit", String(params.limit));

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/bookings?${queryString}` : "/bookings";

    return request<BackendBooking[]>(endpoint, {
      method: "GET",
    });
  },

  /**
   * Get a single booking by ID
   */
  async getById(id: number | string): Promise<ApiResponse<BackendBooking>> {
    return request<BackendBooking>(`/bookings/${id}`, {
      method: "GET",
    });
  },

  /**
   * Create a new booking / scheduled trip for a package
   */
  async create(data: Partial<BackendBooking>): Promise<ApiResponse<BackendBooking>> {
    return request<BackendBooking>("/bookings", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  /**
   * Update an existing booking by ID
   */
  async update(id: number | string, data: Partial<BackendBooking>): Promise<ApiResponse<BackendBooking>> {
    return request<BackendBooking>(`/bookings/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete a booking by ID
   */
  async delete(id: number | string): Promise<ApiResponse<null>> {
    return request<null>(`/bookings/${id}`, {
      method: "DELETE",
    });
  },

  /**
   * Get weekend trips
   */
  async getWeekend(params?: BookingQueryParams): Promise<ApiResponse<BackendBooking[]>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append("page", String(params.page));
    if (params?.limit) searchParams.append("limit", String(params.limit));
    const qs = searchParams.toString();
    return request<BackendBooking[]>(qs ? `/bookings/weekend?${qs}` : "/bookings/weekend", {
      method: "GET",
    });
  },

  /**
   * Get last-minute bookings
   */
  async getLastMinute(params?: BookingQueryParams): Promise<ApiResponse<BackendBooking[]>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append("page", String(params.page));
    if (params?.limit) searchParams.append("limit", String(params.limit));
    const qs = searchParams.toString();
    return request<BackendBooking[]>(qs ? `/bookings/last-minute?${qs}` : "/bookings/last-minute", {
      method: "GET",
    });
  },

  /**
   * Get bookings for a specific package ID
   */
  async getByPackage(packageId: number | string, params?: BookingQueryParams): Promise<ApiResponse<BackendBooking[]>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append("page", String(params.page));
    if (params?.limit) searchParams.append("limit", String(params.limit));
    const qs = searchParams.toString();
    return request<BackendBooking[]>(qs ? `/bookings/package/${packageId}?${qs}` : `/bookings/package/${packageId}`, {
      method: "GET",
    });
  },
};

export interface CustomerBookingPassengerPayload {
  firstName: string;
  lastName: string;
  age?: number | null;
  gender?: string | null;
  email?: string | null;
  phone?: string | null;
  passportNumber?: string | null;
  isPrimary: boolean;
}

export interface CreateCustomerBookingPayload {
  packageId: number;
  departureId: number;
  totalTravelers: number;
  passengers: CustomerBookingPassengerPayload[];
  currency?: string;
  specialRequest?: string | null;
  couponCode?: string | null;
}

export interface BackendCustomerBooking {
  id: number;
  bookingReference: string;
  totalTravelers: number;
  bookingDate?: string;
  subtotal?: number | string;
  discountAmount?: number | string;
  taxAmount?: number | string;
  totalAmount?: number | string;
  currency?: string;
  status: string;
  paymentStatus?: string;
  specialRequest?: string | null;
  couponCode?: string | null;
  createdAt?: string;
  package?: {
    id: number;
    packageName: string;
    state?: string;
    country?: string;
    fromPlace?: string;
    toPlace?: string;
    totalDays?: number;
    totalNights?: number;
    prices?: number;
    images?: string | null;
  };
  departure?: {
    id: number;
    departureTime?: string;
    departurePlace?: string;
    arrivalTime?: string;
    arrivalPlace?: string;
    tripPrice?: number;
    status?: string;
    vehicleName?: string;
    vehicleNumber?: string;
    captianName?: string;
  };
  passengers?: Array<{
    id: number;
    firstName: string;
    lastName: string;
    age?: number | null;
    gender?: string | null;
    email?: string | null;
    phone?: string | null;
    isPrimary?: boolean;
  }>;
}

export interface BackendEnquiry {
  id: number;
  enquiryCode: string;
  enquiryType: string;
  customerName: string;
  email: string;
  phone: string;
  subject?: string | null;
  message: string;
  destination?: string | null;
  travelDate?: string | null;
  travelers?: number | null;
  status: string;
  priority: string;
  resolutionNotes?: string | null;
  createdAt: string;
  updatedAt: string;
  package?: { id: number; packageName: string } | null;
  assignedAgent?: { id: number; name: string; email: string } | null;
}

export const customerBookingsApi = {
  async getAvailableDepartures(
    packageId?: number
  ): Promise<ApiResponse<BackendBooking[]> & { matchedByPackage?: boolean }> {
    const qs = packageId ? `?packageId=${packageId}` : "";
    return request<BackendBooking[]>(`/customer-bookings/available-departures${qs}`, {
      method: "GET",
    });
  },

  async createMy(payload: CreateCustomerBookingPayload): Promise<ApiResponse<BackendCustomerBooking>> {
    return request<BackendCustomerBooking>("/customer-bookings/my", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async getMy(params?: { page?: number; limit?: number }): Promise<ApiResponse<BackendCustomerBooking[]>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append("page", String(params.page));
    if (params?.limit) searchParams.append("limit", String(params.limit));
    const qs = searchParams.toString();
    return request<BackendCustomerBooking[]>(qs ? `/customer-bookings/my?${qs}` : "/customer-bookings/my", {
      method: "GET",
    });
  },

  async getMyById(id: number): Promise<ApiResponse<BackendCustomerBooking>> {
    return request<BackendCustomerBooking>(`/customer-bookings/my/${id}`, {
      method: "GET",
    });
  },

  async cancelMy(id: number, reason?: string): Promise<ApiResponse<BackendCustomerBooking>> {
    return request<BackendCustomerBooking>(`/customer-bookings/my/${id}/cancel`, {
      method: "PATCH",
      body: JSON.stringify({ cancellationReason: reason || "Cancelled by customer" }),
    });
  },
};

export interface CreateEnquiryPayload {
  enquiryType?: "USER_QUERY" | "AGENT_QUERY" | "SUPPORT" | "PACKAGE_ENQUIRY" | "CALLBACK";
  customerName: string;
  email: string;
  phone: string;
  subject?: string;
  message: string;
  destination?: string;
  travelDate?: string;
  travelers?: number;
  budget?: string;
  packageId?: number;
  priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
}

export const enquiriesApi = {
  async create(payload: CreateEnquiryPayload): Promise<ApiResponse<BackendEnquiry>> {
    return request<BackendEnquiry>("/enquiries", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async getMy(params?: { page?: number; limit?: number }): Promise<ApiResponse<BackendEnquiry[]>> {
    const sp = new URLSearchParams();
    if (params?.page) sp.append("page", String(params.page));
    if (params?.limit) sp.append("limit", String(params.limit));
    const qs = sp.toString();
    return request<BackendEnquiry[]>(qs ? `/enquiries/my?${qs}` : "/enquiries/my", { method: "GET" });
  },

  async getAssigned(params?: { status?: string; page?: number; limit?: number }): Promise<ApiResponse<BackendEnquiry[]>> {
    const sp = new URLSearchParams();
    if (params?.status) sp.append("status", params.status);
    if (params?.page) sp.append("page", String(params.page));
    if (params?.limit) sp.append("limit", String(params.limit));
    const qs = sp.toString();
    return request<BackendEnquiry[]>(qs ? `/enquiries/assigned?${qs}` : "/enquiries/assigned", { method: "GET" });
  },

  async update(
    id: number,
    payload: { status?: string; followUpDate?: string | null; internalNotes?: string; resolutionNotes?: string; note?: string }
  ): Promise<ApiResponse<BackendEnquiry>> {
    return request<BackendEnquiry>(`/enquiries/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
};

export const wishlistApi = {
  async getAll(): Promise<ApiResponse<Array<{ id: number; packageId: number; createdAt: string; package: BackendPackage }>>> {
    return request<Array<{ id: number; packageId: number; createdAt: string; package: BackendPackage }>>("/wishlist", { method: "GET" });
  },

  async add(packageId: number): Promise<ApiResponse<Record<string, unknown>>> {
    return request<Record<string, unknown>>("/wishlist", {
      method: "POST",
      body: JSON.stringify({ packageId }),
    });
  },

  async remove(packageId: number): Promise<ApiResponse<Record<string, unknown>>> {
    return request<Record<string, unknown>>(`/wishlist/${packageId}`, { method: "DELETE" });
  },
};

export const newsletterApi = {
  async subscribe(email: string): Promise<ApiResponse<{ id?: number; email?: string }>> {
    return request<{ id?: number; email?: string }>("/newsletter/subscribe", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },
};

export interface ValidateCouponResponse {
  coupon: {
    id: number;
    couponCode: string;
    title: string;
    discountType: "PERCENTAGE" | "FIXED";
    discountAmount: number;
  };
  discountAmount: number;
  finalAmount: number;
}

export const couponsApi = {
  async validate(payload: {
    couponCode: string;
    bookingAmount: number;
    packageId?: number;
  }): Promise<ApiResponse<ValidateCouponResponse>> {
    return request<ValidateCouponResponse>("/coupons/validate", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};

export default {
  auth: authApi,
  packages: packagesApi,
  bookings: bookingsApi,
  customerBookings: customerBookingsApi,
  coupons: couponsApi,
  blogs: blogsApi,
};


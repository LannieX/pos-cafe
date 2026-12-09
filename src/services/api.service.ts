const MODE = process.env.NEXT_PUBLIC_MODE || "dev";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || (MODE === "prod"
  ? "https://pos-cafe-services.onrender.com" 
  : "http://localhost:4444");

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, statusText: string) {
    super(`API Error: ${statusText}`);
    this.status = status;
  }
}

export const ApiServices = async (
  method: HttpMethod, 
  endpoint: string, 
  data?: object,
) => {
  try {
    const url = new URL(`${BASE_URL}${endpoint}`);

    const options: RequestInit = {
      method,
      headers: {
        "Content-Type": "application/json",
      },
    };
    if (endpoint !== "/auth/login" && typeof document !== "undefined") {
      const token = document.cookie.match(/(?:^|;\s*)auth_token=([^;]+)/)?.[1];
      if (token && token !== "mock_token_value") {
        options.headers = {
          ...options.headers,
          Authorization: `Bearer ${decodeURIComponent(token)}`,
        };
      }
    }

    if (method === "GET") {
      if (data) {
        Object.entries(data).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== "") {
            url.searchParams.append(key, String(value));
          }
        });
      }
    } else {
      if (data) {
        options.body = JSON.stringify(data);
      }
    }

    const response = await fetch(url.toString(), options);

    if (!response.ok) {
      throw new ApiError(response.status, response.statusText);
    }

    return await response.json();

  } catch (error) {
    console.error("ApiServices Error:", error);
    throw error;
  }
};

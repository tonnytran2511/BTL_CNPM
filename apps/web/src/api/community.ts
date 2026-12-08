import type {
  AccountProfile,
  CreateSupportPost,
  SupportPost,
} from "@emobility/contracts";
import { request } from "./client";

export const communityApi = {
  profile: (signal?: AbortSignal) =>
    request<AccountProfile>("/account/profile", { signal }),
  saveProfile: (profile: AccountProfile) =>
    request<AccountProfile>("/account/profile", {
      method: "PUT",
      body: JSON.stringify(profile),
    }),
  deleteAccount: () =>
    request<{ success: boolean }>("/account", { method: "DELETE" }),
  posts: (signal?: AbortSignal) =>
    request<SupportPost[]>("/support/posts", { signal }),
  createPost: (input: CreateSupportPost) =>
    request<SupportPost>("/support/posts", {
      method: "POST",
      body: JSON.stringify(input),
    }),
};

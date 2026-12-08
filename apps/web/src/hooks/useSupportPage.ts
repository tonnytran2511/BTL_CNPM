import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { SupportPost } from "@emobility/contracts";
import { communityApi } from "../api/community";

export function useSupportPage() {
  const [posts, setPosts] = useState<SupportPost[]>([]);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    void communityApi.posts(controller.signal).then(
      (next) => {
        if (controller.signal.aborted) return;
        setPosts(next);
        setLoading(false);
      },
      (e: Error) => {
        if (controller.signal.aborted) return;
        setError(e.message);
        setLoading(false);
      },
    );
    return () => controller.abort();
  }, [attempt]);
  const refresh = () => {
    setLoading(true);
    setError("");
    setAttempt((current) => current + 1);
  };
  const publish = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setError("");
    setBusy(true);
    try {
      const post = await communityApi.createPost({
        hubId: String(form.get("hubId") ?? ""),
        content: String(form.get("content") ?? ""),
      });
      setPosts((current) =>
        [post, ...current.filter((item) => item.id !== post.id)].slice(0, 100),
      );
      setCreating(false);
      refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không thể đăng bài hỗ trợ.");
    } finally {
      setBusy(false);
    }
  };
  return {
    posts,
    creating,
    setCreating,
    busy,
    loading,
    error,
    publish,
    refresh,
  };
}

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { AccountProfile } from "@emobility/contracts";
import { communityApi } from "../api/community";
import { prepareAvatar } from "../utils/avatar";

export function useAccountPage(
  onSaved: (name: string) => void,
  onDeleted: () => void,
) {
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    void communityApi.profile(controller.signal).then(
      (next) => {
        if (controller.signal.aborted) return;
        setProfile(next);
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
  const retry = () => {
    setError("");
    setLoading(true);
    setAttempt((current) => current + 1);
  };
  const change = (field: keyof AccountProfile, value: string | null) => {
    setMessage("");
    setProfile((current) => current && { ...current, [field]: value });
  };
  const chooseAvatar = async (file?: File) => {
    if (!file || busy) return;
    setError("");
    setBusy(true);
    try {
      change("avatar", await prepareAvatar(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không thể xử lý ảnh.");
    } finally {
      setBusy(false);
    }
  };
  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile || busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const saved = await communityApi.saveProfile({
        ...profile,
        name: profile.name.trim(),
        university: profile.university?.trim() || null,
        studentNumber: profile.studentNumber?.trim() || null,
        contactEmail: profile.contactEmail?.trim() || null,
        phone: profile.phone?.trim() || null,
      });
      setProfile(saved);
      onSaved(saved.name);
      setMessage("Đã lưu hồ sơ.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không thể lưu hồ sơ.");
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    if (!confirmDelete || busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await communityApi.deleteAccount();
      onDeleted();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không thể xóa tài khoản.");
      setBusy(false);
    }
  };
  return {
    profile,
    loading,
    busy,
    error,
    message,
    confirmDelete,
    setConfirmDelete,
    change,
    chooseAvatar,
    save,
    remove,
    retry,
  };
}

import { useEffect, useState } from "react";
import { QQ_GROUPS } from "../constants";

interface QQGroup {
  number: string;
  link: string;
}

interface QQGroups {
  user: QQGroup;
  dev: QQGroup;
}

const CACHE_KEY = "maaend-qq-groups";
const CACHE_TTL = 1000 * 60 * 60; // 1 hour

const fallback: QQGroups = {
  user: { number: QQ_GROUPS.USER_GROUP, link: QQ_GROUPS.USER_GROUP_LINK },
  dev: { number: QQ_GROUPS.DEV_GROUP, link: QQ_GROUPS.DEV_GROUP_LINK },
};

function readCache(): QQGroups | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { data, ts } = JSON.parse(raw);
    if (Date.now() - ts > CACHE_TTL) return null;
    return data;
  } catch {
    return null;
  }
}

function writeCache(data: QQGroups) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ data, ts: Date.now() }));
  } catch {
    // storage full or unavailable
  }
}

let pending: Promise<QQGroups> | undefined;

async function fetchGroups(): Promise<QQGroups> {
  const cached = readCache();
  if (cached) return cached;

  try {
    const res = await fetch("https://end.maafw.com/index.json");
    if (!res.ok) return fallback;
    const { qq_groups: qq } = await res.json();
    if (
      !qq?.user?.number ||
      !qq.user.link ||
      !qq?.dev?.number ||
      !qq.dev.link
    ) {
      return fallback;
    }
    const result = { user: qq.user, dev: qq.dev };
    writeCache(result);
    return result;
  } catch {
    return fallback;
  }
}

export function useQQGroups() {
  const [groups, setGroups] = useState<QQGroups>(fallback);

  useEffect(() => {
    // 页头和页脚共享本次请求，后续挂载仍按原来的缓存有效期读取。
    pending ??= fetchGroups().finally(() => {
      pending = undefined;
    });
    pending.then(setGroups);
  }, []);

  return groups;
}

"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import CopyButton from "@/components/CopyButton";
import { Icon, btnSecondary } from "@/components/omr";
import { commandSlug } from "@/lib/drills";
import { COMMAND_GROUPS, docsLink, isSlashCommand, searchCommands, suggestSlashCommand, type Command } from "@/lib/commands";

const SUGGESTIONS = ["계획", "이어서", "권한", "요약", "리뷰"];

/** Starts from `?q=`, so coming back from a practice question shows the same result. */
export function CommandReferenceFromUrl() {
  return <CommandReference initialQuery={useSearchParams()?.get("q") ?? ""} />;
}

function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && target.matches("input, textarea, select, [contenteditable]");
}

export default function CommandReference({ initialQuery = "" }: { initialQuery?: string }) {
  const [query, setQueryState] = useState(initialQuery);
  const searchRef = useRef<HTMLInputElement>(null);
  const { exact, found } = searchCommands(query);

  function setQuery(next: string) {
    setQueryState(next);
    const url = new URL(window.location.href);
    if (next.trim()) url.searchParams.set("q", next);
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
  }

  // "/" goes to the search field, as it does in many developer tools.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
      e.preventDefault();
      searchRef.current?.focus();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <label className="flex items-stretch border-[1.5px] border-ink bg-paper focus-within:border-marker">
          <span className="flex flex-none items-center border-r-[1.5px] border-ink bg-ink-tint px-4 text-[0.85rem] font-bold text-ink-strong">
            찾기
          </span>
          <input
            ref={searchRef}
            type="search"
            enterKeyHint="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="예: 모델 변경, 바뀐 코드, /plan"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="framed min-h-12 min-w-0 flex-1 bg-transparent px-3 text-marker outline-none"
          />
        </label>
        <div className="flex flex-wrap items-center gap-2 text-[0.85rem]">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={query === s}
              onClick={() => setQuery(query === s ? "" : s)}
              className="min-h-9 border border-ink-line px-3 font-bold text-ink-strong hover:bg-ink-tint aria-pressed:border-marker aria-pressed:bg-marker aria-pressed:text-paper"
            >
              {s}
            </button>
          ))}
          <p role="status" className="ml-auto text-text-2">
            {!query.trim() ? "" : exact ? `${found.length}개 찾음` : `가까운 명령 ${found.length}개`}
          </p>
        </div>
      </div>

      {found.length === 0 && <NoMatch query={query.trim()} onPick={setQuery} />}

      {!exact && (
        <p className="text-[0.95rem] leading-7 text-text [overflow-wrap:anywhere]">
          “{query.trim().slice(0, 60)}”에 꼭 맞는 명령은 없어서, 일부 낱말이 맞는 명령을 보여 드립니다.
        </p>
      )}

      {COMMAND_GROUPS.map((group) => {
        const items = found.filter((c) => c.group === group.id);
        if (items.length === 0) return null;
        return (
          <section key={group.id} aria-labelledby={`group-${group.id}`} className="grid gap-4 lg:grid-cols-[13rem_1fr] lg:gap-8">
            <div className="lg:sticky lg:top-20 lg:self-start">
              <h2 id={`group-${group.id}`} className="font-serif text-[1.5rem] font-extrabold text-marker">
                {group.title}
              </h2>
              <p className="mt-1 text-[0.85rem] leading-6 text-text-2">{group.note}</p>
            </div>
            <ul className="border-[1.5px] border-ink">
              {items.map((c) => (
                <CommandRow key={c.name} command={c} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function CommandRow({ command: c }: { command: Command }) {
  return (
    <li className="grid gap-x-5 gap-y-2 border-b border-ink-line px-4 py-4 last:border-b-0 md:grid-cols-[9.5rem_1fr_auto] sm:px-5">
      <h3 className="font-mono text-[1.05rem] font-bold text-marker">{c.name}</h3>
      <div className="min-w-0">
        <p className="text-[0.95rem] leading-7 text-text">{c.purpose}</p>
        {c.example !== c.name && (
          <p className="mt-1 font-mono text-[0.85rem] leading-6 text-ink-strong [overflow-wrap:anywhere]">{c.example}</p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-5 self-start text-[0.85rem] md:-my-2">
        <Link
          href={`/practice?c=${commandSlug(c.name)}`}
          aria-label={`${c.name} 연습하기`}
          className="inline-flex min-h-10 items-center gap-1.5 border-[1.5px] border-ink px-3 font-bold text-ink-strong transition-colors hover:bg-ink-tint"
        >
          연습하기
          <Icon name="arrow" size={15} />
        </Link>
        <CopyButton
          text={c.example}
          describe={c.name}
          className="inline-flex min-h-11 items-center gap-1.5 font-bold text-ink-strong hover:underline"
        />
        <a
          href={docsLink(c.anchor)}
          target="_blank"
          rel="noreferrer"
          aria-label={`${c.name} 공식 문서 (새 탭)`}
          className="inline-flex min-h-11 items-center text-text-2 underline underline-offset-4 hover:text-ink-strong"
        >
          공식 문서
        </a>
      </div>
    </li>
  );
}

function NoMatch({ query, onPick }: { query: string; onPick: (q: string) => void }) {
  const name = query.replace(/^\//, "");
  const isSlash = query.startsWith("/");
  const near = isSlash ? suggestSlashCommand(name) : null;
  return (
    <div className="flex flex-col items-start gap-4 border-[1.5px] border-ink bg-paper p-6">
      <p className="text-[0.95rem] leading-7 text-text [overflow-wrap:anywhere]">
        {isSlash && isSlashCommand(name)
          ? `${query}는 실제로 있는 명령이지만 이 사전에는 싣지 않았습니다. 공식 문서에서 확인해 주세요.`
          : `“${query.slice(0, 60)}”에 맞는 명령을 찾지 못했습니다. 다른 낱말로 검색해 보세요.`}
      </p>
      <button type="button" onClick={() => onPick(near ?? "")} className={btnSecondary}>
        {near ? `${near} 보기` : "전체 명령 보기"}
        <Icon name="arrow" size={16} />
      </button>
    </div>
  );
}

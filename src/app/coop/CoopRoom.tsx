"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import AnswerForm from "@/components/AnswerForm";
import CopyButton from "@/components/CopyButton";
import { COOP_CHALLENGES, type Challenge } from "@/lib/challenges";
import { getDeviceId, getDisplayName, setDisplayName } from "@/lib/device-id";
import { blockImeEnter } from "@/lib/ime";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import {
  CHAT_MAX_CHARS,
  acceptSolved,
  appendChat,
  clipChatText,
  makeRoomId,
  membersFromPresence,
  normalizeRoomCode,
  type Member,
  type SolvedEvent,
} from "@/lib/multiplayer";
import {
  Icon,
  Notice,
  PageHeader,
  RichText,
  SheetBand,
  Stamp,
  Verdict,
  backLink,
  btnPrimary,
  btnSecondary,
  focusOnMount,
} from "@/components/omr";

type ChatLine = { from: string; name: string; text: string; at: number };
type Solved = SolvedEvent;

export default function CoopRoom() {
  const router = useRouter();
  const search = useSearchParams();
  const roomId = (search?.get("room") ?? "").toUpperCase();

  if (!roomId) return <Lobby onCreate={(id) => router.push(`/coop?room=${id}`)} />;
  if (!isSupabaseConfigured()) return <SoloCoop roomId={roomId} />;

  return <Room key={roomId} roomId={roomId} />;
}

function Lobby({ onCreate }: { onCreate: (id: string) => void }) {
  const [joinId, setJoinId] = useState("");
  const live = isSupabaseConfigured();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader band={{ left: "3교시 · 협업", right: live ? "2인 1조" : "혼자 연습" }} title="코업 모드">
        <p className="text-[0.95rem] text-text-2">
          기능 하나를 추가하는 상황을 규칙 만들기, 계획, 목표, 리뷰 순서로 함께 풉니다.
        </p>
        {!live && <OfflineNotice />}
      </PageHeader>

      <section className="flex flex-col gap-3 border-[1.5px] border-ink bg-paper p-5 sm:p-6">
        <h2 className="font-serif text-xl font-extrabold text-marker">{live ? "방 만들기" : "혼자 풀기"}</h2>
        <p className="text-[0.95rem] text-text-2">
          {live
            ? "5자리 방 코드가 만들어집니다. 주소를 친구에게 보내면 같은 방에서 만납니다."
            : `한 상황을 이어서 푸는 문제 ${COOP_CHALLENGES.length}개입니다.`}
        </p>
        <button onClick={() => onCreate(makeRoomId())} className={`${btnPrimary} self-start`}>
          {live ? "새 방 만들기" : "코업 문제 혼자 풀기"}
          <Icon name="arrow" />
        </button>
      </section>

      {live && (
        <section className="flex flex-col gap-3 border-[1.5px] border-ink bg-paper p-5 sm:p-6">
          <h2 className="font-serif text-xl font-extrabold text-marker">친구가 만든 방에 들어가기</h2>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (joinId.length >= 4) onCreate(joinId);
            }}
          >
            <label className="sr-only" htmlFor="room-code">방 코드</label>
            <input
              id="room-code"
              value={joinId}
              onChange={(e) => setJoinId(normalizeRoomCode(e.target.value))}
              placeholder="방 코드 (예: A4F2X)"
              onKeyDown={blockImeEnter}
              autoCapitalize="characters"
              autoComplete="off"
              className="min-h-11 min-w-0 flex-1 border-[1.5px] border-ink bg-paper px-3 font-mono uppercase tracking-[0.2em] text-marker outline-none focus:border-marker"
            />
            <button type="submit" disabled={joinId.length < 4} className={btnSecondary}>
              입장
            </button>
          </form>
        </section>
      )}
    </div>
  );
}

function OfflineNotice() {
  return (
    <Notice>
      지금은 친구와 함께 푸는 기능이 꺼져 있습니다. 같은 문제를 혼자 풀어 볼 수 있습니다.
    </Notice>
  );
}

/** Offline fallback: work through the co-op challenges alone instead of hitting a dead end. */
function SoloCoop({ roomId }: { roomId: string }) {
  const [idx, setIdx] = useState(0);
  const total = COOP_CHALLENGES.length;
  const challenge = COOP_CHALLENGES[idx];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        back={{ href: "/coop", label: "코업 로비" }}
        band={{ left: "코업 · 혼자 연습", right: `방 ${roomId.slice(0, 6)}` }}
        title="코업 문제 혼자 풀기"
      >
        <OfflineNotice />
      </PageHeader>

      {!challenge ? (
        <section ref={focusOnMount} tabIndex={-1} className="flex flex-col items-start gap-4 outline-none border-[1.5px] border-marker bg-paper p-6">
          <Stamp>완료</Stamp>
          <p className="text-[0.95rem] leading-7 text-text">
            규칙 만들기부터 리뷰까지 {total}단계를 모두 마쳤습니다. 이제 내 작업으로 지시서를 만들어 보세요.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href="/brief" className={btnPrimary}>
              내 작업 지시서 만들기
              <Icon name="arrow" />
            </Link>
            <button type="button" onClick={() => setIdx(0)} className={btnSecondary}>
              처음부터 다시 풀기
            </button>
          </div>
        </section>
      ) : (
        <section className="flex flex-col gap-4 border-[1.5px] border-ink bg-paper p-5 sm:p-7" aria-labelledby="coop-q">
          <p className="font-mono text-[0.85rem] font-bold text-ink-strong">
            챌린지 {idx + 1} / {total}
          </p>
          <h2 id="coop-q" className="font-serif text-[1.3rem] font-extrabold leading-snug text-marker sm:text-[1.5rem]">
            {challenge.prompt}
          </h2>
          <AnswerForm
            key={challenge.id}
            question={challenge}
            success={challenge.successNote}
            autoFocus={idx > 0}
            next={{ label: idx === total - 1 ? "완료" : "다음 챌린지", onClick: () => setIdx(idx + 1) }}
          />
        </section>
      )}
    </div>
  );
}

function Room({ roomId }: { roomId: string }) {
  const [members, setMembers] = useState<Member[]>([]);
  const [chat, setChat] = useState<ChatLine[]>([]);
  const [msg, setMsg] = useState("");
  const [name, setNameLocal] = useState(getDisplayName);
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [solved, setSolved] = useState<Solved | null>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const me = useMemo(() => getDeviceId(), []);

  const challenge: Challenge = COOP_CHALLENGES[challengeIdx];
  // The channel handlers below are registered once per room; read the current challenge through a ref.
  const challengeIdRef = useRef(challenge.id);
  useEffect(() => {
    challengeIdRef.current = challenge.id;
  }, [challenge.id]);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;
    const ch = sb.channel(`coop:${roomId}`, {
      config: { presence: { key: me } },
    });

    ch.on("presence", { event: "sync" }, () => {
      setMembers(membersFromPresence(ch.presenceState() as Record<string, { name?: string }[]>));
    });

    ch.on("broadcast", { event: "chat" }, ({ payload }) => {
      setChat((c) => appendChat(c, payload as ChatLine));
    });

    ch.on("broadcast", { event: "solved" }, ({ payload }) => {
      const event = payload as Solved;
      if (acceptSolved(challengeIdRef.current, event)) setSolved(event);
    });

    ch.on("broadcast", { event: "next" }, ({ payload }) => {
      const { idx } = payload as { idx: number };
      // A peer on another version of the site may know more challenges than this one.
      if (!COOP_CHALLENGES[idx]) return;
      setChallengeIdx(idx);
      setSolved(null);
    });

    ch.subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await ch.track({ name: getDisplayName(), joined_at: Date.now() });
      }
    });

    channelRef.current = ch;
    return () => {
      ch.unsubscribe();
      channelRef.current = null;
    };
  }, [roomId, me]);

  const send = useCallback(
    (text: string) => {
      const ch = channelRef.current;
      const clipped = clipChatText(text);
      if (!ch || !clipped) return;
      const line: ChatLine = {
        from: me,
        name: name || "익명",
        text: clipped,
        at: Date.now(),
      };
      ch.send({ type: "broadcast", event: "chat", payload: line });
      setChat((c) => appendChat(c, line));
    },
    [me, name]
  );

  function announceSolved() {
    const ch = channelRef.current;
    const payload: Solved = {
      by: me,
      name: name || "익명",
      at: Date.now(),
      challengeId: challenge.id,
    };
    setSolved(payload);
    ch?.send({ type: "broadcast", event: "solved", payload });
  }

  function next() {
    const ch = channelRef.current;
    const nextIdx = (challengeIdx + 1) % COOP_CHALLENGES.length;
    setChallengeIdx(nextIdx);
    setSolved(null);
    ch?.send({ type: "broadcast", event: "next", payload: { idx: nextIdx } });
  }

  const inviteUrl =
    typeof window !== "undefined" ? `${window.location.origin}${window.location.pathname}?room=${roomId}` : "";

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <Link href="/coop" className={backLink}>
          <Icon name="back" size={15} />코업 로비
        </Link>
        <SheetBand left="코업 방" right={`${members.length} / 2명`} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-serif text-[1.9rem] font-extrabold text-marker">
            방 <span className="font-mono tracking-[0.15em] text-ink">{roomId}</span>
          </h1>
          <CopyButton text={inviteUrl} label="초대 링크 복사" />
        </div>
      </header>

      <section className="flex items-center gap-3 border-[1.5px] border-ink bg-paper px-4 py-2 text-[0.95rem]">
        <label htmlFor="coop-name" className="font-bold text-ink-strong">이름</label>
        <input
          id="coop-name"
          value={name}
          onChange={(e) => {
            setNameLocal(e.target.value);
            setDisplayName(e.target.value);
          }}
          className="min-h-11 min-w-0 flex-1 bg-transparent px-2 text-marker outline-none"
          maxLength={24}
        />
        <div className="flex -space-x-1.5">
          {members.map((m) => (
            <span
              key={m.id}
              title={m.name}
              className={`grid h-8 w-7 place-items-center rounded-full border-[1.5px] text-[0.85rem] font-bold ${
                m.id === me ? "border-marker bg-marker text-paper" : "border-ink bg-paper text-ink"
              }`}
            >
              {m.name.slice(0, 1)}
            </span>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4 border-[1.5px] border-ink bg-paper p-5 sm:p-7" aria-labelledby="coop-live-q">
        <div className="flex items-center justify-between font-mono text-[0.85rem] font-bold text-ink-strong">
          <span>챌린지 {challengeIdx + 1}</span>
          <span className="font-normal text-text-2">{challenge.id}</span>
        </div>
        <h2 id="coop-live-q" className="font-serif text-[1.3rem] font-extrabold leading-snug text-marker">
          {challenge.prompt}
        </h2>
        {solved ? (
          <div className="flex flex-col gap-3">
            <div role="status">
              <Verdict ok>
                <strong>{solved.name}</strong> 님이 정답을 맞혔습니다. <RichText text={challenge.successNote} />
              </Verdict>
            </div>
            <button onClick={next} className={`${btnPrimary} self-start`}>
              다음 챌린지
              <Icon name="arrow" />
            </button>
          </div>
        ) : (
          <AnswerForm
            key={challenge.id}
            question={challenge}
            success={challenge.successNote}
            onSolved={announceSolved}
          />
        )}
      </section>

      <section className="flex flex-col border-[1.5px] border-ink">
        <h3 className="border-b-[1.5px] border-ink bg-ink-tint px-4 py-2 text-[0.85rem] font-bold text-ink-strong">방 채팅</h3>
        <ol className="flex max-h-56 flex-col gap-1 overflow-y-auto px-4 py-3 text-[0.95rem]" aria-live="polite">
          {chat.length === 0 && <li className="text-text-2">아직 메시지가 없어요.</li>}
          {chat.map((c, i) => (
            <li key={i} className={c.from === me ? "text-marker" : "text-text"}>
              <strong className={c.from === me ? "text-ink" : ""}>{c.name}:</strong> {c.text}
            </li>
          ))}
        </ol>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(msg);
            setMsg("");
          }}
          className="flex border-t-[1.5px] border-ink"
        >
          <label htmlFor="coop-msg" className="sr-only">메시지</label>
          <input
            id="coop-msg"
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            placeholder="메시지..."
            onKeyDown={blockImeEnter}
            maxLength={CHAT_MAX_CHARS}
            className="min-h-11 min-w-0 flex-1 bg-paper px-4 text-marker outline-none"
          />
          <button className="border-l-[1.5px] border-ink bg-marker px-4 text-sm font-bold text-paper hover:bg-ink-strong">전송</button>
        </form>
      </section>
    </div>
  );
}

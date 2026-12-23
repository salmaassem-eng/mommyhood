"use client";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { EyeOff, Plus, X } from "lucide-react";
import { createPost } from "../../app/actions/community";
import { ERROR_KEYS, LIMITS } from "../../lib/community-types";
import { Avatar } from "./avatar";

export function Composer({
  name,
  seed,
  avatar,
}: {
  name: string;
  seed: string;
  avatar: string | null;
}) {
  const t = useTranslations("Community");
  const [body, setBody] = useState("");
  const [kind, setKind] = useState<"question" | "poll">("question");
  const [options, setOptions] = useState(["", ""]);
  const [anon, setAnon] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const filled = options.map((o) => o.trim()).filter(Boolean);
  const valid =
    body.trim().length > 0 && (kind === "question" || filled.length >= 2);

  function submit() {
    if (!valid) return;
    setError(null);
    startTransition(async () => {
      try {
        const res = await createPost({
          body,
          kind,
          options: kind === "poll" ? filled : undefined,
          anonymous: anon,
        });
        if (res.ok) {
          setBody("");
          setOptions(["", ""]);
          setKind("question");
          setAnon(false);
        } else {
          setError(t(ERROR_KEYS[res.error]));
        }
      } catch {
        setError(t("errGeneric"));
      }
    });
  }

  return (
    <div className="rounded-2xl bg-white p-4 shadow-[0_8px_24px_rgba(43,48,58,0.05)]">
      <div className="flex gap-3">
        <Avatar name={name} seed={seed} anonymous={anon} src={avatar} />{" "}
        <div className="min-w-0 flex-1">
          <textarea
            dir="auto"
            value={body}
            maxLength={LIMITS.post}
            onChange={(e) => setBody(e.target.value)}
            rows={2}
            placeholder={
              kind === "poll"
                ? t("pollQuestionPlaceholder")
                : t("composerPlaceholder")
            }
            className="w-full resize-none bg-transparent text-[16px] leading-[1.8] text-[#2B303A] outline-none placeholder:text-[#6B645C]"
          />
          {kind === "poll" && (
            <div className="space-y-2">
              {options.map((o, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    dir="auto"
                    value={o}
                    maxLength={LIMITS.option}
                    onChange={(e) =>
                      setOptions((cur) =>
                        cur.map((x, j) => (j === i ? e.target.value : x)),
                      )
                    }
                    placeholder={t("optionPlaceholder", { n: i + 1 })}
                    className="w-full rounded-xl border border-[#F5ECE6] bg-[#FDF8F5] px-3 py-2.25 text-[15px] outline-none focus:border-[#E88D67]"
                  />
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() =>
                        setOptions((cur) => cur.filter((_, j) => j !== i))
                      }
                      aria-label={t("cancel")}
                      className="text-[#6B645C]"
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
              {options.length < LIMITS.options && (
                <button
                  type="button"
                  onClick={() => setOptions((cur) => [...cur, ""])}
                  className="flex items-center gap-1.5 text-[13px] text-[#E88D67]"
                >
                  <Plus size={14} aria-hidden="true" />
                  {t("addOption")}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {(["question", "poll"] as const).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
              className={`rounded-full px-3.5 py-1.5 text-[13px] ${kind === k ? "bg-[#2B303A] text-white" : "bg-[#F5ECE6] text-[#6B645C]"}`}
            >
              {t(k === "question" ? "kindQuestion" : "kindPoll")}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={anon}
            onClick={() => setAnon((a) => !a)}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] ${anon ? "bg-[#2B303A] text-white" : "bg-[#F5ECE6] text-[#6B645C]"}`}
          >
            <EyeOff size={14} aria-hidden="true" />
            {t("anonymous")}
          </button>
        </div>
        <button
          type="button"
          disabled={!valid || pending}
          onClick={submit}
          className="rounded-full bg-[#E88D67] px-7 py-2.25 text-[15px] text-white transition-opacity disabled:opacity-50"
        >
          {pending ? t("posting") : t("post")}
        </button>
      </div>

      {error && <p className="mt-2.5 text-[13px] text-[#D96B6B]">{error}</p>}
      <p className="mt-2.5 text-[12px] leading-[1.7] text-[#6B645C]">
        {anon ? t("publishAnon") : t("publishAs", { name: name || t("mom") })}{" "}
        {t("composerNote")}
      </p>
    </div>
  );
}

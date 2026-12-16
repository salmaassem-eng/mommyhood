import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

const components: Components = {
  h2: ({ children }) => (
    <h2 className="mt-10 text-[28px] leading-[1.5] text-[#2B303A] md:text-[32px]">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-7 text-[22px] leading-[1.5] text-[#2B303A]">{children}</h3>
  ),
  p: ({ children }) => (
    <p className="mt-4 text-[18px] leading-[2] text-[#2B303A]/90">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="mt-4 list-disc space-y-2 ps-6 text-[18px] leading-[2] text-[#2B303A]/90 marker:text-[#E88D67]">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mt-4 list-decimal space-y-2 ps-6 text-[18px] leading-[2] text-[#2B303A]/90 marker:text-[#E88D67]">
      {children}
    </ol>
  ),
  blockquote: ({ children }) => (
    <blockquote className="mt-6 rounded-xl border-s-4 border-[#E88D67] bg-[#F5ECE6] px-5 py-1 [&_p]:text-[#2B303A]">
      {children}
    </blockquote>
  ),
  strong: ({ children }) => (
    <strong className="rounded bg-[#E88D67]/15 px-1 font-bold text-[#2B303A]">{children}</strong>
  ),
  a: ({ href, children }) => {
    const external = !!href && /^https?:\/\//.test(href);
    return (
      <a
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className="text-[#E88D67] underline underline-offset-4"
      >
        {children}
      </a>
    );
  },
  img: ({ src, alt }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt ?? ""} loading="lazy" className="mt-6 w-full rounded-xl" />
  ),
  hr: () => <hr className="my-8 border-[#F5ECE6]" />,
  table: ({ children }) => (
    <div className="mt-6 overflow-x-auto rounded-xl border border-[#F5ECE6]">
      <table className="w-full text-start text-[16px]">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="bg-[#F5ECE6] px-3.5 py-2.5 text-start">{children}</th>,
  td: ({ children }) => <td className="border-t border-[#F5ECE6] px-3.5 py-2.5">{children}</td>,
};

export function Prose({ children }: { children: string }) {
  return <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>{children}</ReactMarkdown>;
}
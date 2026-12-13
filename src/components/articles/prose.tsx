import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

const components: Components = {
  h2: ({ children }) => (
    <h2 className="mt-[40px] text-[28px] leading-[1.5] text-[#2B303A] md:text-[32px]">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-[28px] text-[22px] leading-[1.5] text-[#2B303A]">{children}</h3>
  ),
  p: ({ children }) => (
    <p className="mt-[16px] text-[18px] leading-[2] text-[#2B303A]/90">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="mt-[16px] list-disc space-y-[8px] ps-[24px] text-[18px] leading-[2] text-[#2B303A]/90 marker:text-[#E88D67]">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mt-[16px] list-decimal space-y-[8px] ps-[24px] text-[18px] leading-[2] text-[#2B303A]/90 marker:text-[#E88D67]">
      {children}
    </ol>
  ),
  blockquote: ({ children }) => (
    <blockquote className="mt-[24px] rounded-[12px] border-s-[4px] border-[#E88D67] bg-[#F5ECE6] px-[20px] py-[4px] [&_p]:text-[#2B303A]">
      {children}
    </blockquote>
  ),
  strong: ({ children }) => (
    <strong className="rounded-[4px] bg-[#E88D67]/15 px-[4px] font-bold text-[#2B303A]">{children}</strong>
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
    <img src={src} alt={alt ?? ""} loading="lazy" className="mt-[24px] w-full rounded-[12px]" />
  ),
  hr: () => <hr className="my-[32px] border-[#F5ECE6]" />,
  table: ({ children }) => (
    <div className="mt-[24px] overflow-x-auto rounded-[12px] border-[1px] border-[#F5ECE6]">
      <table className="w-full text-start text-[16px]">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="bg-[#F5ECE6] px-[14px] py-[10px] text-start">{children}</th>,
  td: ({ children }) => <td className="border-t-[1px] border-[#F5ECE6] px-[14px] py-[10px]">{children}</td>,
};

export function Prose({ children }: { children: string }) {
  return <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>{children}</ReactMarkdown>;
}
import type { ReactNode } from "react";

export const ContentArticle = ({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: ReactNode;
  children: ReactNode;
}) => (
  <article className="w-full space-y-8 px-4 leading-relaxed text-white/80 [&_:is(p,li)_a]:text-yellow-400 [&_:is(p,li)_a]:underline [&_:is(p,li)_a]:underline-offset-2 hover:[&_:is(p,li)_a]:text-yellow-300 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-white [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:font-semibold [&_h3]:text-white [&_li]:ml-5 [&_li]:list-disc [&_p+p]:mt-3 [&_strong]:text-white [&_ul]:space-y-1">
    <header className="space-y-3">
      <h1 className="text-3xl font-bold text-white">{title}</h1>
      {lead && <p className="text-lg">{lead}</p>}
    </header>
    {children}
  </article>
);

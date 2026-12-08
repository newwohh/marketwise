import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { articles } from "@/lib/articles";
import { ReadAloud } from "@/components/read-aloud";

type ArticleProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ArticleProps): Promise<Metadata> {
  const { slug } = await params;
  const article = articles.find(item => item.slug === slug);
  if (!article) notFound();

  const url = `/learn/${slug}`;
  return {
    title: article.title,
    description: article.subtitle,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.subtitle,
      url,
    },
  };
}

export default async function ArticlePage({ params }: ArticleProps) {
  const { slug } = await params;
  const article = articles.find(item => item.slug === slug);
  if (!article) notFound();

  const related = article.related ?? { href: "/simulator", label: "Explore a scenario" };

  return (
    <article className="article-page section-pad">
      <Link href="/learn" className="text-link"><ArrowLeft size={16} /> All field notes</Link>
      <span className="eyebrow">{article.tag} · {article.minutes} MIN READ</span>
      <h1>{article.title}</h1>
      <p className="article-subtitle">{article.subtitle}</p>
      <ReadAloud text={[article.title, article.subtitle, ...article.sections.flat()].join(". ")} />
      {article.sections.map(([title, text]) => (
        <section key={title}>
          <h2>{title}</h2>
          <p>{text}</p>
        </section>
      ))}
      <Link href={related.href} className="button">{related.label} <ArrowUpRight size={17} /></Link>
    </article>
  );
}

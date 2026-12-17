
import Link from "next/link";
import { getHeadlines } from "@/lib/news";

export default async function Headlines() {
  const headlines = await getHeadlines(1, 20);

  return (
    <div>
      {headlines.map((item) => (
        <Link
          key={item.slug}
          href={`/news/${item.slug}`}
        >
          {item.title}
        </Link>
      ))}
    </div>
  );
}

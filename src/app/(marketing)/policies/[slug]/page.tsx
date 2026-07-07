interface PoliciesPageProps {
  params: Promise<{ slug: string }>;
}

export default async function PoliciesPage({ params }: PoliciesPageProps) {
  const { slug } = await params;

  const titles: Record<string, string> = {
    shipping: "Shipping Policy",
    returns: "Returns & Refunds",
    privacy: "Privacy Policy",
    terms: "Terms & Conditions",
  };

  const title = titles[slug] ?? "Policy";

  return (
    <div className="min-h-screen bg-bone px-6 py-16 md:px-16">
      <div className="mx-auto max-w-3xl">
        <h1 className="font-display text-3xl font-semibold text-ink md:text-4xl">
          {title}
        </h1>
        <p className="mt-4 text-steel">Content coming in a later phase.</p>
      </div>
    </div>
  );
}

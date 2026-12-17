import { Suspense } from "react";
import { WhiteLabelTempleView } from "@/features/site/white-label-temple-view";

async function TempleContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <WhiteLabelTempleView slug={slug} />;
}

export default function WhiteLabelTemplePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#fcfaf7] text-sm text-stone-500">
          Loading temple portal...
        </div>
      }
    >
      <TempleContent params={params} />
    </Suspense>
  );
}

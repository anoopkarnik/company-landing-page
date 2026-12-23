import ErrorState from "@workspace/ui/components/misc/ErrorState";
import { getQueryClient, trpc } from "@/trpc/server"
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import type { ReactElement } from "react";
import { ErrorBoundary } from "react-error-boundary";
import CancellationRefundPolicies from "@/blocks/landing/CancellationRefundPolicies";

// export const revalidate = 600;
export const dynamic = "force-dynamic";
const Page = async (): Promise<ReactElement> => {
  const queryClient = getQueryClient();
  await Promise.all([
    // queryClient.ensureQueryData(trpc.portfolio.getPortfolioDataFromStrapi.queryOptions()),
    queryClient.ensureQueryData(trpc.landing.getLandingInfo.queryOptions()),
  ]);
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ErrorBoundary fallback={<ErrorState title='Error Retrieving Data' description='There was an error while retrieving the data.' />}>
        <CancellationRefundPolicies />
      </ErrorBoundary>
    </HydrationBoundary>
  )
}

export default Page

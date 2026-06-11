import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { Outlet, useLoaderData, useRouteError } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { AppProvider } from "@shopify/shopify-app-react-router/react";
import { authenticate } from "../shopify.server";
import { getIsPro } from "../utils/plan.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { isPro, shop } = await getIsPro(request);
  // eslint-disable-next-line no-undef
  return { apiKey: process.env.SHOPIFY_API_KEY || "", isPro, shop };
};

export default function App() {
  const { apiKey, isPro } = useLoaderData<typeof loader>();

  return (
    <AppProvider embedded apiKey={apiKey}>
      <s-app-nav>
        <s-link href="/app">Overview</s-link>
        <s-link href="/app/design">Design</s-link>
        <s-link href="/app/rules">Rules</s-link>
        <s-link href="/app/billing">
          {isPro ? "⚡ Premium" : "⬆ Upgrade"}
        </s-link>
      </s-app-nav>
      <Outlet />
    </AppProvider>
  );
}

export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};

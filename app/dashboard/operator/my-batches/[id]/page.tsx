import { BatchOrders } from "../page";

export const instant = false;

export default async function BatchOrdersPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <BatchOrders id={id} />;
}

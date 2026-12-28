import { BatchOrders } from "../page";

export default async function BatchOrdersPage(context: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await context.params;
  return <BatchOrders id={id} />;
}

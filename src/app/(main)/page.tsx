import { HomeScreen } from "@/widgets/home";
import { getHomePageData } from "@/lib/server/home-data";

export default async function HomePage() {
  const initialData = await getHomePageData();
  return <HomeScreen initialData={initialData} />;
}

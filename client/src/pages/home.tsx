import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/header";
import GoldPricesTab from "@/components/gold-prices-tab";
import CurrencyTab from "@/components/currency-tab";
import ContactTab from "@/components/contact-tab";
import BottomNavigation from "@/components/bottom-navigation";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { queryClient } from "@/lib/queryClient";
import type { GoldPrice, CurrencyPrice } from "@shared/schema";

type PricesResponse = {
  goldPrices: GoldPrice[];
  currencyPrices: CurrencyPrice[];
  lastUpdate: string;
};

export default function Home() {
  const [activeTab, setActiveTab] = useState<"altin" | "doviz" | "iletisim">("altin");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data, isLoading, error } = useQuery<PricesResponse>({
    queryKey: ["/api/prices"],
    refetchInterval: 10_000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    staleTime: 0,
  });

  const prices = useMemo(
    () =>
      data ?? {
        goldPrices: [],
        currencyPrices: [],
        lastUpdate: "",
      },
    [data],
  );

  const handleRefresh = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/prices/refresh");
      if (!res.ok) throw new Error("Refresh failed");
      const refreshed = (await res.json()) as PricesResponse;
      queryClient.setQueryData(["/api/prices"], refreshed);
    } catch (err) {
      console.error(err);
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header onRefresh={handleRefresh} isRefreshing={isRefreshing} />
      <main className="mx-auto w-full max-w-3xl px-4 pb-24 pt-6">
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as typeof activeTab)} className="w-full">
          <TabsContent value="altin" className="mt-0">
            <GoldPricesTab
              goldPrices={prices.goldPrices}
              isLoading={isLoading}
              error={error}
            />
          </TabsContent>
          <TabsContent value="doviz" className="mt-0">
            <CurrencyTab
              currencyPrices={prices.currencyPrices}
              isLoading={isLoading}
              error={error}
            />
          </TabsContent>
          <TabsContent value="iletisim" className="mt-0">
            <ContactTab />
          </TabsContent>
        </Tabs>
      </main>
      <BottomNavigation activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}

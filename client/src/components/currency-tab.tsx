import { type CurrencyPrice } from "@shared/schema";
import PriceItem from "./price-item";

interface CurrencyTabProps {
  currencyPrices: CurrencyPrice[];
  isLoading: boolean;
  error: any;
}

function PriceHeader() {
  return (
    <div className="flex bg-gradient-to-r from-blue-500/10 to-blue-600/5 px-3 sm:px-4 py-3 border-b border-blue-500/20 font-semibold text-xs sm:text-sm text-gray-800 sticky top-0 z-10">
      <div className="flex-1 text-left font-medium">BİRİM</div>
      <div className="w-20 sm:w-24 text-center font-medium text-emerald-600">ALIŞ</div>
      <div className="w-20 sm:w-24 text-center font-medium text-rose-600">SATIŞ</div>
    </div>
  );
}

export default function CurrencyTab({ currencyPrices, isLoading, error }: CurrencyTabProps) {
  return (
    <div className="h-full flex flex-col">
      <div className="flex-shrink-0 bg-white sticky top-2 z-20 pb-3 sm:pb-4 px-3 sm:px-4">
        <div className="mt-1.5 sm:mt-2 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">Döviz Kurları</h2>
            <p className="text-gray-500 text-xs sm:text-sm mt-1">Güncel Döviz Değerleri</p>
          </div>
          <div className="w-8 h-8 shrink-0 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center shadow-sm">
            <i className="fas fa-dollar-sign text-white text-sm"></i>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col min-h-0">
        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            <span className="ml-2 text-gray-600">Veriler guncelleniyor...</span>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <div className="flex items-center">
              <i className="fas fa-exclamation-triangle text-red-500 mr-2"></i>
              <span className="text-red-700">
                Doviz kurlari yuklenirken bir hata olustu. Lutfen internet baglantinizi kontrol edin ve tekrar deneyin.
              </span>
            </div>
          </div>
        )}

        {!isLoading && !error && currencyPrices.length === 0 && (
          <div className="text-center py-8">
            <i className="fas fa-inbox text-gray-400 text-4xl mb-4"></i>
            <p className="text-gray-500">Henuz doviz kuru verisi bulunmuyor.</p>
          </div>
        )}

        {!isLoading && !error && currencyPrices.length > 0 && (
          <div className="flex-1 flex flex-col min-h-0 border border-gray-200 rounded-lg bg-white">
            <PriceHeader />
            <div className="flex-1 overflow-y-auto">
              <div className="space-y-0">
                {currencyPrices.map((item) => (
                  <PriceItem key={item.id} item={item} />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}



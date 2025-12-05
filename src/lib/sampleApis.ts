import { DisplayMode, WidgetField } from '@/store/dashboardStore';

export interface SampleApi {
  name: string;
  description: string;
  apiUrl: string;
  displayMode: DisplayMode;
  suggestedFields: WidgetField[];
  refreshInterval: number;
}

export const sampleApis: SampleApi[] = [
  {
    name: 'Bitcoin Exchange Rates',
    description: 'Real-time BTC exchange rates from Coinbase',
    apiUrl: 'https://api.coinbase.com/v2/exchange-rates?currency=BTC',
    displayMode: 'card',
    suggestedFields: [
      { path: 'data.currency', label: 'currency', type: 'string' },
      { path: 'data.rates.USD', label: 'USD', type: 'string' },
      { path: 'data.rates.EUR', label: 'EUR', type: 'string' },
      { path: 'data.rates.GBP', label: 'GBP', type: 'string' },
      { path: 'data.rates.INR', label: 'INR', type: 'string' },
    ],
    refreshInterval: 30,
  },
  {
    name: 'Ethereum Exchange Rates',
    description: 'Real-time ETH exchange rates from Coinbase',
    apiUrl: 'https://api.coinbase.com/v2/exchange-rates?currency=ETH',
    displayMode: 'card',
    suggestedFields: [
      { path: 'data.currency', label: 'currency', type: 'string' },
      { path: 'data.rates.USD', label: 'USD', type: 'string' },
      { path: 'data.rates.EUR', label: 'EUR', type: 'string' },
      { path: 'data.rates.BTC', label: 'BTC', type: 'string' },
    ],
    refreshInterval: 30,
  },
  {
    name: 'CoinGecko - Top Cryptos',
    description: 'Top cryptocurrencies by market cap',
    apiUrl: 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1',
    displayMode: 'table',
    suggestedFields: [
      { path: 'root', label: 'Crypto List', type: 'array' },
    ],
    refreshInterval: 60,
  },
  {
    name: 'Random User Data',
    description: 'Sample API for testing table views',
    apiUrl: 'https://jsonplaceholder.typicode.com/users',
    displayMode: 'table',
    suggestedFields: [
      { path: 'root', label: 'Users', type: 'array' },
    ],
    refreshInterval: 120,
  },
];

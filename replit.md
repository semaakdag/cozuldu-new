# Pamukçu - Live Gold & Currency Prices App

## Pamukçu - Live Gold & Currency Prices App

This is a React-based web application for displaying live gold and currency prices scraped from Turkish financial websites. The application features a mobile-first design with a 3-tab bottom navigation interface, providing real-time price updates for various gold types and currency exchange rates.

## Pamukçu - Live Gold & Currency Prices App

Preferred communication style: Simple, everyday language.

## Pamukçu - Live Gold & Currency Prices App

### Pamukçu - Live Gold & Currency Prices App
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Build Tool**: Vite for fast development and optimized builds
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Radix UI primitives wrapped in shadcn/ui components

### Pamukçu - Live Gold & Currency Prices App
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Web Scraping**: Cheerio for HTML parsing, Axios for HTTP requests
- **Data Storage**: In-memory storage (MemStorage class) for temporary price data
- **API Design**: RESTful endpoints for price data retrieval and refresh

### Pamukçu - Live Gold & Currency Prices App
- **ORM**: Drizzle ORM configured for PostgreSQL
- **Provider**: Neon Database (@neondatabase/serverless)
- **Migrations**: Drizzle Kit for schema management
- **Schema Location**: `./shared/schema.ts`

## Pamukçu - Live Gold & Currency Prices App

### Pamukçu - Live Gold & Currency Prices App
The application scrapes data from two main sources:
- **Gold Prices**: `https://canlialtinfiyatlari.com/altin/merkez-bankasi`
- **Currency Rates**: `https://canlialtinfiyatlari.com/doviz`

Each scraped item includes:
- Name and prices (buy/sell)
- Change indicators with directional arrows
- Visual icons and color coding
- Unique identifiers for React rendering

### Pamukçu - Live Gold & Currency Prices App
- **Header**: Brand identity with live indicator and manual refresh button
- **Bottom Navigation**: 3-tab interface (Gold, Currency, Contact)
- **Price Items**: Consistent card-based display for all price data
- **Loading States**: Spinner animations during data fetching
- **Error Handling**: User-friendly error messages with retry options

### Pamukçu - Live Gold & Currency Prices App
- `GET /api/prices`: Retrieve latest scraped price data
- `POST /api/prices/refresh`: Force refresh of scraped data

## Pamukçu - Live Gold & Currency Prices App

1. **Server Startup**: Express server initializes with scraping routes
2. **Data Scraping**: Cheerio parses HTML from external Turkish financial sites
3. **Data Processing**: Raw HTML is transformed into structured TypeScript objects with Zod validation
4. **Storage**: Processed data is stored in memory with timestamps
5. **Client Requests**: React app fetches data via TanStack Query every 5 seconds
6. **UI Updates**: Components re-render automatically when new data arrives
7. **Manual Refresh**: Users can force immediate data refresh via header button

## Pamukçu - Live Gold & Currency Prices App

### Pamukçu - Live Gold & Currency Prices App
- **@neondatabase/serverless**: PostgreSQL database connectivity
- **@tanstack/react-query**: Server state management and caching
- **axios**: HTTP client for web scraping
- **cheerio**: Server-side HTML parsing for scraping
- **wouter**: Lightweight React routing
- **drizzle-orm**: Type-safe database operations

### Pamukçu - Live Gold & Currency Prices App
- **@radix-ui/***: Accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **clsx**: Conditional className utilities

### Pamukçu - Live Gold & Currency Prices App
- **vite**: Build tool with HMR support
- **typescript**: Static type checking
- **tsx**: TypeScript execution for development server

## Pamukçu - Live Gold & Currency Prices App

### Pamukçu - Live Gold & Currency Prices App
1. **Frontend Build**: Vite compiles React app to `dist/public`
2. **Backend Build**: esbuild bundles server code to `dist/index.js`
3. **Static Assets**: Frontend build output served by Express in production

### Pamukçu - Live Gold & Currency Prices App
- **Development**: `NODE_ENV=development` with tsx for hot reload
- **Production**: `NODE_ENV=production` with compiled JavaScript
- **Database**: `DATABASE_URL` environment variable required for PostgreSQL connection

### Pamukçu - Live Gold & Currency Prices App
- `npm run dev`: Development server with hot reload
- `npm run build`: Production build for both frontend and backend
- `npm run start`: Production server startup
- `npm run db:push`: Deploy database schema changes

### Pamukçu - Live Gold & Currency Prices App
- Express server serves both API routes and static frontend files
- Database connection via Neon's serverless PostgreSQL
- Real-time data updates every 5 seconds require stable server uptime
- Web scraping functionality needs reliable internet connectivity
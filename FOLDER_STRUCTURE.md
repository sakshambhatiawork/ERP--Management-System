# ERP Inventory Management System - Folder Structure

## 📁 Project Organization

This project follows a **proper component-based architecture** with clear separation of concerns.

### Frontend Structure

```
frontend/
├── app/                          # Next.js App Router
│   ├── dashboard/               # Dashboard routes
│   │   ├── layout.tsx          # Dashboard layout wrapper
│   │   ├── page.tsx            # Dashboard home (/)
│   │   ├── products/
│   │   │   └── page.tsx        # Products route (/products)
│   │   ├── sales/
│   │   │   └── page.tsx        # Sales route (/sales)
│   │   ├── inventory/
│   │   │   └── page.tsx        # Inventory route (/inventory)
│   │   ├── reports/
│   │   │   └── page.tsx        # Reports route (/reports)
│   │   └── alerts/
│   │       └── page.tsx        # Alerts route (/alerts)
│   ├── login/
│   │   └── page.tsx            # Login page
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Landing page
│   └── globals.css             # Global styles
│
├── components/                  # Reusable components
│   ├── dashboard/
│   │   └── StatsCard.tsx       # Stat card component
│   ├── products/
│   │   ├── ProductTable.tsx    # Product listing table
│   │   ├── ProductFilters.tsx  # Search & filter controls
│   │   └── ProductStats.tsx    # Product statistics
│   ├── sales/
│   │   └── SalesTable.tsx      # Sales listing table
│   ├── Sidebar.tsx             # Navigation sidebar
│   └── Header.tsx              # Top header bar
│
├── hooks/                       # Custom React hooks
│   ├── useProducts.ts          # Product data management
│   └── useSales.ts             # Sales data management
│
├── lib/                        # Utilities & configurations
│   └── api.ts                  # API client (Axios)
│
└── types/                      # TypeScript type definitions
    └── index.ts                # Shared types
```

### Backend Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js         # MongoDB connection
│   ├── controllers/            # Business logic
│   │   ├── productController.js
│   │   ├── saleController.js
│   │   └── reportController.js
│   ├── models/                 # Database schemas
│   │   ├── Product.js
│   │   └── Sale.js
│   ├── routes/                 # API routes
│   │   ├── productRoutes.js
│   │   ├── saleRoutes.js
│   │   └── reportRoutes.js
│   └── middleware/             # Express middleware
│       ├── errorHandler.js
│       └── notFound.js
├── scripts/
│   └── seedData.js            # Database seeding
├── server.js                  # Entry point
├── package.json
└── .env                       # Environment variables
```

## 🎯 Why This Structure?

### ✅ Benefits of Component-Based Architecture:

1. **Reusability**: Components like `ProductTable`, `SalesTable` can be reused across different pages
2. **Maintainability**: Each component has a single responsibility
3. **Testability**: Isolated components are easier to test
4. **Type Safety**: Custom hooks with TypeScript ensure type safety
5. **Separation of Concerns**: 
   - `page.tsx` = Route definition (Next.js convention)
   - `components/` = UI presentation
   - `hooks/` = Data fetching & state management
   - `lib/` = Utilities & configurations

### 📝 Next.js App Router Conventions:

- **`page.tsx`**: Defines a route (required by Next.js)
- **`layout.tsx`**: Wraps pages with shared UI
- **Folder names**: Determine the URL path

### 🔧 Custom Hooks Pattern:

Instead of duplicating `useEffect` and `useState` in every page, we use custom hooks:

```typescript
// Before (in page.tsx - repetitive):
const [products, setProducts] = useState([]);
const [loading, setLoading] = useState(true);
useEffect(() => { fetchProducts(); }, []);

// After (clean):
const { products, loading, deleteProduct } = useProducts();
```

### 🎨 Component Pattern:

```typescript
// Reusable, testable, typed component
interface ProductTableProps {
  products: Product[];
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
}

export default function ProductTable({ products, onEdit, onDelete }: ProductTableProps) {
  // Component logic
}
```

## 🚀 Best Practices Implemented:

1. ✅ **TypeScript** for type safety
2. ✅ **Custom hooks** for data fetching logic
3. ✅ **Presentational components** for UI
4. ✅ **Proper prop types** with interfaces
5. ✅ **Error handling** in hooks
6. ✅ **Loading states** managed centrally
7. ✅ **Separation of concerns** (UI vs Logic vs Data)

## 📦 File Naming Conventions:

- **Components**: PascalCase (`ProductTable.tsx`)
- **Hooks**: camelCase with 'use' prefix (`useProducts.ts`)
- **Routes**: `page.tsx` (Next.js requirement)
- **Utilities**: camelCase (`api.ts`)

## 🎯 Future Enhancements:

- [ ] Add `types/` folder for shared TypeScript interfaces
- [ ] Add `utils/` folder for helper functions
- [ ] Add `constants/` folder for app-wide constants
- [ ] Add component tests in `__tests__/` folders
- [ ] Add Storybook for component documentation

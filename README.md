# ChamaSmart Frontend

> A modern, production-ready frontend for Kenyan chamas (savings groups) built with Next.js, TypeScript, and Tailwind CSS.

## 🚀 Quick Start

### Prerequisites

- Node.js 18.17.0 or higher
- npm, yarn, or pnpm

### Installation

1. **Install dependencies:**

```bash
npm install
```

2. **Set up environment variables:**

```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration.

3. **Run the development server:**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

### Build for Production

```bash
npm run build
npm start
```

## 📁 Project Structure

```
chamasmart-frontend/
├── src/
│   ├── app/                    # Next.js app router pages
│   │   ├── (auth)/            # Authentication pages
│   │   ├── (public)/          # Public pages
│   │   └── dashboard/         # Dashboard pages
│   ├── components/
│   │   ├── ui/                # shadcn/ui components
│   │   ├── layout/            # Layout components (TopNav, SideNav)
│   │   ├── dashboard/         # Dashboard-specific components
│   │   ├── mpesa/             # MPesa payment components
│   │   ├── forms/             # Form components
│   │   ├── tables/            # Table components
│   │   └── charts/            # Chart components
│   ├── hooks/                 # React Query hooks & custom hooks
│   ├── lib/                   # Utility functions & configurations
│   ├── services/              # API service layer
│   │   └── mock/              # Mock service implementations
│   ├── store/                 # Zustand state management
│   ├── styles/                # Global styles
│   ├── types/                 # TypeScript type definitions
│   └── i18n/                  # Internationalization (English & Swahili)
├── e2e/                       # Playwright E2E tests
├── mockData/                  # Mock data for development
└── public/                    # Static assets
```

## 🛠️ Tech Stack

### Core
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - High-quality UI components

### State & Data
- **React Query (TanStack)** - Server state management
- **Zustand** - Client state management
- **React Hook Form** - Form handling
- **Zod** - Schema validation

### Charts & Visualization
- **Recharts** - Data visualization

### Internationalization
- **next-i18next** - i18n support (English & Swahili)

### Testing
- **Vitest** - Unit testing
- **React Testing Library** - Component testing
- **Playwright** - E2E testing

### Code Quality
- **ESLint** - Linting
- **Prettier** - Code formatting
- **Husky** - Git hooks
- **Commitlint** - Commit message linting

## 🎨 Design System

### Design Tokens

The project uses a comprehensive design token system defined in [tailwind.config.js](file://c:\Users\per\New%20folder\Chama-Smart\tailwind.config.js):

- **Colors**: Primary (blue), Accent (amber), Success, Warning, Destructive
- **Spacing**: Consistent spacing scale
- **Typography**: Inter font family
- **Border Radius**: Soft, rounded corners (2xl by default)
- **Shadows**: Soft shadows for depth
- **Animations**: Smooth transitions and micro-interactions

### Dark Mode

Full dark mode support with system preference detection.

## 📋 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Fix ESLint errors |
| `npm run format` | Format code with Prettier |
| `npm run test` | Run unit tests |
| `npm run test:ui` | Run tests with UI |
| `npm run test:coverage` | Generate coverage report |
| `npm run test:e2e` | Run E2E tests |
| `npm run test:e2e:ui` | Run E2E tests with UI |
| `npm run type-check` | Check TypeScript types |

## 🔧 Environment Variables

### Required Variables

```bash
# Application
NEXT_PUBLIC_APP_NAME=ChamaSmart
NEXT_PUBLIC_APP_URL=http://localhost:3000

# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_MOCK_MODE=true

# MPesa Configuration (Sandbox)
NEXT_PUBLIC_MPESA_CONSUMER_KEY=your_consumer_key_here
NEXT_PUBLIC_MPESA_CONSUMER_SECRET=your_consumer_secret_here
NEXT_PUBLIC_MPESA_PASSKEY=your_passkey_here
NEXT_PUBLIC_MPESA_SHORTCODE=174379
NEXT_PUBLIC_MPESA_CALLBACK_URL=https://yourdomain.com/api/mpesa/callback
NEXT_PUBLIC_MPESA_ENVIRONMENT=sandbox

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here-change-in-production

# Features
NEXT_PUBLIC_ENABLE_PWA=true
NEXT_PUBLIC_ENABLE_ANALYTICS=false
NEXT_PUBLIC_DEFAULT_LOCALE=en
```

## 🎯 Key Features

### 📱 Responsive Design
- Mobile-first approach
- Optimized for low-bandwidth users
- Touch-friendly interfaces
- Adaptive layouts

### 🔐 Authentication
- Email/Phone OTP authentication
- NextAuth integration ready
- Secure token management
- Role-based access (Member, Treasurer, Admin)

### 💰 Chama Management
- Create and manage chamas
- Member invitations and management
- Contribution tracking
- Loan management with amortization calculator
- Transaction history

### 📊 MPesa Integration
- STK Push payment initiation
- Real-time payment status polling
- Payment history
- Mock mode for development
- Error handling and retries

### 📈 Dashboard & Analytics
- Member dashboard with overview
- Treasurer/Admin analytics dashboard
- Contribution trends
- Loan statistics
- Cashflow visualization
- Recent activity feed

### 🌐 Internationalization
- English and Swahili support
- Easy to add more languages
- Locale-aware formatting (currency, dates)

### ♿ Accessibility
- Semantic HTML
- ARIA attributes
- Keyboard navigation
- Focus management
- Screen reader friendly

### 🧪 Testing
- Comprehensive unit tests
- E2E test for critical user journeys
- Mock services for development

## 🔌 API Integration

### Mock Mode

The app includes full mock service implementations for development:

```typescript
// Enable mock mode in .env.local
NEXT_PUBLIC_MOCK_MODE=true
```

Mock services include:
- Authentication (login, signup, OTP)
- Chama CRUD operations
- Contributions tracking
- Loan management
- MPesa payments (simulated success/failure)
- Transactions
- Dashboard statistics

### Real Backend

To connect to a real backend:

1. Set `NEXT_PUBLIC_MOCK_MODE=false`
2. Update `NEXT_PUBLIC_API_URL` to your backend URL
3. Ensure your backend implements the expected API contracts

API service layer is in [`src/services/`](file://c:\Users\per\New%20folder\Chama-Smart\src\services)

## 🧩 Component Library

### UI Components ([shadcn/ui](file://c:\Users\per\New%20folder\Chama-Smart\src\components\ui))
- Button
- Card
- Input
- Label
- Dialog
- Avatar
- Badge
- Table
- Switch
- Separator
- Skeleton
- Toaster

### Layout Components
- TopNav - Responsive navigation bar
- SideNav - Collapsible sidebar navigation
- DashboardCards - KPI cards
- ActivityFeed - Recent activity list

### Domain Components
- MPesaPaymentModal - Payment flow
- ContributionForm - Create contributions
- LoanApplicationForm - Apply for loans
- TransactionsTable - Paginated transactions
- Charts - Recharts wrappers

## 📖 Usage Examples

### Making API Calls

```typescript
import { useChamas, useCreateChama } from '@/hooks';

function ChamaList() {
  const { data, isLoading } = useChamas(1, 10);
  const createChama = useCreateChama();

  const handleCreate = async () => {
    await createChama.mutateAsync({
      name: 'My Chama',
      description: 'Savings group',
      contributionAmount: 5000,
      contributionFrequency: 'monthly',
    });
  };

  // ... render
}
```

### MPesa Payment Flow

```typescript
import { useMpesaPayment } from '@/hooks';

function PaymentButton() {
  const { initiatePayment, paymentStatus, isPolling } = useMpesaPayment();

  const handlePay = async () => {
    await initiatePayment({
      phoneNumber: '254712345678',
      amount: 5000,
      accountReference: 'CONTRIB_001',
      transactionDesc: 'Monthly contribution',
    });
    // Auto-polls for payment status
  };

  // ... render based on paymentStatus
}
```

### Forms with Validation

```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const schema = z.object({
  amount: z.number().min(100),
  phone: z.string().regex(/^254[0-9]{9}$/),
});

function PaymentForm() {
  const form = useForm({
    resolver: zodResolver(schema),
  });

  // ... render form
}
```

## 🚀 Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Docker

```bash
# Build
docker build -t chamasmart-frontend .

# Run
docker run -p 3000:3000 chamasmart-frontend
```

### Static Export

```bash
npm run build
# Output in `out/` directory
```

## 🧪 Testing

### Unit Tests

```bash
# Run tests
npm run test

# Watch mode
npm run test -- --watch

# Coverage
npm run test:coverage
```

### E2E Tests

```bash
# Run E2E tests
npm run test:e2e

# Interactive mode
npm run test:e2e:ui
```

## 🎨 Customization

### Theming

Edit [tailwind.config.js](file://c:\Users\per\New%20folder\Chama-Smart\tailwind.config.js) to customize:
- Colors
- Fonts
- Spacing
- Border radius
- Shadows

### Adding Components

```bash
# If using shadcn CLI
npx shadcn-ui@latest add [component-name]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write/update tests
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Radix UI](https://www.radix-ui.com/)
- [TanStack Query](https://tanstack.com/query)
- [Recharts](https://recharts.org/)

## 📞 Support

For support, email [email protected] or open an issue.

---

**Built with ❤️ for Kenyan Chamas**

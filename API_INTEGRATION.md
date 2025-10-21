# Backend API Integration Guide

## Table of Contents
- [Overview](#overview)
- [Mock Mode vs Real Backend](#mock-mode-vs-real-backend)
- [Supabase Integration](#supabase-integration)
- [Custom Backend Integration](#custom-backend-integration)
- [API Endpoints Reference](#api-endpoints-reference)
- [Authentication Flow](#authentication-flow)
- [MPesa Integration](#mpesa-integration)

## Overview

ChamaSmart frontend is designed to work with any REST API backend or Supabase. The application includes:
- **Full mock services** for development without a backend
- **Type-safe API client** ready for real backend integration
- **React Query hooks** for efficient data fetching and caching

## Mock Mode vs Real Backend

### Using Mock Mode (Default)

Perfect for development and testing without a backend.

```bash
# In .env.local
NEXT_PUBLIC_MOCK_MODE=true
```

Mock services provide:
- ✅ Complete CRUD operations
- ✅ Simulated delays (500-1500ms)
- ✅ Realistic data responses
- ✅ MPesa payment simulation (80% success rate)
- ✅ Authentication flows

### Connecting Real Backend

```bash
# In .env.local
NEXT_PUBLIC_MOCK_MODE=false
NEXT_PUBLIC_API_URL=https://your-api-domain.com/api
```

---

## Supabase Integration

### Step 1: Install Supabase Client

```bash
npm install @supabase/supabase-js
```

### Step 2: Configure Environment Variables

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_MOCK_MODE=false
```

### Step 3: Create Supabase Client

Create `src/lib/supabase.ts`:

```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

### Step 4: Database Schema

Create these tables in Supabase:

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  phone TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT CHECK (role IN ('member', 'treasurer', 'admin')) DEFAULT 'member',
  avatar TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Chamas table
CREATE TABLE chamas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  members INTEGER DEFAULT 1,
  total_balance DECIMAL(12, 2) DEFAULT 0,
  contribution_amount DECIMAL(10, 2) NOT NULL,
  contribution_frequency TEXT CHECK (contribution_frequency IN ('weekly', 'monthly', 'quarterly')),
  next_contribution_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Chama rules
CREATE TABLE chama_rules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  chama_id UUID REFERENCES chamas(id) ON DELETE CASCADE,
  late_payment_fine DECIMAL(10, 2) DEFAULT 0,
  minimum_contribution DECIMAL(10, 2) NOT NULL,
  maximum_loan_amount DECIMAL(10, 2),
  loan_interest_rate DECIMAL(5, 2) DEFAULT 5,
  membership_fee DECIMAL(10, 2) DEFAULT 0
);

-- Members table
CREATE TABLE members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  chama_id UUID REFERENCES chamas(id) ON DELETE CASCADE,
  role TEXT CHECK (role IN ('member', 'treasurer', 'admin')) DEFAULT 'member',
  balance DECIMAL(12, 2) DEFAULT 0,
  total_contributions DECIMAL(12, 2) DEFAULT 0,
  total_loans DECIMAL(12, 2) DEFAULT 0,
  outstanding_loan DECIMAL(12, 2) DEFAULT 0,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  status TEXT CHECK (status IN ('active', 'suspended', 'inactive')) DEFAULT 'active',
  UNIQUE(user_id, chama_id)
);

-- Contributions table
CREATE TABLE contributions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  chama_id UUID REFERENCES chamas(id) ON DELETE CASCADE,
  member_id UUID REFERENCES members(id) ON DELETE CASCADE,
  amount DECIMAL(10, 2) NOT NULL,
  type TEXT CHECK (type IN ('regular', 'fine', 'special')),
  status TEXT CHECK (status IN ('pending', 'completed', 'failed')) DEFAULT 'pending',
  payment_method TEXT CHECK (payment_method IN ('mpesa', 'cash', 'bank')),
  transaction_id TEXT,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Loans table
CREATE TABLE loans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  chama_id UUID REFERENCES chamas(id) ON DELETE CASCADE,
  member_id UUID REFERENCES members(id) ON DELETE CASCADE,
  amount DECIMAL(10, 2) NOT NULL,
  interest_rate DECIMAL(5, 2) NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  amount_paid DECIMAL(10, 2) DEFAULT 0,
  amount_remaining DECIMAL(10, 2) NOT NULL,
  duration INTEGER NOT NULL,
  monthly_payment DECIMAL(10, 2) NOT NULL,
  status TEXT CHECK (status IN ('pending', 'approved', 'active', 'completed', 'defaulted', 'rejected')) DEFAULT 'pending',
  purpose TEXT NOT NULL,
  start_date TIMESTAMP WITH TIME ZONE,
  end_date TIMESTAMP WITH TIME ZONE,
  next_payment_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Transactions table
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  chama_id UUID REFERENCES chamas(id) ON DELETE CASCADE,
  member_id UUID REFERENCES members(id) ON DELETE CASCADE,
  type TEXT CHECK (type IN ('contribution', 'loan_disbursement', 'loan_repayment', 'fine', 'payout')),
  amount DECIMAL(10, 2) NOT NULL,
  balance DECIMAL(12, 2) NOT NULL,
  description TEXT NOT NULL,
  status TEXT CHECK (status IN ('completed', 'pending', 'failed')) DEFAULT 'completed',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- MPesa payments table
CREATE TABLE mpesa_payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  phone_number TEXT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  account_reference TEXT NOT NULL,
  transaction_desc TEXT,
  merchant_request_id TEXT,
  checkout_request_id TEXT UNIQUE,
  result_code TEXT,
  result_desc TEXT,
  mpesa_receipt_number TEXT,
  status TEXT CHECK (status IN ('pending', 'success', 'failed', 'cancelled')) DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications table
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT CHECK (type IN ('info', 'success', 'warning', 'error')) DEFAULT 'info',
  read BOOLEAN DEFAULT FALSE,
  link TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE chamas ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Add indexes for better performance
CREATE INDEX idx_members_user_id ON members(user_id);
CREATE INDEX idx_members_chama_id ON members(chama_id);
CREATE INDEX idx_contributions_chama_id ON contributions(chama_id);
CREATE INDEX idx_contributions_member_id ON contributions(member_id);
CREATE INDEX idx_loans_chama_id ON loans(chama_id);
CREATE INDEX idx_loans_member_id ON loans(member_id);
CREATE INDEX idx_transactions_chama_id ON transactions(chama_id);
CREATE INDEX idx_transactions_created_at ON transactions(created_at DESC);
```

### Step 5: Update API Client for Supabase

Create `src/services/supabase/auth.supabase.ts`:

```typescript
import { supabase } from '@/lib/supabase';
import { User, ApiResponse } from '@/types';

export const supabaseAuthService = {
  async signup(email: string, password: string, userData: any): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData,
      },
    });

    if (error) {
      return {
        success: false,
        error: { message: error.message, code: error.name },
      };
    }

    // Create user profile
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .insert({
        id: data.user?.id,
        email: userData.email,
        phone: userData.phone,
        name: userData.name,
      })
      .select()
      .single();

    if (profileError) {
      return {
        success: false,
        error: { message: profileError.message },
      };
    }

    return {
      success: true,
      data: {
        user: profile,
        token: data.session?.access_token,
      },
    };
  },

  async login(email: string, password: string): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return {
        success: false,
        error: { message: error.message },
      };
    }

    // Get user profile
    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('id', data.user?.id)
      .single();

    return {
      success: true,
      data: {
        user: profile,
        token: data.session?.access_token,
      },
    };
  },

  async getCurrentUser(): Promise<ApiResponse<User>> {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false,
        error: { message: 'Not authenticated' },
      };
    }

    const { data: profile, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error) {
      return {
        success: false,
        error: { message: error.message },
      };
    }

    return {
      success: true,
      data: profile,
    };
  },

  async logout(): Promise<ApiResponse<void>> {
    const { error } = await supabase.auth.signOut();

    if (error) {
      return {
        success: false,
        error: { message: error.message },
      };
    }

    return { success: true };
  },
};
```

Create `src/services/supabase/chama.supabase.ts`:

```typescript
import { supabase } from '@/lib/supabase';
import { Chama, ApiResponse, PaginatedResponse } from '@/types';

export const supabaseChamaService = {
  async getChamas(page: number = 1, pageSize: number = 10): Promise<ApiResponse<PaginatedResponse<Chama>>> {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { success: false, error: { message: 'Not authenticated' } };
    }

    // Get chamas where user is a member
    const { data: memberChamas, error: memberError } = await supabase
      .from('members')
      .select('chama_id')
      .eq('user_id', user.id);

    if (memberError) {
      return { success: false, error: { message: memberError.message } };
    }

    const chamaIds = memberChamas.map(m => m.chama_id);

    const start = (page - 1) * pageSize;
    const end = start + pageSize - 1;

    const { data, error, count } = await supabase
      .from('chamas')
      .select('*, chama_rules(*)', { count: 'exact' })
      .in('id', chamaIds)
      .range(start, end);

    if (error) {
      return { success: false, error: { message: error.message } };
    }

    return {
      success: true,
      data: {
        data: data || [],
        total: count || 0,
        page,
        pageSize,
        totalPages: Math.ceil((count || 0) / pageSize),
      },
    };
  },

  async getChamaById(id: string): Promise<ApiResponse<Chama>> {
    const { data, error } = await supabase
      .from('chamas')
      .select('*, chama_rules(*)')
      .eq('id', id)
      .single();

    if (error) {
      return { success: false, error: { message: error.message } };
    }

    return { success: true, data };
  },

  async createChama(chamaData: any): Promise<ApiResponse<Chama>> {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { success: false, error: { message: 'Not authenticated' } };
    }

    // Create chama
    const { data: chama, error: chamaError } = await supabase
      .from('chamas')
      .insert({
        name: chamaData.name,
        description: chamaData.description,
        contribution_amount: chamaData.contributionAmount,
        contribution_frequency: chamaData.contributionFrequency,
        next_contribution_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      })
      .select()
      .single();

    if (chamaError) {
      return { success: false, error: { message: chamaError.message } };
    }

    // Create rules
    await supabase.from('chama_rules').insert({
      chama_id: chama.id,
      ...chamaData.rules,
      minimum_contribution: chamaData.contributionAmount,
    });

    // Add creator as admin member
    await supabase.from('members').insert({
      user_id: user.id,
      chama_id: chama.id,
      role: 'admin',
    });

    return { success: true, data: chama };
  },
};
```

### Step 6: Switch Between Mock and Supabase

Update `src/services/auth.service.ts`:

```typescript
import apiClient from '@/lib/api-client';
import { mockAuthService } from './mock/auth.mock';
import { supabaseAuthService } from './supabase/auth.supabase';

const USE_SUPABASE = process.env.NEXT_PUBLIC_USE_SUPABASE === 'true';

class AuthService {
  async login(credentials: LoginCredentials) {
    if (apiClient.isMockMode()) {
      return mockAuthService.login(credentials);
    }
    
    if (USE_SUPABASE) {
      return supabaseAuthService.login(credentials.email!, credentials.password!);
    }
    
    return apiClient.post<AuthResponse>('/auth/login', credentials);
  }

  // ... other methods follow same pattern
}
```

---

## Custom Backend Integration

### Required API Endpoints

Your backend must implement these endpoints:

#### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/otp/request` - Request OTP
- `POST /api/auth/otp/verify` - Verify OTP
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout
- `PATCH /api/auth/profile` - Update profile

#### Chamas
- `GET /api/chamas` - List user's chamas (paginated)
- `GET /api/chamas/:id` - Get chama details
- `POST /api/chamas` - Create new chama
- `PATCH /api/chamas/:id` - Update chama
- `DELETE /api/chamas/:id` - Delete chama
- `GET /api/chamas/:id/members` - Get members (paginated)
- `POST /api/chamas/:id/members/invite` - Invite member
- `DELETE /api/chamas/:id/members/:memberId` - Remove member

#### Contributions
- `GET /api/contributions` - List contributions (filtered, paginated)
- `POST /api/contributions` - Create contribution
- `GET /api/contributions/me` - Get user's contributions
- `GET /api/contributions/pending` - Get pending contributions

#### Loans
- `GET /api/loans` - List loans (filtered, paginated)
- `POST /api/loans` - Apply for loan
- `POST /api/loans/:id/approve` - Approve loan
- `POST /api/loans/:id/reject` - Reject loan
- `POST /api/loans/:id/disburse` - Disburse loan
- `POST /api/loans/:id/repayments` - Make repayment

#### MPesa
- `POST /api/mpesa/stk-push` - Initiate payment
- `GET /api/mpesa/status/:checkoutRequestID` - Check status
- `POST /api/mpesa/callback` - Payment callback (webhook)

#### Transactions
- `GET /api/transactions` - List transactions (filtered, paginated)
- `GET /api/transactions/:id` - Get transaction details
- `GET /api/transactions/export` - Export to CSV/PDF

#### Dashboard
- `GET /api/dashboard/stats/:chamaId` - Get dashboard stats
- `GET /api/dashboard/contributions/trends` - Get contribution trends
- `GET /api/dashboard/loans/stats/:chamaId` - Get loan statistics
- `GET /api/dashboard/cashflow` - Get cashflow data

### Request/Response Format

All API responses should follow this format:

```typescript
{
  "success": true,
  "data": { /* response data */ },
  "message": "Operation successful" // optional
}

// Error response
{
  "success": false,
  "error": {
    "message": "Error description",
    "code": "ERROR_CODE",
    "details": {} // optional
  }
}
```

### Authentication

Include JWT token in headers:

```
Authorization: Bearer <token>
```

The frontend automatically includes this header for authenticated requests.

---

## MPesa Integration

### Daraja API Setup

1. **Register on Daraja Portal**: https://developer.safaricom.co.ke/
2. **Create an App**: Get Consumer Key and Consumer Secret
3. **Configure Callback URL**: Your backend webhook endpoint

### Environment Variables

```bash
# Backend .env
MPESA_CONSUMER_KEY=your_consumer_key
MPESA_CONSUMER_SECRET=your_consumer_secret
MPESA_PASSKEY=your_passkey
MPESA_SHORTCODE=174379
MPESA_ENVIRONMENT=sandbox # or production
MPESA_CALLBACK_URL=https://yourdomain.com/api/mpesa/callback
```

### Frontend MPesa Flow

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
    
    // Automatically polls for status updates
  };

  return (
    <Button onClick={handlePay} disabled={isPolling}>
      {isPolling ? 'Processing...' : 'Pay with MPesa'}
    </Button>
  );
}
```

---

## Testing API Integration

### 1. Test with Mock Mode

```bash
NEXT_PUBLIC_MOCK_MODE=true npm run dev
```

### 2. Test with Real Backend

```bash
NEXT_PUBLIC_MOCK_MODE=false
NEXT_PUBLIC_API_URL=http://localhost:3001/api
npm run dev
```

### 3. Monitor API Calls

Use React Query Devtools (automatically enabled in development):
- Click the React Query icon in bottom-right corner
- View all queries, mutations, and cache state
- Inspect request/response data

---

## Troubleshooting

### CORS Issues

If you encounter CORS errors, configure your backend:

```javascript
// Express.js example
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
```

### Authentication Issues

1. Check if token is being sent:
   - Open DevTools → Network tab
   - Look for `Authorization` header in requests

2. Verify token storage:
   - Check localStorage for `auth_token`
   - Verify token expiration

### API Response Errors

The frontend expects this response format:

```typescript
{
  success: boolean;
  data?: any;
  error?: {
    message: string;
    code?: string;
  };
}
```

---

## Migration from Mock to Production

### Checklist

- [ ] Set up Supabase project or custom backend
- [ ] Create database tables
- [ ] Configure environment variables
- [ ] Test authentication flow
- [ ] Test MPesa integration
- [ ] Update CORS settings
- [ ] Set up production callback URLs
- [ ] Enable Row Level Security (Supabase)
- [ ] Set up database backups
- [ ] Configure monitoring and logging
- [ ] Test all critical user flows
- [ ] Deploy frontend and backend
- [ ] Update environment variables in hosting

---

## Support

For issues or questions:
- Check the [main README](./README.md)
- Review API service files in `src/services/`
- Check React Query hooks in `src/hooks/`
- Inspect mock implementations in `src/services/mock/`

**Happy coding! 🚀**

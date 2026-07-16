import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

async function getAdminUser() {
  const { cookies } = await import('next/headers');
  const cookieStore = await cookies();
  const isAdminAuth = cookieStore.get('adminAuth')?.value === 'true';
  
  if (isAdminAuth) {
    return { id: 'admin-password-user' };
  }
  return null;
}

export async function GET() {
  const adminUser = await getAdminUser();
  if (!adminUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // 1. Fetch auth.users
    const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers();
    if (authError) throw authError;

    // 2. Fetch public.users (roles)
    const { data: publicUsers, error: publicError } = await supabase.from('users').select('id, role');
    if (publicError) throw publicError;

    // 3. Fetch orders (to aggregate order counts and total spent)
    const { data: orders, error: ordersError } = await supabase.from('orders').select('user_id, total_price');
    if (ordersError) throw ordersError;

    // Map public users
    const roleMap = new Map();
    publicUsers.forEach((u: any) => roleMap.set(u.id, u.role));

    // Map order counts and total spent
    const orderStatsMap = new Map();
    orders.forEach((o: any) => {
      const stats = orderStatsMap.get(o.user_id) || { count: 0, totalSpent: 0 };
      stats.count += 1;
      stats.totalSpent += Number(o.total_price) || 0;
      orderStatsMap.set(o.user_id, stats);
    });

    const enrichedUsers = authUsers.users.map(u => ({
      id: u.id,
      email: u.email,
      created_at: u.created_at,
      name: u.user_metadata?.full_name || u.user_metadata?.name || '',
      avatar_url: u.user_metadata?.avatar_url || u.user_metadata?.picture || '',
      role: roleMap.get(u.id) || 'user',
      orderCount: orderStatsMap.get(u.id)?.count || 0,
      totalSpent: orderStatsMap.get(u.id)?.totalSpent || 0
    })).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return NextResponse.json({ 
      success: true, 
      data: enrichedUsers,
      currentAdminId: adminUser.id
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const adminUser = await getAdminUser();
  if (!adminUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { userId, role } = await request.json();
    
    if (!userId || !role) {
      throw new Error('Missing parameters');
    }

    if (userId === adminUser.id) {
      throw new Error('자신의 권한은 변경할 수 없습니다.');
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // public.users might not exist for some users if trigger failed, so use upsert or check first.
    const { error } = await supabase.from('users').upsert({ id: userId, role });
    
    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

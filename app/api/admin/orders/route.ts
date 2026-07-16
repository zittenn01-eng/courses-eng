import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

async function checkAdmin() {
  const { cookies } = await import('next/headers');
  const cookieStore = await cookies();
  const isAdminAuth = cookieStore.get('adminAuth')?.value === 'true';
  return isAdminAuth;
}

export async function GET(request: Request) {
  if (!(await checkAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const targetUserId = searchParams.get('userId');

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // 1. Fetch Orders and Order Items
    let query = supabase
      .from('orders')
      .select(`
        id, 
        user_id, 
        total_credits, 
        total_price, 
        status, 
        created_at,
        order_items (
          id,
          course_id,
          course_name,
          professor,
          credits,
          price
        )
      `)
      .order('created_at', { ascending: false });

    if (targetUserId) {
      query = query.eq('user_id', targetUserId);
    }

    const { data: orders, error: ordersError } = await query;

    if (ordersError) throw ordersError;

    // 2. Fetch Users (emails)
    const { data: authUsers, error: usersError } = await supabase.auth.admin.listUsers();
    if (usersError) throw usersError;

    // 3. Map Emails to Orders
    const emailMap = new Map();
    const nameMap = new Map();
    authUsers.users.forEach(u => {
      emailMap.set(u.id, u.email);
      nameMap.set(u.id, u.user_metadata?.display_name || u.email?.split('@')[0] || '이름 없음');
    });

    const enrichedOrders = orders.map(order => ({
      ...order,
      email: emailMap.get(order.user_id) || '알 수 없는 사용자',
      display_name: nameMap.get(order.user_id)
    }));

    return NextResponse.json({ success: true, data: enrichedOrders });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!(await checkAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { id, status } = body;
    if (!id || !status) throw new Error('Missing id or status');

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const { data, error } = await supabase.from('orders').update({ status }).eq('id', id).select().single();
    if (error) throw error;

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

async function checkAdmin(request: Request) {
  const { cookies } = await import('next/headers');
  const cookieStore = await cookies();
  const isAdminAuth = cookieStore.get('adminAuth')?.value === 'true';
  return isAdminAuth;
}

export async function GET(request: Request) {
  if (!(await checkAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const [coursesRes, cartItemsRes] = await Promise.all([
      supabase.from('courses-eng3').select('*'),
      supabase.from('cart_items').select('course_id')
    ]);

    if (coursesRes.error) throw coursesRes.error;
    if (cartItemsRes.error) throw cartItemsRes.error;

    // Aggregate cart item counts
    const cartCounts = cartItemsRes.data.reduce((acc: any, item: any) => {
      acc[item.course_id] = (acc[item.course_id] || 0) + 1;
      return acc;
    }, {});

    const enrichedCourses = coursesRes.data.map(course => ({
      ...course,
      cartCount: cartCounts[course.순번] || 0
    }));

    return NextResponse.json({ success: true, data: enrichedCourses });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await checkAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const { data, error } = await supabase.from('courses-eng3').insert([body]).select().single();
    if (error) throw error;
    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!(await checkAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { 순번, ...updateData } = body;
    if (!순번) throw new Error('Missing ID (순번)');

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const { data, error } = await supabase.from('courses-eng3').update(updateData).eq('순번', 순번).select().single();
    if (error) throw error;
    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!(await checkAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) throw new Error('Missing ID');

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Check references
    const [cartCheck, orderCheck] = await Promise.all([
      supabase.from('cart_items').select('id', { count: 'exact', head: true }).eq('course_id', id),
      supabase.from('order_items').select('id', { count: 'exact', head: true }).eq('course_id', id)
    ]);

    if ((cartCheck.count && cartCheck.count > 0) || (orderCheck.count && orderCheck.count > 0)) {
      return NextResponse.json({ 
        success: false, 
        error: '해당 교과목은 장바구니 또는 주문 내역에 참조되어 있어 삭제할 수 없습니다.' 
      }, { status: 400 });
    }

    const { error } = await supabase.from('courses-eng3').delete().eq('순번', id);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

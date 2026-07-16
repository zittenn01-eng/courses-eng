import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { paymentKey, orderId, amount, userId, cartItems } = body;

    if (!paymentKey || !orderId || amount === undefined || !userId || !cartItems || cartItems.length === 0) {
      return NextResponse.json({ success: false, error: 'Invalid payload' }, { status: 400 });
    }

    // 1. 토스페이먼츠 승인 API 호출
    const tossSecretKey = process.env.TOSS_SECRET_KEY;
    if (!tossSecretKey) {
      throw new Error('TOSS_SECRET_KEY is not defined');
    }
    const basicToken = Buffer.from(tossSecretKey + ':').toString('base64');

    const tossResponse = await fetch('https://api.tosspayments.com/v1/payments/confirm', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        paymentKey,
        orderId,
        amount,
      }),
    });

    if (!tossResponse.ok) {
      const errorData = await tossResponse.json();
      console.error('Toss Payments Confirm Error:', errorData);
      return NextResponse.json({ success: false, error: 'Toss payments confirm failed' }, { status: 400 });
    }

    const tossData = await tossResponse.json();

    // 2. Supabase `orders` 테이블에 주문 헤더 삽입
    const totalCredits = cartItems.reduce((acc: number, item: any) => acc + (Number(item.credits) || 0), 0);
    const totalPrice = amount; 

    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert([
        {
          user_id: userId,
          total_credits: totalCredits,
          total_price: totalPrice,
          status: '완료',
        },
      ])
      .select()
      .single();

    if (orderError || !orderData) {
      console.error('Order creation error:', orderError);
      
      // 롤백 (토스 결제 취소)
      await fetch(`https://api.tosspayments.com/v1/payments/${paymentKey}/cancel`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${basicToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cancelReason: 'DB 저장 오류',
        }),
      });
      
      return NextResponse.json({ success: false, error: 'DB Order creation failed' }, { status: 500 });
    }

    // 3. 생성된 `order_id`로 `order_items` 테이블에 과목 스냅샷 일괄 삽입
    const itemsToInsert = cartItems.map((item: any) => ({
      order_id: orderData.id,
      course_id: item.course_id,
      course_name: item.course_name,
      professor: item.professor,
      credits: item.credits,
      price: item.price,
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(itemsToInsert);

    if (itemsError) {
      console.error('Order items creation error:', itemsError);
      
      // 토스 취소
      await fetch(`https://api.tosspayments.com/v1/payments/${paymentKey}/cancel`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${basicToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cancelReason: 'DB 저장 오류 (items)',
        }),
      });
      
      return NextResponse.json({ success: false, error: 'DB Order items creation failed' }, { status: 500 });
    }

    // 4. `cart_items` 테이블에서 해당 user_id의 항목 전체 삭제
    await supabase.from('cart_items').delete().eq('user_id', userId);

    // 5. 성공 응답 반환
    return NextResponse.json({ success: true, data: tossData });
  } catch (error: any) {
    console.error('Confirm API Exception:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

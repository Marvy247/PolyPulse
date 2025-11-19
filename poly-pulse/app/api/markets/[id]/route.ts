import { NextResponse } from 'next/server';
import axios from 'axios';

const GAMMA_API_URL = process.env.NEXT_PUBLIC_POLYMARKET_GAMMA_API || 'https://gamma-api.polymarket.com';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const response = await axios.get(`${GAMMA_API_URL}/markets/${id}`, {
      timeout: 10000,
    });

    return NextResponse.json(response.data);
  } catch (error: any) {
    console.error('Error fetching market:', error.message);
    return NextResponse.json(
      { error: 'Failed to fetch market', details: error.message },
      { status: 500 }
    );
  }
}

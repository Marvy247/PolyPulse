import { NextResponse } from 'next/server';
import axios from 'axios';

const GAMMA_API_URL = process.env.NEXT_PUBLIC_POLYMARKET_GAMMA_API || 'https://gamma-api.polymarket.com';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '100');
    const offset = parseInt(searchParams.get('offset') || '0');

    console.log('Fetching markets from:', `${GAMMA_API_URL}/markets`);

    const response = await axios.get(`${GAMMA_API_URL}/markets`, {
      params: {
        limit,
        offset,
        closed: false,
        archived: false,
      },
      timeout: 15000,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    });

    console.log('Markets fetched successfully:', response.data?.length || 0);
    
    // Log sample market to debug data structure
    if (response.data && response.data.length > 0) {
      console.log('Sample market data:', JSON.stringify(response.data[0], null, 2));
    }
    
    return NextResponse.json(response.data);
  } catch (error: any) {
    console.error('Error fetching markets:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
    });

    // Return empty array instead of error to allow UI to render
    return NextResponse.json([]);
  }
}

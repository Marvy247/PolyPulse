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
    
    // Transform the data - parse JSON strings into proper arrays
    const transformedData = response.data.map((market: any) => {
      try {
        return {
          ...market,
          outcomes: typeof market.outcomes === 'string' ? JSON.parse(market.outcomes) : market.outcomes,
          outcomePrices: typeof market.outcomePrices === 'string' ? JSON.parse(market.outcomePrices) : market.outcomePrices,
          clobTokenIds: typeof market.clobTokenIds === 'string' ? JSON.parse(market.clobTokenIds) : market.clobTokenIds,
        };
      } catch (e) {
        // If parsing fails, return original market
        return market;
      }
    });
    
    // Log sample market to debug data structure
    if (transformedData && transformedData.length > 0) {
      console.log('Sample transformed market:', JSON.stringify(transformedData[0], null, 2));
    }
    
    return NextResponse.json(transformedData);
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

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
    
    // Transform the data - parse JSON strings and extract category
    const transformedData = response.data.map((market: any) => {
      try {
        // Extract category from events array
        let category = 'Other';
        if (market.events && market.events.length > 0) {
          const eventTitle = market.events[0].title || '';
          
          // Categorize based on keywords in event title
          if (/fed|rate|recession|economy|gdp|inflation|unemployment|treasury/i.test(eventTitle)) {
            category = 'Economics';
          } else if (/crypto|bitcoin|ethereum|tether|defi|nft|blockchain/i.test(eventTitle)) {
            category = 'Crypto';
          } else if (/trump|election|president|congress|senate|politics|government|policy/i.test(eventTitle)) {
            category = 'Politics';
          } else if (/sports|match|team|game|nfl|nba|soccer|football|baseball/i.test(eventTitle)) {
            category = 'Sports';
          } else if (/ai|tech|spacex|tesla|apple|google|meta|amazon|microsoft/i.test(eventTitle)) {
            category = 'Technology';
          } else if (/movie|box office|oscar|grammy|emmy|entertainment|music|celebrity/i.test(eventTitle)) {
            category = 'Entertainment';
          } else if (/weather|climate|temperature|hurricane|earthquake|disaster/i.test(eventTitle)) {
            category = 'Weather';
          }
        }
        
        return {
          ...market,
          outcomes: typeof market.outcomes === 'string' ? JSON.parse(market.outcomes) : market.outcomes,
          outcomePrices: typeof market.outcomePrices === 'string' ? JSON.parse(market.outcomePrices) : market.outcomePrices,
          clobTokenIds: typeof market.clobTokenIds === 'string' ? JSON.parse(market.clobTokenIds) : market.clobTokenIds,
          category, // Add extracted category
        };
      } catch (e) {
        // If parsing fails, return original market with 'Other' category
        return { ...market, category: 'Other' };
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
